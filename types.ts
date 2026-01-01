export type QuestionType = 'MCQ' | 'WRITING';

export interface Question {
  id: number;
  type: QuestionType;
  question: string;
  // MCQ specific
  options?: string[];
  correctAnswer?: number; // Index 0-3
  explanation?: string;
  // Writing specific
  modelAnswer?: string;
}

export enum AppStatus {
  IDLE = 'IDLE',
  GENERATING = 'GENERATING',
  READY = 'READY',
  TAKING_EXAM = 'TAKING_EXAM',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export interface QuizState {
  questions: Question[];
  userAnswers: Record<number, string | number>; // questionId -> selectedOptionIndex (number) or text answer (string)
  currentQuestionIndex: number;
  score: number;
  timeStarted: number;
  timeEnded: number;
}
