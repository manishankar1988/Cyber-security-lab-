import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Play,
  Copy,
  Check,
  CheckCircle2,
  Circle,
  Terminal as TerminalIcon,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import {
  EXPERIMENTS,
  LAB_MACHINES,
  ExperimentStatus,
  VmId,
} from '../data/workshopData';
import { ActiveRoute } from './AppShell';

interface TerminalEntry {
  id: string;
  prompt: string;
  command: string;
  output: string;
  isError?: boolean;
}

interface ExperimentLabProps {
  selectedExpId: number;
  statuses: Record<number, ExperimentStatus>;
  completedSteps: Record<string, boolean>;
  notes: Record<number, string>;
  onSelectExp: (expId: number) => void;
  onSetStatus: (expId: number, status: ExperimentStatus) => void;
  onToggleStep: (expId: number, stepNumber: number) => void;
  onMarkStepDone: (expId: number, stepNumber: number) => void;
  onSetNote: (expId: number, note: string) => void;
  onNavigate: (route: ActiveRoute) => void;
}

const VM_PROMPTS: Record<VmId, string> = {
  kali: 'kali@kali:~$',
  ubuntu: 'student@ubuntu:~$',
  metasploitable: 'msfadmin@metasploitable:~$',
};

export const ExperimentLab: React.FC<ExperimentLabProps> = ({
  selectedExpId,
  statuses,
  completedSteps,
  notes,
  onSelectExp,
  onSetStatus,
  onToggleStep,
  onMarkStepDone,
  onSetNote,
  onNavigate,
}) => {
  const experiment =
    EXPERIMENTS.find((e) => e.id === selectedExpId) ?? EXPERIMENTS[9];
  const currentStatus = statuses[experiment.id] ?? experiment.defaultStatus;

  const [activeVm, setActiveVm] = useState<VmId>(experiment.targetVms[0] ?? 'kali');
  const [terminalInput, setTerminalInput] = useState('');
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);
  const [history, setHistory] = useState<TerminalEntry[]>([
    {
      id: 'init',
      prompt: VM_PROMPTS[experiment.targetVms[0] ?? 'kali'],
      command: `# CyberLab Exp ${experiment.id}: ${experiment.title}`,
      output: `Target subnet: 192.168.56.0/24 (Isolated Host-Only)\nType a lab command, click "Run in Terminal" on any step, or type "help".`,
    },
  ]);

  const terminalEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const defaultVm = experiment.steps[0]?.vm ?? experiment.targetVms[0] ?? 'kali';
    setActiveVm(defaultVm);
    setHistory([
      {
        id: `init-${experiment.id}`,
        prompt: VM_PROMPTS[defaultVm],
        command: `# Loaded Experiment ${experiment.id}: ${experiment.title}`,
        output: `Aim: ${experiment.aim}\nClick "Run in Terminal" on any step or type a command below.`,
      },
    ]);
  }, [experiment.id, experiment.title, experiment.aim, experiment.steps, experiment.targetVms]);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [history]);

  const resolveCommandOutput = (rawCmd: string): { output: string; isError?: boolean } => {
    const cmd = rawCmd.trim();
    if (!cmd) return { output: '' };

    // Exact or partial match against current experiment steps
    const matchedStep = experiment.steps.find(
      (s) => s.command.toLowerCase() === cmd.toLowerCase()
    );
    if (matchedStep) {
      onMarkStepDone(experiment.id, matchedStep.stepNumber);
      return { output: matchedStep.simulatedOutput };
    }

    // Check across all experiments for exact matches
    for (const exp of EXPERIMENTS) {
      const step = exp.steps.find(
        (s) => s.command.toLowerCase() === cmd.toLowerCase()
      );
      if (step) {
        return { output: step.simulatedOutput };
      }
    }

    if (cmd === 'help') {
      return {
        output: [
          'Available simulated Host-Only lab commands:',
          '  whoami, uname -a, pwd, ls, id, free -h, df -h',
          '  ip -br addr, ip route, ss -tuln',
          '  ping -c 4 192.168.56.105',
          '  nmap -sn 192.168.56.0/24',
          '  nmap -sV 192.168.56.105',
          '  sudo ufw status numbered',
          '  sudo lynis audit system --quick',
          '  clear',
        ].join('\n'),
      };
    }

    if (cmd === 'whoami') {
      return { output: activeVm === 'kali' ? 'kali' : activeVm === 'ubuntu' ? 'student' : 'msfadmin' };
    }
    if (cmd === 'pwd') {
      return { output: activeVm === 'kali' ? '/home/kali' : activeVm === 'ubuntu' ? '/home/student' : '/home/msfadmin' };
    }
    if (cmd.startsWith('ls')) {
      return { output: 'cyberlab/  Desktop/  Documents/  Downloads/' };
    }
    if (cmd === 'ip -br addr' || cmd === 'ip addr' || cmd === 'ip a') {
      const vmObj = LAB_MACHINES.find((m) => m.id === activeVm)!;
      return {
        output: `lo               UNKNOWN        127.0.0.1/8\n${
          activeVm === 'metasploitable' ? 'eth0             UP             192.168.56.103/24' : `eth0             UP             10.0.2.15/24\neth1             UP             ${vmObj.ip}/24`
        }`,
      };
    }
    if (cmd.startsWith('ping') && cmd.includes('192.168.56.')) {
      const ipMatch = cmd.match(/192\.168\.56\.\d+/);
      const targetIp = ipMatch ? ipMatch[0] : '192.168.56.105';
      return {
        output: `PING ${targetIp} (${targetIp}) 56(84) bytes of data.\n64 bytes from ${targetIp}: icmp_seq=1 ttl=64 time=0.41 ms\n64 bytes from ${targetIp}: icmp_seq=2 ttl=64 time=0.38 ms\n4 packets transmitted, 4 received, 0% packet loss`,
      };
    }
    if (cmd.startsWith('ping') && !cmd.includes('192.168.56.')) {
      return {
        isError: true,
        output: 'Safety guard: Restrict lab scanning and ICMP probes strictly to 192.168.56.0/24.',
      };
    }
    if (cmd.startsWith('nmap') && !cmd.includes('192.168.56.')) {
      return {
        isError: true,
        output: 'Safety guard: External Nmap targets blocked. Use Host-Only subnet 192.168.56.0/24.',
      };
    }
    if (cmd.startsWith('nmap')) {
      return {
        output:
          'Starting Nmap 7.94SVN\nNmap scan report for 192.168.56.105\nHost is up (0.00040s latency).\nPORT   STATE SERVICE VERSION\n22/tcp open  ssh     OpenSSH 9.6p1 Ubuntu',
      };
    }

    return {
      output: `Executed on ${activeVm} (${LAB_MACHINES.find((m) => m.id === activeVm)?.ip}): ${cmd}\nTip: Click "Run in Terminal" next to any procedure step to simulate full output.`,
    };
  };

  const runCommand = (cmd: string, vmOverride?: VmId, stepNum?: number) => {
    const trimmed = cmd.trim();
    if (!trimmed) return;
    if (trimmed === 'clear') {
      setHistory([]);
      return;
    }
    const targetVm = vmOverride ?? activeVm;
    if (vmOverride) setActiveVm(vmOverride);
    if (stepNum) onMarkStepDone(experiment.id, stepNum);

    const { output, isError } = resolveCommandOutput(trimmed);
    setHistory((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random()}`,
        prompt: VM_PROMPTS[targetVm],
        command: trimmed,
        output,
        isError,
      },
    ]);
  };

  const handleCopy = async (command: string) => {
    try {
      await navigator.clipboard.writeText(command);
      setCopiedCmd(command);
      setTimeout(() => setCopiedCmd(null), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  const stepsDoneCount = experiment.steps.filter(
    (s) => completedSteps[`${experiment.id}:${s.stepNumber}`]
  ).length;

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Top Lab Control Bar */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded p-gutter-md flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => onNavigate('curriculum')}
            className="inline-flex items-center gap-1.5 px-gutter-sm py-1.5 rounded-sm border border-outline-variant bg-surface-container-low hover:bg-surface-container text-on-surface font-label text-label-sm transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Curriculum
          </button>

          <div className="flex items-center gap-gutter-xs">
            <label htmlFor="exp-switcher" className="sr-only">
              Select Experiment
            </label>
            <select
              id="exp-switcher"
              value={experiment.id}
              onChange={(e) => onSelectExp(Number(e.target.value))}
              className="rounded-sm border border-outline-variant bg-surface-container-lowest font-label text-label-lg text-on-surface py-1.5 px-gutter-sm focus:outline-none focus:border-primary"
            >
              {EXPERIMENTS.map((exp) => (
                <option key={exp.id} value={exp.id}>
                  Exp {exp.id}: {exp.title}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={experiment.id <= 1}
              onClick={() => onSelectExp(experiment.id - 1)}
              aria-label="Previous experiment"
              className="p-1.5 rounded-sm border border-outline-variant bg-surface-container-lowest text-on-surface disabled:opacity-40 hover:bg-surface-container-low"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={experiment.id >= 20}
              onClick={() => onSelectExp(experiment.id + 1)}
              aria-label="Next experiment"
              className="p-1.5 rounded-sm border border-outline-variant bg-surface-container-lowest text-on-surface disabled:opacity-40 hover:bg-surface-container-low"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Status Selector */}
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span className="font-label text-label-sm text-on-surface-variant">
            Lab Status:
          </span>
          <div className="inline-flex rounded-sm border border-outline-variant p-0.5 bg-surface-container-low">
            {(
              [
                { id: 'pending', label: 'Pending' },
                { id: 'active', label: 'In Progress' },
                { id: 'done', label: 'Done' },
              ] as const
            ).map((opt) => {
              const selected = currentStatus === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSetStatus(experiment.id, opt.id)}
                  className={`px-gutter-sm py-1 rounded-sm font-label text-label-sm transition-colors ${
                    selected
                      ? opt.id === 'done'
                        ? 'bg-secondary text-on-secondary'
                        : opt.id === 'active'
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-lowest text-on-surface border border-outline-variant'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Split: Procedure & Notes (Left) + Simulated Terminal (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Left Column: Manual & Steps */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-md">
          <section className="bg-surface-container-lowest border border-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm font-label text-label-sm text-on-surface-variant tabular-nums">
                <span className={experiment.day === 'day1' ? 'text-primary' : 'text-secondary'}>
                  {experiment.day === 'day1' ? 'Day 1' : 'Day 2'} • Experiment {experiment.id}
                </span>
                <span aria-hidden="true">·</span>
                <span>{experiment.durationMinutes} min</span>
                <span aria-hidden="true">·</span>
                <span>{experiment.rubricCategory}</span>
              </div>
              <span className="font-code text-code-sm text-on-surface tabular-nums">
                {stepsDoneCount} / {experiment.steps.length} Steps Verified
              </span>
            </div>

            <h1 className="font-headline text-headline-lg text-on-surface">
              {experiment.title}
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              {experiment.aim}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm pt-gutter-sm border-t border-outline-variant text-body-md">
              <div>
                <span className="font-label text-label-sm text-on-surface-variant block">
                  Prerequisites
                </span>
                <span className="font-body text-body-md text-on-surface">
                  {experiment.prerequisites}
                </span>
              </div>
              <div>
                <span className="font-label text-label-sm text-on-surface-variant block">
                  Target VMs
                </span>
                <span className="font-code text-code-sm text-on-surface">
                  {experiment.targetVms
                    .map((id) => {
                      const m = LAB_MACHINES.find((vm) => vm.id === id);
                      return m ? `${m.shortName} (${m.ip})` : id;
                    })
                    .join(' · ')}
                </span>
              </div>
            </div>

            <div className="bg-primary-container/60 border border-primary/25 rounded-sm px-gutter-md py-gutter-sm flex items-start gap-gutter-sm">
              <ShieldAlert className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <p className="font-body text-label-sm text-on-primary-container">
                <strong>Lab Safety Note:</strong> {experiment.safetyNote}
              </p>
            </div>
          </section>

          {/* Procedure Steps */}
          <section className="flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-title-md text-on-surface">
              Practical Procedure Steps
            </h2>
            {experiment.steps.map((step) => {
              const isDone = Boolean(completedSteps[`${experiment.id}:${step.stepNumber}`]);
              const machine = LAB_MACHINES.find((m) => m.id === step.vm);
              return (
                <article
                  key={step.stepNumber}
                  className={`bg-surface-container-lowest border rounded p-gutter-md flex flex-col gap-gutter-sm ${
                    isDone ? 'border-secondary' : 'border-outline-variant'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                    <button
                      type="button"
                      onClick={() => onToggleStep(experiment.id, step.stepNumber)}
                      className="inline-flex items-center gap-gutter-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-5 h-5 text-secondary shrink-0" />
                      ) : (
                        <Circle className="w-5 h-5 text-outline shrink-0" />
                      )}
                      <span className="font-title text-title-md text-on-surface tabular-nums">
                        Step {step.stepNumber}: {step.title}
                      </span>
                    </button>

                    <span className="font-code text-code-sm text-on-surface-variant">
                      {machine?.shortName} · {machine?.ip}
                    </span>
                  </div>

                  <p className="font-body text-body-md text-on-surface-variant">
                    {step.explanation}
                  </p>

                  <div className="bg-terminal text-on-terminal rounded-sm p-gutter-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
                    <code className="font-code text-code-md overflow-x-auto whitespace-pre-wrap break-all">
                      {step.command}
                    </code>
                    <div className="flex items-center gap-gutter-xs shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopy(step.command)}
                        className="inline-flex items-center gap-1 px-gutter-sm py-1 rounded-sm bg-on-surface/40 hover:bg-on-surface/60 border border-terminal-muted/30 text-on-terminal font-label text-label-sm transition-colors"
                      >
                        {copiedCmd === step.command ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-secondary-container" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            Copy
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => runCommand(step.command, step.vm, step.stepNumber)}
                        className="inline-flex items-center gap-1 px-gutter-sm py-1 rounded-sm bg-primary text-on-primary hover:bg-on-primary-container font-label text-label-sm transition-colors"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        Run in Terminal
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>

          {/* Verification Questions & Student Observation Notes */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-md">
            <div>
              <h2 className="font-headline text-title-md text-on-surface mb-gutter-xs">
                Verification Checkpoints
              </h2>
              <ul className="list-disc pl-5 flex flex-col gap-1 font-body text-body-md text-on-surface-variant">
                {experiment.verificationQuestions.map((q, idx) => (
                  <li key={idx}>{q}</li>
                ))}
              </ul>
            </div>

            <div className="pt-gutter-sm border-t border-outline-variant flex flex-col gap-gutter-xs">
              <label
                htmlFor={`notes-exp-${experiment.id}`}
                className="font-label text-label-lg text-on-surface"
              >
                Student Lab Observations & Recorded Output
              </label>
              <textarea
                id={`notes-exp-${experiment.id}`}
                rows={3}
                value={notes[experiment.id] ?? ''}
                onChange={(e) => onSetNote(experiment.id, e.target.value)}
                placeholder={`Record observed IPs, open ports, or command outputs for Exp ${experiment.id}...`}
                className="rounded-sm border border-outline-variant bg-surface-container-low p-gutter-sm font-code text-code-sm text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
          </section>
        </div>

        {/* Right Column: Interactive Simulated Lab Terminal */}
        <aside className="lg:col-span-5 lg:sticky lg:top-20 bg-terminal text-on-terminal rounded border border-outline-variant overflow-hidden flex flex-col">
          <div className="px-gutter-md py-gutter-sm border-b border-terminal-muted/20 flex items-center justify-between gap-gutter-sm bg-on-surface">
            <div className="flex items-center gap-gutter-sm">
              <TerminalIcon className="w-4 h-4 text-primary-container" aria-hidden="true" />
              <span className="font-label text-label-lg text-on-terminal">
                Interactive Lab Terminal
              </span>
            </div>

            <div className="flex items-center gap-gutter-xs">
              <select
                aria-label="Active Virtual Machine"
                value={activeVm}
                onChange={(e) => setActiveVm(e.target.value as VmId)}
                className="rounded-sm bg-terminal border border-terminal-muted/40 text-on-terminal font-code text-code-sm px-2 py-0.5 focus:outline-none focus:border-primary"
              >
                <option value="kali">Kali (192.168.56.104)</option>
                <option value="ubuntu">Ubuntu (192.168.56.105)</option>
                <option value="metasploitable">Metasploitable2 (.103)</option>
              </select>
              <button
                type="button"
                onClick={() => setHistory([])}
                title="Clear terminal"
                aria-label="Clear terminal output"
                className="p-1 rounded-sm text-terminal-muted hover:text-on-terminal hover:bg-terminal/60"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="p-gutter-md font-code text-code-sm h-[420px] overflow-y-auto flex flex-col gap-gutter-sm">
            {history.length === 0 && (
              <p className="text-terminal-muted">
                Terminal cleared. Run a procedure step or type "help".
              </p>
            )}
            {history.map((entry) => (
              <div key={entry.id} className="flex flex-col gap-1">
                <div className="flex items-baseline gap-1.5 flex-wrap">
                  <span className="text-secondary-container font-medium shrink-0">
                    {entry.prompt}
                  </span>
                  <span className="text-on-terminal break-all">{entry.command}</span>
                </div>
                {entry.output && (
                  <pre
                    className={`whitespace-pre-wrap break-words pl-2 border-l ${
                      entry.isError
                        ? 'text-error-container border-error'
                        : 'text-terminal-muted border-terminal-muted/30'
                    }`}
                  >
                    {entry.output}
                  </pre>
                )}
              </div>
            ))}
            <div ref={terminalEndRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runCommand(terminalInput);
              setTerminalInput('');
            }}
            className="border-t border-terminal-muted/20 px-gutter-md py-gutter-sm flex items-center gap-gutter-sm bg-on-surface"
          >
            <span className="font-code text-code-sm text-secondary-container shrink-0">
              {VM_PROMPTS[activeVm]}
            </span>
            <input
              type="text"
              value={terminalInput}
              onChange={(e) => setTerminalInput(e.target.value)}
              placeholder="Type command (e.g. nmap -sV 192.168.56.105)"
              aria-label="Terminal command input"
              className="flex-1 bg-transparent text-on-terminal font-code text-code-sm placeholder:text-terminal-muted/60 focus:outline-none"
            />
            <button
              type="submit"
              className="px-gutter-sm py-1 rounded-sm bg-primary text-on-primary font-label text-label-sm hover:bg-on-primary-container transition-colors shrink-0"
            >
              Execute
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
};
