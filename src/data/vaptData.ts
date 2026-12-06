export interface VaptCodeBlock {
  label: string;
  vm?: string;
  language: 'bash' | 'sql' | 'python' | 'html' | 'text';
  code: string;
  simulatedOutput?: string;
}

export interface VaptSectionTable {
  headers: string[];
  rows: string[][];
}

export interface VaptExperimentSection {
  heading: string;
  paragraphs?: string[];
  steps?: string[];
  bullets?: string[];
  table?: VaptSectionTable;
  codeBlocks?: VaptCodeBlock[];
}

export interface VaptPractical {
  id: number;
  slug: string;
  day: 'Day 1' | 'Day 2';
  title: string;
  shortTitle: string;
  duration: string;
  durationMinutes: number;
  difficulty: string;
  tools: string;
  marks: number;
  objective: string;
  background?: string;
  requirements: string;
  sections: VaptExperimentSection[];
  studentTasks: string[];
  expectedOutcome: string;
  observationFields: string[];
  vivaQuestions: string[];
}

export const MANUAL_META = {
  title: 'Cybersecurity Hands-On Workshop',
  subtitle: 'Complete Practical Manual – Kali Linux, Ubuntu, DVWA and Network Security',
  level: 'Beginner to Intermediate',
  duration: '2 Days',
  platform: 'VirtualBox',
  primaryTools:
    'Kali Linux, Ubuntu, Docker, DVWA, Wireshark, Nmap, John the Ripper, Ettercap, ExifTool, Foremost and Autopsy',
};

export const VAPT_SAFETY_NOTICE =
  'Conduct all demonstrations only inside the approved isolated VirtualBox Host-Only or localhost workshop lab. Never scan or test public systems, college infrastructure, or third-party networks, and always restore ARP caches and /etc/hosts entries after demonstrations.';

export const VAPT_LEARNING_OUTCOMES: string[] = [
  'Identify and demonstrate common web application vulnerabilities.',
  'Understand SQL Injection and Cross-Site Scripting.',
  'Explain password hashing, dictionary attacks and password-storage practices.',
  'Perform basic digital forensic investigations and verify file integrity.',
  'Capture and analyse network traffic using Wireshark.',
  'Understand ARP spoofing and demonstrate a controlled Man-in-the-Middle scenario in an isolated lab.',
  'Understand denial-of-service conditions through a bounded local load simulation.',
  'Perform network reconnaissance and service enumeration on authorised lab hosts.',
  'Demonstrate local hostname-resolution tampering and discuss DNS security.',
  'Recommend appropriate defensive and mitigation measures.',
];

export interface ManualMachine {
  machine: string;
  role: string;
  ip: string;
  network: string;
}

export const MANUAL_MACHINES: ManualMachine[] = [
  {
    machine: 'Kali Linux',
    role: 'Security testing machine / analyst',
    ip: '192.168.56.104',
    network: 'NAT + Host-only',
  },
  {
    machine: 'Ubuntu Client',
    role: 'Test client',
    ip: '192.168.56.105',
    network: 'NAT + Host-only',
  },
  {
    machine: 'Ubuntu Server',
    role: 'Test server',
    ip: '192.168.56.106',
    network: 'NAT + Host-only',
  },
];

export const VAPT_NETWORK_ARRANGEMENT: string[] = [
  'Use NAT when a VM needs Internet access for package installation.',
  'Use Host-only networking for communication between workshop VMs.',
  'Keep intentionally vulnerable applications and attack demonstrations on localhost or the isolated Host-only network.',
  'Do not use Bridged networking for vulnerable targets or attack demonstrations.',
  'Experiments 1–5 and 7–9 require Kali and Ubuntu VMs; Experiment 6 (ARP-based MITM) requires all three VMs on the same Host-only network.',
];

export const VAPT_REQUIRED_TOOLS: { tool: string; purpose: string }[] = [
  { tool: 'Kali Linux VM', purpose: 'Security testing machine / analyst workstation' },
  { tool: 'Ubuntu Client & Server', purpose: 'Target VMs for SSH, HTTP, ARP MITM, UFW, and Nmap scans' },
  { tool: 'Docker & DVWA', purpose: 'Localhost-bound vulnerable web app (http://127.0.0.1:8080)' },
  { tool: 'John the Ripper & sha256sum', purpose: 'SHA-256 hash generation and dictionary verification' },
  { tool: 'file, strings, ExifTool, Foremost, Autopsy', purpose: 'File inspection, EXIF metadata, carving, and case analysis' },
  { tool: 'Wireshark & tcpdump', purpose: 'Packet capture and protocol analysis (ICMP, DNS, SSH, HTTP, TLS, ARP)' },
  { tool: 'Ettercap (text-only) & dsniff', purpose: 'Controlled ARP spoofing demonstration inside isolated 3-VM Host-only lab' },
  { tool: 'Python 3 & ApacheBench (ab)', purpose: 'Local HTTP test servers and bounded localhost DoS load testing' },
  { tool: 'Nmap & ss', purpose: 'Host discovery, TCP/version scanning, and listening socket audit' },
  { tool: 'getent, /etc/hosts, curl & UFW', purpose: 'Local hostname tampering demonstration, firewalling, and log review' },
];

export interface SetupBlock {
  sectionRef: string;
  title: string;
  description: string;
  notes?: string[];
  commands: VaptCodeBlock[];
}

