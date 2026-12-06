import React, { useState } from 'react';
import { Search, Copy, Check, ArrowRight } from 'lucide-react';
import { COMMAND_REFERENCE, ToolCategory } from '../data/workshopData';

interface CommandReferenceProps {
  onOpenExperiment: (expId: number) => void;
}

const CATEGORY_TABS: { id: 'all' | ToolCategory; label: string }[] = [
  { id: 'all', label: 'All Tools' },
  { id: 'kali', label: 'Kali Basics & Files' },
  { id: 'network', label: 'Nmap, SSH & Wireshark' },
  { id: 'defense', label: 'Hashing, GPG, Logs & UFW' },
  { id: 'metasploit', label: 'Metasploit & Lynis' },
];

export const CommandReference: React.FC<CommandReferenceProps> = ({
  onOpenExperiment,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | ToolCategory>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = COMMAND_REFERENCE.filter((item) => {
    const matchCat = category === 'all' || item.category === category;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      item.command.toLowerCase().includes(q) ||
      item.syntax.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.flags.some(
        (f) =>
          f.flag.toLowerCase().includes(q) || f.meaning.toLowerCase().includes(q)
      );
    return matchCat && matchQuery;
  });

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <section className="bg-surface-container-lowest border border-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div>
            <span className="font-label text-label-sm text-primary uppercase">
              Workshop Pocket Field Manual
            </span>
            <h1 className="font-headline text-headline-lg text-on-surface mt-1">
              Command Reference
            </h1>
            <p className="font-body text-body-md text-on-surface-variant max-w-prose mt-1">
              Essential Linux, networking, Docker DVWA, forensics, Ettercap ARP, ApacheBench, UFW, and Metasploit commands mapped across Experiments 1–20 and the 9-experiment Hands-On Manual.
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search
              className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search command, flag, or tool..."
              aria-label="Search commands"
              className="w-full pl-9 pr-3 py-2 rounded-sm border border-outline-variant bg-surface-container-low font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
          {CATEGORY_TABS.map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`px-gutter-sm py-1.5 rounded-sm font-label text-label-lg whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-primary-container text-on-primary-container'
                    : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="bg-surface-container-lowest border border-outline-variant rounded p-gutter-xl text-center">
          <p className="font-title text-title-md text-on-surface">
            No matching commands found for "{query}".
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
            className="mt-gutter-sm px-gutter-md py-1.5 rounded-sm bg-primary text-on-primary font-label text-label-lg"
          >
            Clear Search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="bg-surface-container-lowest border border-outline-variant rounded p-gutter-md flex flex-col justify-between gap-gutter-sm"
            >
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <h2 className="font-title text-title-md text-on-surface">
                    {item.command}
                  </h2>
                  <span className="font-code text-code-sm text-on-surface-variant">
                    {item.vm}
                  </span>
                </div>

                <p className="font-body text-body-md text-on-surface-variant">
                  {item.summary}
                </p>

                <div className="bg-terminal text-on-terminal rounded-sm px-gutter-sm py-2 flex items-center justify-between gap-gutter-sm">
                  <code className="font-code text-code-sm overflow-x-auto">
                    {item.example}
                  </code>
                  <button
                    type="button"
                    onClick={() => handleCopy(item.id, item.example)}
                    aria-label={`Copy ${item.command} example`}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-sm bg-on-surface/50 hover:bg-on-surface/70 text-on-terminal font-label text-label-sm shrink-0"
                  >
                    {copiedId === item.id ? (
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

                <div className="flex flex-col gap-1 pt-gutter-xs">
                  {item.flags.map((f) => (
                    <div
                      key={f.flag}
                      className="flex items-baseline justify-between gap-gutter-md border-b border-outline-variant/60 py-1 text-body-md"
                    >
                      <code className="font-code text-code-sm text-primary shrink-0">
                        {f.flag}
                      </code>
                      <span className="font-body text-label-sm text-on-surface-variant text-right">
                        {f.meaning}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between">
                <span className="font-code text-code-sm text-on-surface-variant">
                  Syntax: {item.syntax}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenExperiment(item.relatedExpId)}
                  className="inline-flex items-center gap-1 font-label text-label-lg text-primary hover:underline shrink-0"
                >
                  Exp {item.relatedExpId}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
