# CYBERSECURITY HANDS-ON WORKSHOP
## Complete Practical Manual – Kali Linux, Ubuntu, DVWA and Network Security

**Level:** Beginner to Intermediate  
**Duration:** 2 Days  
**Platform:** VirtualBox  
**Primary tools:** Kali Linux, Ubuntu, Docker, DVWA, Wireshark, Nmap, John the Ripper, Ettercap, ExifTool, Foremost and Autopsy.

---

## Contents

1. Workshop objectives
2. Lab environment and network setup
3. Kali Linux preparation and tool installation
4. Docker and DVWA setup
5. Experiment 1 – SQL Injection
6. Experiment 2 – Cross-Site Scripting (XSS)
7. Experiment 3 – Password security and hash cracking
8. Experiment 4 – Digital file forensics
9. Experiment 5 – Network traffic analysis with Wireshark
10. Experiment 6 – Controlled ARP-based Man-in-the-Middle (MITM) demonstration
11. Experiment 7 – Localhost-only DoS and resource-exhaustion simulation
12. Experiment 8 – Network reconnaissance and port scanning with Nmap
13. Experiment 9 – Local DNS-resolution tampering demonstration
14. Optional firewall and log-analysis demonstrations
15. Two-day workshop schedule
16. Student challenge and assessment rubric
17. Troubleshooting guide
18. Cybersecurity lab rules
19. References

---

# 1. Workshop Objectives

By completing the practical exercises, students will be able to:

1. Identify and demonstrate common web application vulnerabilities.
2. Understand SQL Injection and Cross-Site Scripting.
3. Explain password hashing, dictionary attacks and password-storage practices.
4. Perform basic digital forensic investigations and verify file integrity.
5. Capture and analyse network traffic using Wireshark.
6. Understand ARP spoofing and demonstrate a controlled Man-in-the-Middle scenario in an isolated lab.
7. Understand denial-of-service conditions through a bounded local load simulation.
8. Perform network reconnaissance and service enumeration on authorised lab hosts.
9. Demonstrate local hostname-resolution tampering and discuss DNS security.
10. Recommend appropriate defensive and mitigation measures.

# 2. Lab Environment and Network Setup

## 2.1 VirtualBox configuration

For Experiments 1–5 and 7–9, the existing Kali and Ubuntu VMs are sufficient. Experiment 6 (ARP-based MITM) requires three separate VMs on the same Host-only network.

| Machine | Role | Example Host-only IP | VirtualBox network |
|---|---|---:|---|
| Kali Linux | Security testing machine / analyst | `192.168.56.104` | NAT + Host-only |
| Ubuntu Client | Test client | `192.168.56.105` | NAT + Host-only |
| Ubuntu Server | Test server | `192.168.56.106` | NAT + Host-only |

The IP addresses above are examples. Confirm the actual addresses on each VM before executing the exercises.

**Recommended network arrangement:**

- Use NAT when a VM needs Internet access for package installation.
- Use Host-only networking for communication between workshop VMs.
- Keep intentionally vulnerable applications and attack demonstrations on localhost or the isolated Host-only network.
- Do not use Bridged networking for vulnerable targets or attack demonstrations.

## 2.2 Check network interfaces and IP addresses

On each Linux VM, execute:

```bash
ip -br addr
```

On Kali, the interfaces may resemble:

- `eth0`: VirtualBox NAT interface.
- `eth1`: VirtualBox Host-only interface.
- `lo`: Loopback interface.

The interface names may differ. Use the interface shown by `ip -br addr` on your own VM.

Check connectivity from Kali to Ubuntu Client:

```bash
ping -c 4 192.168.56.105
```

For the MITM exercise, also check connectivity to Ubuntu Server:

```bash
ping -c 4 192.168.56.106
```

## 2.3 Use Bash for the practical commands

If the Kali terminal prompt shows `PS>` and multi-line Linux commands behave unexpectedly, start Bash:

```bash
bash
```

This manual uses Bash syntax. Where a command is shown on one line, copy and run the complete line. Do not execute fragments of a multi-line command separately.

---

# 3. Kali Linux Preparation and Tool Installation

## 3.1 Update Kali

```bash
sudo apt update
```

If Kali cannot locate packages, inspect the repository configuration:

```bash
cat /etc/apt/sources.list
```

A standard Kali Rolling repository entry is:

```text
deb http://http.kali.org/kali kali-rolling main contrib non-free non-free-firmware
```

**Important:** The `deb` line is repository configuration, not a terminal command. To edit the file:

```bash
sudo nano /etc/apt/sources.list
```

Enter the repository line inside the editor. Save with `Ctrl+O`, press Enter, and exit with `Ctrl+X`. Then run:

```bash
sudo apt clean
sudo apt update
```

Do not add Ubuntu or Debian repositories to Kali.

## 3.2 Install the main tools

```bash
sudo apt install -y nmap wireshark tcpdump curl hashcat john exiftool binwalk foremost
```

For the network-security exercises:

```bash
sudo apt install -y ettercap-text-only dsniff apache2-utils
```

Check Nmap:

```bash
nmap --version
```

Check Ettercap:

```bash
ettercap --version
```

Some tools may already be installed. If a package is unavailable, check the Kali repository configuration and run `sudo apt update` before trying again.

