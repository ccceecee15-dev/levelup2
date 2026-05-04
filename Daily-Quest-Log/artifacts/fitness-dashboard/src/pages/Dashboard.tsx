import GoalsBar from '../components/GoalsBar';
import DailyChecklist from '../components/DailyChecklist';
import RunUpload from '../components/RunUpload';
import HevyImport from '../components/HevyImport';
import AIAdvice from '../components/AIAdvice';
import ExportPanel from '../components/ExportPanel';
import WorkoutPlanPanel from '../components/WorkoutPlanPanel';
import OnboardingModal from '../components/OnboardingModal';
import { useAppState } from '../hooks/useAppState';

export default function Dashboard() {
  const { state, todayLog, toggleTask, addRunData, addHevyData, completeSetup, updateBaseline } = useAppState();

  const showOnboarding = !state.profile.setupComplete;

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-5xl mx-auto flex flex-col gap-6">
      {showOnboarding && <OnboardingModal onComplete={completeSetup} />}

      <GoalsBar goals={state.goals} />

      <AIAdvice advice={todayLog.aiAdvice} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="flex flex-col gap-6">
          <DailyChecklist
            tasks={todayLog.tasks}
            onToggleTask={toggleTask}
          />
          <WorkoutPlanPanel
            tasks={todayLog.tasks}
            baselines={state.profile.baselines}
            onUpdateBaseline={updateBaseline}
          />
        </div>

        <div className="flex flex-col gap-6">
          <RunUpload
            runData={todayLog.runData}
            onUpload={addRunData}
          />
          <HevyImport
            hevyData={todayLog.hevyData}
            rawText={todayLog.rawHevyText}
            onImport={addHevyData}
          />
        </div>
      </div>

      <div className="mt-8 border-t border-border pt-8">
        <ExportPanel state={state} />
      </div>
    </div>
  );
}
