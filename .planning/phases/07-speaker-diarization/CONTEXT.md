# Context: Speaker Diarization (Phase 7)

The goal of this phase is to attribute speech to specific speakers, making the transcript and AI insights much more useful by identifying *who* said *what*.

## Vision
We want the transcript to look like a script:
*   **Speaker 0**: Hello everyone.
*   **Speaker 1**: Hi there.

## Strategy
1.  **Deepgram Diarization**: Enable the `diarize` flag in the Deepgram Live options.
2.  **Metadata Capture**: Capture the `speaker` property from the Deepgram response.
3.  **UI Representation**:
    *   Add "S0", "S1" or colored initials next to transcript segments.
    *   Eventually allow naming speakers (though that might be Phase 8+).
4.  **Persistence**: Save the speaker ID in the `transcripts` table.

## Technical Considerations
*   Diarization in streaming can sometimes lead to speaker ID shifts if not handled carefully, but Deepgram's `nova-2` is generally stable.
*   Need to update the Redux/State in the frontend to handle speaker changes.

## Open Questions
*   Should we attempt to name speakers manually in this phase? (Maybe keep it simple with "Speaker N" for now).
