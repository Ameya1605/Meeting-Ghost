# Phase 9 Plan: Post-Meeting Recap

Generate high-quality meeting summaries and recaps using Gemini to provide a clear overview of meeting outcomes.

## User Acceptance Criteria
- [ ] Backend can generate a full Markdown recap of a session.
- [ ] Recaps are stored in the database for future retrieval.
- [ ] Extension UI allows viewing and copying the recap.
- [ ] The recap includes a summary, decisions, and action items.

## Tasks

### 1. Backend Logic (Recap Generation)
- [ ] Add `recap` field to `Meeting` model in `database.py`.
- [ ] Implement `RECAP_PROMPT` in `analysis.py`.
- [ ] Update `trigger_gemini_analysis` in `main.py` to also generate and save a recap.
- [ ] Add `GET /session/{id}/recap` endpoint.

### 2. Extension UI (Recap View)
- [ ] Create a `RecapView` component or modal.
- [ ] Add "View Recap" button to the session card in History.
- [ ] Implement Markdown rendering (or simple pre-wrap) for the recap text.
- [ ] Add "Copy Recap" functionality.

### 3. Verification
- [ ] Complete a test meeting.
- [ ] Click "View Recap" and verify the content is high-quality and structured correctly.
- [ ] Verify copying to clipboard works.

## Verification
- **Success Condition:** A detailed Markdown recap is generated and displayed in the extension for a completed session.
