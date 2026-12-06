import React, { useState } from 'react';
import { X, CheckSquare, Square, Copy, Check, ClipboardCheck } from 'lucide-react';
import { CHALLENGE_PHASES, RUBRIC_ROWS } from '../data/workshopData';

interface GroupChallengeModalProps {
  isOpen: boolean;
  onClose: () => void;
  challengeTasks: Record<string, boolean>;
  onToggleTask: (taskId: string) => void;
  initialPhaseId?: string;
}

export const GroupChallengeModal: React.FC<GroupChallengeModalProps> = ({
  isOpen,
  onClose,
  challengeTasks,
  onToggleTask,
  initialPhaseId,
}) => {
  const [teamName, setTeamName] = useState('Team Alpha (3 Students)');
  const [findings, setFindings] = useState(
    'Discovered 192.168.56.105 exposing SSH (22/tcp) and test HTTP listener (80/tcp). Reviewed /var/log/auth.log for failed SSH probes from 192.168.56.104. Enabled UFW default-deny incoming with explicit 22/tcp allowlist and verified 80/tcp now reports filtered.'
  );
  const [copiedReport, setCopiedReport] = useState(false);

  if (!isOpen) return null;

  const totalTasks = CHALLENGE_PHASES.reduce((acc, p) => acc + p.tasks.length, 0);
  const completedTasks = CHALLENGE_PHASES.reduce(
    (acc, p) => acc + p.tasks.filter((t) => challengeTasks[t.id]).length,
    0
  );

  const handleCopyReport = async () => {
    const checklistLines = CHALLENGE_PHASES.map(
      (phase) =>
        `### ${phase.stepRange}: ${phase.title}\n` +
        phase.tasks
          .map((t) => `- [${challengeTasks[t.id] ? 'x' : ' '}] ${t.text}`)
          .join('\n')
    ).join('\n\n');

    const reportText = `# CyberLab Section 3 — Investigator Remediation Report\nTeam: ${teamName}\nLab Subnet: 192.168.56.0/24 (Target: 192.168.56.105)\nChecklist Completion: ${completedTasks}/${totalTasks} steps\n\n## Executive Summary\n${findings}\n\n${checklistLines}\n`;
    try {
      await navigator.clipboard.writeText(reportText);
      setCopiedReport(true);
      setTimeout(() => setCopiedReport(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="challenge-modal-title"
      className="fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center p-gutter-md"
    >
      <div className="bg-surface-container-lowest border border-outline-variant rounded-md max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between gap-gutter-md bg-surface-container-low">
          <div>
            <span className="font-label text-label-sm text-primary uppercase block">
              Section 3 • Final Group Challenge
            </span>
            <h2 id="challenge-modal-title" className="font-headline text-headline-md text-on-surface">
              Cybersecurity Investigator Assessment Workspace
            </h2>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <span className="font-code text-code-sm px-gutter-sm py-1 rounded-sm bg-surface-container border border-outline-variant tabular-nums">
              {completedTasks} / {totalTasks} Steps Done
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Investigator Assessment Workspace"
              className="w-9 h-9 inline-flex items-center justify-center rounded-sm border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-gutter-lg overflow-y-auto flex flex-col gap-gutter-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            {CHALLENGE_PHASES.map((phase) => {
              const isHighlighted = initialPhaseId === phase.id;
              return (
                <div
                  key={phase.id}
                  className={`rounded-sm border p-gutter-md flex flex-col gap-gutter-sm ${
                    isHighlighted
                      ? 'border-primary bg-primary-container/25'
                      : 'border-outline-variant bg-surface-container-low/50'
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-xs">
                    <span className="font-label text-label-sm text-primary uppercase">
                      {phase.stepRange}
                    </span>
                    <h3 className="font-title text-title-md text-on-surface">
                      {phase.title}
                    </h3>
                  </div>

                  <div className="flex flex-col gap-gutter-sm">
                    {phase.tasks.map((task) => {
                      const checked = Boolean(challengeTasks[task.id]);
                      return (
                        <button
                          key={task.id}
                          type="button"
                          onClick={() => onToggleTask(task.id)}
                          className="text-left flex items-start gap-gutter-sm p-gutter-xs rounded-sm hover:bg-surface-container transition-colors"
                        >
                          {checked ? (
                            <CheckSquare className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
                          ) : (
                            <Square className="w-4 h-4 text-outline shrink-0 mt-0.5" />
                          )}
                          <div className="flex flex-col gap-0.5">
                            <span
                              className={`font-body text-body-md ${
                                checked
                                  ? 'line-through text-on-surface-variant'
                                  : 'text-on-surface'
                              }`}
                            >
                              {task.text}
                            </span>
                            {task.commandHint && (
                              <code className="font-code text-code-sm text-tertiary">
                                $ {task.commandHint}
                              </code>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-outline-variant pt-gutter-md grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
            <div className="lg:col-span-7 flex flex-col gap-gutter-sm">
              <label
                htmlFor="team-name-input"
                className="font-label text-label-lg text-on-surface"
              >
                Investigation Team & Remediation Summary
              </label>
              <input
                id="team-name-input"
                type="text"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                className="rounded-sm border border-outline-variant bg-surface-container-lowest px-gutter-sm py-1.5 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
              />
              <textarea
                rows={4}
                value={findings}
                onChange={(e) => setFindings(e.target.value)}
                aria-label="Remediation findings summary"
                className="rounded-sm border border-outline-variant bg-surface-container-lowest p-gutter-sm font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
              />
            </div>

            <div className="lg:col-span-5 bg-surface-container-low border border-outline-variant rounded-sm p-gutter-md flex flex-col justify-between gap-gutter-sm">
              <div>
                <div className="flex items-center justify-between mb-gutter-xs">
                  <span className="font-label text-label-lg text-on-surface flex items-center gap-1.5">
                    <ClipboardCheck className="w-4 h-4 text-primary" />
                    Rubric Alignment
                  </span>
                  <span className="font-code text-code-sm text-primary tabular-nums">
                    100 Marks
                  </span>
                </div>
                <p className="font-body text-label-sm text-on-surface-variant">
                  Covers {RUBRIC_ROWS.map((r) => r.label).join(', ')}. Copy your team remediation report in Markdown format for submission.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyReport}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-primary text-on-primary hover:bg-on-primary-container font-label text-label-lg transition-colors"
              >
                {copiedReport ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copied Remediation Report
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy Remediation Report
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
