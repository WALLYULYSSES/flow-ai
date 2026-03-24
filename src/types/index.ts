export interface FocusSession {
  id: string;
  user_id: string;
  goal: string;
  planned_duration: number;
  actual_duration: number;
  start_time: string;
  end_time: string;
  distraction_count: number;
  distraction_timestamps: number[];
  completed: boolean;
  day_of_week: number;
  hour: number;
}

export interface UserProfile {
  id: string;
  email: string;
  morning_person: boolean;
  default_duration: number;
  task_types: string[];
  created_at: string;
}

export interface AIRecommendation {
  time_recommendation: string;
  duration_recommendation: number;
  reasoning: string;
  tip: string;
}

export interface TimerState {
  isRunning: boolean;
  isPaused: boolean;
  timeRemaining: number;
  goal: string;
  sessionId: string | null;
}