export const VAPT_SETUP_STEPS: SetupBlock[] = [
  {
    sectionRef: 'Section 2.2–2.3',
    title: 'Check Network Interfaces, Reachability & Bash Shell',
    description:
      'Inspect interface names (eth0 NAT, eth1 Host-only, lo loopback) and verify Host-only connectivity before starting experiments.',
    notes: [
      'If the Kali terminal prompt shows PS>, run bash first so multi-line Linux commands behave as expected.',
      'Confirm actual IP addresses on each VM with ip -br addr before running ping or Ettercap.',
    ],
    commands: [
      {
        label: 'Check interfaces and IPv4 addresses on each Linux VM',
        vm: 'Kali / Ubuntu',
        language: 'bash',
        code: 'ip -br addr',
        simulatedOutput:
          'lo               UNKNOWN        127.0.0.1/8\neth0             UP             10.0.2.15/24\neth1             UP             192.168.56.104/24',
      },
      {
        label: 'Ping Ubuntu Client from Kali',
        vm: 'Kali Linux',
        language: 'bash',
        code: 'ping -c 4 192.168.56.105',
        simulatedOutput:
          '4 packets transmitted, 4 received, 0% packet loss, time 3042ms',
      },
      {
        label: 'Ping Ubuntu Server from Kali (required for Exp 6 & Exp 8)',
        vm: 'Kali Linux',
        language: 'bash',
        code: 'ping -c 4 192.168.56.106',
        simulatedOutput:
          '4 packets transmitted, 4 received, 0% packet loss, time 3038ms',
      },
      {
        label: 'Switch from PowerShell (PS>) prompt to Bash if needed',
        vm: 'Kali Linux',
        language: 'bash',
        code: 'bash',
      },
    ],
  },
  {
    sectionRef: 'Section 3.1',
    title: 'Update Kali & Verify Repository Configuration',
    description:
      'Update apt package lists. If Kali cannot locate packages, verify /etc/apt/sources.list contains the official Kali Rolling repository (do not add Ubuntu or Debian repositories).',
    notes: [
      'The deb line below is repository configuration for /etc/apt/sources.list — NOT a terminal command.',
      'In nano: save with Ctrl+O, press Enter, and exit with Ctrl+X.',
    ],
    commands: [
      {
        label: 'Update apt package index',
        vm: 'Kali Linux',
        language: 'bash',
        code: 'sudo apt update',
      },
      {
        label: 'Inspect current APT sources configuration',
        vm: 'Kali Linux',
        language: 'bash',
        code: 'cat /etc/apt/sources.list',
      },
      {
        label: 'Standard Kali Rolling repository line (for /etc/apt/sources.list)',
        language: 'text',
        code: 'deb http://http.kali.org/kali kali-rolling main contrib non-free non-free-firmware',
      },
      {
        label: 'Edit sources.list, clean apt cache, and refresh package index',
        vm: 'Kali Linux',
        language: 'bash',
        code: 'sudo nano /etc/apt/sources.list\nsudo apt clean\nsudo apt update',
      },
    ],
  },
  {
    sectionRef: 'Section 3.2',
    title: 'Install Core Workshop & Network-Security Tools',
    description:
      'Install reconnaissance, traffic capture, password testing, forensics, ARP lab, and bounded load-testing tools on Kali Linux.',
    commands: [
      {
        label: 'Install main analysis, password, and forensics tools',
        vm: 'Kali Linux',
        language: 'bash',
        code: 'sudo apt install -y nmap wireshark tcpdump curl hashcat john exiftool binwalk foremost',
      },
      {
        label: 'Install network-security tools (Ettercap, dsniff, ApacheBench)',
        vm: 'Kali Linux',
        language: 'bash',
        code: 'sudo apt install -y ettercap-text-only dsniff apache2-utils',
      },
      {
        label: 'Verify Nmap and Ettercap installations',
        vm: 'Kali Linux',
        language: 'bash',
        code: 'nmap --version\nettercap --version',
      },
    ],
  },
  {
    sectionRef: 'Section 4.1–4.2',
    title: 'Install, Enable & Test Docker',
    description:
      'Install Docker engine on Kali, enable the systemd daemon, verify Active: active (running), and confirm container execution with hello-world.',
    commands: [
      {
        label: 'Install Docker',
        vm: 'Kali Linux',
        language: 'bash',
        code: 'sudo apt install docker.io -y',
      },
      {
        label: 'Start and enable Docker service, then check status (press q to exit)',
        vm: 'Kali Linux',
        language: 'bash',
        code: 'sudo systemctl enable --now docker\nsudo systemctl status docker',
        simulatedOutput: 'Active: active (running)',
      },
      {
        label: 'Run Docker hello-world verification container',
        vm: 'Kali Linux',
        language: 'bash',
        code: 'sudo docker run hello-world',
        simulatedOutput: 'Hello from Docker!\nThis message shows that your installation appears to be working correctly.',
      },
    ],
  },
  {
    sectionRef: 'Section 4.3–4.6',
    title: 'Launch DVWA Locally & Configure Security Level',
    description:
      'Run DVWA strictly bound to 127.0.0.1:8080, browse to http://127.0.0.1:8080 in Firefox (admin / password), click Setup / Reset DB -> Create / Reset Database, then set DVWA Security to Low.',
    notes: [
      'Check exact image spelling: vulnerables/web-dvwa (with a forward slash).',
      'Red warnings for allow_url_include and missing reCAPTCHA key do not prevent SQL Injection or XSS exercises — do not edit PHP settings just to clear them.',
      'Safety note: Keep DVWA bound to 127.0.0.1 so it is accessible only inside the Kali VM.',
    ],
    commands: [
      {
        label: 'Run DVWA container on one complete line (bound to 127.0.0.1:8080)',
        vm: 'Kali Linux',
        language: 'bash',
        code: 'sudo docker run -d --name dvwa -p 127.0.0.1:8080:80 vulnerables/web-dvwa',
      },
      {
        label: 'Check container status & inspect logs if needed',
        vm: 'Kali Linux',
        language: 'bash',
        code: 'sudo docker ps -a\nsudo docker logs dvwa',
      },
      {
        label: 'Remove conflicting previous dvwa container before re-running',
        vm: 'Kali Linux',
        language: 'bash',
        code: 'sudo docker rm -f dvwa',
      },
      {
        label: 'DVWA Browser URL & Default Credentials',
        language: 'text',
        code: 'URL: http://127.0.0.1:8080\nUsername: admin\nPassword: password\nSetup: Setup DVWA / Setup / Reset DB -> Create / Reset Database\nLevel: DVWA Security -> Low -> Submit',
      },
    ],
  },
];

