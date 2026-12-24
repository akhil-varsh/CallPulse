import argparse
import base64
import hashlib
import io
import json
import os
import re
import wave
from pathlib import Path

import numpy as np
import requests
from dotenv import load_dotenv
from sarvamai import SarvamAI

root = Path(__file__).resolve().parents[1]
load_dotenv(root / ".env.local")

parser = argparse.ArgumentParser()
parser.add_argument("--verify-stt", action="store_true")
args = parser.parse_args()

key = os.environ["SARVAM_API_KEY"]
client = SarvamAI(api_subscription_key=key)

SAMPLE_RATE = 16000
SAMPLE_WIDTH = 2
CHANNELS = 1
TURN_GAP_SEC = 0.4
OVERLAP_SAMPLES = int(0.350 * SAMPLE_RATE)

LANGUAGE_CODES = {
    "Hinglish": "hi-IN",
    "Hindi": "hi-IN",
    "Telugu-English": "te-IN",
    "Tamil-English": "ta-IN",
}

BOT_VOICES = {
    "hi-IN": ["priya", "ishita"],
    "te-IN": ["priya", "neha"],
    "ta-IN": ["ishita", "ritu"],
}

SHOPPER_VOICES = {
    "hi-IN": {
        "male": ["shubh", "ashutosh", "rohan"],
        "female": ["suhani", "neha", "ritu"],
    },
    "te-IN": {
        "male": ["shubh", "ratan"],
        "female": ["suhani", "ishita"],
    },
    "ta-IN": {
        "male": ["ratan", "rohan"],
        "female": ["priya", "neha"],
    },
}

FEMALE_SHOPPERS = {
    "Priya Verma",
    "Neha Singh",
    "Isha Rao",
    "Ananya Iyer",
    "Ritu Kapoor",
}


def clean_tts_text(text):
    return re.sub(r"\[.*?\]", "", text).strip()


def verify(clip, terms):
    fields = [("model", "saaras:v4"), ("mode", "codemix")]
    fields.extend(("keyterms", term) for term in terms)
    response = requests.post(
        "https://api.sarvam.ai/speech-to-text",
        headers={"api-subscription-key": key},
        data=fields,
        files={"file": ("turn.wav", clip, "audio/wav")},
        timeout=60,
    )
    response.raise_for_status()
    return response.json()["transcript"]


def decode_tts_audio(encoded_audio):
    with wave.open(io.BytesIO(base64.b64decode(encoded_audio)), "rb") as source:
        if source.getsampwidth() != SAMPLE_WIDTH:
            raise ValueError(
                f"Expected 16-bit PCM audio, received {source.getsampwidth() * 8}-bit."
            )
        frames = np.frombuffer(source.readframes(source.getnframes()), dtype="<i2")
        channels = source.getnchannels()
        if channels > 1:
            frames = frames.reshape(-1, channels).astype(np.float32).mean(axis=1)
        if source.getframerate() != SAMPLE_RATE:
            target_count = round(frames.size * SAMPLE_RATE / source.getframerate())
            source_positions = np.arange(target_count) * source.getframerate() / SAMPLE_RATE
            frames = np.interp(
                source_positions,
                np.arange(frames.size),
                frames.astype(np.float32),
            )
        return np.asarray(frames, dtype=np.float32)


def bandpass_telephony(samples):
    if samples.size == 0:
        return samples.copy()
    frequencies = np.fft.rfftfreq(samples.size, d=1 / SAMPLE_RATE)
    transition_hz = 100
    low = np.clip((frequencies - (300 - transition_hz / 2)) / transition_hz, 0, 1)
    high = np.clip(((3400 + transition_hz / 2) - frequencies) / transition_hz, 0, 1)
    low = 0.5 - 0.5 * np.cos(np.pi * low)
    high = 0.5 - 0.5 * np.cos(np.pi * high)
    spectrum = np.fft.rfft(samples)
    return np.fft.irfft(spectrum * low * high, n=samples.size).astype(np.float32)


def add_shopper_telephony_audio(samples, call_id, turn_id):
    filtered = bandpass_telephony(samples)
    seed = int.from_bytes(
        hashlib.sha256(f"{call_id}:{turn_id}".encode("utf-8")).digest()[:8],
        "little",
    )
    noise = np.random.default_rng(seed).normal(size=filtered.size)
    noise_spectrum = np.fft.rfft(noise)
    frequencies = np.fft.rfftfreq(noise.size, d=1 / SAMPLE_RATE)
    noise_spectrum /= np.sqrt(np.maximum(frequencies, 80))
    noise = np.fft.irfft(noise_spectrum, n=noise.size)
    noise_std = float(np.std(noise))
    if noise_std > 0:
        noise = noise / noise_std
    ambient_level = float(np.sqrt(np.mean(filtered**2))) * 0.012
    return filtered + noise.astype(np.float32) * ambient_level


