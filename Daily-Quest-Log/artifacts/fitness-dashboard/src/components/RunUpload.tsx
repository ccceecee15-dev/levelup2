import React, { useState } from 'react';
import { Upload, FileBox, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { parseFitFileMock, RunData } from '../lib/fitParser';
import { motion, AnimatePresence } from 'framer-motion';

interface RunUploadProps {
  runData?: RunData;
  onUpload: (data: RunData) => void;
}

export default function RunUpload({ runData, onUpload }: RunUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleFile = async (file: File) => {
    if (!file.name.toLowerCase().endsWith('.fit')) {
      alert('Only .fit files supported');
      return;
    }
    setIsLoading(true);
    try {
      const data = await parseFitFileMock(file);
      onUpload(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 border border-border bg-card rounded-md">
      <div className="flex items-center gap-2 mb-2">
        <Zap className="w-5 h-5 text-muted-foreground" />
        <h2 className="text-lg font-bold uppercase tracking-tight">Run Telemetry (.FIT)</h2>
      </div>

      {runData ? (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-3 gap-4"
        >
          <div className="p-3 border border-[var(--color-success)]/30 bg-[var(--color-success)]/5 rounded text-center">
            <div className="text-[var(--color-success)] text-xs uppercase tracking-widest mb-1">Distance</div>
            <div className="text-xl font-bold">{runData.distanceKm.toFixed(2)}<span className="text-sm opacity-50 ml-1">km</span></div>
          </div>
          <div className="p-3 border border-[var(--color-success)]/30 bg-[var(--color-success)]/5 rounded text-center">
            <div className="text-[var(--color-success)] text-xs uppercase tracking-widest mb-1">Pace</div>
            <div className="text-xl font-bold">{runData.paceMinPerKm}</div>
          </div>
          <div className="p-3 border border-[var(--color-success)]/30 bg-[var(--color-success)]/5 rounded text-center">
            <div className="text-[var(--color-success)] text-xs uppercase tracking-widest mb-1">Duration</div>
            <div className="text-xl font-bold">{runData.durationMinutes}<span className="text-sm opacity-50 ml-1">m</span></div>
          </div>
        </motion.div>
      ) : (
        <div 
          className={`border-2 border-dashed flex flex-col items-center justify-center p-8 rounded-md transition-colors ${isDragging ? 'border-[var(--color-warning)] bg-[var(--color-warning)]/5' : 'border-border hover:border-muted-foreground/50'}`}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
              handleFile(e.dataTransfer.files[0]);
            }
          }}
        >
          <Upload className="w-8 h-8 text-muted-foreground mb-4" />
          <p className="text-sm text-muted-foreground text-center mb-4">
            Drag & Drop .fit file here<br/>or
          </p>
          <Button 
            variant="outline" 
            className="uppercase tracking-widest text-xs font-bold"
            disabled={isLoading}
            onClick={() => document.getElementById('fit-upload')?.click()}
          >
            {isLoading ? 'Processing...' : 'Browse File'}
          </Button>
          <input 
            id="fit-upload" 
            type="file" 
            accept=".fit" 
            className="hidden" 
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                handleFile(e.target.files[0]);
              }
            }}
          />
        </div>
      )}
    </div>
  );
}
