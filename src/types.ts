export type TabId =
  | "home"
  | "fomo"
  | "jomo"
  | "media"
  | "guide"
  | "evaluate"
  | "partners"
  // legacy ids kept for unused game/journal components still in repo
  | "game"
  | "encyclopedia"
  | "assessment"
  | "filter"
  | "journal";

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
  icon: string;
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
  scores: number[]; // answers 1-5 (20 questions)
}

export interface JomoDayRecord {
  day: number;
  done: boolean;
  answers: string[];
}

export interface JomoProfile {
  name: string;
  grade: string;
  school: string;
  social: string;
  goal: string;
}
