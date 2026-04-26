# Phase 5 Context: Session Persistence & History

## Vision
The objective of this phase is to ensure that meeting transcripts and summaries are persisted across restarts and accessible through a history view in the extension.

## User Requirements
- Transcripts should be saved automatically at the end of a session.
- Users should be able to view a list of previous sessions.
- Each past session should show the final transcript and key metadata (date, duration).

## Technical Strategy
- **Database:** Use SQLite with SQLAlchemy in the backend for reliable, local persistence.
- **Storage Schema:**
    - `sessions` table: `id` (UUID), `title`, `started_at`, `ended_at`, `status`.
    - `transcripts` table: `id`, `session_id`, `speaker`, `text`, `timestamp`.
- **API Endpoints:**
    - `GET /sessions`: List past sessions.
    - `GET /sessions/{id}`: Get full transcript of a specific session.
- **Frontend:**
    - Add a "History" view to the extension popup.
    - Implement a simple list view with the ability to click and see details.

## Constraints
- Must match the existing "Ghostly" dark-mode glassmorphism design system.
- Minimize project footprint (no complex external DBs for now).
- Keep real-time performance priority (DB writes should be async/non-blocking).
