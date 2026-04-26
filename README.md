# 👻 Meeting Ghost

**Meeting Ghost** is a premium, real-time AI meeting companion built as a Chrome Extension. It captures meeting audio, transcribes it with speaker attributes, and uses Gemini 2.0 Flash to extract live action items and generate executive recaps.

![Meeting Ghost Alpha](https://img.shields.io/badge/Status-Alpha-ghost)
![Aesthetics](https://img.shields.io/badge/Aesthetics-Glassmorphic-purple)
![Intelligence](https://img.shields.io/badge/AI-Gemini_2.0_Flash-blue)

## ✨ Features

- **Real-time Transcription**: Powered by Deepgram Nova-2 with low latency.
- **Modern Audio Engine**: Uses `AudioWorkletNode` for high-performance audio capture on a dedicated thread.
- **Speaker Diarization**: Attributes speech to specific individuals (S0, S1, etc.).
- **AI Action Items**: Automatically extracts commitments and assignments with priorities (High/Medium/Low).
- **Post-Meeting Recaps**: Generates executive-level Markdown summaries of every session.
- **Slack Integration**: One-click sync of action items to your Slack workspace.
- **Session History**: Persistent SQLite storage to browse and recap past meetings.
- **Neural Glassmorphic UI**: Stunning design with a dynamic "Meeting Pulse" visualizer.

## 🚀 Getting Started

### Prerequisites

- **Python 3.10+** (Backend)
- **Node.js 18+** & **pnpm** (Monorepo management)
- **Deepgram API Key**
- **Gemini (Google AI) API Key**

### 1. Installation

From the root directory:
```bash
pnpm install
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate # Windows
pip install -r requirements.txt
```

Create a `.env` file in the `backend/` directory:
```env
DEEPGRAM_API_KEY=your_deepgram_key
GEMINI_API_KEY=your_gemini_key
SLACK_WEBHOOK_URL=your_slack_webhook_optional
DATABASE_URL=sqlite+aiosqlite:///./meetings.db
```

Start the server:
```bash
uvicorn main:app --reload
```

### 3. Extension Setup & Loading

Build the extension:
```bash
# In the root directory
pnpm build
```

1. Open Chrome and navigate to `chrome://extensions/`.
2. Enable **Developer mode** (top right).
3. Click **Load unpacked**.
4. Select the `extension/dist` folder.

## 🛠️ Architecture

- **Engine**: Chrome Offscreen Document + `AudioWorkletNode`.
- **Frontend**: React + Vite + Vanilla CSS (Glassmorphism).
- **Backend**: FastAPI + WebSockets + SQLAlchemy.
- **Intelligence**: `google-genai` SDK + Gemini 2.0 Flash.

## 🪦 The Ghost Vision

Meeting Ghost handles the "boring" parts of meetings—note-taking and follow-ups—so you can stay present. It's designed to be a silent participant that provides instant intelligence.

---
*Built with ❤️ by Antigravity*
