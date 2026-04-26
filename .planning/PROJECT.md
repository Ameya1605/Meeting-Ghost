# Project: Meeting Ghost

A real-time AI meeting companion designed to capture audio from browser tabs (Google Meet, Zoom, Teams), transcribe it live, and extract action items, decisions, and summaries using Gemini.

## Core Identity
- **Vision**: To be the silent, invisible partner in every meeting, ensuring nothing gets forgotten.
- **Brand**: Ghostly, clean, authoritative but unobtrusive. Lavender/Indigo accents on dark-mode glassmorphism.
- **Core Value**: Turning spoken words into structured commitments.

## Technical Foundation
- **Frontend**: React (TypeScript) + Vite for the Chrome Extension.
- **Backend**: FastAPI (Python) for processing.
- **Transcription**: Deepgram (Nova-2 model).
- **Analysis**: Google Gemini (Flash/Pro).
- **Architecture**: Monorepo using `pnpm` and `turbo`.

## Scope
- Real-time tab audio capture.
- Live transcription with speaker diarization.
- Multi-meeting management.
- Action item extraction & Task sync.
- Post-meeting email generation.
