export type TabId =
  | "game"
  | "encyclopedia"
  | "assessment"
  | "filter"
  | "journal"
  | "jomo";

export interface Choice {
  text: string;
  style: "fomo" | "hesitant" | "jomo";
  feedback: {
    emotion: string;
    mechanism: string;
    takeaway: string;
  };
}

export interface Scenario {
  id: number;
  title: string;
  icon: string; // lucide icon key
  notification: string;
  description: string;
  choices: Choice[];
}

export interface JournalEntry {
  id: string;
  situation: string;
  emotion: string;
  behavior: string;
  trigger: string;
  createdAt: number;
}

export interface MailboxPost {
  id: string;
  situation: string;
  feelings: string;
  createdAt?: number;
  mine?: boolean;
}

export interface AssessmentRecord {
  id: string;
  date: number;
  scores: number[]; // 12 answers 1-5
}

export interface JomoDayRecord {
  day: number;
  done: boolean;
  answers: [string, string, string, string];
}
