export interface Speaker {
  id: string; // e.g. "speaker_0"
  name: string;
}

export interface TranscriptSegment {
  speakerId: string;
  name: string;
  timestamp: string; // ISO or relative
  text: string;
  isInterim: boolean;
}

export interface ActionItem {
  id: string;
  task: string;
  owner: string;
  due_date: string | null;
  priority: 'high' | 'medium' | 'low';
  context: string;
}

export interface Decision {
  decision: string;
  rationale: string;
  made_by: string;
}

export interface MeetingSummary {
  action_items: ActionItem[];
  decisions: Decision[];
  open_questions: { question: string; raised_by: string }[];
  key_topics: string[];
  sentiment: 'positive' | 'neutral' | 'tense';
  summary_so_far: string;
}
