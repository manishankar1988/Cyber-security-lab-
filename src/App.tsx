import { useState } from 'react';
import { AppShell, ActiveRoute } from './components/AppShell';
import { CurriculumHome } from './components/CurriculumHome';
import { ExperimentLab } from './components/ExperimentLab';
import { CommandReference } from './components/CommandReference';
import { LabNetworkGuide } from './components/LabNetworkGuide';
import { VaptPracticalSection } from './components/VaptPracticalSection';
import { useWorkshopProgress } from './hooks/useWorkshopProgress';

export default function App() {
  const [route, setRoute] = useState<ActiveRoute>('curriculum');
  const [selectedExpId, setSelectedExpId] = useState<number>(10);
  const [selectedVaptId, setSelectedVaptId] = useState<number | undefined>(undefined);

  const {
    progress,
    completedCount,
    activeExperiment,
    setExperimentStatus,
    toggleStep,
    markStepDone,
    setExperimentNote,
    toggleChallengeTask,
    toggleVaptDone,
    setVaptObservation,
    setVaptReportField,
    resetProgress,
  } = useWorkshopProgress();

  const handleNavigate = (nextRoute: ActiveRoute, expId?: number) => {
    if (expId !== undefined) {
      setSelectedExpId(expId);
    } else if (nextRoute === 'lab') {
      setSelectedExpId(activeExperiment.id);
    }
    if (nextRoute === 'vapt') {
      setSelectedVaptId(undefined);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenExperiment = (expId: number) => {
    setSelectedExpId(expId);
    setRoute('lab');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenVapt = (practicalId?: number) => {
    setSelectedVaptId(practicalId);
    setRoute('vapt');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AppShell activeRoute={route} onNavigate={handleNavigate}>
      {route === 'curriculum' && (
        <CurriculumHome
          statuses={progress.statuses}
          completedCount={completedCount}
          activeExperimentId={activeExperiment.id}
          activeExperimentTitle={activeExperiment.title}
          challengeTasks={progress.challengeTasks}
          vaptDone={progress.vaptDone}
          onToggleChallengeTask={toggleChallengeTask}
          onOpenExperiment={handleOpenExperiment}
          onOpenVapt={handleOpenVapt}
          onNavigate={handleNavigate}
          onResetProgress={resetProgress}
        />
      )}

      {route === 'vapt' && (
        <VaptPracticalSection
          key={selectedVaptId ?? 'overview'}
          initialPracticalId={selectedVaptId}
          vaptDone={progress.vaptDone}
          vaptObservations={progress.vaptObservations}
          vaptReport={progress.vaptReport}
          challengeTasks={progress.challengeTasks}
          onToggleChallengeTask={toggleChallengeTask}
          onToggleVaptDone={toggleVaptDone}
          onSetVaptObservation={setVaptObservation}
          onSetVaptReportField={setVaptReportField}
        />
      )}

      {route === 'lab' && (
        <ExperimentLab
          selectedExpId={selectedExpId}
          statuses={progress.statuses}
          completedSteps={progress.completedSteps}
          notes={progress.notes}
          onSelectExp={setSelectedExpId}
          onSetStatus={setExperimentStatus}
          onToggleStep={toggleStep}
          onMarkStepDone={markStepDone}
          onSetNote={setExperimentNote}
          onNavigate={handleNavigate}
        />
      )}

      {route === 'reference' && (
        <CommandReference onOpenExperiment={handleOpenExperiment} />
      )}

      {route === 'network' && (
        <LabNetworkGuide onOpenExperiment={handleOpenExperiment} />
      )}
    </AppShell>
  );
}
