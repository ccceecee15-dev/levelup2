import React from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
import { DailyTask } from '../lib/workoutSplit';
import { motion } from 'framer-motion';
import { Progress } from '@/components/ui/progress';

interface DailyChecklistProps {
  tasks: DailyTask[];
  onToggleTask: (id: string, completed: boolean) => void;
}

export default function DailyChecklist({ tasks, onToggleTask }: DailyChecklistProps) {
  const completedCount = tasks.filter(t => t.completed).length;
  const progressPercent = tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0;

  return (
    <div className="flex flex-col gap-4 p-4 border border-border bg-card rounded-md">
      <div className="flex justify-between items-end mb-2">
        <h2 className="text-lg font-bold uppercase tracking-tight">Daily Directives</h2>
        <div className="text-sm font-bold tracking-widest text-muted-foreground">
          {completedCount} / {tasks.length} COMPLETED
        </div>
      </div>
      
      <Progress value={progressPercent} className="h-2 rounded-none bg-secondary" />

      <div className="flex flex-col gap-2 mt-4">
        {tasks.map(task => {
          const isComplete = task.completed;
          return (
            <motion.div
              key={task.id}
              initial={false}
              animate={{ 
                opacity: isComplete ? 0.6 : 1,
              }}
              className={`flex items-center gap-3 p-3 border rounded-sm cursor-pointer transition-colors ${
                isComplete 
                  ? 'border-[var(--color-success)] bg-[var(--color-success)]/10 text-[var(--color-success-foreground)]' 
                  : 'border-[var(--color-warning)]/50 bg-[var(--color-warning)]/5 hover:border-[var(--color-warning)]'
              }`}
              onClick={() => onToggleTask(task.id, !isComplete)}
              data-testid={`task-${task.id}`}
            >
              <div className={isComplete ? 'text-[var(--color-success)]' : 'text-[var(--color-warning)]'}>
                {isComplete ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
              </div>
              <div className={`font-bold uppercase tracking-wide text-sm ${isComplete ? 'line-through' : ''}`}>
                {task.name}
              </div>
              <div className="ml-auto text-xs opacity-50 uppercase tracking-widest">
                {task.type}
              </div>
            </motion.div>
          );
        })}
        {tasks.length === 0 && (
          <div className="text-muted-foreground text-sm text-center py-4 border border-dashed border-border">
            No directives for today. Rest.
          </div>
        )}
      </div>
    </div>
  );
}
