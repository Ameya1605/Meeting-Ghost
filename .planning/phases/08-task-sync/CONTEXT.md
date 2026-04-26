# Context: External Task Sync (Phase 8)

The goal of this phase is to make action items actionable by syncing them to external productivity tools, starting with Slack.

## Vision
When a meeting ends and Gemini extracts tasks, the user should be able to click "Sync to Slack" to send them to a dedicated channel.

## Strategy
1.  **Slack Integration**: Use Slack Incoming Webhooks for a simple, zero-config-required export path.
2.  **Generic Sync Endpoint**: Create a `/session/{id}/sync` endpoint that takes a target (e.g., "slack") and pushes the data.
3.  **UI Feedback**:
    *   "Sync to Slack" button in the Insights panel.
    *   Loading state and "Success" toast/indicator.
4.  **Extensibility**: Design the sync logic to eventually support Notion and Jira.

## Technical Considerations
*   Need to handle cases where the Webhook URL is missing.
*   Ensure we format the Slack message nicely using Block Kit.

## Open Questions
*   Should we auto-sync on session end? (Maybe keep it manual for now to avoid spam).