---

# 4. Docker and DVWA Setup

DVWA (Damn Vulnerable Web Application) is an intentionally vulnerable application designed for security training. In this manual it is bound to Kali's loopback address so that it is accessible only from the Kali VM.

## 4.1 Install Docker

```bash
sudo apt install docker.io -y
```

Start and enable the Docker service:

```bash
sudo systemctl enable --now docker
```

Check its status:

```bash
sudo systemctl status docker
```

Look for:

```text
Active: active (running)
```

Press `q` to exit the status screen.

## 4.2 Test Docker

```bash
sudo docker run hello-world
```

Expected result includes:

```text
Hello from Docker!
```

## 4.3 Start DVWA

Run the complete command on one line:

```bash
sudo docker run -d --name dvwa -p 127.0.0.1:8080:80 vulnerables/web-dvwa
```

**Check the image spelling:** it is `vulnerables/web-dvwa`, with a forward slash between `vulnerables` and `web-dvwa`.

Check the container:

```bash
sudo docker ps -a
```

Look for a container named `dvwa` with status `Up`.

If it does not start, inspect the logs:

```bash
sudo docker logs dvwa
```

If a previous container named `dvwa` is preventing a new run, remove that container first:

```bash
sudo docker rm -f dvwa
```

Then repeat the `docker run` command.

## 4.4 Open DVWA

Open Firefox inside Kali and visit:

```text
http://127.0.0.1:8080
```

Default credentials for this training image:

| Field | Value |
|---|---|
| Username | `admin` |
| Password | `password` |

## 4.5 Initialize the database

1. Log in to DVWA.
2. Select **Setup DVWA** or **Setup / Reset DB** from the left navigation.
3. On the database setup page, click **Create / Reset Database**.
4. Wait for the database creation confirmation.
5. Log in again if prompted.

The database initialization step is required before the SQL Injection and XSS modules can be used.

## 4.6 Set the DVWA security level

1. Select **DVWA Security** from the left navigation.
2. Choose **Low**.
3. Click **Submit**.

The red warnings for `allow_url_include` and the missing reCAPTCHA key do not prevent the basic SQL Injection and XSS exercises in this manual. Do not change PHP settings just to clear these warnings.

**Safety note:** DVWA is deliberately insecure. Keep it bound to `127.0.0.1` as shown above. Do not expose it to the Host-only network or public Internet unless you have a separate, explicitly authorised lab design and understand the risks.

---

# EXPERIMENT 1: SQL INJECTION

**Duration:** 30–40 minutes  
**Difficulty:** Beginner  
**Tool:** DVWA

## Objective

Understand how specially crafted input can manipulate an insecure SQL query.

## Background

SQL Injection occurs when an application combines user input with SQL statements unsafely. The input may then alter the intended query logic.

A simplified vulnerable query may look like this:

```sql
SELECT first_name, last_name
FROM users
WHERE user_id = '$id';
```

## Step 1: Open the SQL Injection module

In DVWA, navigate to:

**Vulnerabilities → SQL Injection**

A form asking for a User ID should appear.

## Step 2: Enter normal input

Enter:

```text
1
```

Click **Submit** and observe the returned record.

## Step 3: Demonstrate SQL Injection

In the same input field, enter this training payload:

```sql
1' OR '1'='1' #
```

Click **Submit**. At the Low security level, the application may return multiple records.

## Step 4: Understand the result

The expression `'1'='1'` is always true. The `OR` operator changes the condition, and `#` comments out the remaining SQL text in the relevant MySQL context.

This demonstrates how input can change the meaning of a database query.

## Step 5: Secure coding solution

Use parameterized queries rather than concatenating user input into SQL. Example using Python DB-API style placeholders:

```python
cursor.execute(
    "SELECT first_name, last_name FROM users WHERE user_id = %s",
    (user_id,)
)
```

The database driver treats the supplied value as data rather than SQL syntax.

## Student tasks

1. Record the result for User ID `1`.
2. Record the result for the demonstration payload.
3. Explain why the returned records differ.
4. Explain parameterized queries.
5. Suggest two measures to prevent SQL Injection.

**Expected learning outcome:** Students understand SQL Injection and secure database query handling.

---

# EXPERIMENT 2: CROSS-SITE SCRIPTING (XSS)

**Duration:** 30–40 minutes  
**Difficulty:** Beginner  
**Tool:** DVWA

## Objective

Demonstrate how unsafe user input can cause JavaScript to execute in a browser.

## Background

Cross-Site Scripting occurs when an application handles untrusted input in a way that allows script content to execute in another user's browser.

Common types include Reflected XSS and Stored XSS.

## Step 1: Demonstrate Reflected XSS

In DVWA, navigate to:

**Vulnerabilities → Reflected XSS**

Enter normal text:

```text
Hello Students
```

Click **Submit** and observe the response.

## Step 2: Enter a harmless XSS demonstration

Enter:

```html
<script>alert('XSS Demonstration')</script>
```

Click **Submit**. If the application is vulnerable, the browser displays an alert box.

This is a harmless proof-of-execution payload: it displays a message and does not access data or change the system.

## Step 3: Demonstrate Stored XSS

Navigate to:

**Vulnerabilities → Stored XSS**

