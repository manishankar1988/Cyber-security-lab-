import React, { useState } from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  Circle,
  Copy,
  Check,
  Play,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Search,
  Terminal,
} from 'lucide-react';
import {
  MANUAL_META,
  VAPT_SAFETY_NOTICE,
  VAPT_LEARNING_OUTCOMES,
  MANUAL_MACHINES,
  VAPT_NETWORK_ARRANGEMENT,
  VAPT_REQUIRED_TOOLS,
  VAPT_SETUP_STEPS,
  VAPT_PRACTICALS,
  OPTIONAL_DEFENSE_DEMOS,
  TWO_DAY_SCHEDULE,
  FINAL_STUDENT_CHALLENGE_TASKS,
  FINAL_SUBMISSION_DELIVERABLES,
  VAPT_RUBRIC,
  VAPT_TROUBLESHOOTING,
  VAPT_DIAGNOSTIC_COMMANDS,
  CYBERSECURITY_LAB_RULES,
  VAPT_REFERENCES,
} from '../data/vaptData';

export type VaptSubTab =
  | 'overview'
  | 'setup'
  | 'practicals'
  | 'defense-report'
  | 'assessment'
  | 'troubleshooting';

interface VaptPracticalSectionProps {
  initialPracticalId?: number;
  vaptDone: Record<number, boolean>;
  vaptObservations: Record<string, string>;
  vaptReport: Record<string, string>;
  challengeTasks?: Record<string, boolean>;
  onToggleChallengeTask?: (taskId: string) => void;
  onToggleVaptDone: (practicalId: number) => void;
  onSetVaptObservation: (practicalId: number, field: string, value: string) => void;
  onSetVaptReportField: (field: string, value: string) => void;
}

const SUB_TABS: { id: VaptSubTab; label: string }[] = [
  { id: 'overview', label: 'Overview & Schedule' },
  { id: 'setup', label: 'Lab, Kali & DVWA Setup' },
  { id: 'practicals', label: 'Experiments 1–9' },
  { id: 'defense-report', label: 'Sec 14 & Report' },
  { id: 'assessment', label: 'Challenge, Rubric & Rules' },
  { id: 'troubleshooting', label: 'Troubleshooting (20)' },
];

