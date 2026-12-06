import React, { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  ShieldAlert,
  Play,
  Network,
  ArrowRight,
} from 'lucide-react';
import { LAB_MACHINES, VmId } from '../data/workshopData';

interface LabNetworkGuideProps {
  onOpenExperiment: (expId: number) => void;
}

interface ProbeResult {
  source: VmId;
  target: VmId;
  probeType: 'icmp' | 'ssh' | 'nmap';
  status: 'PASS' | 'ISOLATED';
  summary: string;
  consoleLines: string[];
}

export const LabNetworkGuide: React.FC<LabNetworkGuideProps> = ({
  onOpenExperiment,
}) => {
  const [sourceVm, setSourceVm] = useState<VmId>('kali');
  const [targetVm, setTargetVm] = useState<VmId>('ubuntu');
  const [probeType, setProbeType] = useState<'icmp' | 'ssh' | 'nmap'>('icmp');
  const [probeResult, setProbeResult] = useState<ProbeResult>({
    source: 'kali',
    target: 'ubuntu',
    probeType: 'icmp',
    status: 'PASS',
    summary: 'Host-Only vboxnet0 connectivity verified (0% packet loss, 0.39 ms RTT).',
    consoleLines: [
      'kali@kali:~$ ping -c 3 192.168.56.105',
      '64 bytes from 192.168.56.105: icmp_seq=1 ttl=64 time=0.41 ms',
      '64 bytes from 192.168.56.105: icmp_seq=2 ttl=64 time=0.38 ms',
      '64 bytes from 192.168.56.105: icmp_seq=3 ttl=64 time=0.39 ms',
      '--- 192.168.56.105 ping statistics: 3 packets transmitted, 3 received, 0% packet loss ---',
    ],
  });

  const [setupChecks, setSetupChecks] = useState<Record<string, boolean>>({
    vboxnet0: true,
    kaliDual: true,
    ubuntuHostOnly: true,
    metasploitableIsolated: true,
  });

  const runDiagnostic = () => {
    const srcMachine = LAB_MACHINES.find((m) => m.id === sourceVm)!;
    const dstMachine = LAB_MACHINES.find((m) => m.id === targetVm)!;

    if (sourceVm === targetVm) {
      setProbeResult({
        source: sourceVm,
        target: targetVm,
        probeType,
        status: 'PASS',
        summary: `Loopback verified on ${srcMachine.shortName} (${srcMachine.ip}).`,
        consoleLines: [
          `${srcMachine.shortName.toLowerCase()}~$ ip -br addr`,
          `lo               UNKNOWN        127.0.0.1/8`,
          `eth1             UP             ${srcMachine.ip}/24`,
        ],
      });
      return;
    }

    if (probeType === 'icmp') {
      setProbeResult({
        source: sourceVm,
        target: targetVm,
        probeType,
        status: 'PASS',
        summary: `Host-Only ICMP reachability verified from ${srcMachine.ip} to ${dstMachine.ip}.`,
        consoleLines: [
          `${srcMachine.shortName.toLowerCase()}~$ ping -c 3 ${dstMachine.ip}`,
          `64 bytes from ${dstMachine.ip}: icmp_seq=1 ttl=64 time=0.44 ms`,
          `64 bytes from ${dstMachine.ip}: icmp_seq=2 ttl=64 time=0.37 ms`,
          `64 bytes from ${dstMachine.ip}: icmp_seq=3 ttl=64 time=0.40 ms`,
          `3 packets transmitted, 3 received, 0% packet loss`,
        ],
      });
      return;
    }

    if (probeType === 'ssh') {
      const hasSsh = targetVm === 'ubuntu' || targetVm === 'metasploitable';
      setProbeResult({
        source: sourceVm,
        target: targetVm,
        probeType,
        status: hasSsh ? 'PASS' : 'ISOLATED',
        summary: hasSsh
          ? `TCP/22 OpenSSH reachable on ${dstMachine.ip}.`
          : `SSH daemon not exposed on Kali testing workstation (${dstMachine.ip}).`,
        consoleLines: hasSsh
          ? [
              `${srcMachine.shortName.toLowerCase()}~$ nc -zv ${dstMachine.ip} 22`,
              `Connection to ${dstMachine.ip} 22 port [tcp/ssh] succeeded!`,
            ]
          : [
              `${srcMachine.shortName.toLowerCase()}~$ nc -zv ${dstMachine.ip} 22`,
              `nc: connect to ${dstMachine.ip} port 22 (tcp) failed: Connection refused`,
            ],
      });
      return;
    }

    setProbeResult({
      source: sourceVm,
      target: targetVm,
      probeType,
      status: 'PASS',
      summary: `Nmap service probe completed inside isolated 192.168.56.0/24 subnet.`,
      consoleLines:
        targetVm === 'metasploitable'
          ? [
              `kali@kali:~$ nmap -sV -p 21,22,23,80 192.168.56.103`,
              `21/tcp open ftp vsftpd 2.3.4`,
              `22/tcp open ssh OpenSSH 4.7p1`,
              `23/tcp open telnet Linux telnetd`,
              `80/tcp open http Apache httpd 2.2.8`,
            ]
          : [
              `kali@kali:~$ nmap -sV ${dstMachine.ip}`,
              `Host is up (0.00041s latency).`,
              targetVm === 'ubuntu'
                ? `22/tcp open ssh OpenSSH 9.6p1 Ubuntu`
                : `All 1000 scanned ports on 192.168.56.104 are closed`,
            ],
    });
  };

  const toggleSetupCheck = (key: string) => {
    setSetupChecks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Header Banner */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-secondary uppercase">
            VirtualBox Topology • vboxnet0
          </span>
          <h1 className="font-headline text-headline-lg text-on-surface">
            Lab &amp; Host-Only Network Setup
          </h1>
          <p className="font-body text-body-md text-on-surface-variant max-w-prose">
            Workshop VMs communicate over an isolated VirtualBox Host-Only Ethernet Adapter (<span className="font-code text-code-sm">192.168.56.0/24</span>). For the Hands-On Manual ARP MITM &amp; Nmap exercises (Exp 6 &amp; Exp 8), add Ubuntu Server at <span className="font-code text-code-sm">192.168.56.106</span> alongside Kali (<span className="font-code text-code-sm">.104</span>) and Ubuntu Client (<span className="font-code text-code-sm">.105</span>).
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenExperiment(8)}
          className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm bg-primary text-on-primary hover:bg-on-primary-container font-label text-label-lg whitespace-nowrap shrink-0"
        >
          Open Exp 8: Connect Kali &amp; Ubuntu
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* 3-VM Detailed Topology Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-md items-stretch">
        {LAB_MACHINES.map((vm) => {
          const borderAccent =
            vm.accentColor === 'primary'
              ? 'border-primary/40'
              : vm.accentColor === 'secondary'
                ? 'border-secondary/40'
                : 'border-tertiary/40';
          const dotColor =
            vm.accentColor === 'primary'
              ? 'bg-primary'
              : vm.accentColor === 'secondary'
                ? 'bg-secondary'
                : 'bg-tertiary';

          return (
            <article
              key={vm.id}
              className={`bg-surface-container-lowest border ${borderAccent} rounded p-gutter-md flex flex-col justify-between gap-gutter-md`}
            >
              <div className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <span className={`w-2.5 h-2.5 rounded-full ${dotColor}`} aria-hidden="true" />
                    <h2 className="font-title text-title-md text-on-surface">
                      {vm.name}
                    </h2>
                  </div>
                  <span className="font-code text-code-sm text-on-surface px-2 py-0.5 rounded-sm bg-surface-container tabular-nums">
                    {vm.ip}
                  </span>
                </div>

                <p className="font-body text-body-md text-on-surface-variant">
                  {vm.os}
                </p>

                <div className="border-t border-outline-variant pt-gutter-sm flex flex-col gap-gutter-xs text-body-md">
                  <div>
                    <span className="font-label text-label-sm text-on-surface-variant block">
                      Adapter 1
                    </span>
                    <span className="font-code text-code-sm text-on-surface">
                      {vm.adapter1}
                    </span>
                  </div>
                  <div>
                    <span className="font-label text-label-sm text-on-surface-variant block">
                      Adapter 2
                    </span>
                    <span className="font-code text-code-sm text-on-surface">
                      {vm.adapter2}
                    </span>
                  </div>
                  <div>
                    <span className="font-label text-label-sm text-on-surface-variant block">
                      Lab Credentials
                    </span>
                    <span className="font-code text-code-sm text-on-surface">
                      {vm.credentials}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-gutter-sm border-t border-outline-variant">
                <span className="font-label text-label-sm text-on-surface-variant block mb-1">
                  Key Workshop Tools / Services
                </span>
                <p className="font-code text-code-sm text-on-surface-variant">
                  {vm.services.join(' · ')}
                </p>
              </div>
            </article>
          );
        })}
      </section>

      {/* Interactive Host-Only Connectivity Verifier + Isolation Checklist */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        <div className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-on-surface flex items-center gap-gutter-sm">
              <Network className="w-5 h-5 text-secondary" />
              Host-Only Connectivity Verifier
            </h2>
            <span className="font-code text-code-sm text-secondary tabular-nums">
              Subnet: 192.168.56.0/24
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-gutter-sm items-end">
            <div>
              <label htmlFor="src-vm" className="font-label text-label-sm text-on-surface-variant block mb-1">
                Source VM
              </label>
              <select
                id="src-vm"
                value={sourceVm}
                onChange={(e) => setSourceVm(e.target.value as VmId)}
                className="w-full rounded-sm border border-outline-variant bg-surface-container-low font-body text-body-md py-1.5 px-2"
              >
                <option value="kali">Kali (.104)</option>
                <option value="ubuntu">Ubuntu (.105)</option>
              </select>
            </div>

            <div>
              <label htmlFor="dst-vm" className="font-label text-label-sm text-on-surface-variant block mb-1">
                Target VM
              </label>
              <select
                id="dst-vm"
                value={targetVm}
                onChange={(e) => setTargetVm(e.target.value as VmId)}
                className="w-full rounded-sm border border-outline-variant bg-surface-container-low font-body text-body-md py-1.5 px-2"
              >
                <option value="ubuntu">Ubuntu (.105)</option>
                <option value="metasploitable">Metasploitable 2 (.103)</option>
                <option value="kali">Kali (.104)</option>
              </select>
            </div>

            <div>
              <label htmlFor="probe-type" className="font-label text-label-sm text-on-surface-variant block mb-1">
                Diagnostic
              </label>
              <select
                id="probe-type"
                value={probeType}
                onChange={(e) => setProbeType(e.target.value as 'icmp' | 'ssh' | 'nmap')}
                className="w-full rounded-sm border border-outline-variant bg-surface-container-low font-body text-body-md py-1.5 px-2"
              >
                <option value="icmp">ICMP Ping</option>
                <option value="ssh">SSH Port 22</option>
                <option value="nmap">Nmap -sV</option>
              </select>
            </div>

            <button
              type="button"
              onClick={runDiagnostic}
              className="inline-flex items-center justify-center gap-1.5 px-gutter-md py-2 rounded-sm bg-secondary text-on-secondary hover:opacity-90 font-label text-label-lg whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              Run Probe
            </button>
          </div>

          <div className="bg-terminal text-on-terminal rounded-sm p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between border-b border-terminal-muted/20 pb-2">
              <span className="font-body text-label-sm text-terminal-muted flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-secondary-container" />
                {probeResult.summary}
              </span>
              <span className="font-code text-code-sm px-2 py-0.5 rounded-sm bg-secondary-container text-on-secondary-container">
                {probeResult.status}
              </span>
            </div>
            <pre className="font-code text-code-sm text-on-terminal whitespace-pre-wrap">
              {probeResult.consoleLines.join('\n')}
            </pre>
          </div>
        </div>

        {/* Setup & Isolation Checklist */}
        <aside className="lg:col-span-5 bg-surface-container-low border border-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-title-md text-on-surface">
              Pre-Lab Isolation Checklist
            </h2>
            {[
              {
                key: 'vboxnet0',
                label: 'VirtualBox Host-Only Network (vboxnet0) DHCP enabled on 192.168.56.100–254.',
              },
              {
                key: 'kaliDual',
                label: 'Kali Linux has Adapter 1 (NAT) + Adapter 2 (Host-Only 192.168.56.104).',
              },
              {
                key: 'ubuntuHostOnly',
                label: 'Ubuntu VM reachable at 192.168.56.105 with OpenSSH listening on 22/tcp.',
              },
              {
                key: 'metasploitableIsolated',
                label: 'Metasploitable 2 Adapter 1 (NAT/Bridged) is DISABLED — Host-Only only.',
              },
            ].map((item) => {
              const checked = Boolean(setupChecks[item.key]);
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => toggleSetupCheck(item.key)}
                  className="text-left bg-surface-container-lowest border border-outline-variant rounded-sm p-gutter-sm flex items-start gap-gutter-sm hover:border-outline transition-colors"
                >
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      checked ? 'text-secondary' : 'text-outline-variant'
                    }`}
                  />
                  <span
                    className={`font-body text-body-md ${
                      checked ? 'text-on-surface' : 'text-on-surface-variant'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="bg-primary-container/70 border border-primary/30 rounded-sm p-gutter-sm flex items-start gap-gutter-sm">
            <ShieldAlert className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <p className="font-body text-label-sm text-on-primary-container">
              Never bridge Metasploitable 2 to a physical campus or home Wi-Fi network.
            </p>
          </div>
        </aside>
      </section>
    </div>
  );
};