export const VAPT_PRACTICALS: VaptPractical[] = [
  {
    id: 1,
    slug: 'sql-injection',
    day: 'Day 1',
    title: 'Experiment 1: SQL Injection',
    shortTitle: 'SQL Injection',
    duration: '30–40 minutes',
    durationMinutes: 35,
    difficulty: 'Beginner',
    tools: 'DVWA',
    marks: 10,
    objective: 'Understand how specially crafted input can manipulate an insecure SQL query.',
    background:
      'SQL Injection occurs when an application combines user input with SQL statements unsafely. The input may then alter the intended query logic.',
    requirements: 'Kali Linux, Firefox, and the local DVWA container (http://127.0.0.1:8080) with database initialized and security set to Low.',
    sections: [
      {
        heading: 'Vulnerable Query Pattern',
        paragraphs: ['A simplified vulnerable query may look like this:'],
        codeBlocks: [
          {
            label: 'Simplified vulnerable SQL query',
            language: 'sql',
            code: "SELECT first_name, last_name\nFROM users\nWHERE user_id = '$id';",
          },
        ],
      },
      {
        heading: 'Steps 1–4: Normal Input vs Controlled Demonstration',
        steps: [
          'Step 1: In DVWA, navigate to Vulnerabilities -> SQL Injection. A form asking for a User ID appears.',
          'Step 2: Enter 1 and click Submit. Observe the single returned user record.',
          "Step 3: Enter the training payload 1' OR '1'='1' # in the same input field and click Submit. At Low security, multiple records are returned.",
          "Step 4: Understand why — '1'='1' is always true, OR changes the condition, and # comments out the remaining SQL text in MySQL.",
        ],
        codeBlocks: [
          {
            label: 'Step 2: Normal User ID input',
            language: 'text',
            code: '1',
            simulatedOutput: 'ID: 1\nFirst name: admin\nSurname: admin',
          },
          {
            label: 'Step 3: Harmless SQL Injection demonstration payload',
            language: 'sql',
            code: "1' OR '1'='1' #",
            simulatedOutput:
              "ID: 1' OR '1'='1' #\nFirst name: admin | Surname: admin\nFirst name: Gordon | Surname: Brown\nFirst name: Hack | Surname: Me\nFirst name: Pablo | Surname: Picasso\nFirst name: Bob | Surname: Smith",
          },
        ],
      },
      {
        heading: 'Step 5: Secure Coding Solution (Parameterized Queries)',
        paragraphs: [
          'Use parameterized queries rather than concatenating user input into SQL. The database driver treats the supplied value strictly as data rather than SQL syntax.',
        ],
        codeBlocks: [
          {
            label: 'Python DB-API safe parameterized query example',
            language: 'python',
            code: 'cursor.execute(\n    "SELECT first_name, last_name FROM users WHERE user_id = %s",\n    (user_id,)\n)',
          },
        ],
      },
    ],
    studentTasks: [
      'Record the result for User ID 1.',
      'Record the result for the demonstration payload.',
      'Explain why the returned records differ.',
      'Explain parameterized queries.',
      'Suggest two measures to prevent SQL Injection.',
    ],
    expectedOutcome: 'Students understand SQL Injection and secure database query handling.',
    observationFields: [
      'Normal input (User ID 1) result',
      'Demonstration payload result',
      'Why returned records differ',
      'How parameterized queries prevent SQLi',
      'Two recommended SQLi prevention measures',
    ],
    vivaQuestions: [
      'What is SQL injection and why does string concatenation make queries vulnerable?',
      'Why does the # character matter in the MySQL payload?',
      'How do parameterized queries separate code from user data?',
      'Why should application database accounts follow least privilege?',
    ],
  },
  {
    id: 2,
    slug: 'xss',
    day: 'Day 1',
    title: 'Experiment 2: Cross-Site Scripting (XSS)',
    shortTitle: 'Cross-Site Scripting (XSS)',
    duration: '30–40 minutes',
    durationMinutes: 35,
    difficulty: 'Beginner',
    tools: 'DVWA',
    marks: 10,
    objective: 'Demonstrate how unsafe user input can cause JavaScript to execute in a browser.',
    background:
      'Cross-Site Scripting occurs when an application handles untrusted input in a way that allows script content to execute in another user’s browser. Common types include Reflected XSS and Stored XSS.',
    requirements: 'Kali Linux, Firefox, and local DVWA (Security level: Low).',
    sections: [
      {
        heading: 'Steps 1–3: Reflected & Stored XSS Demonstration',
        steps: [
          'Step 1 (Reflected XSS): Navigate to Vulnerabilities -> Reflected XSS, enter normal text Hello Students, click Submit, and observe the response.',
          "Step 2 (Reflected XSS payload): Enter <script>alert('XSS Demonstration')</script> and click Submit. A browser alert box confirms script execution without modifying the system.",
          'Step 3 (Stored XSS): Navigate to Vulnerabilities -> Stored XSS, enter the same alert payload in the message/guestbook field, submit, and refresh the page to see it execute again.',
        ],
        codeBlocks: [
          {
            label: 'Step 1: Normal text input',
            language: 'text',
            code: 'Hello Students',
            simulatedOutput: 'Hello Hello Students',
          },
          {
            label: 'Step 2 & 3: Harmless XSS proof-of-execution payload',
            language: 'html',
            code: "<script>alert('XSS Demonstration')</script>",
            simulatedOutput:
              'Browser alert dialog triggered: "XSS Demonstration"\n(Stored XSS persists in guestbook database and re-triggers on page reload)',
          },
        ],
      },
      {
        heading: 'Step 4: Compare Reflected and Stored XSS',
        table: {
          headers: ['Reflected XSS', 'Stored XSS'],
          rows: [
            ['Input is reflected in the immediate response', 'Input is stored by the application'],
            ['Often requires a crafted request or link', 'Can execute whenever affected content is viewed'],
            ['Usually affects a visitor who triggers the request', 'May affect subsequent visitors'],
          ],
        },
      },
      {
        heading: 'Step 5: XSS Prevention Measures',
        bullets: [
          'Use context-aware output encoding.',
          'Use safe HTML sanitization when HTML input is genuinely required.',
          'Avoid inserting untrusted data with unsafe DOM operations such as innerHTML.',
          'Use Content Security Policy (CSP) as an additional layer of defence.',
          'Validate input according to the expected data type and business rules.',
        ],
      },
    ],
    studentTasks: [
      'Demonstrate Reflected XSS.',
      'Demonstrate Stored XSS.',
      'Explain the difference between the two.',
      'Explain output encoding.',
      'Suggest three prevention measures.',
    ],
    expectedOutcome: 'Students understand client-side script injection and secure input/output handling.',
    observationFields: [
      'Reflected XSS response & alert behaviour',
      'Stored XSS behaviour after refresh',
      'Difference between Reflected and Stored XSS',
      'Output encoding explanation',
      'Three XSS prevention measures',
    ],
    vivaQuestions: [
      'What is the difference between Reflected XSS and Stored XSS?',
      'Why is innerHTML dangerous with untrusted strings?',
      'What role does Content Security Policy (CSP) play as defence in depth?',
    ],
  },
  {
    id: 3,
    slug: 'password-security',
    day: 'Day 1',
    title: 'Experiment 3: Password Security and Hash Cracking',
    shortTitle: 'Password & Hash Cracking',
    duration: '30–40 minutes',
    durationMinutes: 35,
    difficulty: 'Beginner',
    tools: 'John the Ripper and SHA-256',
    marks: 10,
    objective: 'Understand password hashing, weak passwords and dictionary-based password guessing.',
    background:
      'A cryptographic hash is a one-way transformation. John the Ripper tests candidate passwords by calculating their hashes and comparing them with a supplied hash. SHA-256 alone is unsuitable for production password storage because it is fast; production apps should use Argon2id, bcrypt, scrypt, or PBKDF2 with unique salts.',
    requirements: 'Kali Linux with john and sha256sum installed.',
    sections: [
      {
        heading: 'Steps 1–6: Generate Hash, Dictionary & Run John the Ripper',
        steps: [
          'Step 1: Create the working folder ~/password-lab and change into it.',
          'Step 2: Generate the sample SHA-256 hash automatically using printf, sha256sum, and awk.',
          'Step 3: Verify hashes.txt has 64 hex characters plus newline (65 bytes via wc -c).',
          'Step 4: Create wordlist.txt containing 6 candidate passwords and inspect its contents.',
          'Step 5: Run John the Ripper with --format=raw-sha256 and --wordlist=wordlist.txt.',
          'Step 6: Display the cracked password using john --show.',
        ],
        codeBlocks: [
          {
            label: 'Step 1: Create working folder',
            vm: 'Kali Linux',
            language: 'bash',
            code: 'mkdir -p ~/password-lab\ncd ~/password-lab',
          },
          {
            label: 'Step 2: Generate sample SHA-256 hash automatically (no manual copy errors)',
            vm: 'Kali Linux',
            language: 'bash',
            code: "printf '%s' 'sahrdaya123' | sha256sum | awk '{print $1}' > hashes.txt",
          },
          {
            label: 'Step 3: Verify hash file contents and byte count (expected: 65 hashes.txt)',
            vm: 'Kali Linux',
            language: 'bash',
            code: 'cat hashes.txt\nwc -c hashes.txt',
            simulatedOutput:
              '8a9e3b...(64 hex chars)...4f12\n65 hashes.txt',
          },
          {
            label: 'Step 4: Create and inspect wordlist.txt dictionary',
            vm: 'Kali Linux',
            language: 'bash',
            code: "printf 'password\\nadmin123\\nsahrdaya\\nsahrdaya123\\nstudent123\\n12345678\\n' > wordlist.txt\ncat wordlist.txt",
            simulatedOutput:
              'password\nadmin123\nsahrdaya\nsahrdaya123\nstudent123\n12345678',
          },
          {
            label: 'Step 5–6: Run John the Ripper and display recovered password',
            vm: 'Kali Linux',
            language: 'bash',
            code: 'john --format=raw-sha256 --wordlist=wordlist.txt hashes.txt\njohn --show --format=raw-sha256 hashes.txt',
            simulatedOutput:
              'Using default input encoding: UTF-8\nLoaded 1 password hash (Raw-SHA256 [SHA256 256/256 AVX2 8x])\nsahrdaya123      (?)\n1 password hash cracked, 0 left',
          },
        ],
      },
      {
        heading: 'Step 7: Troubleshoot "No password hashes loaded"',
        paragraphs: [
          'The hash file must contain only the 64-character hexadecimal hash — do not include labels, the original password, a filename, or extra text.',
        ],
        codeBlocks: [
          {
            label: 'Step 7: Regenerate, inspect length, verify SHA-256 format support & retry',
            vm: 'Kali Linux',
            language: 'bash',
            code: "printf '%s' 'sahrdaya123' | sha256sum | awk '{print $1}' > hashes.txt\ncat hashes.txt\nwc -c hashes.txt\njohn --list=formats | grep -i sha256\njohn --format=raw-sha256 --wordlist=wordlist.txt hashes.txt",
          },
        ],
      },
      {
        heading: 'Steps 8–9: Process Overview & Secure Password Storage',
        table: {
          headers: ['Stage', 'Description'],
          rows: [
            ['Original password', 'sahrdaya123'],
            ['Hashing', 'SHA-256 generates a 64-character hexadecimal hash'],
            ['Dictionary', 'Contains candidate passwords'],
            ['John', 'Calculates and compares candidate hashes (candidate matching, not decryption)'],
            ['Result', 'Identifies the matching candidate'],
          ],
        },
        bullets: [
          'Use Argon2id (preferred), bcrypt, scrypt, or PBKDF2 with appropriate work factors and computational cost.',
          'Always apply unique per-user cryptographic salts so identical passwords do not share hashes.',
        ],
      },
    ],
    studentTasks: [
      'Generate hashes for three sample passwords.',
      'Compare the hashes.',
      'Run the supplied dictionary demonstration.',
      'Explain how dictionary attacks work.',
      'Explain why salting is important.',
      'Explain why SHA-256 alone is unsuitable for password storage.',
    ],
    expectedOutcome: 'Students understand password hashes, dictionary attacks, salts and secure password storage.',
    observationFields: [
      'Generated hashes for 3 sample passwords',
      'hashes.txt wc -c byte count',
      'John the Ripper recovered result',
      'Why John uses candidate matching rather than decryption',
      'Why Argon2id / bcrypt + unique salts are required',
    ],
    vivaQuestions: [
      'Does John the Ripper decrypt SHA-256 hashes? Explain how it works.',
      'Why is raw SHA-256 unsuitable for storing user passwords?',
      'What problem does a unique salt solve against precomputed tables?',
    ],
  },
  {
    id: 4,
    slug: 'digital-forensics',
    day: 'Day 2',
    title: 'Experiment 4: Digital File Forensics',
    shortTitle: 'Digital File Forensics',
    duration: '40–60 minutes',
    durationMinutes: 50,
    difficulty: 'Beginner',
    tools: 'SHA-256, file, strings, ExifTool, Foremost and Autopsy',
    marks: 15,
    objective: 'Inspect digital evidence, extract metadata, identify file types and verify evidence integrity.',
    background:
      'Digital forensics involves identifying, preserving, examining and reporting on digital evidence. Investigators document how evidence is handled and verify that examination has not altered it.',
    requirements: 'Kali Linux with sha256sum, file, strings, exiftool, foremost, and optional Autopsy GUI + instructor-provided sample-disk.img.',
    sections: [
      {
        heading: 'Steps 1–6: Create Evidence, Inspect Types/Strings & Verify SHA-256 Integrity',
        steps: [
          'Step 1: Create ~/forensics-lab/evidence and navigate into it.',
          'Step 2: Create fictional sample evidence files report.txt and notes.txt.',
          'Step 3: Identify true file formats using magic signatures with file.',
          'Step 4: Extract readable ASCII sequences with strings report.txt.',
          'Step 5: Compute individual SHA-256 digests and save evidence-hashes.txt.',
          'Step 6: Verify checksums (OK), append a modification to report.txt, and verify mismatch (FAILED).',
        ],
        codeBlocks: [
          {
            label: 'Steps 1–4: Workspace, sample evidence, file signatures & strings',
            vm: 'Kali Linux',
            language: 'bash',
            code: 'mkdir -p ~/forensics-lab/evidence\ncd ~/forensics-lab/evidence\necho "Confidential project information" > report.txt\necho "Student ID: 2026001" >> report.txt\necho "Investigation sample" > notes.txt\nfile report.txt\nfile notes.txt\nstrings report.txt',
            simulatedOutput:
              'report.txt: ASCII text\nnotes.txt: ASCII text\nConfidential project information\nStudent ID: 2026001',
          },
          {
            label: 'Steps 5–6: Generate SHA-256 baseline, verify OK, modify & detect FAILED',
            vm: 'Kali Linux',
            language: 'bash',
            code: 'sha256sum report.txt\nsha256sum notes.txt\nsha256sum report.txt notes.txt > evidence-hashes.txt\nsha256sum -c evidence-hashes.txt\necho "File modified" >> report.txt\nsha256sum -c evidence-hashes.txt',
            simulatedOutput:
              'report.txt: OK\nnotes.txt: OK\n(after echo "File modified" >> report.txt)\nreport.txt: FAILED\nnotes.txt: OK\nsha256sum: WARNING: 1 computed checksum did NOT match',
          },
        ],
      },
      {
        heading: 'Steps 7–8: Image Metadata (ExifTool) & File Carving (Foremost)',
        paragraphs: [
          'Metadata can be altered or removed and should not be treated as conclusive proof of authenticity. Use only the instructor-provided training image sample-disk.img for Foremost.',
        ],
        codeBlocks: [
          {
            label: 'Step 7: Install ExifTool and inspect JPEG photograph metadata',
            vm: 'Kali Linux',
            language: 'bash',
            code: 'sudo apt install libimage-exiftool-perl -y\nexiftool photograph.jpg',
            simulatedOutput:
              'File Name                       : photograph.jpg\nMake                            : ExampleCam\nCamera Model Name               : WorkshopLens X1\nImage Size                      : 1920x1080\nCreate Date                     : 2026:12:05 11:20:04',
          },
          {
            label: 'Step 8: Install Foremost, view help, and carve files from sample-disk.img',
            vm: 'Kali Linux',
            language: 'bash',
            code: 'sudo apt install foremost -y\nforemost -h\nmkdir -p ~/forensics-recovered\nforemost -i sample-disk.img -o ~/forensics-recovered',
            simulatedOutput:
              'Processing: sample-disk.img\n|***|\nFinish: ~/forensics-recovered/audit.txt generated with recovered files.',
          },
        ],
      },
      {
        heading: 'Step 9: Graphical Case Investigation with Autopsy',
        paragraphs: ['Autopsy (https://www.autopsy.com/) graphical workflow:'],
        steps: [
          'Create a new case.',
          'Add a prepared forensic disk image as the data source.',
          'Run the ingest modules.',
          'Browse extracted files.',
          'Search for keywords.',
          'Inspect file metadata.',
          'Examine deleted-file entries, if present in the image.',
          'Generate an investigation report.',
        ],
      },
    ],
    studentTasks: [
      'Identify five sample file types.',
      'Generate SHA-256 hashes.',
      'Modify one file and demonstrate the hash mismatch.',
      'Extract metadata from a photograph.',
      'Recover files from a prepared forensic disk image.',
      'Explain evidence integrity and chain of custody.',
    ],
    expectedOutcome: 'Students understand basic digital evidence handling, metadata examination, hashing and file recovery.',
    observationFields: [
      'Five file types identified via file command',
      'Initial SHA-256 digest of report.txt & notes.txt',
      'sha256sum -c output after modification',
      'Key EXIF metadata fields observed',
      'Files recovered by Foremost / Autopsy',
      'Chain of custody explanation',
    ],
    vivaQuestions: [
      'Why does the file command inspect header magic bytes instead of relying on filenames?',
      'Why can EXIF metadata never serve as standalone proof of authenticity?',
      'What does chain of custody guarantee during forensic handling?',
    ],
  },
  {
    id: 5,
    slug: 'wireshark',
    day: 'Day 2',
    title: 'Experiment 5: Network Traffic Analysis using Wireshark',
    shortTitle: 'Wireshark Traffic Analysis',
    duration: '40–50 minutes',
    durationMinutes: 45,
    difficulty: 'Beginner',
    tools: 'Wireshark, tcpdump, SSH and curl',
    marks: 10,
    objective: 'Capture and analyse ICMP, DNS, TCP, HTTP and HTTPS traffic.',
    requirements: 'Kali Linux and Ubuntu Client with OpenSSH server running and student1 account available.',
    sections: [
      {
        heading: 'Step 1: Start Wireshark & Choose Interface',
        table: {
          headers: ['Interface', 'Purpose'],
          rows: [
            ['eth0', 'VirtualBox NAT network (if that is your NAT interface)'],
            ['eth1', 'Host-only network (Kali-to-Ubuntu traffic)'],
            ['lo', 'Localhost communication (127.0.0.1 loopback)'],
          ],
        },
        codeBlocks: [
          {
            label: 'Step 1: Launch Wireshark with capture privileges',
            vm: 'Kali Linux',
            language: 'bash',
            code: 'sudo wireshark',
          },
        ],
      },
      {
        heading: 'Steps 2–4: Capture ICMP, DNS & SSH Traffic',
        steps: [
          'Step 2 (ICMP): Capture on Host-only interface, filter with icmp, and run ping -c 4 192.168.56.105. Record Echo Request, Echo Reply, source/destination IP, and packet size.',
          'Step 3 (DNS): Run nslookup example.com and filter with dns to observe DNS query and A/AAAA response.',
          'Step 4 (SSH): Run ssh student1@192.168.56.105 and filter with tcp.port == 22 to inspect SYN -> SYN-ACK -> ACK three-way handshake and encrypted payload.',
        ],
        codeBlocks: [
          {
            label: 'Steps 2–4: Generate ICMP, DNS, and SSH packets from Kali',
            vm: 'Kali Linux',
            language: 'bash',
            code: 'ping -c 4 192.168.56.105\nnslookup example.com\nssh student1@192.168.56.105',
            simulatedOutput:
              'PING 192.168.56.105: 4 packets transmitted, 4 received, 0% packet loss\nName: example.com | Address: 93.184.215.14\nSSH handshake completed (encrypted payload on TCP/22)',
          },
          {
            label: 'Wireshark display filters for Steps 2–4',
            language: 'text',
            code: 'icmp\ndns\ntcp.port == 22',
          },
        ],
      },
      {
        heading: 'Steps 5–7: Local HTTP Server vs HTTPS (TLS) Traffic',
        steps: [
          'Step 5: Start a local Python HTTP test server in ~/http-lab on port 8000 (or bind strictly to 127.0.0.1).',
          'Step 6: Capture on lo, run curl http://127.0.0.1:8000, and filter with tcp.port == 8000 or http to view plaintext HTTP headers and body.',
          'Step 7: Capture on NAT interface, run curl -I https://example.com, and filter with tls to confirm payload encryption while metadata remains visible.',
        ],
        codeBlocks: [
          {
            label: 'Step 5: Start local HTTP test server (or localhost-only bind)',
            vm: 'Kali Linux',
            language: 'bash',
            code: 'mkdir -p ~/http-lab\ncd ~/http-lab\necho "Cybersecurity Workshop" > index.html\npython3 -m http.server 8000\n# Or for localhost-only binding:\npython3 -m http.server 8000 --bind 127.0.0.1',
          },
          {
            label: 'Steps 6–7: Fetch local HTTP & remote HTTPS pages',
            vm: 'Kali Linux',
            language: 'bash',
            code: 'curl http://127.0.0.1:8000\ncurl -I https://example.com',
            simulatedOutput:
              'Cybersecurity Workshop\n---\nHTTP/2 200\ncontent-type: text/html; charset=UTF-8',
          },
          {
            label: 'Wireshark display filters for Steps 6–7',
            language: 'text',
            code: 'tcp.port == 8000\nhttp\ntls',
          },
        ],
      },
    ],
    studentTasks: [
      'Capture ICMP packets.',
      'Identify a DNS query and response.',
      'Identify the TCP three-way handshake.',
      'Capture a local HTTP request.',
      'Observe HTTPS traffic.',
      'Explain the security benefits of TLS.',
    ],
    expectedOutcome: 'Students understand packet capture, protocol analysis and encrypted communication.',
    observationFields: [
      'ICMP Echo Request / Reply IPs and packet size',
      'DNS query domain and resolved IP',
      'TCP 3-way handshake flags (SYN, SYN-ACK, ACK)',
      'Plaintext HTTP data seen on lo:8000',
      'TLS metadata visible vs encrypted payload',
    ],
    vivaQuestions: [
      'Which interface should you select for Kali-to-Ubuntu vs localhost traffic?',
      'What happens during the TCP three-way handshake?',
      'What remains visible to an observer in TLS/HTTPS traffic?',
    ],
  },
  {
    id: 6,
    slug: 'arp-mitm',
    day: 'Day 2',
    title: 'Experiment 6: Controlled ARP-Based Man-in-the-Middle (MITM)',
    shortTitle: 'ARP-Based MITM Lab',
    duration: '45–60 minutes',
    durationMinutes: 55,
    difficulty: 'Intermediate',
    tools: 'Ettercap, Wireshark, Kali Linux and two Ubuntu VMs',
    marks: 15,
    objective:
      'Understand how ARP spoofing can position an attacker between two devices on a local network, how to observe the effect, and how to restore and defend the network.',
    background:
      'ARP maps an IPv4 address to a MAC address on a local network without built-in authentication. Forged ARP replies can cause two devices to associate the attacker’s MAC address with each other’s IP address.',
    requirements:
      'All three VMs on the same VirtualBox Host-only network: Kali (192.168.56.104), Ubuntu Client (192.168.56.105), Ubuntu Server (192.168.56.106). Never run outside Host-only lab.',
    sections: [
      {
        heading: 'Step 1: Verify Three-Machine Host-Only Topology',
        table: {
          headers: ['Machine', 'Role', 'Example IP'],
          rows: [
            ['Kali Linux', 'Attacker / analyst', '192.168.56.104'],
            ['Ubuntu Client', 'Test client', '192.168.56.105'],
            ['Ubuntu Server', 'Test web server', '192.168.56.106'],
          ],
        },
      },
      {
        heading: 'Steps 2–4: Start Test Web Server & Record Baseline ARP Mappings',
        steps: [
          'Step 2 (Ubuntu Server): Create ~/mitm-demo/index.html and serve HTTP on port 8000 bound to 192.168.56.106.',
          'Step 3 (Ubuntu Client): Verify normal connectivity with curl http://192.168.56.106:8000.',
          'Step 4 (Ubuntu Client & Kali): Record the original server MAC via ip neigh show 192.168.56.106 and Kali’s eth1 MAC via ip link show eth1.',
        ],
        codeBlocks: [
          {
            label: 'Step 2: Launch harmless HTTP server on Ubuntu Server',
            vm: 'Ubuntu Server (.106)',
            language: 'bash',
            code: 'mkdir -p ~/mitm-demo\ncd ~/mitm-demo\necho "Welcome to the Cybersecurity MITM Demonstration" > index.html\npython3 -m http.server 8000 --bind 192.168.56.106',
          },
          {
            label: 'Steps 3–4: Verify HTTP baseline & record original ARP mapping on Ubuntu Client',
            vm: 'Ubuntu Client (.105)',
            language: 'bash',
            code: 'curl http://192.168.56.106:8000\nip neigh show 192.168.56.106',
            simulatedOutput:
              'Welcome to the Cybersecurity MITM Demonstration\n192.168.56.106 dev enp0s8 lladdr 08:00:27:aa:bb:cc REACHABLE',
          },
          {
            label: 'Step 4: Record Kali Host-only interface MAC address',
            vm: 'Kali Linux (.104)',
            language: 'bash',
            code: 'ip link show eth1',
            simulatedOutput:
              '3: eth1: <BROADCAST,MULTICAST,UP,LOWER_UP> ... link/ether 08:00:27:11:22:33 brd ff:ff:ff:ff:ff:ff',
          },
        ],
      },
      {
        heading: 'Steps 5–8: Observe ARP Spoofing with Wireshark & Ettercap',
        steps: [
          'Step 5: Start sudo wireshark on Kali Host-only interface with display filter arp.',
          'Step 6: Verify Kali interface with ip -br addr, install ettercap-text-only if needed, and launch ARP spoofing targeting strictly /192.168.56.105// and /192.168.56.106//.',
          'Step 7: Inspect ip neigh show on both Ubuntu VMs — both peers now map the other’s IP to Kali’s MAC address.',
          'Step 8: On Ubuntu Client run curl http://192.168.56.106:8000 and filter Wireshark with arp or tcp.port == 8000.',
        ],
        codeBlocks: [
          {
            label: 'Steps 5–6: Start Wireshark, install & launch Ettercap ARP MITM in isolated lab',
            vm: 'Kali Linux (.104)',
            language: 'bash',
            code: 'sudo wireshark\nip -br addr\nsudo apt install ettercap-text-only -y\nsudo ettercap -T -i eth1 -M arp:remote /192.168.56.105// /192.168.56.106//',
            simulatedOutput:
              'Ettercap 0.8.3.1 — ARP poisoning victims:\nGROUP 1 : 192.168.56.105\nGROUP 2 : 192.168.56.106',
          },
          {
            label: 'Steps 7–8: Observe poisoned neighbour table & generate test HTTP traffic',
            vm: 'Ubuntu Client (.105) / Ubuntu Server (.106)',
            language: 'bash',
            code: '# On Ubuntu Client:\nip neigh show 192.168.56.106\ncurl http://192.168.56.106:8000\n\n# On Ubuntu Server:\nip neigh show 192.168.56.105',
            simulatedOutput:
              '192.168.56.106 dev enp0s8 lladdr 08:00:27:11:22:33 REACHABLE  (Kali MAC!)',
          },
          {
            label: 'Wireshark display filters (Steps 5 & 8)',
            language: 'text',
            code: 'arp\narp or tcp.port == 8000',
          },
        ],
      },
      {
        heading: 'Steps 9–10: Stop Demonstration, Restore Lab & Defend',
        steps: [
          'Press Ctrl+C in Ettercap on Kali to stop poisoning and re-ARP.',
          'Flush neighbour caches on BOTH Ubuntu Client and Ubuntu Server with sudo ip neigh flush all.',
          'Ping peers from each Ubuntu VM, verify restored MACs with ip neigh show, and stop the Python HTTP server with Ctrl+C.',
        ],
        bullets: [
          'Use HTTPS and verify TLS certificates (protects data confidentiality/integrity, though does not prevent ARP spoofing).',
          'Enable Dynamic ARP Inspection (DAI) on managed switches.',
          'Segment networks, use 802.1X NAC, monitor unexpected ARP MAC changes, and apply static ARP entries for critical hosts.',
        ],
        codeBlocks: [
          {
            label: 'Step 9: Flush neighbour caches and verify restored peer MACs',
            vm: 'Ubuntu Client & Server',
            language: 'bash',
            code: '# On both Ubuntu VMs:\nsudo ip neigh flush all\n\n# On Ubuntu Client:\nping -c 2 192.168.56.106\n\n# On Ubuntu Server:\nping -c 2 192.168.56.105\n\n# Verify restored tables on each VM:\nip neigh show',
          },
        ],
      },
    ],
    studentTasks: [
      'Record the original ARP mapping.',
      'Observe the ARP mapping during the demonstration.',
      "Identify Kali's MAC address.",
      'Observe ARP traffic in Wireshark.',
      'Explain how the attacker is positioned between the two lab machines.',
      'Stop the demonstration and restore the neighbour caches.',
      'Suggest three defensive measures.',
    ],
    expectedOutcome: 'Students understand ARP spoofing, MITM concepts, traffic redirection and network protection.',
    observationFields: [
      'Original Ubuntu Server MAC seen by Client',
      'Kali eth1 MAC address',
      'Poisoned MAC during Ettercap run',
      'Wireshark arp / tcp.port == 8000 observations',
      'Restored MAC verification after sudo ip neigh flush all',
      'Three ARP / MITM defensive measures',
    ],
    vivaQuestions: [
      'Why is ARP vulnerable to spoofing on a local Layer 2 broadcast domain?',
      'Does HTTPS stop ARP spoofing? What does HTTPS protect against?',
      'How does Dynamic ARP Inspection (DAI) stop forged ARP replies?',
    ],
  },
  {
    id: 7,
    slug: 'localhost-dos',
    day: 'Day 2',
    title: 'Experiment 7: Localhost-Only DoS and Resource-Exhaustion Simulation',
    shortTitle: 'Localhost DoS Simulation',
    duration: '30–40 minutes',
    durationMinutes: 35,
    difficulty: 'Intermediate',
    tools: 'Python and ApacheBench (ab)',
    marks: 10,
    objective: 'Understand how increasing request demand can consume server capacity and affect response time and legitimate users.',
    background:
      'A DoS condition occurs when a service cannot adequately serve legitimate requests because capacity or resources are exhausted. This exercise is strictly a bounded localhost simulation on 127.0.0.1:8001 — never redirect load tools at another VM or external service.',
    requirements: 'Kali Linux with python3 and apache2-utils (ab).',
    sections: [
      {
        heading: 'Steps 1–3: Install ApacheBench & Create Controlled Local Server',
        steps: [
          'Step 1: Install apache2-utils and verify ab -V.',
          'Step 2: Create ~/dos-lab/slow_server.py bound strictly to 127.0.0.1:8001 with a 0.1s per-request simulated work delay.',
          'Step 3: Start python3 slow_server.py in Terminal 1 and leave it running.',
        ],
        codeBlocks: [
          {
            label: 'Step 1–2: Install ApacheBench & create ~/dos-lab/slow_server.py',
            vm: 'Kali Linux',
            language: 'bash',
            code: 'sudo apt install apache2-utils -y\nab -V\nmkdir -p ~/dos-lab\ncd ~/dos-lab\nnano slow_server.py',
          },
          {
            label: 'slow_server.py (strictly bound to 127.0.0.1:8001)',
            vm: 'Kali Linux',
            language: 'python',
            code: `from http.server import HTTPServer, BaseHTTPRequestHandler
import time

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        time.sleep(0.1)
        body = b"Local DoS training server\\n"
        self.send_response(200)
        self.send_header("Content-Type", "text/plain")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

server = HTTPServer(("127.0.0.1", 8001), Handler)
print("Training server running on 127.0.0.1:8001")
server.serve_forever()`,
          },
          {
            label: 'Step 3: Start the single-threaded training server',
            vm: 'Kali Linux (Terminal 1)',
            language: 'bash',
            code: 'python3 slow_server.py',
            simulatedOutput: 'Training server running on 127.0.0.1:8001',
          },
        ],
      },
      {
        heading: 'Steps 4–6: Bounded Baseline vs Higher Concurrency & Cleanup',
        table: {
          headers: ['Option', 'Meaning'],
          rows: [
            ['-n 20', 'Send 20 total requests'],
            ['-c 2', 'Use 2 concurrent requests'],
          ],
        },
        codeBlocks: [
          {
            label: 'Step 4–5: Baseline test (n=20, c=2) and increased concurrency test (n=60, c=10)',
            vm: 'Kali Linux (Terminal 2)',
            language: 'bash',
            code: 'ab -n 20 -c 2 http://127.0.0.1:8001/\nab -n 60 -c 10 http://127.0.0.1:8001/',
            simulatedOutput:
              'Baseline (-n 20 -c 2): Requests per second: ~9.8 req/sec | Time per request (mean across all concurrent): ~101 ms\nIncreased (-n 60 -c 10): Time per request (single request wait): ~980 ms due to single-threaded queuing\n(Stop slow_server.py in Terminal 1 with Ctrl+C after comparison)',
          },
        ],
      },
      {
        heading: 'Step 7: DoS vs DDoS & Defensive Controls',
        table: {
          headers: ['DoS', 'DDoS'],
          rows: [
            ['Availability impact caused from one source or a limited set of sources', 'Availability impact caused by multiple distributed sources'],
            ['May exhaust CPU, memory, bandwidth or connection capacity', 'Can produce distributed traffic volume and resource pressure'],
            ['Filtering, rate controls and capacity measures may help', 'Often requires coordinated upstream and distributed mitigation'],
          ],
        },
        bullets: [
          'Rate limiting and connection limits.',
          'Request timeouts.',
          'Reverse proxies and load balancers.',
          'Web Application Firewalls (WAF).',
          'Capacity and resource monitoring.',
          'Upstream DDoS protection from hosting or network providers.',
        ],
      },
    ],
    studentTasks: [
      'Record baseline request statistics.',
      "Record the second test's statistics.",
      'Compare response times and requests per second.',
      'Explain why a single-threaded server has limited capacity.',
      'Explain the difference between DoS and DDoS.',
      'Suggest three mitigation mechanisms.',
    ],
    expectedOutcome: 'Students understand service availability, resource exhaustion and defensive capacity planning.',
    observationFields: [
      'Baseline (-n 20 -c 2): req/sec, time/request, failed, transfer rate',
      'Second test (-n 60 -c 10): req/sec, time/request, failed, transfer rate',
      'Why wait time scales under concurrency on HTTPServer',
      'Difference between DoS and DDoS',
      'Three recommended DoS mitigations',
    ],
    vivaQuestions: [
      'Why did mean time per request increase sharply at -c 10 even though each request sleeps only 0.1s?',
      'Why must this experiment stay bound strictly to 127.0.0.1:8001?',
      'Name three server or architecture controls that mitigate availability exhaustion.',
    ],
  },
  {
    id: 8,
    slug: 'nmap-recon',
    day: 'Day 2',
    title: 'Experiment 8: Network Reconnaissance and Port Scanning using Nmap',
    shortTitle: 'Nmap Reconnaissance',
    duration: '30–40 minutes',
    durationMinutes: 35,
    difficulty: 'Beginner to Intermediate',
    tools: 'Nmap',
    marks: 10,
    objective: 'Identify live hosts, open ports and services in the authorised Host-only lab network.',
    background:
      'Network reconnaissance collects information about hosts and services. Port scanning helps administrators identify exposed services and unnecessary attack surface.',
    requirements: 'Kali Linux (.104) and Ubuntu Server (.106) on Host-only 192.168.56.0/24.',
    sections: [
      {
        heading: 'Steps 1–5: Host Discovery, Port Scan, Service Versions & Socket Audit',
        steps: [
          'Step 1: Discover active hosts on 192.168.56.0/24 using sudo nmap -sn.',
          'Step 2: Scan TCP ports 22 (SSH) and 8000 (temporary Python server) on Ubuntu Server 192.168.56.106.',
          'Step 3: Identify daemon versions with nmap -sV.',
          'Step 4: Save the output report with -oN network-scan.txt and view it with cat.',
          'Step 5: On Ubuntu Server run sudo ss -tulnp and compare local listening sockets with Nmap results.',
        ],
        codeBlocks: [
          {
            label: 'Steps 1–4: Discover hosts, scan ports 22,8000, detect versions & save report',
            vm: 'Kali Linux (.104)',
            language: 'bash',
            code: 'sudo nmap -sn 192.168.56.0/24\nnmap -sT -p 22,8000 192.168.56.106\nnmap -sV -p 22,8000 192.168.56.106\nnmap -sV -p 22,8000 -oN network-scan.txt 192.168.56.106\ncat network-scan.txt',
            simulatedOutput:
              'Nmap scan report for 192.168.56.106\nPORT     STATE SERVICE VERSION\n22/tcp   open  ssh     OpenSSH 9.6p1 Ubuntu\n8000/tcp open  http    SimpleHTTPServer 0.6 (Python 3.12)',
          },
          {
            label: 'Step 5: Verify locally listening sockets on Ubuntu Server',
            vm: 'Ubuntu Server (.106)',
            language: 'bash',
            code: 'sudo ss -tulnp',
            simulatedOutput:
              'Netid State  Local Address:Port   Process\ntcp   LISTEN 0.0.0.0:22           users:(("sshd",pid=512,fd=3))\ntcp   LISTEN 192.168.56.106:8000  users:(("python3",pid=1842,fd=3))',
          },
        ],
      },
      {
        heading: 'Step 6: Attack-Surface Protection',
        bullets: [
          'Disable unnecessary services.',
          'Keep software updated.',
          'Use host firewalls (such as UFW).',
          'Restrict access to management ports.',
          'Monitor unexpected scanning activity.',
          'Maintain an approved service inventory.',
        ],
      },
    ],
    studentTasks: [
      'Discover active hosts in the lab.',
      'Identify the Ubuntu Server.',
      'Scan the selected TCP ports.',
      'Identify services and versions.',
      'Save a scan report.',
      'Compare Nmap results with ss -tulnp.',
    ],
    expectedOutcome: 'Students understand network reconnaissance, service discovery and attack-surface assessment.',
    observationFields: [
      'Live Host-only IPs found by -sn',
      'Ports open vs closed on 192.168.56.106',
      'Detected service versions (-sV)',
      'Comparison between network-scan.txt and ss -tulnp',
      'Attack-surface reduction recommendations',
    ],
    vivaQuestions: [
      'What does nmap -sn do compared to nmap -sT or -sV?',
      'Why compare external Nmap output against local ss -tulnp?',
      'How does saving -oN reports support repeatable remediation verification?',
    ],
  },
  {
    id: 9,
    slug: 'dns-tampering',
    day: 'Day 2',
    title: 'Experiment 9: Local DNS-Resolution Tampering Demonstration',
    shortTitle: 'Local DNS Tampering',
    duration: '20–30 minutes',
    durationMinutes: 25,
    difficulty: 'Beginner',
    tools: 'Linux hosts file, getent and curl',
    marks: 10,
    objective: 'Understand how a local hostname mapping can override normal DNS resolution on one machine.',
    background:
      'DNS normally resolves a hostname to an IP address, whereas /etc/hosts can override local resolver results on that machine. This demonstrates local resolver tampering rather than a LAN DNS cache-poisoning attack.',
    requirements: 'Kali Linux with sudo permissions, getent, python3, and curl.',
    sections: [
      {
        heading: 'Steps 1–6: Override Hosts File, Serve Local Page, Test & Restore',
        steps: [
          'Step 1: Inspect normal resolution of example.com using getent hosts example.com.',
          'Step 2: Append "127.0.0.1 demo.lab" to /etc/hosts using tee -a.',
          'Step 3: Verify demo.lab resolves locally via getent hosts demo.lab.',
          'Step 4: Start a localhost HTTP server in ~/dns-demo on port 8002.',
          'Step 5: Request http://demo.lab:8002 with curl and observe the overridden local response.',
          'Step 6: Edit sudo nano /etc/hosts to remove ONLY the 127.0.0.1 demo.lab line, verify with getent hosts demo.lab, and stop the server with Ctrl+C.',
        ],
        codeBlocks: [
          {
            label: 'Steps 1–3: Check DNS baseline, add local override & verify',
            vm: 'Kali Linux',
            language: 'bash',
            code: 'getent hosts example.com\necho "127.0.0.1 demo.lab" | sudo tee -a /etc/hosts\ngetent hosts demo.lab',
            simulatedOutput: '127.0.0.1 demo.lab',
          },
          {
            label: 'Step 4: Start local test HTTP server on 127.0.0.1:8002',
            vm: 'Kali Linux (Terminal 1)',
            language: 'bash',
            code: 'mkdir -p ~/dns-demo\ncd ~/dns-demo\necho "Local DNS Resolution Demonstration" > index.html\npython3 -m http.server 8002 --bind 127.0.0.1',
          },
          {
            label: 'Steps 5–6: Fetch page via demo.lab, restore /etc/hosts & confirm cleanup',
            vm: 'Kali Linux (Terminal 2)',
            language: 'bash',
            code: 'curl http://demo.lab:8002\nsudo nano /etc/hosts\n# Remove the line: 127.0.0.1 demo.lab\ngetent hosts demo.lab',
            simulatedOutput:
              'Local DNS Resolution Demonstration\n(after removing entry from /etc/hosts, getent hosts demo.lab returns empty/unresolved)',
          },
        ],
      },
      {
        heading: 'Step 7: DNS Security Controls',
        bullets: [
          'Understand DNS spoofing and DNS cache poisoning risks.',
          'Use trusted DNS resolvers.',
          'Deploy DNSSEC for cryptographic origin & integrity validation.',
          'Enforce HTTPS certificate validation (detects host redirection mismatches).',
          'Adopt DNS-over-HTTPS (DoH) and DNS-over-TLS (DoT) for transport privacy.',
          'Monitor for unexpected DNS responses or unauthorized /etc/hosts edits.',
        ],
      },
    ],
    studentTasks: [
      'Inspect hostname resolution.',
      'Add the local test mapping.',
      'Verify the IP returned by getent.',
      'Access the test page through the hostname.',
      'Restore the hosts file.',
      'Explain DNS spoofing and prevention.',
    ],
    expectedOutcome: 'Students understand hostname resolution, local overrides and DNS security.',
    observationFields: [
      'getent hosts example.com baseline output',
      'getent hosts demo.lab before vs after editing /etc/hosts',
      'curl http://demo.lab:8002 response',
      'Confirmation /etc/hosts restored cleanly',
      'How DNSSEC, DoH/DoT, and HTTPS protect users',
    ],
    vivaQuestions: [
      'Why does /etc/hosts normally take precedence over remote DNS lookups on Linux?',
      'How does HTTPS certificate validation help detect DNS/hosts-file hijacking?',
      'What does DNSSEC protect against, and how does it differ from DoH/DoT?',
    ],
  },
];

