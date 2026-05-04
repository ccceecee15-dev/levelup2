import React from 'react';
import { Target } from 'lucide-react';
import { format } from 'date-fns';

interface GoalsBarProps {
  goals: string[];
}

export default function GoalsBar({ goals }: GoalsBarProps) {
  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 p-4 mb-6 border border-border bg-card rounded-md">
      <div>
        <div className="text-sm text-muted-foreground uppercase tracking-wider mb-1">
          {format(new Date(), 'EEEE, MMMM do, yyyy')}
        </div>
        <h1 className="text-xl font-bold uppercase tracking-tight">Daily Ops Center</h1>
      </div>
      <div className="flex flex-wrap gap-2">
        {goals.map((goal, idx) => (
          <div key={idx} className="flex items-center gap-2 px-3 py-1 bg-secondary text-secondary-foreground text-xs uppercase font-bold tracking-wider rounded border border-border">
            <Target className="w-3 h-3 text-muted-foreground" />
            {goal}
          </div>
        ))}
      </div>
    </div>
  );
}
