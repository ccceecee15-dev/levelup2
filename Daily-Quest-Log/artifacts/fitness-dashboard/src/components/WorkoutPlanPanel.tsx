import { useState } from 'react';
import { ChevronDown, ChevronUp, Zap, Edit2, Check, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GYM_PLANS, RUN_TARGETS, getDayTypeFromTask, getRunTargetFromTask,
  buildSetPrescription, nextSessionTarget, formatPace, Exercise,
} from '../lib/workoutPlan';
import { DailyTask } from '../lib/workoutSplit';
import { ExerciseBaseline } from '../hooks/useAppState';

interface WorkoutPlanPanelProps {
  tasks: DailyTask[];
  baselines: Record<string, ExerciseBaseline>;
  onUpdateBaseline: (name: string, val: ExerciseBaseline) => void;
}

function EditableWeight({
  exercise,
  baseline,
  onSave,
}: {
  exercise: Exercise;
  baseline: ExerciseBaseline | undefined;
  onSave: (val: ExerciseBaseline) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');

  const current = baseline?.weightKg ?? null;

  const startEdit = () => { setDraft(current !== null ? String(current) : ''); setEditing(true); };
  const cancel = () => setEditing(false);
  const save = () => {
    const w = parseFloat(draft);
    if (!isNaN(w) && w > 0) {
      onSave({ weightKg: w, reps: baseline?.reps ?? exercise.repRange[1], lastUpdated: new Date().toISOString() });
    }
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="flex items-center gap-1">
        <input
          autoFocus
          type="number"
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') save(); if (e.key === 'Escape') cancel(); }}
          className="w-16 bg-background border border-primary rounded px-1.5 py-0.5 text-xs font-mono focus:outline-none"
          data-testid={`edit-weight-${exercise.name.replace(/\s+/g, '-').toLowerCase()}`}
        />
        <span className="text-xs text-muted-foreground">kg</span>
        <button onClick={save} className="text-[var(--color-success)] hover:opacity-70" data-testid="btn-save-weight"><Check className="w-3 h-3" /></button>
        <button onClick={cancel} className="text-destructive hover:opacity-70"><X className="w-3 h-3" /></button>
      </div>
    );
  }

  return (
    <button onClick={startEdit} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground group" data-testid={`btn-edit-weight-${exercise.name.replace(/\s+/g, '-').toLowerCase()}`}>
      {current !== null ? (
        <span className="font-mono font-bold text-foreground">{current}kg</span>
      ) : (
        <span className="italic opacity-50">set weight</span>
      )}
      <Edit2 className="w-3 h-3 opacity-0 group-hover:opacity-60 transition-opacity" />
    </button>
  );
}

