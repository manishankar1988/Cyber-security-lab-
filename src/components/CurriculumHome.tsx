import React, { useState } from 'react';
import { Play, ArrowRight, RotateCcw } from 'lucide-react';
import {
  EXPERIMENTS,
  LAB_MACHINES,
  RUBRIC_ROWS,
  CHALLENGE_PHASES,
  ExperimentDay,
  ExperimentStatus,
  ToolCategory,
} from '../data/workshopData';
import { VAPT_PRACTICALS } from '../data/vaptData';
import { ActiveRoute } from './AppShell';
import { GroupChallengeModal } from './GroupChallengeModal';

interface CurriculumHomeProps {
  statuses: Record<number, ExperimentStatus>;
  completedCount: number;
  activeExperimentId: number;
  activeExperimentTitle: string;
  challengeTasks: Record<string, boolean>;
  vaptDone: Record<number, boolean>;
  onToggleChallengeTask: (taskId: string) => void;
  onOpenExperiment: (expId: number) => void;
  onOpenVapt: (practicalId?: number) => void;
  onNavigate: (route: ActiveRoute) => void;
  onResetProgress: () => void;
}

export const CurriculumHome: React.FC<CurriculumHomeProps> = ({
  statuses,
  completedCount,
  activeExperimentId,
  activeExperimentTitle,
  challengeTasks,
  vaptDone,
  onToggleChallengeTask,
  onOpenExperiment,
  onOpenVapt,
  onNavigate,
  onResetProgress,
}) => {
  const [dayFilter, setDayFilter] = useState<'all' | ExperimentDay>('all');
  const [toolFilter, setToolFilter] = useState<'all' | ToolCategory>('all');
  const [challengeModalOpen, setChallengeModalOpen] = useState(false);
  const [selectedPhaseId, setSelectedPhaseId] = useState<string | undefined>(undefined);

  const filteredExperiments = EXPERIMENTS.filter((exp) => {
    const matchDay = dayFilter === 'all' || exp.day === dayFilter;
    const matchTool = toolFilter === 'all' || exp.cat === toolFilter;
    return matchDay && matchTool;
  });

  const activeShortTool = activeExperimentId === 10
    ? 'Exp 10: Nmap'
    : `Exp ${activeExperimentId}: ${activeExperimentTitle.split(' ').slice(0, 2).join(' ')}`;

  return (
    <>
      {/* Workshop Hero & 3-VM Status Strip */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        <div className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span
                role="status"
                className="inline-flex items-center justify-center px-gutter-sm py-0.5 rounded-full bg-surface-container text-on-surface border border-outline-variant tabular-nums"
              >
                <span className="font-label text-label-sm">20 Experiments</span>
              </span>
              <span
                role="status"
                className="inline-flex items-center gap-1.5 px-gutter-sm py-0.5 rounded-full bg-primary-container text-on-primary-container"
              >
                <span className="font-label text-label-sm">Isolated VirtualBox Lab</span>
              </span>
            </div>

            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
              Cybersecurity &amp; Penetration Testing Workshop
            </h1>
            <p className="font-body text-body-md text-on-surface-variant max-w-prose text-pretty">
              Student practical manual for Kali Linux, Ubuntu administration, packet analysis, defensive hardening, and controlled vulnerability assessment using Metasploit Framework.
            </p>
            <p className="font-label text-label-lg text-secondary pt-1">
              Created by Dr. Manishankar S, Associate Dean, Sahrdaya College of Engineering and Technology
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm border-t border-outline-variant">
            <button
              type="button"
              onClick={() => onOpenExperiment(activeExperimentId)}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-primary text-on-primary hover:bg-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-100 ease-out"
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              <span className="font-label text-label-lg whitespace-nowrap">
                Open Active Lab ({activeShortTool})
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('network')}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-100 ease-out"
            >
              <span className="font-label text-label-lg whitespace-nowrap">
                Verify VM Network
              </span>
            </button>
          </div>
        </div>

        {/* 3-VM Lab Bench Card */}
        <aside className="lg:col-span-5 bg-surface-container-low border border-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-md text-on-surface">
              VirtualBox Lab Machines
            </h2>
            <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
              3 VMs • Host-Only
            </span>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            {LAB_MACHINES.map((vm) => {
              const dotClass =
                vm.accentColor === 'primary'
                  ? 'bg-primary'
                  : vm.accentColor === 'secondary'
                    ? 'bg-secondary'
                    : 'bg-tertiary';
              return (
                <button
                  key={vm.id}
                  type="button"
                  onClick={() => onNavigate('network')}
                  className="w-full text-left bg-surface-container-lowest border border-outline-variant rounded-sm p-gutter-sm flex items-center justify-between gap-gutter-sm hover:border-outline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${dotClass}`} aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="font-label text-label-lg text-on-surface truncate">
                        {vm.name}
                      </p>
                      <p className="font-body text-label-sm text-on-surface-variant truncate">
                        {vm.role}
                      </p>
                    </div>
                  </div>
                  <span className="font-code text-code-sm text-on-surface tabular-nums shrink-0">
                    {vm.ip}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-gutter-sm border-t border-outline-variant">
            <span className="font-label text-label-sm text-on-surface-variant">
              Workshop Progress
            </span>
            <div className="flex items-center gap-gutter-sm">
              <span className="font-code text-code-sm text-on-surface tabular-nums">
                {completedCount} / 20 Completed
              </span>
              {completedCount !== 9 && (
                <button
                  type="button"
                  onClick={onResetProgress}
                  title="Reset progress to default workshop state"
                  className="inline-flex items-center gap-1 font-label text-label-sm text-on-surface-variant hover:text-primary transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              )}
            </div>
          </div>
        </aside>
      </section>

      {/* Curriculum Filter Tabs & 20 Experiments Grid */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md border-b border-outline-variant pb-gutter-sm">
          <div role="tablist" aria-label="Workshop days" className="flex flex-wrap items-center gap-gutter-md">
            {(
              [
                { id: 'all', label: 'All 20 Experiments' },
                { id: 'day1', label: 'Day 1: Linux & Network (1–12)' },
                { id: 'day2', label: 'Day 2: Assessment & Defense (13–20)' },
              ] as const
            ).map((tab) => {
              const selected = dayFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => setDayFilter(tab.id)}
                  className={`px-gutter-sm py-gutter-xs border-b-2 font-label text-label-lg whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    selected
                      ? 'border-primary text-primary'
                      : 'border-transparent text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-gutter-sm">
            <label htmlFor="tool-filter" className="font-label text-label-sm text-on-surface-variant whitespace-nowrap">
              Filter by tool:
            </label>
            <select
              id="tool-filter"
              value={toolFilter}
              onChange={(e) => setToolFilter(e.target.value as 'all' | ToolCategory)}
              className="rounded-sm border border-outline-variant bg-surface-container-lowest font-body text-body-md text-on-surface py-1 px-gutter-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            >
              <option value="all">All Tools</option>
              <option value="kali">Kali Basics &amp; Files</option>
              <option value="network">Nmap, SSH &amp; Wireshark</option>
              <option value="defense">Hashing, GPG, Logs &amp; UFW</option>
              <option value="metasploit">Metasploit &amp; Lynis</option>
            </select>
          </div>
        </div>

        {filteredExperiments.length === 0 ? (
          <div className="bg-surface-container-lowest border border-outline-variant rounded p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
            <p className="font-title text-title-md text-on-surface">
              No experiments match the selected day and tool combination.
            </p>
            <button
              type="button"
              onClick={() => {
                setDayFilter('all');
                setToolFilter('all');
              }}
              className="px-gutter-md py-gutter-xs rounded-sm bg-primary text-on-primary font-label text-label-lg"
            >
              Show All 20 Experiments
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
            {filteredExperiments.map((exp) => {
              const status = statuses[exp.id] ?? exp.defaultStatus;
              const dayLabel = exp.day === 'day1' ? 'Day 1' : 'Day 2';
              const dayColor = exp.day === 'day1' ? 'text-primary' : 'text-secondary';
              const cardBorder =
                status === 'active' ? 'border-primary' : 'border-outline-variant';

              const statusBadge =
                status === 'active' ? (
                  <span className="px-gutter-sm py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm whitespace-nowrap">
                    In Progress
                  </span>
                ) : status === 'done' ? (
                  <span className="px-gutter-sm py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm whitespace-nowrap">
                    Done
                  </span>
                ) : (
                  <span className="px-gutter-sm py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm whitespace-nowrap">
                    Pending
                  </span>
                );

              return (
                <button
                  key={exp.id}
                  type="button"
                  onClick={() => onOpenExperiment(exp.id)}
                  className={`h-full text-left bg-surface-container-lowest border ${cardBorder} rounded p-gutter-md flex flex-col justify-between gap-gutter-sm hover:border-primary transition-colors duration-100 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}
                >
                  <div className="flex flex-col gap-gutter-xs w-full">
                    <div className="flex items-center justify-between gap-gutter-xs">
                      <span className={`font-label text-label-sm ${dayColor} tabular-nums`}>
                        {dayLabel} • Exp {exp.id}
                      </span>
                      {statusBadge}
                    </div>
                    <h3 className="font-title text-title-md text-on-surface">
                      {exp.title}
                    </h3>
                    <p className="font-body text-body-md text-on-surface-variant">
                      {exp.aim}
                    </p>
                  </div>
                  <div className="w-full pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
                    <span className="font-code text-code-sm text-on-surface-variant truncate">
                      {exp.tool}
                    </span>
                    <ArrowRight className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Final Group Challenge & Assessment Summary */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        <article className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-sm text-primary uppercase">
                Section 3 • Final Group Challenge
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedPhaseId(undefined);
                  setChallengeModalOpen(true);
                }}
                className="font-label text-label-sm text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
              >
                Open Assessment Checklist
              </button>
            </div>
            <h2 className="font-headline text-headline-md text-on-surface">
              Cybersecurity Investigator Assessment
            </h2>
            <p className="font-body text-body-md text-on-surface-variant max-w-prose">
              Teams of 3–4 students assess an Ubuntu server suspected of unnecessary open ports and weak configurations: discover IP, scan with Nmap, capture traffic in Wireshark, inspect{' '}
              <span className="font-code text-code-sm">auth.log</span>, configure UFW rules, and submit a remediation report.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
            {CHALLENGE_PHASES.map((phase) => {
              const doneInPhase = phase.tasks.filter((t) => challengeTasks[t.id]).length;
              return (
                <button
                  key={phase.id}
                  type="button"
                  onClick={() => {
                    setSelectedPhaseId(phase.id);
                    setChallengeModalOpen(true);
                  }}
                  className="text-left bg-surface-container-low hover:bg-surface-container border border-transparent hover:border-outline-variant rounded-sm p-gutter-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-label text-label-sm text-on-surface-variant block">
                      {phase.stepRange}
                    </span>
                    {doneInPhase > 0 && (
                      <span className="font-code text-[10px] text-secondary tabular-nums">
                        {doneInPhase}/{phase.tasks.length}
                      </span>
                    )}
                  </div>
                  <span className="font-label text-label-lg text-on-surface">
                    {phase.title}
                  </span>
                </button>
              );
            })}
          </div>
        </article>

        <article className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-md text-on-surface">
              Student Assessment Rubric
            </h2>
            <span className="font-code text-code-sm text-primary tabular-nums">
              Total: 100 Marks
            </span>
          </div>
          <div className="grid grid-cols-2 gap-x-gutter-md gap-y-gutter-xs text-body-md">
            {RUBRIC_ROWS.map((row, idx) => {
              const hasBottomBorder = idx < RUBRIC_ROWS.length - 2;
              return (
                <div
                  key={row.id}
                  title={`${row.experimentRange}: ${row.criteria}`}
                  className={`flex justify-between py-1 ${
                    hasBottomBorder ? 'border-b border-outline-variant' : ''
                  }`}
                >
                  <span className="text-on-surface-variant">{row.label}</span>
                  <span className="font-code text-code-sm tabular-nums">{row.marks}</span>
                </div>
              );
            })}
          </div>
        </article>
      </section>

      {/* Separate Section: Cybersecurity Hands-On Workshop Manual (Experiments 1–9) */}
      <section className="bg-surface-container-low border border-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md border-b border-outline-variant pb-gutter-sm">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-secondary uppercase">
              Separate Lab Section • Complete Practical Manual (Kali, Ubuntu, DVWA &amp; Network Security)
            </span>
            <h2 className="font-headline text-headline-md text-on-surface">
              Cybersecurity Hands-On Workshop Manual (Experiments 1–9)
            </h2>
            <p className="font-body text-body-md text-on-surface-variant max-w-prose">
              Full 2-day manual covering Kali &amp; Docker DVWA setup, SQL Injection, XSS, John the Ripper SHA-256 cracking, Foremost/Autopsy forensics, Wireshark, 3-VM Ettercap ARP MITM, localhost ApacheBench DoS, Nmap, and /etc/hosts DNS tampering—with all commands, Section 14 UFW/logs, 20-row troubleshooting, and team challenge.
            </p>
          </div>
          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => onOpenVapt()}
              className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-secondary text-on-secondary hover:opacity-90 font-label text-label-lg whitespace-nowrap transition-opacity"
            >
              Open Hands-On Manual
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
          {VAPT_PRACTICALS.map((prac) => {
            const done = Boolean(vaptDone[prac.id]);
            return (
              <button
                key={prac.id}
                type="button"
                onClick={() => onOpenVapt(prac.id)}
                className={`h-full text-left bg-surface-container-lowest border rounded p-gutter-md flex flex-col justify-between gap-gutter-sm hover:border-secondary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary ${
                  done ? 'border-secondary' : 'border-outline-variant'
                }`}
              >
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-xs">
                    <span className="font-label text-label-sm text-secondary tabular-nums">
                      {prac.day} · Exp {prac.id}
                    </span>
                    <span
                      className={`px-gutter-sm py-0.5 rounded-full font-label text-label-sm ${
                        done
                          ? 'bg-secondary-container text-on-secondary-container'
                          : 'bg-surface-container text-on-surface-variant'
                      }`}
                    >
                      {done ? 'Done' : 'Pending'}
                    </span>
                  </div>
                  <h3 className="font-title text-title-md text-on-surface">
                    {prac.shortTitle}
                  </h3>
                  <p className="font-body text-body-md text-on-surface-variant line-clamp-3">
                    {prac.objective}
                  </p>
                </div>
                <div className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
                  <span className="font-code text-code-sm text-on-surface-variant tabular-nums truncate">
                    {prac.duration} · {prac.marks}m
                  </span>
                  <ArrowRight className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <GroupChallengeModal
        isOpen={challengeModalOpen}
        onClose={() => setChallengeModalOpen(false)}
        challengeTasks={challengeTasks}
        onToggleTask={onToggleChallengeTask}
        initialPhaseId={selectedPhaseId}
      />
    </>
  );
};
