# Phase 7 Plan: Speaker Diarization

Enable speaker detection to attribute transcript segments and action items to specific individuals.

## User Acceptance Criteria
- [ ] Deepgram streaming captures speaker IDs.
- [ ] Transcript segments in the database include the speaker ID.
- [ ] Extension UI displays speaker identifiers (e.g., "S1") next to text.
- [ ] History view correctly displays speaker attribution.

## Tasks

### 1. Backend Integration (Deepgram)
- [ ] Update `Deepgram` options in `main.py` to include `diarize: True`.
- [ ] Modify `on_message` handler to extract `speaker` from the first channel alternative.
- [ ] Update the `Transcript` model population in `on_message` to include the `speaker`.

### 2. Extension UI (Transcript Display)
- [ ] Update `TranscriptSegment` interface in `App.tsx` to include `speaker`.
- [ ] Modify the live transcript rendering to show speaker bubbles or prefixes.
- [ ] Update the history transcript view to display speaker labels.

### 3. Verification
- [ ] Run a test with two distinct voices (or mock audio) and verify "Speaker 0" and "Speaker 1" appear.
- [ ] Verify that history items show who said what.

## Verification
- **Success Condition:** Transcript view shows distinct prefixes (e.g., "[S0]") for different speakers.