Enter the same harmless alert payload in the message or guestbook field and submit it. Refresh the page. If vulnerable, the alert may execute again because the content was stored and then rendered.

## Step 4: Compare Reflected and Stored XSS

| Reflected XSS | Stored XSS |
|---|---|
| Input is reflected in the immediate response | Input is stored by the application |
| Often requires a crafted request or link | Can execute whenever affected content is viewed |
| Usually affects a visitor who triggers the request | May affect subsequent visitors |

## Step 5: Prevention

- Use context-aware output encoding.
- Use safe HTML sanitization when HTML input is genuinely required.
- Avoid inserting untrusted data with unsafe DOM operations such as `innerHTML`.
- Use Content Security Policy as an additional layer of defence.
- Validate input according to the expected data type and business rules.

## Student tasks

1. Demonstrate Reflected XSS.
2. Demonstrate Stored XSS.
3. Explain the difference between the two.
4. Explain output encoding.
5. Suggest three prevention measures.

**Expected learning outcome:** Students understand client-side script injection and secure input/output handling.

---

# EXPERIMENT 3: PASSWORD SECURITY AND HASH CRACKING

**Duration:** 30–40 minutes  
**Difficulty:** Beginner  
**Tools:** John the Ripper and SHA-256

## Objective

Understand password hashing, weak passwords and dictionary-based password guessing.

## Background

A cryptographic hash is a one-way transformation. John the Ripper tests candidate passwords by calculating their hashes and comparing them with a supplied hash.

This experiment uses SHA-256 to demonstrate hash matching. SHA-256 alone is not recommended for production password storage because it is designed to be fast. Production applications should use a dedicated password-hashing algorithm such as Argon2id, bcrypt, scrypt or PBKDF2 with appropriate parameters and unique salts.

## Step 1: Create a working folder

```bash
mkdir -p ~/password-lab
cd ~/password-lab
```

## Step 2: Generate the sample hash automatically

Use this command rather than manually copying a hash from the terminal:

```bash
printf '%s' 'sahrdaya123' | sha256sum | awk '{print $1}' > hashes.txt
```

Explanation:

- `printf` provides the sample password without adding a newline.
- `sha256sum` calculates the hash.
- `awk '{print $1}'` extracts only the hash value.
- `> hashes.txt` writes the value to the file.

## Step 3: Verify the hash file

```bash
cat hashes.txt
```

The file should contain 64 hexadecimal characters.

Check the file size:

```bash
wc -c hashes.txt
```

Expected output:

```text
65 hashes.txt
```

This is 64 hexadecimal characters plus one newline character.

## Step 4: Create the dictionary

```bash
printf 'password\nadmin123\nsahrdaya\nsahrdaya123\nstudent123\n12345678\n' > wordlist.txt
```

Display the dictionary:

```bash
cat wordlist.txt
```

Expected contents:

```text
password
admin123
sahrdaya
sahrdaya123
student123
12345678
```

## Step 5: Run John the Ripper

```bash
john --format=raw-sha256 --wordlist=wordlist.txt hashes.txt
```

John should identify the matching candidate:

```text
sahrdaya123
```

## Step 6: Display the recovered password

```bash
john --show --format=raw-sha256 hashes.txt
```

The output should show the recovered sample password and the number of hashes cracked.

## Step 7: Troubleshoot “No password hashes loaded”

If John reports:

```text
No password hashes loaded (see FAQ)
```

Regenerate the hash file automatically:

```bash
printf '%s' 'sahrdaya123' | sha256sum | awk '{print $1}' > hashes.txt
```

Check the file:

```bash
cat hashes.txt
```

Check its length:

```bash
wc -c hashes.txt
```

Check whether the installed John build lists SHA-256 formats:

```bash
john --list=formats | grep -i sha256
```

Retry:

```bash
john --format=raw-sha256 --wordlist=wordlist.txt hashes.txt
```

The hash file must contain only the 64-character hexadecimal hash. Do not include labels, the original password, a filename or additional text.

## Step 8: Understand the process

| Stage | Description |
|---|---|
| Original password | `sahrdaya123` |
| Hashing | SHA-256 generates a 64-character hexadecimal hash |
| Dictionary | Contains candidate passwords |
| John | Calculates and compares candidate hashes |
| Result | Identifies the matching candidate |

**Important teaching point:** John does not decrypt SHA-256. It performs candidate matching.

## Step 9: Discuss secure password storage

Explain:

- Argon2id
- bcrypt
- scrypt
- PBKDF2
- Unique salts
- Work factors and computational cost

## Student tasks

1. Generate hashes for three sample passwords.
2. Compare the hashes.
3. Run the supplied dictionary demonstration.
4. Explain how dictionary attacks work.
5. Explain why salting is important.
6. Explain why SHA-256 alone is unsuitable for password storage.

**Expected learning outcome:** Students understand password hashes, dictionary attacks, salts and secure password storage.

---

# EXPERIMENT 4: DIGITAL FILE FORENSICS

**Duration:** 40–60 minutes  
**Difficulty:** Beginner  
**Tools:** SHA-256, `file`, `strings`, ExifTool, Foremost and Autopsy

## Objective

Inspect digital evidence, extract metadata, identify file types and verify evidence integrity.

## Background

Digital forensics involves identifying, preserving, examining and reporting on digital evidence. Investigators should document how evidence is handled and verify that examination has not unexpectedly altered it.