def make_indian_ringback():
    total_samples = 9 * SAMPLE_RATE
    samples = np.zeros(total_samples, dtype=np.float32)
    cycle_samples = 3 * SAMPLE_RATE
    burst_samples = int(0.4 * SAMPLE_RATE)
    gap_samples = int(0.2 * SAMPLE_RATE)
    fade_samples = int(0.01 * SAMPLE_RATE)
    for cycle_start in range(0, total_samples, cycle_samples):
        for burst_start in (cycle_start, cycle_start + burst_samples + gap_samples):
            start = burst_start
            end = min(start + burst_samples, total_samples)
            if start >= total_samples:
                continue
            phase = np.arange(end - start, dtype=np.float32)
            tone = np.sin(2 * np.pi * 400 * phase / SAMPLE_RATE)
            fade = min(fade_samples, tone.size // 2)
            if fade:
                ramp = np.linspace(0, 1, fade, endpoint=False, dtype=np.float32)
                tone[:fade] *= ramp
                tone[-fade:] *= ramp[::-1]
            samples[start:end] = tone * 9000
    return samples


def write_wav(path, samples):
    pcm = np.clip(np.rint(samples), -32768, 32767).astype("<i2")
    with wave.open(str(path), "wb") as output:
        output.setnchannels(CHANNELS)
        output.setsampwidth(SAMPLE_WIDTH)
        output.setframerate(SAMPLE_RATE)
        output.writeframes(pcm.tobytes())
    return pcm.size


def pick_voices(call, language_code, call_number):
    bot_candidates = BOT_VOICES[language_code]
    bot_voice = bot_candidates[call_number % len(bot_candidates)]
    gender = "female" if call.get("customerName") in FEMALE_SHOPPERS else "male"
    shopper_candidates = [
        v for v in SHOPPER_VOICES[language_code][gender] if v != bot_voice
    ]
    shopper_voice = shopper_candidates[call_number % len(shopper_candidates)]
    return bot_voice, shopper_voice


def synthesize_call(call, call_number):
    language_code = LANGUAGE_CODES[call["language"]]
    bot_voice, shopper_voice = pick_voices(call, language_code, call_number)
    segments = []
    starts = []
    ends = []

    for index, turn in enumerate(call["turns"]):
        if call["id"] == "CP-1020" and not call["connected"]:
            turn_audio = make_indian_ringback()
        else:
            spoken_text = clean_tts_text(turn["text"])
            if not spoken_text:
                turn_audio = np.zeros(int(0.2 * SAMPLE_RATE), dtype=np.float32)
            else:
                voice = shopper_voice if turn["speaker"] == "shopper" else bot_voice
                result = client.text_to_speech.convert(
                    text=spoken_text,
                    language_code=language_code,
                    model="bulbul:v3",
                    speaker=voice,
                    speech_sample_rate=SAMPLE_RATE,
                    output_audio_codec="wav",
                    enable_preprocessing=True,
                )
                clip = base64.b64decode(result.audios[0])
                if args.verify_stt:
                    keyterms = [
                        call["brand"],
                        "Koramangala",
                        "560034",
                        "Gachibowli",
                        "BSC-4920",
                        "Navy Blue",
                        "pincode",
                        "COD",
                    ]
                    print(
                        call["id"],
                        verify(clip, []),
                        "=>",
                        verify(clip, keyterms),
                    )
                turn_audio = decode_tts_audio(result.audios[0])
                if turn["speaker"] == "shopper":
                    turn_audio = add_shopper_telephony_audio(
                        turn_audio, call["id"], turn["id"]
                    )

        if index == 0:
            start = 0
        elif call["id"] == "CP-1025" and index == 2:
            start = max(0, ends[index - 1] - OVERLAP_SAMPLES)
        else:
            start = max(ends) + int(TURN_GAP_SEC * SAMPLE_RATE)

        starts.append(start)
        ends.append(start + turn_audio.size)
        segments.append(turn_audio)
        turn["timestampSec"] = round(start / SAMPLE_RATE, 1)

    total_samples = max(ends, default=0)
    mixed = np.zeros(total_samples, dtype=np.float32)
    for start, segment in zip(starts, segments):
        mixed[start : start + segment.size] += segment

    if call["id"] == "CP-1025" and len(segments) > 2:
        overlap_start = starts[2]
        overlap_end = min(ends[1], ends[2])
        if overlap_end > overlap_start:
            shopper_audio = segments[1]
            bot_audio = segments[2]
            shopper_offset = overlap_start - starts[1]
            bot_offset = overlap_start - starts[2]
            overlap_len = overlap_end - overlap_start
            mixed[overlap_start:overlap_end] = (
                shopper_audio[shopper_offset : shopper_offset + overlap_len] * 0.65
                + bot_audio[bot_offset : bot_offset + overlap_len] * 0.85
            )

    path = root / "public" / "calls" / (call["id"] + ".wav")
    path.parent.mkdir(parents=True, exist_ok=True)
    frame_count = write_wav(path, mixed)
    call["durationSec"] = round(frame_count / SAMPLE_RATE, 1)
    print(f"{path} ({call['durationSec']}s, bot={bot_voice}, shopper={shopper_voice})")


if __name__ == "__main__":
    calls_path = root / "data" / "calls.json"
    calls = json.loads(calls_path.read_text(encoding="utf-8"))
    language_call_counts = {}
    for call in calls:
        language_code = LANGUAGE_CODES[call["language"]]
        call_number = language_call_counts.get(language_code, 0)
        language_call_counts[language_code] = call_number + 1
        synthesize_call(call, call_number)

    calls_path.write_text(
        json.dumps(calls, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )