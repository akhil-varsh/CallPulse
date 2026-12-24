<div align="center">

# CallPulse

### Voice QA for the moments that break a D2C funnel.

Explore call outcomes, inspect conversation failures, and turn repeat friction into a testable script hypothesis.

<a href="https://app-callpulse.vercel.app/"><strong>Open the live demo ↗</strong></a>

<br />

![Next.js](https://img.shields.io/badge/Next.js-15-17231e?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Voice](https://img.shields.io/badge/Voice-Sarvam%20AI-2f754f)
![Demo data](https://img.shields.io/badge/Data-Fictional%20demo-f0eee6)

</div>

---

## The product question

> A COD shopper says **560034**. The voice agent hears **56034** and sends the shopper to support. What change prevents the next transfer without sacrificing order confirmations?

CallPulse is a small voice-operations workspace built around that question. It helps teams move from **call signal → failure pattern → script hypothesis**, with the original call and transcript close at hand.

## Take a look around

| Overview | Call inspector | Script lab |
| --- | --- | --- |
| Track connection, resolution, transfers, conversions, and QA. Compare the failure clusters behind transfers and drops. | Listen to a call alongside its timestamped turns. Compare raw recognition with a keyterm-assisted transcript. | Review a cached baseline or request a live script. Each brief includes a funnel problem, a spoken alternative, edge cases, and a measurable hypothesis. |

### Demo dataset

The dashboard uses **10 fictional calls**: 9 connected, 5 transferred, 2 dropped, 2 converted, and 1 resolved. One drop is a no-answer call. Outcome rates use the connected-call denominator except connection rate; transfers and drops should be considered together when evaluating failure.

## Run locally

**Requirements:** Node.js 22. Python 3.11+ is needed only to generate audio.

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The sample dashboard and cached Script Lab baselines work without API credentials.

### Enable live AI features

Copy the example environment file and add the keys for the features you want:

```powershell
Copy-Item .env.example .env.local
```

```bash
# .env.local
SARVAM_API_KEY=your_sarvam_api_key
LLM_PROVIDER=sarvam
# Optional: set LLM_PROVIDER=gemini and provide this key for live judging/script generation.
GEMINI_API_KEY=your_gemini_api_key
```

Restart Next.js after changing environment variables. Live call analysis and speech-to-text use Sarvam; `LLM_PROVIDER` selects Sarvam or Gemini for live judging and script generation. Keep keys on the server—never put them in browser code.

### Generate the demo audio

```bash
python -m pip install -r scripts/requirements.txt
python scripts/generate_calls.py
```

The generator writes fictional-call WAVs to `public/calls/` and synchronizes transcript timestamps and call durations to the measured audio. It uses Bulbul v3 voices, telephone-band audio on Shopper turns, a 350 ms overlap for CP-1025, and a nine-second ringback for the unanswered CP-1020 call.

Add `--verify-stt` only when you want to run the optional paired Sarvam transcription checks; that makes additional API requests.

## How it fits together

```mermaid
Conversation with Gemini
Chats are reviewed and used to train generative AI models. Gemini is AI and can make mistakes, including about people. You can manage your historyOpens in a new window, including info about your location. Learn more about your choicesOpens in a new window
resolce
The Mermaid diagram in How it fits together fails because Analyze[/api/analyze] contains a slash (/) inside square brackets, which Mermaid's lexer treats as unrecognized text.

Fix
Quote node labels that contain slashes or special characters:

Mermaid

Diagram

Code

Why it broke
Unquoted [/api/analyze] triggers a lexical error in GitHub's Mermaid renderer.

Using double quotes around every label keeps the node IDs (Calls, Analyze, Script) clean while allowing paths, spaces, and punctuation safely.

```mermaid

flowchart LR
  Calls["Annotated calls.json"] --> Dashboard["Next.js dashboard"]
  Calls --> Generator["Python audio generator"]
  Generator --> Bulbul["Sarvam Bulbul"]
  Bulbul --> WAV["public/calls WAVs"]
  WAV --> Dashboard
  Dashboard --> Analyze["/api/analyze"]
  Analyze --> STT["Sarvam speech-to-text"]
  Dashboard --> Script["/api/fix-script"]
  Script --> Cache["Cached baselines"]
  Script --> Model["Sarvam or Gemini"]


```

## Checks

```bash
npm run lint
npm run build
```

## Deploy

The demo is hosted at **[app-callpulse.vercel.app](https://app-callpulse.vercel.app/)**. For your own Vercel deployment, import this directory as a Next.js project and configure server-side environment variables in the project settings.

Live analysis and model-backed script generation can incur API costs. Protect those routes before exposing a deployment to untrusted users, and use fictional call data in demos.