## Step 1: Create an evidence folder

```bash
mkdir -p ~/forensics-lab/evidence
cd ~/forensics-lab/evidence
```

## Step 2: Create sample evidence files

```bash
echo "Confidential project information" > report.txt
echo "Student ID: 2026001" >> report.txt
echo "Investigation sample" > notes.txt
```

These are fictional training records.

## Step 3: Identify file types

```bash
file report.txt
file notes.txt
```

The `file` command examines content and file signatures to identify likely file formats.

## Step 4: Extract readable strings

```bash
strings report.txt
```

`strings` displays readable character sequences. It can also help locate readable text embedded in binary files.

## Step 5: Calculate evidence hashes

```bash
sha256sum report.txt
sha256sum notes.txt
```

Save the hashes:

```bash
sha256sum report.txt notes.txt > evidence-hashes.txt
```

## Step 6: Verify file integrity

```bash
sha256sum -c evidence-hashes.txt
```

Expected output:

```text
report.txt: OK
notes.txt: OK
```

Modify one file:

```bash
echo "File modified" >> report.txt
```

Verify again:

```bash
sha256sum -c evidence-hashes.txt
```

The modified report should fail verification because its hash has changed.

## Step 7: Examine image metadata

Install ExifTool:

```bash
sudo apt install libimage-exiftool-perl -y
```

Copy a sample JPEG photograph into the evidence directory and run:

```bash
exiftool photograph.jpg
```

Inspect metadata that may be available, such as:

- Camera manufacturer and model.
- Image dimensions.
- Date/time fields.
- GPS coordinates, if recorded.
- Software used to modify the image.

Metadata can be altered or removed and should not be treated as conclusive proof of authenticity.

## Step 8: Introduce file carving with Foremost

Install Foremost:

```bash
sudo apt install foremost -y
```

View its help:

```bash
foremost -h
```

For the practical, the instructor must provide a prepared training disk image named `sample-disk.img`. This image is not created by the commands above.

Create an output directory:

```bash
mkdir -p ~/forensics-recovered
```

Run Foremost against the prepared image:

```bash
foremost -i sample-disk.img -o ~/forensics-recovered
```

Inspect the recovered files in `~/forensics-recovered`.

**Important:** Use only the instructor-provided training image. Do not run file recovery against another person's storage device or a real system disk without explicit authorization.

## Step 9: Introduce Autopsy

Autopsy is a graphical digital-forensics platform. Official website: <https://www.autopsy.com/>

In Autopsy:

1. Create a new case.
2. Add a prepared forensic disk image as the data source.
3. Run the ingest modules.
4. Browse extracted files.
5. Search for keywords.
6. Inspect file metadata.
7. Examine deleted-file entries, if present in the image.
8. Generate an investigation report.

## Student tasks

1. Identify five sample file types.
2. Generate SHA-256 hashes.
3. Modify one file and demonstrate the hash mismatch.
4. Extract metadata from a photograph.
5. Recover files from a prepared forensic disk image.
6. Explain evidence integrity and chain of custody.

**Expected learning outcome:** Students understand basic digital evidence handling, metadata examination, hashing and file recovery.

---

# EXPERIMENT 5: NETWORK TRAFFIC ANALYSIS USING WIRESHARK

**Duration:** 40–50 minutes  
**Difficulty:** Beginner  
**Tools:** Wireshark, tcpdump, SSH and curl

## Objective

Capture and analyse ICMP, DNS, TCP, HTTP and HTTPS traffic.

## Step 1: Start Wireshark

```bash
sudo wireshark
```

Select the appropriate interface:

| Interface | Purpose |
|---|---|
| `eth0` | VirtualBox NAT network (if that is your NAT interface) |
| `eth1` | Host-only network (if that is your Host-only interface) |
| `lo` | Localhost communication |

For Kali-to-Ubuntu traffic, select the Host-only interface. For localhost traffic, select `lo`.

## Step 2: Capture ICMP traffic

Start capturing and, in another terminal, execute:

```bash
ping -c 4 192.168.56.105
```

Use this Wireshark display filter:

```text
icmp
```

Observe:

- Echo Request.
- Echo Reply.
- Source IP address.
- Destination IP address.
- Packet size.

## Step 3: Capture DNS traffic

Execute:

```bash
nslookup example.com
```

Use the display filter:

```text
dns
```

Observe the DNS query and response. Discuss how DNS maps domain names to IP addresses.

## Step 4: Capture SSH traffic

The Ubuntu machine must have an SSH server installed and running, and the `student1` account must exist on Ubuntu.

From Kali:

```bash
ssh student1@192.168.56.105
```

Use this Wireshark display filter:

```text
tcp.port == 22
```

Identify the TCP three-way handshake:

1. SYN
2. SYN-ACK
3. ACK

Explain that SSH encrypts application data after the connection is established.

## Step 5: Create a local HTTP server

On Kali:

```bash
mkdir -p ~/http-lab
cd ~/http-lab
echo "Cybersecurity Workshop" > index.html
python3 -m http.server 8000
```

Keep this terminal open. The Python server normally binds to all local interfaces by default; for a localhost-only version, use:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

## Step 6: Access the HTTP server

Open a second terminal:

```bash
curl http://127.0.0.1:8000
```

Capture on `lo`. Use:

```text
tcp.port == 8000
```

You can also try the HTTP dissector filter:

```text
http
```

## Step 7: Observe HTTPS traffic

Execute:

```bash
curl -I https://example.com
```

Capture on the NAT interface and use:

```text
tls
```

Explain that HTTPS uses TLS to protect application data in transit. Some connection metadata may still be visible even when application payload is encrypted.

## Student tasks

1. Capture ICMP packets.
2. Identify a DNS query and response.
3. Identify the TCP three-way handshake.
4. Capture a local HTTP request.
5. Observe HTTPS traffic.
6. Explain the security benefits of TLS.

**Expected learning outcome:** Students understand packet capture, protocol analysis and encrypted communication.

---

# EXPERIMENT 6: CONTROLLED ARP-BASED MAN-IN-THE-MIDDLE (MITM) DEMONSTRATION

**Duration:** 45–60 minutes  
**Difficulty:** Intermediate  
**Tools:** Ettercap, Wireshark, Kali Linux and two Ubuntu VMs

## Objective

Understand how ARP spoofing can position an attacker between two devices on a local network, how to observe the effect, and how to restore and defend the network.

## Background

ARP (Address Resolution Protocol) maps an IPv4 address to a MAC address on a local network. ARP does not provide built-in authentication of these mappings.

An attacker on the same local network may send forged ARP replies so that two devices associate the attacker's MAC address with each other's IP address. This can redirect traffic through the attacker.

## Step 1: Verify the three-machine topology

| Machine | Role | Example IP |
|---|---|---|
| Kali | Attacker / analyst | `192.168.56.104` |
| Ubuntu Client | Test client | `192.168.56.105` |
| Ubuntu Server | Test web server | `192.168.56.106` |

All three VMs must use the same VirtualBox Host-only network. Use only the Host-only interface for this practical. Do not perform this exercise on college infrastructure, public Wi-Fi or third-party systems.

## Step 2: Prepare a harmless web server

On Ubuntu Server:

```bash
mkdir -p ~/mitm-demo
cd ~/mitm-demo
echo "Welcome to the Cybersecurity MITM Demonstration" > index.html
python3 -m http.server 8000 --bind 192.168.56.106
```

Keep the server terminal open. It serves only a harmless training page.

## Step 3: Test the server from Ubuntu Client

On Ubuntu Client:

```bash
curl http://192.168.56.106:8000
```

Expected response:

```text
Welcome to the Cybersecurity MITM Demonstration
```

The client and server should communicate normally before the demonstration.

## Step 4: Record the original ARP entry

On Ubuntu Client:

```bash
ip neigh show 192.168.56.106
```

Record the MAC address displayed for the Ubuntu Server.

On Kali, inspect the Host-only interface and its MAC address:

```bash
ip link show eth1
```

Replace `eth1` if your Host-only interface has a different name. The server MAC and Kali MAC should be different before the demonstration.

## Step 5: Start Wireshark on Kali

```bash
sudo wireshark
```

Select the Host-only interface and start capturing. Use this display filter:

```text
arp
```

Observe normal ARP requests and replies.

## Step 6: Start Ettercap in the isolated lab

Check the interface name on Kali:

```bash
ip -br addr
```

Install Ettercap if required:

```bash
sudo apt install ettercap-text-only -y
```

For the example addresses in this manual, run the following command on Kali, replacing `eth1` and the IPs if your lab uses different values:

```bash
sudo ettercap -T -i eth1 -M arp:remote /192.168.56.105// /192.168.56.106//
```

This command targets only the two specified lab VMs. Do not substitute public, college or third-party addresses.

## Step 7: Observe the ARP entries

While Ettercap is running, check the server mapping from Ubuntu Client:

```bash
ip neigh show 192.168.56.106
```

Check the client mapping from Ubuntu Server:

```bash
ip neigh show 192.168.56.105
```

Compare these entries with the original values. In a successful demonstration, a peer may associate the other VM's IP address with Kali's MAC address. This is evidence of ARP spoofing.

## Step 8: Generate harmless test traffic

On Ubuntu Client:

```bash
curl http://192.168.56.106:8000
```

In Wireshark on Kali, use:

```text
arp or tcp.port == 8000
```

Observe ARP packets and the harmless HTTP request/response. The purpose is to demonstrate redirection and packet observation using non-sensitive test content. Do not capture real credentials, session tokens, private messages or personal information.

## Step 9: Stop the demonstration and restore the lab

Return to the Ettercap terminal on Kali and press `Ctrl+C`.

On both Ubuntu VMs, flush the neighbour cache:

```bash
sudo ip neigh flush all
```

On Ubuntu Client:

```bash
ping -c 2 192.168.56.106
```

On Ubuntu Server:

```bash
ping -c 2 192.168.56.105
```

Check the entries again:

```bash
ip neigh show
```

Stop the Python web server using `Ctrl+C` in its terminal. Verify that normal client-server communication works again.

## Step 10: Discuss prevention

- Use HTTPS and verify TLS certificates.
- Use Dynamic ARP Inspection on managed switches where supported.
- Segment networks and restrict access between segments.
- Monitor for unexpected ARP mapping changes.
- Consider static ARP mappings for selected critical systems where operationally appropriate.
- Use network access controls such as 802.1X where appropriate.

HTTPS protects application data against interception and modification, but it does not prevent ARP spoofing itself.

## Student tasks

1. Record the original ARP mapping.
2. Observe the ARP mapping during the demonstration.
3. Identify Kali's MAC address.
4. Observe ARP traffic in Wireshark.
5. Explain how the attacker is positioned between the two lab machines.
6. Stop the demonstration and restore the neighbour caches.
7. Suggest three defensive measures.

**Expected learning outcome:** Students understand ARP spoofing, MITM concepts, traffic redirection and network protection.

---

# EXPERIMENT 7: LOCALHOST-ONLY DoS AND RESOURCE-EXHAUSTION SIMULATION

**Duration:** 30–40 minutes  
**Difficulty:** Intermediate  
**Tools:** Python and ApacheBench (`ab`)

## Objective

Understand how increasing request demand can consume server capacity and affect response time and legitimate users.

## Background

A Denial-of-Service (DoS) condition occurs when a service cannot adequately serve legitimate requests because its resources or capacity are exhausted. A Distributed Denial-of-Service (DDoS) attack uses multiple sources.

This exercise is a bounded load simulation against a service on the same Kali machine. It is not a real network flood and must not be redirected to another VM or public service.

## Step 1: Install ApacheBench

```bash
sudo apt install apache2-utils -y
```

Check:

```bash
ab -V
```

## Step 2: Create a controlled local server

```bash
mkdir -p ~/dos-lab
cd ~/dos-lab
nano slow_server.py
```

Paste this code:

```python
from http.server import HTTPServer, BaseHTTPRequestHandler
import time

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        time.sleep(0.1)
        body = b"Local DoS training server\n"
        self.send_response(200)
        self.send_header("Content-Type", "text/plain")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

server = HTTPServer(("127.0.0.1", 8001), Handler)
print("Training server running on 127.0.0.1:8001")
server.serve_forever()
```

Save using `Ctrl+O`, Enter and `Ctrl+X`.

## Step 3: Start the server

```bash
python3 slow_server.py
```

The server listens only on `127.0.0.1` (localhost). Do not change this binding address for the exercise.

## Step 4: Run a small baseline test

Open a second Kali terminal and execute:

```bash
ab -n 20 -c 2 http://127.0.0.1:8001/
```

Meaning:

| Option | Meaning |
|---|---|
| `-n 20` | Send 20 total requests |
| `-c 2` | Use 2 concurrent requests |

Record:

- Requests per second.
- Time per request.
- Failed requests.
- Transfer rate.

## Step 5: Increase the bounded test load

```bash
ab -n 60 -c 10 http://127.0.0.1:8001/
```

This is still a bounded test against localhost. Compare the results with the baseline.

The sample server processes requests one at a time and introduces a small delay. Students can observe how increasing concurrent demand affects waiting time and throughput.

## Step 6: Stop the server

Return to the server terminal and press `Ctrl+C`.

## Step 7: Discuss the findings

| DoS | DDoS |
|---|---|
| Availability impact caused from one source or a limited set of sources | Availability impact caused by multiple distributed sources |
| May exhaust CPU, memory, bandwidth or connection capacity | Can produce distributed traffic volume and resource pressure |
| Filtering, rate controls and capacity measures may help | Often requires coordinated upstream and distributed mitigation |

Discuss defensive controls:

- Rate limiting.
- Connection limits.
- Request timeouts.
- Reverse proxies and load balancers.
- Web Application Firewalls.
- Capacity and resource monitoring.
- DDoS protection from hosting or network providers.

**Safety restriction:** Do not use packet-flooding commands, stress tools or high-volume traffic against another VM, the Host-only network, college systems or public services. The bounded localhost test is the only load-generation activity in this experiment.

## Student tasks

1. Record baseline request statistics.
2. Record the second test's statistics.
3. Compare response times and requests per second.
4. Explain why a single-threaded server has limited capacity.
5. Explain the difference between DoS and DDoS.
6. Suggest three mitigation mechanisms.

**Expected learning outcome:** Students understand service availability, resource exhaustion and defensive capacity planning.

---

# EXPERIMENT 8: NETWORK RECONNAISSANCE AND PORT SCANNING USING NMAP

**Duration:** 30–40 minutes  
**Difficulty:** Beginner to Intermediate  
**Tool:** Nmap

## Objective

Identify live hosts, open ports and services in the authorised Host-only lab network.

## Background

Network reconnaissance collects information about hosts and services. Port scanning helps administrators identify exposed services and unnecessary attack surface.

## Step 1: Discover active lab hosts

From Kali:

```bash
sudo nmap -sn 192.168.56.0/24
```

Observe which lab systems respond. Identify the Kali VM, Ubuntu Client and Ubuntu Server where applicable.

## Step 2: Scan selected service ports

Scan only the prepared Ubuntu Server:

```bash
nmap -sT -p 22,8000 192.168.56.106
```

Possible services:

- TCP port 22: SSH, if installed and running.
- TCP port 8000: the temporary Python web server, while it is running.

## Step 3: Identify service versions

```bash
nmap -sV -p 22,8000 192.168.56.106
```

Observe the detected service information.

## Step 4: Save a scan report

