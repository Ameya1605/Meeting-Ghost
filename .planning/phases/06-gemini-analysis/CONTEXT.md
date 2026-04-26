# Context: Gemini Analysis Loop (Phase 6)

The goal of this phase is to turn the "Meeting Ghost" from a passive transcriber into an active assistant that can detect action items, commitments, and key takeaways in real-time.

## Vision
As the transcript flows in, we should periodically send chunks (or the full session context) to Gemini to identify structured information.

## Strategy
1.  **AI Engine**: Use Gemini 2.0 Flash for its speed and context window.
2.  **Extraction Logic**:
    *   Periodic scans (every 30-60 seconds or every N words).
    *   Identify: Action Items (What, Who, When), Decisions, and Questions.
3.  **UI Feedback**:
    *   A new "Intelligence" or "Action Items" pane in the extension.
    *   Real-time notifications/badges when a new action item is detected.
4.  **Backend Integration**:
    *   New database table `analysis_results` linked to `meetings`.
    *   Background worker task to prevent blocking the transcription stream.

## Technical Considerations
*   **Google AI SDK**: Need to add `google-generativeai` to the backend.
*   **Prompting**: Needs to be robust to handle conversational noise.
*   **Latency**: Must be asynchronous.

## Open Questions
*   How aggressive should the detection be? (High recall vs. High precision)
*   Should we allow the user to manually edit/confirm detected items?
