# Phase 5 Plan: Session Persistence & History

Implement persistent storage and a history view to turn the "Meeting Ghost" from a real-time monitor into a valuable archive.

## User Acceptance Criteria
- [ ] Backend creates a `meetings.db` SQLite database on startup.
- [ ] Transcripts are successfully written to the database in real-time or at session end.
- [ ] New `/history` API endpoint returns a list of past sessions.
- [ ] Extension UI features a "History" toggle/tab.
- [ ] Clicking a history item displays the full past transcript.

## Tasks

### 1. Database Layer (Backend)
- [ ] Add `sqlalchemy` and `aiosqlite` to `pyproject.toml`.
- [ ] Create `backend/database.py` with SQLAlchemy models and async session management.
- [ ] Initialize database on startup in `main.py`.

### 2. persistence Logic (Backend)
- [ ] Update `main.py` to save `session_start` and `session_end` events to DB.
- [ ] Modify the transcription handler to insert finalized segments into the `transcripts` table.

### 3. History API (Backend)
- [ ] Implement `GET /history` to fetch sessions (ordered by date).
- [ ] Implement `GET /history/{session_id}` to fetch full transcripts.

### 4. History UI (Extension)
- [ ] Create `extension/src/components/HistoryView.tsx` (using Ghostly glassmorphism).
- [ ] Add a "History" toggle to the header in `App.tsx`.
- [ ] Implement state management to switch between "Live" and "History" modes.

### 5. Verification
- [ ] Start a session, speak, stop session.
- [ ] Refresh extension/popup.
- [ ] Navigate to History and verify the session appears with the correct text.

## Verification
- **Success Condition:** A meeting can be recorded and its transcript retrieved from the History view after the popup is closed and reopened.