export const OPTIONAL_DEFENSE_DEMOS: {
  sectionRef: string;
  title: string;
  vm: string;
  description: string;
  code: string;
  note?: string;
}[] = [
  {
    sectionRef: 'Section 14.1',
    title: 'Firewall configuration with UFW',
    vm: 'Ubuntu',
    description:
      'Always allow SSH (22/tcp) BEFORE enabling UFW so remote management access is preserved.',
    code: 'sudo ufw status\nsudo ufw allow 22/tcp\nsudo ufw enable\nsudo ufw status numbered',
  },
  {
    sectionRef: 'Section 14.2',
    title: 'SSH log investigation',
    vm: 'Ubuntu',
    description:
      'Inspect SSH daemon events and authentication activity via systemd-journald.',
    code: 'sudo journalctl -u ssh',
  },
  {
    sectionRef: 'Section 14.3',
    title: 'ARP table inspection',
    vm: 'Kali / Ubuntu',
    description:
      'Display the Linux kernel neighbour cache and filter corresponding ARP frames in Wireshark.',
    code: 'ip neigh show\n# Wireshark display filter:\narp',
  },
];

export const TWO_DAY_SCHEDULE: {
  day: string;
  rows: { time: string; activity: string }[];
}[] = [
  {
    day: 'Day 1 – Web Application and Authentication Security',
    rows: [
      { time: '09:30–10:00', activity: 'Kali, Ubuntu and VirtualBox network setup' },
      { time: '10:00–10:45', activity: 'Docker and DVWA setup' },
      { time: '10:45–11:45', activity: 'Experiment 1: SQL Injection' },
      { time: '12:00–13:00', activity: 'Experiment 2: XSS' },
      { time: '13:00–14:00', activity: 'Lunch' },
      { time: '14:00–15:00', activity: 'Experiment 3: Password Security' },
      { time: '15:00–15:30', activity: 'Student demonstrations and discussion' },
    ],
  },
  {
    day: 'Day 2 – Forensics and Network Security',
    rows: [
      { time: '09:30–10:45', activity: 'Experiment 4: Digital File Forensics' },
      { time: '10:45–11:30', activity: 'Experiment 5: Wireshark' },
      { time: '11:30–12:30', activity: 'Experiment 6: ARP-based MITM' },
      { time: '12:30–13:30', activity: 'Lunch' },
      { time: '13:30–14:10', activity: 'Experiment 7: Local DoS simulation' },
      { time: '14:10–14:50', activity: 'Experiment 8: Nmap reconnaissance' },
      { time: '14:50–15:20', activity: 'Experiment 9: DNS-resolution demonstration' },
      { time: '15:20–15:30', activity: 'Final discussion' },
    ],
  },
];