function GymDayBlock({
  dayType,
  baselines,
  onUpdateBaseline,
}: {
  dayType: 'Push' | 'Pull' | 'Legs';
  baselines: Record<string, ExerciseBaseline>;
  onUpdateBaseline: (name: string, val: ExerciseBaseline) => void;
}) {
  const exercises = GYM_PLANS[dayType];
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-2">
      {exercises.map(ex => {
        const baseline = baselines[ex.name];
        const sets = buildSetPrescription(ex, baseline?.weightKg ?? null);
        const next = nextSessionTarget(ex, baseline?.weightKg ?? null);
        const isOpen = expanded === ex.name;

        return (
          <div key={ex.name} className="border border-border rounded bg-secondary/10">
            <div
              className="w-full flex items-center justify-between px-3 py-2 hover:bg-secondary/30 transition-colors cursor-pointer"
              onClick={() => setExpanded(isOpen ? null : ex.name)}
              data-testid={`exercise-row-${ex.name.replace(/\s+/g, '-').toLowerCase()}`}
            >
              <div className="flex items-center gap-3">
                <div>
                  <span className="text-sm font-bold uppercase tracking-wide">{ex.name}</span>
                  <span className="ml-2 text-xs text-muted-foreground">{ex.muscleGroup}</span>
                </div>
              </div>
              <div className="flex items-center gap-3" onClick={e => e.stopPropagation()}>
                <span className="text-xs text-muted-foreground font-mono">
                  {ex.defaultSets} × {ex.repRange[0]}–{ex.repRange[1]}
                </span>
                <EditableWeight exercise={ex} baseline={baseline} onSave={v => onUpdateBaseline(ex.name, v)} />
                <div onClick={e => { e.stopPropagation(); setExpanded(isOpen ? null : ex.name); }}>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                </div>
              </div>
            </div>

            <AnimatePresence>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="px-3 pb-3 flex flex-col gap-2 border-t border-border/50 pt-2">
                    {ex.notes && (
                      <p className="text-xs text-muted-foreground italic">{ex.notes}</p>
                    )}
                    <div className="flex flex-col gap-1">
                      {sets.map((s, i) => (
                        <div
                          key={i}
                          className={`flex items-center justify-between px-2 py-1 rounded text-xs font-mono ${
                            s.type === 'warmup'
                              ? 'bg-secondary/30 text-muted-foreground'
                              : 'bg-primary/10 text-foreground border border-primary/20'
                          }`}
                          data-testid={`set-row-${ex.name.replace(/\s+/g, '-').toLowerCase()}-${i}`}
                        >
                          <span className="uppercase tracking-widest text-[10px]">{s.label}</span>
                          <span>
                            {s.weightKg > 0 ? `${s.weightKg}kg` : <span className="opacity-40">— kg</span>}
                            {' '}&times;{' '}
                            {s.reps} reps
                          </span>
                        </div>
                      ))}
                    </div>
                    {next !== null && (
                      <div className="flex items-center gap-2 mt-1 text-xs text-[var(--color-success)] border border-[var(--color-success)]/20 rounded px-2 py-1 bg-[var(--color-success)]/5">
                        <Zap className="w-3 h-3" />
                        <span>Next session target: <strong>{next}kg</strong> if all sets completed cleanly</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

function RunDayBlock({ taskName }: { taskName: string }) {
  const target = getRunTargetFromTask(taskName);
  if (!target) return null;

  const paceMin = formatPace(target.paceMinPerKm[0]);
  const paceMax = formatPace(target.paceMinPerKm[1]);

  return (
    <div className="border border-border rounded bg-secondary/10 p-3 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-widest text-muted-foreground font-bold">{taskName}</span>
        <span className="text-xs px-2 py-0.5 rounded border border-[var(--color-warning)]/40 text-[var(--color-warning)] bg-[var(--color-warning)]/10 uppercase tracking-widest">
          {target.effortLabel}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="bg-secondary/30 rounded p-2">
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Distance</div>
          <div className="font-mono font-bold">{target.distanceKm}<span className="text-xs opacity-50 ml-0.5">km</span></div>
        </div>
        <div className="bg-secondary/30 rounded p-2">
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Pace</div>
          <div className="font-mono font-bold text-sm">{paceMin}–{paceMax}</div>
        </div>
        <div className="bg-secondary/30 rounded p-2">
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Duration</div>
          <div className="font-mono font-bold">{target.durationMinutes}<span className="text-xs opacity-50 ml-0.5">min</span></div>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">{target.description}</p>
    </div>
  );
}

export default function WorkoutPlanPanel({ tasks, baselines, onUpdateBaseline }: WorkoutPlanPanelProps) {
  const gymTasks = tasks.filter(t => t.type === 'weightlifting');
  const runTasks = tasks.filter(t => t.type === 'run');

  const gymDayTypes = Array.from(new Set(
    gymTasks.map(t => getDayTypeFromTask(t.name)).filter(Boolean) as ('Push' | 'Pull' | 'Legs')[]
  ));

  const hasContent = gymDayTypes.length > 0 || runTasks.length > 0;
  if (!hasContent) return null;

  return (
    <div className="flex flex-col gap-4 p-4 border border-border bg-card rounded-md">
      <div className="flex items-center gap-2 mb-1">
        <Zap className="w-5 h-5 text-muted-foreground" />
        <h2 className="text-lg font-bold uppercase tracking-tight">Today's Program</h2>
      </div>

      {gymDayTypes.map(dayType => (
        <div key={dayType} className="flex flex-col gap-2">
          <h3 className="text-xs uppercase tracking-widest text-primary font-bold border-b border-border pb-1">{dayType} Day</h3>
          <GymDayBlock dayType={dayType} baselines={baselines} onUpdateBaseline={onUpdateBaseline} />
        </div>
      ))}

      {runTasks.length > 0 && (
        <div className="flex flex-col gap-2">
          {gymDayTypes.length > 0 && (
            <h3 className="text-xs uppercase tracking-widest text-primary font-bold border-b border-border pb-1">Run</h3>
          )}
          {runTasks.map(t => <RunDayBlock key={t.id} taskName={t.name} />)}
        </div>
      )}
    </div>
  );
}
