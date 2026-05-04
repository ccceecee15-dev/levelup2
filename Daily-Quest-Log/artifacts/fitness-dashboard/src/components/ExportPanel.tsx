import React from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { AppState } from '../hooks/useAppState';
import { format } from 'date-fns';

interface ExportPanelProps {
  state: AppState;
}

export default function ExportPanel({ state }: ExportPanelProps) {
  const { toast } = useToast();

  const handleExport = () => {
    const json = JSON.stringify(state, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fitness-log-${format(new Date(), 'yyyy-MM-dd')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Data Exported",
      description: "Master log downloaded successfully.",
      duration: 3000,
    });
  };

  return (
    <div className="flex flex-col gap-4 p-4 border border-border bg-card rounded-md">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold uppercase tracking-tight">System Data</h2>
          <p className="text-xs text-muted-foreground uppercase tracking-widest mt-1">Export local telemetry</p>
        </div>
        <Button variant="outline" onClick={handleExport} className="uppercase tracking-widest text-xs font-bold gap-2">
          <Download className="w-4 h-4" />
          Export JSON
        </Button>
      </div>
    </div>
  );
}
