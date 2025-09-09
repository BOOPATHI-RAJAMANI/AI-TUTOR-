export interface LearningStep {
  id: string;
  title: string;
  content: string;
  completed: boolean;
}

export interface LearningTopic {
  id: string;
  title: string;
  steps: LearningStep[];
  currentStep: number;
  completed: boolean;
}

export type Mode = 'explain' | 'doubt';