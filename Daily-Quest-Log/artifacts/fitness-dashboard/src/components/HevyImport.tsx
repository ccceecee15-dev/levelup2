import { useState } from 'react';
import { ClipboardList } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { parseHevyText, HevyData } from '../lib/hevyParser';
import { motion } from 'framer-motion';

interface HevyImportProps {
  hevyData?: HevyData;
  rawText?: string;
  onImport: (data: HevyData, rawText: string) => void;
}

export default function HevyImport({ hevyData, rawText, onImport }: HevyImportProps) {
  const [text, setText] = useState(rawText || '');
  const [error, setError] = useState('');

  const handleImport = () => {
    setError('');
    if (!text.trim()) return;
    const data = parseHevyText(text);
    if (data.exercises.length === 0) {
      setError('No exercises found. Paste your Hevy export as-is — no editing needed.');
      return;
    }
    onImport(data, text);
  };

  const handleReImport = () => {
    setText('');
    setError('');
  };

  return (
    <div className="flex flex-col gap-4 p-4 border border-border bg-card rounded-md">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <ClipboardList className="w-5 h-5 text-muted-foreground" />
          <h2 className="text-lg font-bold uppercase tracking-tight">Hevy Protocol Import</h2>
        </div>
        {hevyData && (
          <div className="text-xs uppercase tracking-widest text-[var(--color-success)] border border-[var(--color-success)]/30 px-2 py-1 rounded bg-[var(--color-success)]/10">
            Synced
          </div>
        )}
      </div>

      {hevyData ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-4">
          {hevyData.workoutTitle && (
            <div className="text-xs text-muted-foreground uppercase tracking-widest">
              {hevyData.workoutTitle}
              {hevyData.workoutDate && <span className="ml-2 opacity-50">— {hevyData.workoutDate}</span>}
            </div>
          )}
          <div className="grid grid-cols-3 gap-4">
            <div className="p-3 border border-border bg-secondary/30 rounded text-center">
              <div className="text-muted-foreground text-[10px] uppercase tracking-widest mb-1">Volume</div>
              <div className="text-lg font-bold">{hevyData.totalVolumeKg}<span className="text-xs opacity-50 ml-1">kg</span></div>
            </div>
            <div className="p-3 border border-border bg-secondary/30 rounded text-center">
              <div className="text-muted-foreground text-[10px] uppercase tracking-widest mb-1">Exercises</div>
              <div className="text-lg font-bold">{hevyData.exerciseCount}</div>
            </div>
            <div className="p-3 border border-border bg-secondary/30 rounded text-center">
              <div className="text-muted-foreground text-[10px] uppercase tracking-widest mb-1">Total Sets</div>
              <div className="text-lg font-bold">{hevyData.totalSets}</div>
            </div>
          </div>
          <div className="text-xs text-muted-foreground border-t border-border pt-4 flex flex-col gap-3">
            {hevyData.exercises.map((ex, i) => (
              <div key={i} className="flex flex-col gap-1">
                <div className="font-bold text-foreground/80 uppercase tracking-wide">{ex.name}</div>
                <div className="flex flex-wrap gap-2 pl-2">
                  {ex.setDetails.map((s, j) => (
                    <span key={j} className="px-2 py-0.5 rounded bg-secondary/50 border border-border/50 font-mono">
                      {s.weightKg}kg × {s.reps}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleReImport}
            data-testid="button-hevy-reimport"
            className="mt-2 uppercase text-xs tracking-widest"
          >
            Re-Import
          </Button>
        </motion.div>
      ) : (
        <div className="flex flex-col gap-3">
          <Textarea
            placeholder={`Paste your Hevy export here...\n\nAfternoon workout\nSunday, May 03, 2026 at 3:29pm\n\nBench Press (Barbell)\nSet 1: 20 kg x 8\nSet 2: 20 kg x 5`}
            className="min-h-[150px] font-mono text-sm bg-background border-border resize-none"
            value={text}
            onChange={(e) => { setText(e.target.value); setError(''); }}
            data-testid="textarea-hevy-import"
          />
          {error && <p className="text-xs text-destructive">{error}</p>}
          <Button
            onClick={handleImport}
            data-testid="button-hevy-parse"
            className="uppercase tracking-widest text-xs font-bold self-end"
          >
            Parse & Sync
          </Button>
        </div>
      )}
    </div>
  );
}
