export interface SetRecord {
  reps: number;
  weightKg: number;
}

export interface ExerciseRecord {
  name: string;
  sets: number;
  totalVolumeKg: number;
  setDetails: SetRecord[];
}

export interface HevyData {
  totalVolumeKg: number;
  exerciseCount: number;
  totalSets: number;
  workoutTitle?: string;
  workoutDate?: string;
  exercises: ExerciseRecord[];
}

const SET_LINE = /^set\s+\d+:\s*([\d.]+)\s*kg\s*x\s*(\d+)/i;
const SET_LINE_LBS = /^set\s+\d+:\s*([\d.]+)\s*lbs?\s*x\s*(\d+)/i;
const DATE_LINE = /^(monday|tuesday|wednesday|thursday|friday|saturday|sunday),/i;

function looksLikeExerciseName(line: string): boolean {
  if (SET_LINE.test(line) || SET_LINE_LBS.test(line)) return false;
  if (DATE_LINE.test(line)) return false;
  if (/^\d/.test(line)) return false;
  if (line.length < 2) return false;
  return true;
}

export function parseHevyText(text: string): HevyData {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);

  const exercises: ExerciseRecord[] = [];
  let workoutTitle: string | undefined;
  let workoutDate: string | undefined;
  let currentExercise: ExerciseRecord | null = null;
  let headerDone = false;

  for (const line of lines) {
    // Parse set line: "Set 1: 20 kg x 8"
    const setMatchKg = SET_LINE.exec(line);
    if (setMatchKg) {
      headerDone = true;
      if (currentExercise) {
        const weightKg = parseFloat(setMatchKg[1]);
        const reps = parseInt(setMatchKg[2], 10);
        currentExercise.setDetails.push({ weightKg, reps });
        currentExercise.sets += 1;
        currentExercise.totalVolumeKg += weightKg * reps;
      }
      continue;
    }

    const setMatchLbs = SET_LINE_LBS.exec(line);
    if (setMatchLbs) {
      headerDone = true;
      if (currentExercise) {
        const weightKg = parseFloat(setMatchLbs[1]) * 0.453592;
        const reps = parseInt(setMatchLbs[2], 10);
        currentExercise.setDetails.push({ weightKg: Math.round(weightKg * 10) / 10, reps });
        currentExercise.sets += 1;
        currentExercise.totalVolumeKg += weightKg * reps;
      }
      continue;
    }

    // Date line
    if (DATE_LINE.test(line) && !headerDone) {
      workoutDate = line;
      continue;
    }

    // First non-date, non-set line is workout title if we haven't started yet
    if (!headerDone && !workoutTitle && !DATE_LINE.test(line)) {
      // Strip emoji from title
      workoutTitle = line.replace(/\p{Emoji}/gu, '').trim();
      continue;
    }

    // Exercise name line
    if (looksLikeExerciseName(line)) {
      headerDone = true;
      if (currentExercise) {
        exercises.push(currentExercise);
      }
      currentExercise = {
        name: line,
        sets: 0,
        totalVolumeKg: 0,
        setDetails: [],
      };
    }
  }

  if (currentExercise) {
    exercises.push(currentExercise);
  }

  const totalSets = exercises.reduce((acc, ex) => acc + ex.sets, 0);
  const totalVolumeKg = Math.round(exercises.reduce((acc, ex) => acc + ex.totalVolumeKg, 0));

  return {
    totalVolumeKg,
    exerciseCount: exercises.length,
    totalSets,
    workoutTitle,
    workoutDate,
    exercises,
  };
}