export const FINAL_STUDENT_CHALLENGE_TASKS: { id: string; text: string; experimentId: number }[] = [
  { id: 'fc1', text: 'Demonstrate SQL Injection in DVWA.', experimentId: 1 },
  { id: 'fc2', text: 'Demonstrate XSS in DVWA.', experimentId: 2 },
  { id: 'fc3', text: 'Recover the supplied weak sample password using John the Ripper.', experimentId: 3 },
  { id: 'fc4', text: 'Verify the integrity of a sample forensic file.', experimentId: 4 },
  { id: 'fc5', text: 'Capture and explain a DNS or TCP packet.', experimentId: 5 },
  { id: 'fc6', text: 'Demonstrate ARP mapping changes in the controlled MITM lab and restore the network.', experimentId: 6 },
  { id: 'fc7', text: 'Compare the two bounded localhost load tests.', experimentId: 7 },
  { id: 'fc8', text: 'Identify open services using Nmap.', experimentId: 8 },
  { id: 'fc9', text: 'Demonstrate and remove a local hostname override.', experimentId: 9 },
];

export const FINAL_SUBMISSION_DELIVERABLES: string[] = [
  'Screenshots.',
  'Commands executed.',
  'Observations.',
  'Security implications.',
  'Recommended preventive measures.',
  'A short note confirming that test settings were restored.',
];

