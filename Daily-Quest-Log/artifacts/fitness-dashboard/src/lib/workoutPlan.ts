export interface Exercise {
  name: string;
  muscleGroup: string;
  defaultSets: number;
  repRange: [number, number];
  progressionKg: number;
  isLowerBody: boolean;
  notes?: string;
}

export interface RunTarget {
  distanceKm: number;
  paceMinPerKm: [number, number];
  durationMinutes: number;
  effortLabel: string;
  description: string;
}

export const GYM_PLANS: Record<'Push' | 'Pull' | 'Legs', Exercise[]> = {
  Push: [
    { name: 'Bench Press',       muscleGroup: 'Chest',        defaultSets: 4, repRange: [6, 10],  progressionKg: 2.5, isLowerBody: false, notes: 'Full ROM, elbows ~75°' },
    { name: 'Overhead Press',    muscleGroup: 'Shoulders',    defaultSets: 3, repRange: [8, 12],  progressionKg: 2.5, isLowerBody: false, notes: 'Brace core, no back arch' },
    { name: 'Incline DB Press',  muscleGroup: 'Upper Chest',  defaultSets: 3, repRange: [10, 14], progressionKg: 2.5, isLowerBody: false, notes: '30–45° incline' },
    { name: 'Lateral Raises',    muscleGroup: 'Side Delts',   defaultSets: 4, repRange: [12, 16], progressionKg: 2.5, isLowerBody: false, notes: 'Slight elbow bend, controlled descent' },
    { name: 'Tricep Pushdown',   muscleGroup: 'Triceps',      defaultSets: 3, repRange: [12, 16], progressionKg: 2.5, isLowerBody: false, notes: 'Pin elbows to sides' },
  ],
  Pull: [
    { name: 'Pull-ups',          muscleGroup: 'Lats / Biceps', defaultSets: 4, repRange: [5, 10],  progressionKg: 2.5, isLowerBody: false, notes: 'Full hang at bottom, chin over bar' },
    { name: 'Barbell Row',       muscleGroup: 'Back',          defaultSets: 4, repRange: [6, 10],  progressionKg: 2.5, isLowerBody: false, notes: 'Hinge 45°, pull to lower chest' },
    { name: 'Cable Row',         muscleGroup: 'Mid Back',      defaultSets: 3, repRange: [10, 14], progressionKg: 2.5, isLowerBody: false, notes: 'Squeeze scapula at peak' },
    { name: 'Face Pulls',        muscleGroup: 'Rear Delts',    defaultSets: 3, repRange: [15, 20], progressionKg: 2.5, isLowerBody: false, notes: 'Pull to forehead, external rotate' },
    { name: 'Bicep Curls',       muscleGroup: 'Biceps',        defaultSets: 3, repRange: [10, 14], progressionKg: 2.5, isLowerBody: false, notes: 'No swinging, supinate at top' },
  ],
  Legs: [
    { name: 'Squat',             muscleGroup: 'Quads / Glutes', defaultSets: 4, repRange: [5, 8],   progressionKg: 5,   isLowerBody: true, notes: 'Depth at parallel or below' },
    { name: 'Romanian Deadlift', muscleGroup: 'Hamstrings',     defaultSets: 3, repRange: [8, 10],  progressionKg: 5,   isLowerBody: true, notes: 'Push hips back, soft knees' },
    { name: 'Leg Press',         muscleGroup: 'Quads',          defaultSets: 3, repRange: [10, 14], progressionKg: 5,   isLowerBody: true, notes: 'Feet hip-width, full depth' },
    { name: 'Leg Curl',          muscleGroup: 'Hamstrings',     defaultSets: 3, repRange: [12, 15], progressionKg: 2.5, isLowerBody: true, notes: 'Slow eccentric, 3 count' },
    { name: 'Calf Raises',       muscleGroup: 'Calves',         defaultSets: 4, repRange: [15, 20], progressionKg: 5,   isLowerBody: true, notes: 'Full stretch at bottom' },
  ],
};

export const RUN_TARGETS: Record<string, RunTarget> = {
  'Morning Run': {
    distanceKm: 5, paceMinPerKm: [5.5, 6.5], durationMinutes: 30,
    effortLabel: 'Aerobic', description: 'Comfortable effort. Conversational pace. Keep HR below 75% max.',
  },
  '5km Recovery Run': {
    distanceKm: 5, paceMinPerKm: [6.0, 7.0], durationMinutes: 35,
    effortLabel: 'Recovery', description: 'Very easy. Heart rate below 65% max. Fully relaxed form.',
  },
  'Easy Run': {
    distanceKm: 8, paceMinPerKm: [5.5, 6.5], durationMinutes: 50,
    effortLabel: 'Aerobic Base', description: 'Steady aerobic base work. Should be able to speak full sentences.',
  },
  'Long Run': {
    distanceKm: 16, paceMinPerKm: [6.0, 7.0], durationMinutes: 100,
    effortLabel: 'Endurance', description: 'Long slow distance. Build your base. Take a gel or fuel at 45min mark.',
  },
};

export function getDayTypeFromTask(taskName: string): 'Push' | 'Pull' | 'Legs' | null {
  const n = taskName.toLowerCase();
  if (n.includes('push')) return 'Push';
  if (n.includes('pull')) return 'Pull';
  if (n.includes('leg'))  return 'Legs';
  return null;
}

export function getRunTargetFromTask(taskName: string): RunTarget | null {
  return RUN_TARGETS[taskName] ?? null;
}

export interface WorkingSet {
  label: string;
  weightKg: number;
  reps: string;
  type: 'warmup' | 'work';
}

export function buildSetPrescription(
  exercise: Exercise,
  baselineWeightKg: number | null,
): WorkingSet[] {
  if (!baselineWeightKg || baselineWeightKg <= 0) {
    return [
      { label: 'Work', weightKg: 0, reps: `${exercise.repRange[0]}–${exercise.repRange[1]}`, type: 'work' },
    ];
  }

  const warmup1 = Math.round((baselineWeightKg * 0.5) / 2.5) * 2.5;
  const warmup2 = Math.round((baselineWeightKg * 0.7) / 2.5) * 2.5;

  const sets: WorkingSet[] = [
    { label: 'Warmup 1', weightKg: warmup1, reps: '8',   type: 'warmup' },
    { label: 'Warmup 2', weightKg: warmup2, reps: '5',   type: 'warmup' },
  ];

  for (let i = 1; i <= exercise.defaultSets; i++) {
    sets.push({
      label: `Set ${i}`,
      weightKg: baselineWeightKg,
      reps: `${exercise.repRange[0]}–${exercise.repRange[1]}`,
      type: 'work',
    });
  }

  return sets;
}

export function nextSessionTarget(exercise: Exercise, baselineWeightKg: number | null): number | null {
  if (!baselineWeightKg || baselineWeightKg <= 0) return null;
  return baselineWeightKg + exercise.progressionKg;
}

export function formatPace(minPerKm: number): string {
  const min = Math.floor(minPerKm);
  const sec = Math.round((minPerKm - min) * 60);
  return `${min}:${sec.toString().padStart(2, '0')}`;
}
