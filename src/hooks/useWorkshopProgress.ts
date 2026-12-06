import { useState, useEffect, useCallback } from 'react';
import { EXPERIMENTS, ExperimentStatus } from '../data/workshopData';

interface StoredProgress {
  statuses: Record<number, ExperimentStatus>;
  completedSteps: Record<string, boolean>;
  notes: Record<number, string>;
  challengeTasks: Record<string, boolean>;
  vaptDone: Record<number, boolean>;
  vaptObservations: Record<string, string>;
  vaptReport: Record<string, string>;
}

const STORAGE_KEY = 'cyberlab_workshop_progress_v1';

function buildInitialProgress(): StoredProgress {
  const statuses: Record<number, ExperimentStatus> = {};
  for (const exp of EXPERIMENTS) {
    statuses[exp.id] = exp.defaultStatus;
  }
  return {
    statuses,
    completedSteps: {},
    notes: {},
    challengeTasks: {},
    vaptDone: {},
    vaptObservations: {},
    vaptReport: {},
  };
}

export function useWorkshopProgress() {
  const [progress, setProgress] = useState<StoredProgress>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return buildInitialProgress();
      const parsed = JSON.parse(raw) as Partial<StoredProgress>;
      const initial = buildInitialProgress();
      return {
        statuses: { ...initial.statuses, ...(parsed.statuses ?? {}) },
        completedSteps: parsed.completedSteps ?? {},
        notes: parsed.notes ?? {},
        challengeTasks: parsed.challengeTasks ?? {},
        vaptDone: parsed.vaptDone ?? {},
        vaptObservations: parsed.vaptObservations ?? {},
        vaptReport: parsed.vaptReport ?? {},
      };
    } catch {
      return buildInitialProgress();
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const setExperimentStatus = useCallback((expId: number, status: ExperimentStatus) => {
    setProgress((prev) => ({
      ...prev,
      statuses: {
        ...prev.statuses,
        [expId]: status,
      },
    }));
  }, []);

  const toggleStep = useCallback((expId: number, stepNumber: number) => {
    const key = `${expId}:${stepNumber}`;
    setProgress((prev) => ({
      ...prev,
      completedSteps: {
        ...prev.completedSteps,
        [key]: !prev.completedSteps[key],
      },
    }));
  }, []);

  const markStepDone = useCallback((expId: number, stepNumber: number) => {
    const key = `${expId}:${stepNumber}`;
    setProgress((prev) => ({
      ...prev,
      completedSteps: {
        ...prev.completedSteps,
        [key]: true,
      },
    }));
  }, []);

  const setExperimentNote = useCallback((expId: number, note: string) => {
    setProgress((prev) => ({
      ...prev,
      notes: {
        ...prev.notes,
        [expId]: note,
      },
    }));
  }, []);

  const toggleChallengeTask = useCallback((taskId: string) => {
    setProgress((prev) => ({
      ...prev,
      challengeTasks: {
        ...prev.challengeTasks,
        [taskId]: !prev.challengeTasks[taskId],
      },
    }));
  }, []);

  const toggleVaptDone = useCallback((practicalId: number) => {
    setProgress((prev) => ({
      ...prev,
      vaptDone: {
        ...prev.vaptDone,
        [practicalId]: !prev.vaptDone[practicalId],
      },
    }));
  }, []);

  const setVaptObservation = useCallback(
    (practicalId: number, field: string, value: string) => {
      const key = `${practicalId}:${field}`;
      setProgress((prev) => ({
        ...prev,
        vaptObservations: {
          ...prev.vaptObservations,
          [key]: value,
        },
      }));
    },
    []
  );

  const setVaptReportField = useCallback((field: string, value: string) => {
    setProgress((prev) => ({
      ...prev,
      vaptReport: {
        ...prev.vaptReport,
        [field]: value,
      },
    }));
  }, []);

  const resetProgress = useCallback(() => {
    const initial = buildInitialProgress();
    setProgress(initial);
  }, []);

  const completedCount = EXPERIMENTS.filter(
    (exp) => progress.statuses[exp.id] === 'done'
  ).length;

  const activeExperiment =
    EXPERIMENTS.find((exp) => progress.statuses[exp.id] === 'active') ??
    EXPERIMENTS.find((exp) => exp.id === 10)!;

  return {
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
  };
}