export const VaptPracticalSection: React.FC<VaptPracticalSectionProps> = ({
  initialPracticalId,
  vaptDone,
  vaptObservations,
  vaptReport,
  challengeTasks = {},
  onToggleChallengeTask,
  onToggleVaptDone,
  onSetVaptObservation,
  onSetVaptReportField,
}) => {
  const [subTab, setSubTab] = useState<VaptSubTab>(
    initialPracticalId ? 'practicals' : 'overview'
  );
  const [selectedPracticalId, setSelectedPracticalId] = useState<number>(
    initialPracticalId ?? 1
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [openOutputs, setOpenOutputs] = useState<Record<string, boolean>>({});
  const [vivaExpanded, setVivaExpanded] = useState<boolean>(true);
  const [troubleQuery, setTroubleQuery] = useState<string>('');

  const selectedPractical =
    VAPT_PRACTICALS.find((p) => p.id === selectedPracticalId) ?? VAPT_PRACTICALS[0];

  const completedVaptCount = VAPT_PRACTICALS.filter((p) => vaptDone[p.id]).length;

  const filteredTrouble = VAPT_TROUBLESHOOTING.filter((item) => {
    const q = troubleQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.problem.toLowerCase().includes(q) ||
      item.action.toLowerCase().includes(q)
    );
  });

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  const openPractical = (id: number) => {
    setSelectedPracticalId(id);
    setSubTab('practicals');
  };

  const handleCopyReportMarkdown = async () => {
    const get = (k: string, fallback = '') => vaptReport[k] || fallback;
    const md = `# Practical Report — ${get('expTitle', selectedPractical.title)}

## Experiment Details
- Experiment number: ${get('expNumber', `Experiment ${selectedPractical.id}`)}
- Experiment title: ${get('expTitle', selectedPractical.title)}
- Student name: ${get('studentName', '[Student Name]')}
- Register number: ${get('registerNumber', '[Register Number]')}
- Date: ${get('date', '2026-12-06')}
- Lab environment: ${get('environmentMeta', 'VirtualBox Host-Only (192.168.56.0/24) + Local Docker DVWA')}
- Tools and versions: ${get('tools', selectedPractical.tools)}

## Objective
${get('objective', selectedPractical.objective)}

## Environment
${get('environment', selectedPractical.requirements)}

## Procedure & Commands Executed
${get('procedure', '1. Verified VirtualBox Host-Only / localhost configuration.\n2. Executed manual steps.\n3. Restored test settings (/etc/hosts and ARP neighbour cache).')}

## Evidence (Screenshots & Outputs)
${get('evidence', '[Attach screenshots, Wireshark captures, or command outputs]')}

## Observations
${get('observations', '[Record actual results observed]')}

## Security Implications
${get('analysis', '- Weakness demonstrated:\n- Enabling conditions:\n- Potential impact:')}

## Recommended Preventive Measures
${get('remediation', '[Describe practical defensive controls]')}

## Cleanup Confirmation
${get('conclusion', 'Confirmed that temporary servers, Ettercap ARP spoofing, and /etc/hosts overrides were stopped and restored.')}

---
*Manual created by Dr. Manishankar S, Associate Dean, Sahrdaya College of Engineering and Technology*
`;
    await handleCopy('report-markdown', md);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Header Banner */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="px-gutter-sm py-0.5 rounded-full bg-surface-container text-on-surface border border-outline-variant font-label text-label-sm tabular-nums">
                9 Experiments • {MANUAL_META.duration}
              </span>
              <span className="px-gutter-sm py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                {MANUAL_META.level} • {MANUAL_META.platform}
              </span>
            </div>
            <h1 className="font-headline text-headline-lg text-on-surface">
              {MANUAL_META.title}: Complete Practical Manual
            </h1>
            <p className="font-body text-body-md text-on-surface-variant max-w-prose">
              {MANUAL_META.subtitle}. Includes every setup command, Docker DVWA initialization, SQLi, XSS, John the Ripper, Foremost/Autopsy, Wireshark, 3-VM Ettercap ARP MITM, localhost ApacheBench DoS, Nmap, and /etc/hosts DNS lab.
            </p>
            <p className="font-label text-label-lg text-secondary">
              Created by Dr. Manishankar S, Associate Dean, Sahrdaya College of Engineering and Technology
            </p>
          </div>

          <div className="bg-surface-container-low border border-outline-variant rounded-sm px-gutter-md py-gutter-sm flex flex-col gap-1 shrink-0">
            <span className="font-label text-label-sm text-on-surface-variant">
              Manual Progress
            </span>
            <span className="font-code text-title-md text-on-surface tabular-nums">
              {completedVaptCount} / {VAPT_PRACTICALS.length} Completed
            </span>
          </div>
        </div>

        <div className="bg-primary-container/60 border border-primary/25 rounded-sm px-gutter-md py-gutter-sm flex items-start gap-gutter-sm">
          <ShieldAlert className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
          <p className="font-body text-label-sm text-on-primary-container">
            <strong>Workshop Safety Requirement:</strong> {VAPT_SAFETY_NOTICE}
          </p>
        </div>

        {/* Sub-navigation Tabs */}
        <div
          role="tablist"
          aria-label="Hands-On Workshop Manual Sections"
          className="flex flex-wrap items-center gap-gutter-sm pt-gutter-sm border-t border-outline-variant"
        >
          {SUB_TABS.map((tab) => {
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setSubTab(tab.id)}
                className={`px-gutter-sm py-1.5 rounded-sm font-label text-label-lg whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* TAB 1: Overview & Schedule */}
      {subTab === 'overview' && (
        <div className="flex flex-col gap-gutter-lg">
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
            {VAPT_PRACTICALS.map((prac) => {
              const done = Boolean(vaptDone[prac.id]);
              return (
                <button
                  key={prac.id}
                  type="button"
                  onClick={() => openPractical(prac.id)}
                  className={`h-full text-left bg-surface-container-lowest border rounded p-gutter-md flex flex-col justify-between gap-gutter-sm hover:border-primary transition-colors ${
                    done ? 'border-secondary' : 'border-outline-variant'
                  }`}
                >
                  <div className="flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between gap-gutter-xs">
                      <span className="font-label text-label-sm text-primary tabular-nums">
                        {prac.day} · Exp {prac.id} · {prac.duration}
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
                    <h2 className="font-title text-title-md text-on-surface">
                      {prac.shortTitle}
                    </h2>
                    <p className="font-body text-body-md text-on-surface-variant">
                      {prac.objective}
                    </p>
                  </div>
                  <div className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
                    <span className="font-code text-code-sm text-on-surface-variant truncate">
                      {prac.tools}
                    </span>
                    <ArrowRight className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                  </div>
                </button>
              );
            })}
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
            <article className="lg:col-span-6 bg-surface-container-lowest border border-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-on-surface">
                1. Workshop Objectives
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                By completing the 9 practical exercises, students will be able to:
              </p>
              <ol className="list-decimal pl-5 flex flex-col gap-1.5 font-body text-body-md text-on-surface">
                {VAPT_LEARNING_OUTCOMES.map((outcome, i) => (
                  <li key={i}>{outcome}</li>
                ))}
              </ol>
            </article>

            <article className="lg:col-span-6 bg-surface-container-lowest border border-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-md text-on-surface">
                15. Two-Day Workshop Schedule
              </h2>
              <div className="flex flex-col gap-gutter-md">
                {TWO_DAY_SCHEDULE.map((block) => (
                  <div key={block.day} className="flex flex-col gap-1">
                    <h3 className="font-title text-title-md text-primary">
                      {block.day}
                    </h3>
                    <div className="flex flex-col">
                      {block.rows.map((row) => (
                        <div
                          key={`${block.day}-${row.time}`}
                          className="flex items-center justify-between gap-gutter-sm py-1.5 border-b border-outline-variant/60 last:border-b-0 font-body text-body-md"
                        >
                          <span className="font-code text-code-sm text-on-surface-variant tabular-nums shrink-0">
                            {row.time}
                          </span>
                          <span className="text-on-surface text-right">{row.activity}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </article>
          </section>
        </div>
      )}

      {/* TAB 2: Lab, Kali & DVWA Setup */}
      {subTab === 'setup' && (
        <div className="flex flex-col gap-gutter-lg">
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
            <article className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-on-surface">
                2.1 Three-VM VirtualBox Configuration
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Experiments 1–5 and 7–9 use Kali and Ubuntu Client/Server. Experiment 6 (ARP MITM) requires all three VMs on the same Host-only network.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse font-body text-body-md">
                  <thead>
                    <tr className="border-b border-outline-variant text-on-surface-variant font-label text-label-sm uppercase">
                      <th className="py-2 pr-4">Machine</th>
                      <th className="py-2 pr-4">Role</th>
                      <th className="py-2 pr-4">Example IP</th>
                      <th className="py-2">VirtualBox Network</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MANUAL_MACHINES.map((m) => (
                      <tr key={m.machine} className="border-b border-outline-variant/60 last:border-b-0">
                        <td className="py-2 pr-4 font-medium text-on-surface whitespace-nowrap">
                          {m.machine}
                        </td>
                        <td className="py-2 pr-4 text-on-surface-variant">{m.role}</td>
                        <td className="py-2 pr-4 font-code text-code-sm text-primary tabular-nums whitespace-nowrap">
                          {m.ip}
                        </td>
                        <td className="py-2 font-code text-code-sm text-on-surface-variant whitespace-nowrap">
                          {m.network}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <ul className="list-disc pl-5 flex flex-col gap-1 font-body text-label-sm text-on-surface-variant pt-2 border-t border-outline-variant">
                {VAPT_NETWORK_ARRANGEMENT.map((rule, idx) => (
                  <li key={idx}>{rule}</li>
                ))}
              </ul>
            </article>

            <article className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-title-md text-on-surface">
                Primary Workshop Tools
              </h2>
              <div className="flex flex-col gap-1.5 overflow-y-auto">
                {VAPT_REQUIRED_TOOLS.map((row) => (
                  <div
                    key={row.tool}
                    className="flex flex-col py-1.5 border-b border-outline-variant/60 last:border-b-0"
                  >
                    <span className="font-code text-code-sm text-on-surface font-medium">
                      {row.tool}
                    </span>
                    <span className="font-body text-label-sm text-on-surface-variant">
                      {row.purpose}
                    </span>
                  </div>
                ))}
              </div>
            </article>
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md items-start">
            {VAPT_SETUP_STEPS.map((block) => (
              <article
                key={block.title}
                className="bg-surface-container-lowest border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-sm"
              >
                <div className="flex items-center justify-between gap-gutter-sm">
                  <h3 className="font-title text-title-md text-on-surface">
                    {block.title}
                  </h3>
                  <span className="font-code text-code-sm text-primary shrink-0">
                    {block.sectionRef}
                  </span>
                </div>
                <p className="font-body text-body-md text-on-surface-variant">
                  {block.description}
                </p>
                {block.notes && (
                  <ul className="list-disc pl-5 flex flex-col gap-1 font-body text-label-sm text-on-surface-variant">
                    {block.notes.map((n, idx) => (
                      <li key={idx}>{n}</li>
                    ))}
                  </ul>
                )}
                <div className="flex flex-col gap-gutter-sm">
                  {block.commands.map((cmd) => {
                    const outKey = `setup-${cmd.label}`;
                    const showSim = Boolean(openOutputs[outKey]);
                    return (
                      <div key={cmd.label} className="flex flex-col gap-1">
                        <div className="flex items-center justify-between gap-gutter-sm">
                          <span className="font-label text-label-sm text-on-surface-variant">
                            {cmd.label}
                          </span>
                          {cmd.vm && (
                            <span className="font-code text-[11px] text-secondary">
                              {cmd.vm}
                            </span>
                          )}
                        </div>
                        <div className="bg-terminal text-on-terminal rounded-sm p-gutter-sm flex flex-col gap-gutter-xs">
                          <div className="flex items-start justify-between gap-gutter-sm">
                            <pre className="font-code text-code-sm overflow-x-auto whitespace-pre-wrap">
                              {cmd.code}
                            </pre>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleCopy(outKey, cmd.code)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-sm bg-on-surface/40 hover:bg-on-surface/60 text-on-terminal font-label text-label-sm"
                              >
                                {copiedKey === outKey ? (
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
                              {cmd.simulatedOutput && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setOpenOutputs((prev) => ({
                                      ...prev,
                                      [outKey]: !prev[outKey],
                                    }))
                                  }
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-sm bg-primary text-on-primary hover:bg-on-primary-container font-label text-label-sm"
                                >
                                  <Play className="w-3 h-3 fill-current" />
                                  {showSim ? 'Hide' : 'Expected'}
                                </button>
                              )}
                            </div>
                          </div>
                          {cmd.simulatedOutput && showSim && (
                            <pre className="font-code text-code-sm text-secondary-container border-t border-terminal-muted/30 pt-2 whitespace-pre-wrap">
                              {cmd.simulatedOutput}
                            </pre>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>
            ))}
          </section>
        </div>
      )}

      {/* TAB 3: Experiments 1-9 */}
      {subTab === 'practicals' && (
        <div className="flex flex-col gap-gutter-md">
          {/* Experiment Switcher */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded p-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex flex-wrap items-center gap-gutter-xs">
              {VAPT_PRACTICALS.map((p) => {
                const active = p.id === selectedPractical.id;
                const done = Boolean(vaptDone[p.id]);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPracticalId(p.id)}
                    className={`inline-flex items-center gap-1.5 px-gutter-sm py-1.5 rounded-sm font-label text-label-sm transition-colors ${
                      active
                        ? 'bg-primary-container text-on-primary-container border border-primary/40'
                        : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-secondary shrink-0" />
                    ) : (
                      <Circle className="w-3.5 h-3.5 text-outline shrink-0" />
                    )}
                    E{p.id}: {p.shortTitle}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onToggleVaptDone(selectedPractical.id)}
              className={`px-gutter-md py-1.5 rounded-sm font-label text-label-sm transition-colors shrink-0 ${
                vaptDone[selectedPractical.id]
                  ? 'bg-secondary text-on-secondary'
                  : 'bg-surface-container text-on-surface border border-outline-variant hover:border-secondary'
              }`}
            >
              {vaptDone[selectedPractical.id] ? 'Completed' : 'Mark as Complete'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            {/* Left: Procedure, Commands & Student Tasks */}
            <div className="lg:col-span-7 flex flex-col gap-gutter-md">
              <article className="bg-surface-container-lowest border border-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-sm">
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm font-label text-label-sm text-on-surface-variant tabular-nums">
                  <span className="text-primary">
                    {selectedPractical.day} • Experiment {selectedPractical.id} • {selectedPractical.duration}
                  </span>
                  <span>
                    {selectedPractical.difficulty} • Rubric: {selectedPractical.marks} Marks
                  </span>
                </div>
                <h2 className="font-headline text-headline-lg text-on-surface">
                  {selectedPractical.title}
                </h2>
                <p className="font-body text-body-md text-on-surface-variant">
                  <strong>Objective:</strong> {selectedPractical.objective}
                </p>
                {selectedPractical.background && (
                  <p className="font-body text-body-md text-on-surface-variant">
                    <strong>Background:</strong> {selectedPractical.background}
                  </p>
                )}
                <p className="font-body text-body-md text-on-surface-variant">
                  <strong>Tools &amp; Setup:</strong> {selectedPractical.tools} — {selectedPractical.requirements}
                </p>
              </article>

              {selectedPractical.sections.map((sec) => (
                <article
                  key={sec.heading}
                  className="bg-surface-container-lowest border border-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-sm"
                >
                  <h3 className="font-headline text-title-md text-on-surface">
                    {sec.heading}
                  </h3>

                  {sec.paragraphs?.map((para, idx) => (
                    <p key={idx} className="font-body text-body-md text-on-surface-variant">
                      {para}
                    </p>
                  ))}

                  {sec.steps && (
                    <ol className="list-decimal pl-5 flex flex-col gap-1.5 font-body text-body-md text-on-surface">
                      {sec.steps.map((st, idx) => (
                        <li key={idx}>{st}</li>
                      ))}
                    </ol>
                  )}

                  {sec.bullets && (
                    <ul className="list-disc pl-5 flex flex-col gap-1.5 font-body text-body-md text-on-surface-variant">
                      {sec.bullets.map((b, idx) => (
                        <li key={idx}>{b}</li>
                      ))}
                    </ul>
                  )}

                  {sec.table && (
                    <div className="overflow-x-auto border border-outline-variant rounded-sm">
                      <table className="w-full text-left border-collapse font-body text-body-md">
                        <thead>
                          <tr className="bg-surface-container-low border-b border-outline-variant font-label text-label-sm text-on-surface-variant">
                            {sec.table.headers.map((h) => (
                              <th key={h} className="py-2 px-3">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {sec.table.rows.map((row, rIdx) => (
                            <tr key={rIdx} className="border-b border-outline-variant/60 last:border-b-0">
                              {row.map((cell, cIdx) => (
                                <td key={cIdx} className="py-2 px-3 text-on-surface-variant">
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {sec.codeBlocks?.map((cb) => {
                    const outKey = `${selectedPractical.id}-${cb.label}`;
                    const showSim = Boolean(openOutputs[outKey]);
                    return (
                      <div key={cb.label} className="flex flex-col gap-1 mt-1">
                        <div className="flex items-center justify-between gap-gutter-sm">
                          <span className="font-label text-label-sm text-on-surface-variant">
                            {cb.label}
                          </span>
                          {cb.vm && (
                            <span className="font-code text-[11px] text-secondary">
                              {cb.vm}
                            </span>
                          )}
                        </div>
                        <div className="bg-terminal text-on-terminal rounded-sm p-gutter-sm flex flex-col gap-gutter-xs">
                          <div className="flex items-start justify-between gap-gutter-sm">
                            <pre className="font-code text-code-sm overflow-x-auto whitespace-pre-wrap">
                              {cb.code}
                            </pre>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleCopy(outKey, cb.code)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-sm bg-on-surface/40 hover:bg-on-surface/60 text-on-terminal font-label text-label-sm"
                              >
                                {copiedKey === outKey ? (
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
                              {cb.simulatedOutput && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setOpenOutputs((prev) => ({
                                      ...prev,
                                      [outKey]: !prev[outKey],
                                    }))
                                  }
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-sm bg-primary text-on-primary hover:bg-on-primary-container font-label text-label-sm"
                                >
                                  <Play className="w-3 h-3 fill-current" />
                                  {showSim ? 'Hide Output' : 'Expected'}
                                </button>
                              )}
                            </div>
                          </div>
                          {cb.simulatedOutput && showSim && (
                            <pre className="font-code text-code-sm text-secondary-container border-t border-terminal-muted/30 pt-2 whitespace-pre-wrap">
                              {cb.simulatedOutput}
                            </pre>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </article>
              ))}

              {/* Student Tasks & Expected Learning Outcome */}
              <article className="bg-surface-container-low border border-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-sm">
                <h3 className="font-headline text-title-md text-on-surface">
                  Student Tasks ({selectedPractical.studentTasks.length})
                </h3>
                <ol className="list-decimal pl-5 flex flex-col gap-1.5 font-body text-body-md text-on-surface">
                  {selectedPractical.studentTasks.map((task, idx) => (
                    <li key={idx}>{task}</li>
                  ))}
                </ol>
                <p className="font-body text-label-sm text-secondary pt-gutter-xs border-t border-outline-variant">
                  <strong>Expected learning outcome:</strong> {selectedPractical.expectedOutcome}
                </p>
              </article>
            </div>

            {/* Right: Student Observation Sheet + Viva Questions */}
            <aside className="lg:col-span-5 flex flex-col gap-gutter-md">
              <div className="bg-surface-container-lowest border border-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <h3 className="font-headline text-title-md text-on-surface">
                    Student Observation Sheet
                  </h3>
                  <span className="font-label text-label-sm text-secondary">
                    Auto-saved
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-sm">
                  {selectedPractical.observationFields.map((field) => {
                    const key = `${selectedPractical.id}:${field}`;
                    return (
                      <div key={field} className="flex flex-col gap-1">
                        <label
                          htmlFor={`obs-${key}`}
                          className="font-label text-label-sm text-on-surface-variant"
                        >
                          {field}
                        </label>
                        <input
                          id={`obs-${key}`}
                          type="text"
                          value={vaptObservations[key] ?? ''}
                          onChange={(e) =>
                            onSetVaptObservation(
                              selectedPractical.id,
                              field,
                              e.target.value
                            )
                          }
                          placeholder={`Record ${field.toLowerCase()}...`}
                          className="rounded-sm border border-outline-variant bg-surface-container-low px-gutter-sm py-1.5 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setVivaExpanded((prev) => !prev)}
                  className="flex items-center justify-between w-full text-left"
                >
                  <h3 className="font-headline text-title-md text-on-surface">
                    Review &amp; Viva Questions ({selectedPractical.vivaQuestions.length})
                  </h3>
                  {vivaExpanded ? (
                    <ChevronUp className="w-4 h-4 text-on-surface-variant" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-on-surface-variant" />
                  )}
                </button>
                {vivaExpanded && (
                  <ol className="list-decimal pl-5 flex flex-col gap-1.5 font-body text-body-md text-on-surface-variant">
                    {selectedPractical.vivaQuestions.map((q, idx) => (
                      <li key={idx}>{q}</li>
                    ))}
                  </ol>
                )}
              </div>
            </aside>
          </div>
        </div>
      )}

      {/* TAB 4: Section 14 Optional Defense Demos & Report Template */}
      {subTab === 'defense-report' && (
        <div className="flex flex-col gap-gutter-lg">
          <section className="flex flex-col gap-gutter-md">
            <div>
              <span className="font-label text-label-sm text-secondary uppercase">
                Section 14 • Optional Defensive Commands
              </span>
              <h2 className="font-headline text-headline-md text-on-surface mt-1">
                Optional Firewall &amp; Log-Analysis Demonstrations
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-md items-stretch">
              {OPTIONAL_DEFENSE_DEMOS.map((demo) => {
                const copyKey = `sec14-${demo.sectionRef}`;
                return (
                  <article
                    key={demo.sectionRef}
                    className="bg-surface-container-lowest border border-outline-variant rounded p-gutter-md flex flex-col justify-between gap-gutter-sm"
                  >
                    <div className="flex flex-col gap-gutter-xs">
                      <div className="flex items-center justify-between gap-gutter-xs">
                        <span className="font-code text-code-sm text-secondary">
                          {demo.sectionRef}
                        </span>
                        <span className="font-label text-label-sm text-on-surface-variant">
                          {demo.vm}
                        </span>
                      </div>
                      <h3 className="font-title text-title-md text-on-surface">
                        {demo.title}
                      </h3>
                      <p className="font-body text-body-md text-on-surface-variant">
                        {demo.description}
                      </p>
                    </div>
                    <div className="bg-terminal text-on-terminal rounded-sm p-gutter-sm flex items-start justify-between gap-gutter-sm">
                      <pre className="font-code text-code-sm whitespace-pre-wrap overflow-x-auto">
                        {demo.code}
                      </pre>
                      <button
                        type="button"
                        onClick={() => handleCopy(copyKey, demo.code)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-sm bg-on-surface/40 hover:bg-on-surface/60 text-on-terminal font-label text-label-sm shrink-0"
                      >
                        {copiedKey === copyKey ? (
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
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="bg-surface-container-lowest border border-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">
                  Team &amp; Student Practical Report Builder
                </h2>
                <p className="font-body text-body-md text-on-surface-variant">
                  Document commands executed, observations, security implications, preventive measures, and restoration confirmation, then export as Markdown.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyReportMarkdown}
                className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-primary text-on-primary hover:bg-on-primary-container font-label text-label-lg whitespace-nowrap shrink-0"
              >
                {copiedKey === 'report-markdown' ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copied Markdown Report
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy Markdown Report
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
              {[
                { key: 'expNumber', label: 'Experiment number', placeholder: 'Experiment 1–9 / Final Challenge' },
                { key: 'expTitle', label: 'Experiment title', placeholder: 'Controlled ARP MITM / SQLi' },
                { key: 'studentName', label: 'Student / Team names', placeholder: 'Team member names' },
                { key: 'registerNumber', label: 'Register numbers', placeholder: 'ID / Roll no.' },
                { key: 'date', label: 'Date', placeholder: '2026-12-06' },
                { key: 'tools', label: 'Tools used', placeholder: 'DVWA, John, ExifTool, Wireshark, Ettercap, Nmap' },
              ].map((f) => (
                <div key={f.key} className="flex flex-col gap-1">
                  <label htmlFor={`rep-${f.key}`} className="font-label text-label-sm text-on-surface-variant">
                    {f.label}
                  </label>
                  <input
                    id={`rep-${f.key}`}
                    type="text"
                    value={vaptReport[f.key] ?? ''}
                    onChange={(e) => onSetVaptReportField(f.key, e.target.value)}
                    placeholder={f.placeholder}
                    className="rounded-sm border border-outline-variant bg-surface-container-low px-gutter-sm py-1.5 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              {[
                { key: 'objective', label: 'Objective', placeholder: 'State the objective of the practical.' },
                { key: 'environment', label: 'Lab environment & IPs', placeholder: 'Kali .104, Ubuntu Client .105, Ubuntu Server .106 / Docker DVWA' },
                { key: 'procedure', label: 'Commands executed', placeholder: 'Paste exact terminal commands executed.' },
                { key: 'evidence', label: 'Screenshots & packet evidence', placeholder: 'Screenshot filenames, pcap names, or hashes.' },
                { key: 'observations', label: 'Observations', placeholder: 'Record outputs before, during, and after.' },
                { key: 'analysis', label: 'Security implications', placeholder: 'Explain impact and attack mechanics.' },
                { key: 'remediation', label: 'Recommended preventive measures', placeholder: 'Parameterized queries, Argon2id, DAI, rate limits, UFW, DNSSEC.' },
                { key: 'conclusion', label: 'Cleanup confirmation', placeholder: 'Confirm Ettercap stopped, ARP flushed, and /etc/hosts restored.' },
              ].map((area) => (
                <div key={area.key} className="flex flex-col gap-1">
                  <label htmlFor={`rep-${area.key}`} className="font-label text-label-sm text-on-surface-variant">
                    {area.label}
                  </label>
                  <textarea
                    id={`rep-${area.key}`}
                    rows={3}
                    value={vaptReport[area.key] ?? ''}
                    onChange={(e) => onSetVaptReportField(area.key, e.target.value)}
                    placeholder={area.placeholder}
                    className="rounded-sm border border-outline-variant bg-surface-container-low p-gutter-sm font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 5: Challenge, Rubric, Lab Rules & References */}
      {subTab === 'assessment' && (
        <div className="flex flex-col gap-gutter-lg">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
            <article className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-headline text-headline-md text-on-surface">
                  16. Final Student Challenge (Teams of 3–4)
                </h2>
                <span className="font-code text-code-sm text-secondary tabular-nums">
                  {FINAL_STUDENT_CHALLENGE_TASKS.filter((t) => challengeTasks[t.id]).length} / 9 Tasks
                </span>
              </div>
              <div className="flex flex-col gap-1.5">
                {FINAL_STUDENT_CHALLENGE_TASKS.map((task, idx) => {
                  const checked = Boolean(challengeTasks[task.id]);
                  return (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded-sm border border-outline-variant/70 bg-surface-container-low"
                    >
                      <button
                        type="button"
                        onClick={() => onToggleChallengeTask?.(task.id)}
                        className="flex items-start gap-gutter-sm text-left flex-1"
                      >
                        {checked ? (
                          <CheckCircle2 className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-4 h-4 text-outline shrink-0 mt-0.5" />
                        )}
                        <span
                          className={`font-body text-body-md ${
                            checked ? 'line-through text-on-surface-variant' : 'text-on-surface'
                          }`}
                        >
                          {idx + 1}. {task.text}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openPractical(task.experimentId)}
                        className="font-code text-code-sm text-primary hover:underline shrink-0"
                      >
                        Exp {task.experimentId}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="pt-gutter-sm border-t border-outline-variant">
                <h3 className="font-label text-label-lg text-on-surface mb-1">
                  Required Team Submission Package
                </h3>
                <ul className="list-disc pl-5 grid grid-cols-1 sm:grid-cols-2 gap-1 font-body text-label-sm text-on-surface-variant">
                  {FINAL_SUBMISSION_DELIVERABLES.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </article>

            <article className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-sm">
              <div>
                <div className="flex items-center justify-between mb-gutter-sm">
                  <h2 className="font-headline text-headline-md text-on-surface">
                    17. Assessment Rubric
                  </h2>
                  <span className="font-code text-code-sm text-primary tabular-nums">
                    Total: 100 Marks
                  </span>
                </div>
                <div className="flex flex-col">
                  {VAPT_RUBRIC.map((row) => (
                    <div
                      key={row.component}
                      className="flex justify-between py-2 border-b border-outline-variant/70 last:border-b-0 font-body text-body-md"
                    >
                      <span className="text-on-surface">{row.component}</span>
                      <span className="font-code text-code-sm tabular-nums">{row.marks}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-between pt-2 border-t border-outline-variant font-title text-title-md">
                <span>Total</span>
                <span className="font-code text-primary tabular-nums">100 Marks</span>
              </div>
            </article>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
            <article className="lg:col-span-6 bg-surface-container-lowest border border-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-title-md text-on-surface">
                19. Cybersecurity Lab Rules
              </h2>
              <ol className="list-decimal pl-5 flex flex-col gap-1.5 font-body text-body-md text-on-surface-variant">
                {CYBERSECURITY_LAB_RULES.map((rule, idx) => (
                  <li key={idx}>{rule}</li>
                ))}
              </ol>
            </article>

            <article className="lg:col-span-6 bg-surface-container-lowest border border-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-title-md text-on-surface">
                20. Authoritative References
              </h2>
              <ol className="list-decimal pl-5 flex flex-col gap-2 font-body text-body-md">
                {VAPT_REFERENCES.map((ref) => (
                  <li key={ref.url} className="text-on-surface">
                    <a
                      href={ref.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-primary hover:underline"
                    >
                      <span>{ref.title}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ol>
            </article>
          </div>
        </div>
      )}

      {/* TAB 6: Troubleshooting (20 rows) */}
      {subTab === 'troubleshooting' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          <section className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-on-surface">
                18. Troubleshooting Guide ({filteredTrouble.length} / {VAPT_TROUBLESHOOTING.length})
              </h2>
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={troubleQuery}
                  onChange={(e) => setTroubleQuery(e.target.value)}
                  placeholder="Filter issue or tool..."
                  aria-label="Filter troubleshooting guide"
                  className="w-full pl-9 pr-3 py-1.5 rounded-sm border border-outline-variant bg-surface-container-low font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-body text-body-md">
                <thead>
                  <tr className="border-b border-outline-variant text-on-surface-variant font-label text-label-sm uppercase">
                    <th className="py-2 pr-4">Problem</th>
                    <th className="py-2">Suggested Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTrouble.map((item) => (
                    <tr key={item.problem} className="border-b border-outline-variant/60 last:border-b-0">
                      <td className="py-2.5 pr-4 font-medium text-on-surface">
                        {item.problem}
                      </td>
                      <td className="py-2.5 text-on-surface-variant">{item.action}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <aside className="lg:col-span-4 bg-surface-container-low border border-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-sm">
            <h3 className="font-headline text-title-md text-on-surface flex items-center gap-1.5">
              <Terminal className="w-4 h-4 text-primary" />
              Quick Diagnostic Commands
            </h3>
            <div className="bg-terminal text-on-terminal rounded-sm p-gutter-md flex flex-col gap-gutter-sm">
              <pre className="font-code text-code-sm whitespace-pre-wrap">
                {VAPT_DIAGNOSTIC_COMMANDS}
              </pre>
              <button
                type="button"
                onClick={() => handleCopy('diag-cmds', VAPT_DIAGNOSTIC_COMMANDS)}
                className="inline-flex items-center justify-center gap-1.5 px-gutter-sm py-1.5 rounded-sm bg-on-surface/50 hover:bg-on-surface/70 text-on-terminal font-label text-label-sm"
              >
                {copiedKey === 'diag-cmds' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-secondary-container" />
                    Copied Diagnostics
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Commands
                  </>
                )}
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
