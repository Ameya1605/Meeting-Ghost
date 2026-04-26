# Context: Post-Meeting Recap (Phase 9)

The goal of this phase is to provide a high-level executive summary of the meeting, perfect for sharing via email or chat.

## Vision
After the meeting is over, the user can click "Generate Recap" to get a beautifully formatted Markdown summary of the entire session.

## Strategy
1.  **AI Summary**: Use Gemini 2.0 Flash to generate a 3-part recap:
    *   Executive Summary (1-2 paragraphs).
    *   Key Decisions (Bulleted).
    *   Consolidated Action Items.
2.  **Recap API**: Create a `/session/{id}/recap` endpoint.
3.  **UI Feedback**:
    *   Add a "Recap" button to the session card in History.
    *   Display the recap in a readable, glassmorphic overlay/modal.
    *   "Copy to Clipboard" button for the recap text.

## Technical Considerations
*   Need to ensure the prompt is different from the "Action Item" prompt to avoid redundancy.
*   Formatting should be clean Markdown.

## Open Questions
*   Should we auto-generate the recap when the session ends? (Yes, if we want it to be "automatic").
