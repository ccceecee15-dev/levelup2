export const WORKOUT_SPLIT: Record<string, string[]> = {
  Mon: ['Push Day Workout', 'Morning Run'],
  Tue: ['5km Recovery Run'],
  Wed: ['Pull Day Workout'],
  Thu: ['Leg Day Workout', 'Easy Run'],
  Fri: ['Push Day Workout'],
  Sat: ['Long Run'],
  Sun: ['Rest / Mobility'],
};

type TaskType = 'run' | 'weightlifting' | 'rest';

export interface DailyTask {
  id: string;
  name: string;
  type: TaskType;
  completed: boolean;
  completedAt?: string;
}

export function getTasksForDay(date: Date): DailyTask[] {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dayName = days[date.getDay()];
  const taskNames = WORKOUT_SPLIT[dayName] || [];

  return taskNames.map((name, index) => {
    let type: TaskType = 'rest';
    if (name.toLowerCase().includes('run')) type = 'run';
    else if (name.toLowerCase().includes('workout')) type = 'weightlifting';

    return {
      id: `${dayName}-${index}-${Date.now()}`,
      name,
      type,
      completed: false,
    };
  });
}