export const VAPT_RUBRIC: { component: string; marks: number }[] = [
  { component: 'Lab setup and command execution', marks: 5 },
  { component: 'SQL Injection demonstration', marks: 10 },
  { component: 'XSS demonstration', marks: 10 },
  { component: 'Password security experiment', marks: 10 },
  { component: 'Digital forensic investigation', marks: 15 },
  { component: 'Wireshark and packet analysis', marks: 10 },
  { component: 'MITM demonstration and cleanup', marks: 15 },
  { component: 'DoS simulation and analysis', marks: 10 },
  { component: 'Nmap and DNS exercises', marks: 10 },
  { component: 'Explanation and presentation', marks: 5 },
];

export const VAPT_TROUBLESHOOTING: { problem: string; action: string }[] = [
  { problem: 'Unable to locate package docker.io', action: 'Check Kali Rolling repositories and run sudo apt update.' },
  { problem: 'deb: command not found or deb not recognised', action: 'The deb line belongs in /etc/apt/sources.list; it is not a terminal command.' },
  { problem: 'Docker service is not running', action: 'Run sudo systemctl enable --now docker.' },
  { problem: 'Docker reports image vulnerables not found', action: 'Check that the image is spelled vulnerables/web-dvwa with a slash.' },
  { problem: 'PowerShell-style parser error with \\', action: 'Start Bash with bash, or use the complete single-line command.' },
  { problem: 'DVWA page does not open', action: 'Check sudo docker ps -a and sudo docker logs dvwa.' },
  { problem: 'DVWA database setup fails', action: 'Inspect sudo docker logs dvwa and the setup page message.' },
  { problem: 'DVWA login fails', action: 'Use admin / password after database initialization.' },
  { problem: 'SQL Injection does not work', action: 'Confirm that the database was initialized and DVWA security is Low.' },
  { problem: 'XSS does not execute', action: 'Confirm the correct XSS module and Low security level.' },
  { problem: 'John says No password hashes loaded', action: 'Recreate hashes.txt using the automatic SHA-256 command in Experiment 3; make sure it contains only the hash.' },
  { problem: 'John does not find the password', action: 'Check that sahrdaya123 is present in wordlist.txt and the format is raw-sha256.' },
  { problem: 'Wireshark shows no packets', action: 'Select the correct interface and start the capture before generating traffic.' },
  { problem: 'Kali cannot reach Ubuntu', action: 'Check Host-only adapters, IP addresses and subnet configuration.' },
  { problem: 'SSH says connection refused', action: 'On Ubuntu, install/start openssh-server; check sudo systemctl status ssh and sudo ss -tulnp.' },
  { problem: 'MITM does not show ARP changes', action: "Verify all three VMs share the Host-only network, confirm the IPs and interface, and check the VirtualBox adapter's promiscuous-mode settings if needed." },
  { problem: 'MITM interrupts normal traffic', action: 'Stop Ettercap with Ctrl+C; flush neighbour caches on both Ubuntu VMs; ping each peer and verify connectivity.' },
  { problem: 'Local load test fails', action: 'Confirm the Python server is running on 127.0.0.1:8001 and the test URL uses the same port.' },
  { problem: 'Nmap finds no target', action: 'Check the Host-only IP address, adapter attachment and target VM status.' },
  { problem: 'DNS demo fails', action: 'Check /etc/hosts, verify getent hosts demo.lab, and confirm the local server is running.' },
];