```bash
nmap -sV -p 22,8000 -oN network-scan.txt 192.168.56.106
```

Read the report:

```bash
cat network-scan.txt
```

## Step 5: Compare with locally listening services

On Ubuntu Server:

```bash
sudo ss -tulnp
```

Compare the local listening services with the services detected by Nmap.

## Step 6: Discuss protection

- Disable unnecessary services.
- Keep software updated.
- Use host firewalls.
- Restrict access to management ports.
- Monitor unexpected scanning activity.
- Maintain an approved service inventory.

## Student tasks

1. Discover active hosts in the lab.
2. Identify the Ubuntu Server.
3. Scan the selected TCP ports.
4. Identify services and versions.
5. Save a scan report.
6. Compare Nmap results with `ss -tulnp`.

**Expected learning outcome:** Students understand network reconnaissance, service discovery and attack-surface assessment.

---

# EXPERIMENT 9: LOCAL DNS-RESOLUTION TAMPERING DEMONSTRATION

**Duration:** 20–30 minutes  
**Difficulty:** Beginner  
**Tools:** Linux hosts file, `getent` and curl

## Objective

Understand how a local hostname mapping can override normal DNS resolution on one machine.

## Background

DNS normally resolves a hostname to an IP address. A local hosts-file entry can override normal resolver results for a particular machine. This exercise demonstrates local name-resolution tampering; it is not a real LAN DNS cache-poisoning attack.

## Step 1: Inspect current name resolution

On Kali:

```bash
getent hosts example.com
```

Observe the returned address.

## Step 2: Add a fictional local test hostname

```bash
echo "127.0.0.1 demo.lab" | sudo tee -a /etc/hosts
```

This changes only Kali's local hosts file.

## Step 3: Verify the mapping

```bash
getent hosts demo.lab
```

Expected result:

```text
127.0.0.1 demo.lab
```

## Step 4: Start a local test web server

```bash
mkdir -p ~/dns-demo
cd ~/dns-demo
echo "Local DNS Resolution Demonstration" > index.html
python3 -m http.server 8002 --bind 127.0.0.1
```

Keep this terminal open.

## Step 5: Access the page using the test hostname

Open a second terminal:

```bash
curl http://demo.lab:8002
```

Expected response:

```text
Local DNS Resolution Demonstration
```

The hostname `demo.lab` resolves to localhost because of the local hosts-file entry.

## Step 6: Restore the original configuration

Open the hosts file:

```bash
sudo nano /etc/hosts
```

Remove only the line added for:

```text
127.0.0.1 demo.lab
```

Save and exit. Verify:

```bash
getent hosts demo.lab
```

The custom mapping should no longer appear. Stop the local web server using `Ctrl+C`.

## Step 7: Discuss DNS security

Explain:

- DNS spoofing and DNS cache poisoning.
- Trusted DNS resolvers.
- DNSSEC.
- HTTPS certificate validation.
- DNS-over-HTTPS and DNS-over-TLS.
- Monitoring unexpected DNS responses.

This exercise demonstrates local resolver tampering. It does not demonstrate a real DNS poisoning attack.

## Student tasks

1. Inspect hostname resolution.
2. Add the local test mapping.
3. Verify the IP returned by `getent`.
4. Access the test page through the hostname.
5. Restore the hosts file.
6. Explain DNS spoofing and prevention.

**Expected learning outcome:** Students understand hostname resolution, local overrides and DNS security.

---

# 14. OPTIONAL FIREWALL AND LOG-ANALYSIS DEMONSTRATIONS

## 14.1 Firewall configuration with UFW

On Ubuntu, check the firewall status:

```bash
sudo ufw status
```

If SSH access is required, allow it before enabling the firewall:

```bash
sudo ufw allow 22/tcp
```

Enable UFW only after confirming that the necessary management access is permitted:

```bash
sudo ufw enable
```

Check the rules:

```bash
sudo ufw status numbered
```

## 14.2 SSH log investigation

On Ubuntu:

```bash
sudo journalctl -u ssh
```

Inspect SSH service events and authentication activity. The exact log detail depends on the Ubuntu version and logging configuration.

## 14.3 ARP table inspection

```bash
ip neigh show
```

This displays the Linux neighbour table. In Wireshark, use the display filter:

```text
arp
```

---

# 15. TWO-DAY WORKSHOP SCHEDULE

## Day 1 – Web Application and Authentication Security

| Time | Activity |
|---|---|
| 09:30–10:00 | Kali, Ubuntu and VirtualBox network setup |
| 10:00–10:45 | Docker and DVWA setup |
| 10:45–11:45 | Experiment 1: SQL Injection |
| 12:00–13:00 | Experiment 2: XSS |
| 13:00–14:00 | Lunch |
| 14:00–15:00 | Experiment 3: Password Security |
| 15:00–15:30 | Student demonstrations and discussion |

## Day 2 – Forensics and Network Security

| Time | Activity |
|---|---|
| 09:30–10:45 | Experiment 4: Digital File Forensics |
| 10:45–11:30 | Experiment 5: Wireshark |
| 11:30–12:30 | Experiment 6: ARP-based MITM |
| 12:30–13:30 | Lunch |
| 13:30–14:10 | Experiment 7: Local DoS simulation |
| 14:10–14:50 | Experiment 8: Nmap reconnaissance |
| 14:50–15:20 | Experiment 9: DNS-resolution demonstration |
| 15:20–15:30 | Final discussion |

