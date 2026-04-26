# Phase 6 Plan: Gemini Analysis Loop

Implement real-time and post-session intelligence using Gemini 2.0 Flash to extract action items, decisions, and summaries from transcripts.

## User Acceptance Criteria
- [ ] Backend makes successful calls to Gemini API using transcript data.
- [ ] Action items are identified and stored in a new `action_items` table.
- [ ] Extension UI shows a list of "AI Insights" for the current session.
- [ ] Insights are persisted and viewable in the session history.
- [ ] A "Sparkle" icon indicates when the AI is processing the latest audio.

## Tasks

### 1. Backend Infrastructure
- [ ] Add `google-generativeai` to `backend/pyproject.toml`.
- [ ] Create `backend/analysis.py` with `AnalysisEngine` class.
- [ ] Implement robust prompt for action item and commitment extraction.
- [ ] Update `backend/database.py` with `ActionItem` model (linked to `meetings`).
- [ ] Run DB migration (automatic via `init_db`).

### 2. Analysis Integration
- [ ] Update `backend/main.py` to trigger periodic analysis during active sessions.
- [ ] Implement a "Summary" trigger when the session ends.
- [ ] Broadcast analysis results to the extension via the Events WebSocket.

### 3. Extension UI (Insights Pane)
- [ ] Create `extension/src/components/InsightsPanel.tsx`.
- [ ] Add the panel to `App.tsx` (right-side or bottom glassmorphic overlay).
- [ ] Implement state to display real-time detected items with "new" highlights.

### 4. Verification
- [ ] Record a 60-second "mock meeting" where I say: "I will finish the report by Monday and John needs to email Sarah."
- [ ] Verify both items appear in the "AI Insights" panel.
- [ ] Close and reopen the extension to ensure they are persisted.

## Verification
- **Success Condition:** At least one correctly extracted action item (Task/Owner) is displayed in the UI after a test session.
