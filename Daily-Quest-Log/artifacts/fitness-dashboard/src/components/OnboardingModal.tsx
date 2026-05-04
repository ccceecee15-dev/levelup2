import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, Dumbbell, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GYM_PLANS, Exercise } from '../lib/workoutPlan';
import { ExerciseBaseline } from '../hooks/useAppState';

interface OnboardingModalProps {
  onComplete: (baselines: Record<string, ExerciseBaseline>) => void;
}

type DayKey = 'Push' | 'Pull' | 'Legs';
const DAY_KEYS: DayKey[] = ['Push', 'Pull', 'Legs'];
const DAY_LABELS: Record<DayKey, string> = { Push: 'Push Day', Pull: 'Pull Day', Legs: 'Leg Day' };

function ExerciseInput({
  exercise,
  value,
  onChange,
}: {
  exercise: Exercise;
  value: ExerciseBaseline | undefined;
  onChange: (v: ExerciseBaseline) => void;
}) {
  const weight = value?.weightKg ?? '';
  const reps = value?.reps ?? exercise.repRange[1];

  return (
    <div className="flex flex-col gap-1 p-3 border border-border rounded bg-secondary/20" data-testid={`onboarding-exercise-${exercise.name.replace(/\s+/g, '-').toLowerCase()}`}>
      <div className="flex items-center justify-between">
        <div>
          <span className="font-bold text-sm uppercase tracking-wide">{exercise.name}</span>
          <span className="ml-2 text-xs text-muted-foreground">{exercise.muscleGroup}</span>
        </div>
        <span className="text-xs text-muted-foreground opacity-50">{exercise.repRange[0]}–{exercise.repRange[1]} reps</span>
      </div>
      <div className="flex items-center gap-3 mt-1">
        <div className="flex items-center gap-1 flex-1">
          <input
            type="number"
            min={0}
            step={2.5}
            placeholder="Weight"
            value={weight}
            onChange={e => onChange({ weightKg: parseFloat(e.target.value) || 0, reps, lastUpdated: new Date().toISOString() })}
            className="w-full bg-background border border-border rounded px-2 py-1 text-sm font-mono focus:outline-none focus:border-primary"
            data-testid={`input-weight-${exercise.name.replace(/\s+/g, '-').toLowerCase()}`}
          />
          <span className="text-xs text-muted-foreground">kg</span>
        </div>
        <span className="text-xs text-muted-foreground">×</span>
        <div className="flex items-center gap-1">
          <input
            type="number"
            min={1}
            max={30}
            placeholder="Reps"
            value={reps}
            onChange={e => onChange({ weightKg: parseFloat(weight as string) || 0, reps: parseInt(e.target.value) || exercise.repRange[1], lastUpdated: new Date().toISOString() })}
            className="w-16 bg-background border border-border rounded px-2 py-1 text-sm font-mono focus:outline-none focus:border-primary"
            data-testid={`input-reps-${exercise.name.replace(/\s+/g, '-').toLowerCase()}`}
          />
          <span className="text-xs text-muted-foreground">reps</span>
        </div>
      </div>
      {!weight && (
        <p className="text-xs text-muted-foreground/60 italic mt-0.5">Leave blank to skip — you can fill in later</p>
      )}
    </div>
  );
}

export default function OnboardingModal({ onComplete }: OnboardingModalProps) {
  const [step, setStep] = useState<'intro' | DayKey | 'done'>('intro');
  const [baselines, setBaselines] = useState<Record<string, ExerciseBaseline>>({});

  const currentDayIndex = DAY_KEYS.indexOf(step as DayKey);
  const isLastDay = currentDayIndex === DAY_KEYS.length - 1;

  const handleNext = () => {
    if (step === 'intro') { setStep('Push'); return; }
    if (isLastDay) { setStep('done'); return; }
    setStep(DAY_KEYS[currentDayIndex + 1]);
  };

  const handleBack = () => {
    if (step === 'Push') { setStep('intro'); return; }
    if (currentDayIndex > 0) setStep(DAY_KEYS[currentDayIndex - 1]);
  };

  const updateBaseline = (exerciseName: string, val: ExerciseBaseline) => {
    setBaselines(prev => ({ ...prev, [exerciseName]: val }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-card border border-border rounded-md w-full max-w-lg max-h-[90vh] overflow-y-auto flex flex-col"
      >
        {/* Header */}
        <div className="p-5 border-b border-border flex items-center gap-3">
          <Dumbbell className="w-5 h-5 text-primary" />
          <div>
            <h2 className="font-bold uppercase tracking-tight text-base">Initial Setup</h2>
            <p className="text-xs text-muted-foreground">Enter your current working weights — we'll calculate your sessions from these</p>
          </div>
        </div>

        {/* Progress dots */}
        {step !== 'intro' && step !== 'done' && (
          <div className="flex gap-2 px-5 pt-4">
            {DAY_KEYS.map((k, i) => (
              <div
                key={k}
                className={`h-1 flex-1 rounded-full transition-colors ${i <= currentDayIndex ? 'bg-primary' : 'bg-border'}`}
              />
            ))}
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* Intro */}
          {step === 'intro' && (
            <motion.div key="intro" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="p-5 flex flex-col gap-4">
              <p className="text-sm text-muted-foreground leading-relaxed">
                Tell us what you can currently lift for your main exercises. We'll use this to prescribe your working weights, warmup sets, and progressive overload targets.
              </p>
              <ul className="text-xs text-muted-foreground space-y-1 border border-border/50 rounded p-3 bg-secondary/20">
                <li>— Enter your <strong>current working weight</strong> (the weight you can complete all reps with)</li>
                <li>— Leave blank for exercises you don't do or don't know yet</li>
                <li>— You can update these anytime from the workout plan</li>
              </ul>
              <Button onClick={handleNext} className="self-end uppercase tracking-widest text-xs font-bold" data-testid="button-onboarding-start">
                Begin Setup <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </motion.div>
          )}

          {/* Day pages */}
          {DAY_KEYS.includes(step as DayKey) && (
            <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="p-5 flex flex-col gap-3">
              <h3 className="font-bold uppercase tracking-widest text-sm text-primary mb-1">{DAY_LABELS[step as DayKey]}</h3>
              {GYM_PLANS[step as DayKey].map(ex => (
                <ExerciseInput
                  key={ex.name}
                  exercise={ex}
                  value={baselines[ex.name]}
                  onChange={val => updateBaseline(ex.name, val)}
                />
              ))}
              <div className="flex justify-between mt-3">
                <Button variant="outline" onClick={handleBack} size="sm" className="uppercase text-xs tracking-widest" data-testid="button-onboarding-back">
                  <ChevronLeft className="w-4 h-4 mr-1" /> Back
                </Button>
                <Button onClick={handleNext} size="sm" className="uppercase text-xs tracking-widest font-bold" data-testid="button-onboarding-next">
                  {isLastDay ? 'Finish' : 'Next'} <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </motion.div>
          )}

          {/* Done */}
          {step === 'done' && (
            <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-5 flex flex-col items-center gap-4 py-10 text-center">
              <CheckCircle2 className="w-10 h-10 text-[var(--color-success)]" />
              <h3 className="font-bold uppercase tracking-tight text-lg">Profile Saved</h3>
              <p className="text-sm text-muted-foreground max-w-xs">
                Your baselines are locked in. Daily workout plans will now show prescribed weights, warmup sets, and next-session targets.
              </p>
              <Button onClick={() => onComplete(baselines)} className="uppercase tracking-widest text-xs font-bold mt-2" data-testid="button-onboarding-complete">
                Launch Dashboard
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
