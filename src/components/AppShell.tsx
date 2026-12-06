import React, { useState } from 'react';
import { Terminal, Menu, X } from 'lucide-react';

export type ActiveRoute = 'curriculum' | 'vapt' | 'lab' | 'reference' | 'network';

interface AppShellProps {
  activeRoute: ActiveRoute;
  onNavigate: (route: ActiveRoute, expId?: number) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: ActiveRoute; label: string }[] = [
  { id: 'curriculum', label: 'Curriculum' },
  { id: 'vapt', label: 'Hands-On Manual' },
  { id: 'lab', label: 'Experiment Lab' },
  { id: 'reference', label: 'Command Reference' },
  { id: 'network', label: 'Lab & Network Setup' },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeRoute,
  onNavigate,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (route: ActiveRoute) => {
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body">
      <header className="sticky top-0 z-30 bg-surface-container-lowest border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md min-w-0">
            <button
              type="button"
              onClick={() => handleNav('curriculum')}
              className="flex items-center gap-gutter-sm text-on-surface text-left shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
            >
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-sm bg-primary text-on-primary shrink-0">
                <Terminal className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="flex flex-col">
                <span className="font-headline text-title-md text-on-surface leading-tight whitespace-nowrap">
                  CyberLab Workshop
                </span>
                <span className="font-label text-label-sm text-on-surface-variant whitespace-nowrap">
                  Sahrdaya College • Practical Manual
                </span>
              </span>
            </button>

            <nav aria-label="Primary" className="hidden md:flex items-center gap-gutter-xs ml-gutter-md">
              {NAV_ITEMS.map((item) => {
                const isActive = activeRoute === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`px-gutter-md py-gutter-sm rounded-sm font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-100 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      isActive
                        ? 'bg-primary-container text-on-primary-container'
                        : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => handleNav('network')}
              title="Open VirtualBox Host-Only Network Guide"
              className="hidden sm:inline-flex items-center gap-1.5 px-gutter-sm py-1 rounded-full bg-secondary-container text-on-secondary-container hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary whitespace-nowrap shrink-0"
            >
              <span className="inline-block w-2 h-2 rounded-full bg-secondary" aria-hidden="true" />
              <span className="font-label text-label-sm tabular-nums">
                Host-Only 192.168.56.0/24
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-sm border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-outline-variant bg-surface-container-lowest px-gutter-lg py-gutter-sm flex flex-col gap-gutter-xs">
            {NAV_ITEMS.map((item) => {
              const isActive = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full text-left px-gutter-md py-gutter-sm rounded-sm font-label text-label-lg ${
                    isActive
                      ? 'bg-primary-container text-on-primary-container'
                      : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNav('network')}
              className="mt-1 inline-flex items-center justify-center gap-1.5 px-gutter-sm py-1.5 rounded-sm bg-secondary-container text-on-secondary-container font-label text-label-sm tabular-nums"
            >
              <span className="inline-block w-2 h-2 rounded-full bg-secondary" aria-hidden="true" />
              Host-Only 192.168.56.0/24
            </button>
          </div>
        )}
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-lg py-gutter-lg flex flex-col gap-gutter-xl">
        {children}
      </main>

      <footer className="bg-surface-container-low border-t border-outline-variant mt-auto">
        <div className="max-w-7xl mx-auto px-gutter-lg py-gutter-md flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-sm">
          <div className="flex flex-col gap-0.5">
            <p className="font-label text-label-lg text-on-surface">
              Created by Dr. Manishankar S, Associate Dean, Sahrdaya College of Engineering and Technology
            </p>
            <p className="font-body text-label-sm text-on-surface-variant">
              <strong className="text-primary">Workshop Safety Requirement:</strong> Perform all scanning and controlled security testing only inside the isolated Host-only VirtualBox lab.
            </p>
          </div>
          <span className="font-code text-code-sm text-on-surface-variant shrink-0">
            Kali Linux • Ubuntu • DVWA • Metasploit
          </span>
        </div>
      </footer>
    </div>
  );
};
