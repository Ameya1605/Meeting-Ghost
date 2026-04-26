# Phase 8 Plan: External Task Sync

Integrate Slack Webhooks to allow users to export detected action items to external workflow tools.

## User Acceptance Criteria
- [ ] Users can configure a `SLACK_WEBHOOK_URL` in the environment.
- [ ] New `/session/{id}/sync/slack` endpoint sends formatted action items to Slack.
- [ ] UI provides a "Sync to Slack" button in the Insights panel.
- [ ] Success/Failure feedback is shown to the user after syncing.

## Tasks

### 1. Backend Logic (Slack Sync)
- [ ] Add `SLACK_WEBHOOK_URL` support to `.env` and `main.py`.
- [ ] Implement `POST /session/{id}/sync/slack` in `main.py`.
- [ ] Create a Slack message formatter (using Block Kit style) to show tasks and meeting IDs.

### 2. Extension UI (Sync Controls)
- [ ] Add a "Sync" icon/button to the AI Insights header.
- [ ] Implement the API call to the new sync endpoint.
- [ ] Add a "Synced!" state or toast notification.

### 3. Verification
- [ ] Set a mock Slack webhook (or use a real one if provided).
- [ ] Trigger a sync for a session with action items.
- [ ] Verify the Slack notification appears with correct details.

## Verification
- **Success Condition:** A successful API call to the sync endpoint results in a logged "Sync Complete" and a message sent to the configured webhook.
