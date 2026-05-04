import { DayLog } from '../hooks/useAppState';

export function generateAdvice(log: DayLog): string {
  if (log.hevyData) {
    const hasLegs = log.hevyData.exercises.some(ex => 
      ex.name.toLowerCase().includes('squat') || 
      ex.name.toLowerCase().includes('leg') ||
      ex.name.toLowerCase().includes('deadlift')
    );
    if (hasLegs) {
      return "> SYNC ADVICE: Heavy lower body load detected. Low-impact recovery recommended — easy 20min walk or swim. Avoid loaded lower body tomorrow.";
    }
  }

  if (log.runData && log.runData.distanceKm > 10) {
    return "> SYNC ADVICE: Long run volume logged. Rest or gentle upper body mobility recommended. Avoid high-intensity intervals tomorrow.";
  }

  const hasPush = log.tasks.some(t => t.completed && t.name.toLowerCase().includes('push'));
  if (hasPush) {
    return "> SYNC ADVICE: Push day completed. Pull day tomorrow is optimal — prioritize back and bicep focus.";
  }

  const hasPull = log.tasks.some(t => t.completed && t.name.toLowerCase().includes('pull'));
  if (hasPull) {
    return "> SYNC ADVICE: Pull day completed. Leg day or push day tomorrow is optimal to allow back recovery.";
  }

  const allRest = log.tasks.every(t => t.type === 'rest' && t.completed);
  if (allRest) {
    return "> SYNC ADVICE: Rest day logged. System recovered. Ready for a quality session — prioritize compound movements.";
  }

  return "> SYNC ADVICE: Solid session logged. Aim for 7-8h sleep for optimal CNS recovery.";
}