export const VAPT_DIAGNOSTIC_COMMANDS = `ip -br addr
sudo docker ps -a
sudo docker logs dvwa
sudo ss -tulnp
ip neigh show
getent hosts demo.lab
nmap --version
ettercap --version`;

export const CYBERSECURITY_LAB_RULES: string[] = [
  'Conduct all demonstrations only inside the approved, isolated workshop lab.',
  'Do not scan or exploit public websites, college infrastructure or third-party systems without explicit authorization.',
  'Never expose DVWA or another intentionally vulnerable service to the public Internet.',
  'Use fictional accounts and sample forensic evidence.',
  'Do not collect credentials, session tokens, private messages or personal information.',
  'Do not run the DoS load test against another VM, a shared network or a public service.',
  'Restore ARP and hosts-file settings after the demonstrations.',
  'Document commands, observations and cleanup actions.',
  'Use the experiments for authorized security learning and defensive understanding.',
];

export const VAPT_REFERENCES: { title: string; url: string }[] = [
  { title: 'OWASP Top 10', url: 'https://owasp.org/www-project-top-ten/' },
  { title: 'DVWA (Damn Vulnerable Web Application)', url: 'https://github.com/digininja/DVWA' },
  { title: 'OWASP Juice Shop', url: 'https://owasp.org/www-project-juice-shop/' },
  { title: 'Kali Linux Documentation', url: 'https://www.kali.org/docs/' },
  { title: 'Kali Ettercap Tool Page', url: 'https://www.kali.org/tools/ettercap/' },
  { title: 'Kali dsniff Tool Page', url: 'https://www.kali.org/tools/dsniff/' },
  { title: 'Nmap Reference Guide', url: 'https://nmap.org/book/man.html' },
  { title: 'Wireshark Documentation', url: 'https://www.wireshark.org/docs/' },
  { title: 'Autopsy Digital Forensics', url: 'https://www.autopsy.com/' },
];
