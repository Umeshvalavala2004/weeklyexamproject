
export interface User {
  id: string;
  email: string;
  role: 'trainer' | 'intern';
  name: string;
  createdAt: Date;
}

export interface ExamSession {
  id: string;
  title: string;
  instructions: string;
  duration: number; // in minutes
  startTime: Date;
  endTime: Date;
  status: 'draft' | 'active' | 'completed';
  questionSets: QuestionSet[];
  createdBy: string;
  createdAt: Date;
}

export interface QuestionSet {
  id: string;
  name: string;
  fileUrl: string;
  fileName: string;
  uploadedAt: Date;
}

export interface InternSession {
  id: string;
  examId: string;
  internId: string;
  assignedQuestionSet: string;
  startedAt: Date;
  answers: {
    theory: string;
    code: string;
    lastSaved: Date;
  };
  status: 'not_started' | 'in_progress' | 'submitted' | 'auto_submitted';
  fullscreenWarnings: number;
  submittedAt?: Date;
}

export interface AntiCheatEvent {
  id: string;
  internId: string;
  examId: string;
  type: 'fullscreen_exit' | 'copy_attempt' | 'paste_attempt' | 'context_menu' | 'tab_switch';
  timestamp: Date;
  details?: string;
}
