# CallPulse | AI APM case study

## Problem
A COD shopper says 560034. The voice agent hears 56034 and sends the shopper to support. Which product change would prevent the next transfer without sacrificing confirmations?

The eight fictional calls include three transfers, two drops and three conversions or resolutions. All connected. Compare transfers and drops together to catch apparent gains from shoppers hanging up. Connect rate uses all calls. Resolution includes conversions and resolutions. Other outcome rates and average QA use connected calls.

## Architecture
```mermaid
flowchart LR
  JSON[Annotated calls] --> UI[Next.js dashboard and inspector]
  JSON --> Python --> Bulbul --> WAV[Local WAV files] --> UI
  UI --> Analyze[Analyze route] --> Saaras --> Judge[Sarvam or Gemini]
  Judge --> Validation[Zod validation] --> UI
  UI --> Fix[Script route] --> Judge
  Fix --> Fixtures[Demo variants] --> UI
```

## Local setup
Use Node 22. Run npm ci and npm run dev, then open http://localhost:3000. Select Mokobara and toggle keyterms. Open Script Fixer and generate the demo spec. Projected changes are illustrative hypotheses. Randomize eligible shoppers by customer and compare transfers and confirmation rates before rollout.

Copy .env.example to .env.local and set SARVAM_API_KEY for live use. Restart Next.js. Optionally set LLM_PROVIDER=gemini and GEMINI_API_KEY for judging and rewriting. STT still requires Sarvam. Upload WAV/MP3 or record over HTTPS or localhost. Keep clips within 30 seconds and 4 MB. The browser sends duration metadata. The API trusts this duration. Live records and playback URLs last for the page session.

Saaras v4 uses codemix and up to 50 comma-separated keyterms. The example rescue is manually annotated. The live judge infers speaker boundaries from text.

## Audio
With Python 3.11+, run:

```sh
python -m pip install -r scripts/requirements.txt
python scripts/generate_calls.py --verify-stt
```

Omit the flag to skip paired transcriptions. Bulbul v3 uses language-matched, distinct Bot and Shopper voices at 8 kHz. Shopper audio receives a 300–3400 Hz telephony bandpass and subtle deterministic room noise; Bot audio stays unfiltered. CP-1025 overlaps the Bot's second turn with the Shopper's final 350 ms, and CP-1020 uses a 9-second Indian ringback cadence without TTS. The generator updates turn timestamps and call durations from the exact WAV sample counts. Generated files in public/calls are public assets. Only synthesize fictional data.

## Vercel
Push this directory as the project root with package-lock.json and any generated demo WAVs. Import into Vercel with the Next.js preset, configure environment variables and deploy. Use npm run lint and npm run build locally. Restrict access to paid routes before a public rollout.