The schedule is a suggested plan. If the VMs or tools are not already prepared, allocate additional setup time before the workshop.

---

# 16. FINAL STUDENT CHALLENGE

Divide students into teams of three or four.

Each team must:

1. Demonstrate SQL Injection in DVWA.
2. Demonstrate XSS in DVWA.
3. Recover the supplied weak sample password using John the Ripper.
4. Verify the integrity of a sample forensic file.
5. Capture and explain a DNS or TCP packet.
6. Demonstrate ARP mapping changes in the controlled MITM lab and restore the network.
7. Compare the two bounded localhost load tests.
8. Identify open services using Nmap.
9. Demonstrate and remove a local hostname override.

Each team must submit:

- Screenshots.
- Commands executed.
- Observations.
- Security implications.
- Recommended preventive measures.
- A short note confirming that test settings were restored.

---

# 17. ASSESSMENT RUBRIC

| Assessment component | Marks |
|---|---:|
| Lab setup and command execution | 5 |
| SQL Injection demonstration | 10 |
| XSS demonstration | 10 |
| Password security experiment | 10 |
| Digital forensic investigation | 15 |
| Wireshark and packet analysis | 10 |
| MITM demonstration and cleanup | 15 |
| DoS simulation and analysis | 10 |
| Nmap and DNS exercises | 10 |
| Explanation and presentation | 5 |
| **Total** | **100** |

---

# 18. TROUBLESHOOTING GUIDE

| Problem | Suggested action |
|---|---|
| `Unable to locate package docker.io` | Check Kali Rolling repositories and run `sudo apt update`. |
| `deb: command not found` or `deb` not recognised | The `deb` line belongs in `/etc/apt/sources.list`; it is not a terminal command. |
| Docker service is not running | Run `sudo systemctl enable --now docker`. |
| Docker reports image `vulnerables` not found | Check that the image is spelled `vulnerables/web-dvwa` with a slash. |
| PowerShell-style parser error with `\` | Start Bash with `bash`, or use the complete single-line command. |
| DVWA page does not open | Check `sudo docker ps -a` and `sudo docker logs dvwa`. |
| DVWA database setup fails | Inspect `sudo docker logs dvwa` and the setup page message. |
| DVWA login fails | Use `admin` / `password` after database initialization. |
| SQL Injection does not work | Confirm that the database was initialized and DVWA security is Low. |
| XSS does not execute | Confirm the correct XSS module and Low security level. |
| John says `No password hashes loaded` | Recreate `hashes.txt` using the automatic SHA-256 command in Experiment 3; make sure it contains only the hash. |
| John does not find the password | Check that `sahrdaya123` is present in `wordlist.txt` and the format is `raw-sha256`. |
| Wireshark shows no packets | Select the correct interface and start the capture before generating traffic. |
| Kali cannot reach Ubuntu | Check Host-only adapters, IP addresses and subnet configuration. |
| SSH says connection refused | On Ubuntu, install/start `openssh-server`; check `sudo systemctl status ssh` and `sudo ss -tulnp`. |
| MITM does not show ARP changes | Verify all three VMs share the Host-only network, confirm the IPs and interface, and check the VirtualBox adapter's promiscuous-mode settings if needed. |
| MITM interrupts normal traffic | Stop Ettercap with `Ctrl+C`; flush neighbour caches on both Ubuntu VMs; ping each peer and verify connectivity. |
| Local load test fails | Confirm the Python server is running on `127.0.0.1:8001` and the test URL uses the same port. |
| Nmap finds no target | Check the Host-only IP address, adapter attachment and target VM status. |
| DNS demo fails | Check `/etc/hosts`, verify `getent hosts demo.lab`, and confirm the local server is running. |

---

# 19. CYBERSECURITY LAB RULES

1. Conduct all demonstrations only inside the approved, isolated workshop lab.
2. Do not scan or exploit public websites, college infrastructure or third-party systems without explicit authorization.
3. Never expose DVWA or another intentionally vulnerable service to the public Internet.
4. Use fictional accounts and sample forensic evidence.
5. Do not collect credentials, session tokens, private messages or personal information.
6. Do not run the DoS load test against another VM, a shared network or a public service.
7. Restore ARP and hosts-file settings after the demonstrations.
8. Document commands, observations and cleanup actions.
9. Use the experiments for authorized security learning and defensive understanding.

---

# 20. REFERENCES

- OWASP Top 10: <https://owasp.org/www-project-top-ten/>
- DVWA: <https://github.com/digininja/DVWA>
- OWASP Juice Shop: <https://owasp.org/www-project-juice-shop/>
- Kali Linux Documentation: <https://www.kali.org/docs/>
- Kali Ettercap tool page: <https://www.kali.org/tools/ettercap/>
- Kali dsniff tool page: <https://www.kali.org/tools/dsniff/>
- Nmap Reference Guide: <https://nmap.org/book/man.html>
- Wireshark Documentation: <https://www.wireshark.org/docs/>
- Autopsy: <https://www.autopsy.com/>

---

**END OF CYBERSECURITY HANDS-ON WORKSHOP MANUAL**
