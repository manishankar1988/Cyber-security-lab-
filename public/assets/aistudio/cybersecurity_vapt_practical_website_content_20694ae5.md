# Cybersecurity & VAPT Practical Lab

A student-facing practical guide for a local, authorized cybersecurity
workshop.

> **Safety:** Run all vulnerable applications only on your own machine
> or an isolated training network. Never expose DVWA or other
> intentionally vulnerable applications to the public internet. Do not
> test systems without explicit written authorization.

## Website structure

Suggested navigation: - Home - Learning Outcomes - Lab Setup - Practical
1: SQL Injection - Practical 2: Cross-Site Scripting (XSS) - Practical
3: Broken Access Control and File Upload - Practical 4: Digital File
Forensics - Practical 5: Network Traffic Analysis - Report Template -
Troubleshooting - Assessment - References

## Learning outcomes

By completing these activities, learners will be able to: 1. Explain
cybersecurity, vulnerability assessment, and penetration testing. 2.
Demonstrate SQL injection and describe parameterized-query protection.
3. Demonstrate reflected and stored XSS in a local vulnerable
application. 4. Explain broken access control, IDOR, and secure
file-upload handling. 5. Examine file metadata, signatures, readable
strings, and SHA-256 hashes. 6. Capture and interpret local HTTP traffic
using Wireshark. 7. Document evidence, impact, and remediation.

# Lab Setup

## Required tools

  Tool                       Purpose
  -------------------------- ---------------------------------------------------
  Kali Linux VM              Training operating system
  Docker                     Run local vulnerable applications
  DVWA                       SQL injection, XSS, file-upload demonstrations
  OWASP Juice Shop           Guided web-security and access-control challenges
  Firefox                    Browser testing
  Wireshark / TShark         Packet capture and analysis
  ExifTool                   Metadata inspection
  `file`, `strings`, `xxd`   File examination
  Python 3 and curl          Local web server and HTTP requests
  Nmap                       Authorized lab discovery

Use a VM snapshot and an isolated or host-only network.

## Update Kali and install tools

``` bash
sudo apt update
sudo apt upgrade -y
sudo apt install -y docker.io wireshark tshark nmap \
  libimage-exiftool-perl file binutils python3 curl
```

If `xxd` is missing:

``` bash
sudo apt install -y vim-common
```

## Start Docker

``` bash
sudo systemctl enable --now docker
sudo systemctl status docker
```

## Run DVWA locally

``` bash
sudo docker run --rm -d --name dvwa -p 127.0.0.1:8080:80 vulnerables/web-dvwa
```

Browse to `http://127.0.0.1:8080`. The commonly supplied image uses
`admin` / `password` by default; follow the local DVWA setup page to
initialize its database. Credentials may differ by image/version.

Useful commands:

``` bash
sudo docker ps
sudo docker logs dvwa
sudo docker stop dvwa
```

## Run OWASP Juice Shop locally (optional)

``` bash
sudo docker run --rm -d --name juice-shop -p 127.0.0.1:3000:3000 bkimminich/juice-shop
```

Browse to `http://127.0.0.1:3000`. Use its built-in training challenges
and hints. Do not use public demo instances for testing.

------------------------------------------------------------------------

# Practical 1 --- SQL Injection

## Aim

Demonstrate how unsafe SQL query construction can allow user input to
change a database query, and understand how parameterized queries
prevent this.

## Requirements

Kali Linux, Firefox, and the local DVWA container.

## Procedure

1.  Open `http://127.0.0.1:8080` and sign in to the local DVWA instance.
2.  Open **DVWA Security** and set the level to **Low** for this
    controlled demonstration.
3.  Select **SQL Injection**.
4.  Enter `1`, submit, and record the result.
5.  Try the harmless training payload below in the same field:

``` sql
1' OR '1'='1' #
```

6.  Submit and compare the result with the normal input.
7.  Capture a screenshot and explain what changed.

The exact output can vary by DVWA version and database configuration.

## Explanation

A vulnerable application may concatenate untrusted input directly into
SQL text. The database can then interpret part of the input as SQL
syntax rather than as a data value.

Unsafe illustrative pattern:

``` python
query = "SELECT first_name, last_name FROM users WHERE user_id = '" + user_id + "'"
cursor.execute(query)
```

Safer parameterized pattern (placeholder syntax depends on the database
driver):

``` python
cursor.execute(
    "SELECT first_name, last_name FROM users WHERE user_id = %s",
    (user_id,)
)
```

Use parameterized queries, least-privilege database accounts, suitable
validation, and safe error handling.

## Observation sheet

  Item                         Student entry
  ---------------------------- ---------------
  Normal input                 
  Normal result                
  Test input                   
  Test result                  
  Why did the result change?   
  Recommended mitigation       

## Viva questions

1.  What is SQL injection?
2.  Why is string concatenation unsafe in SQL?
3.  What is a parameterized query?
4.  Does input validation replace parameterized queries?
5.  Why should database permissions follow least privilege?

------------------------------------------------------------------------

# Practical 2 --- Cross-Site Scripting (XSS)

## Aim

Demonstrate how untrusted content can execute as browser-side script
when an application renders it unsafely.

## Requirements

Kali Linux, Firefox, and local DVWA.

## Reflected XSS procedure

1.  Open DVWA and set its security level to **Low**.
2.  Select **XSS (Reflected)**.
3.  Enter this harmless payload:

``` html
<script>alert('XSS Demonstration')</script>
```

4.  Submit the form.
5.  Observe whether a browser alert appears and capture a screenshot.

## Stored XSS procedure

1.  Select **XSS (Stored)**.
2.  Enter the harmless alert payload in the message field supported by
    the page.
3.  Submit the form.
4.  Refresh the page and observe whether the content is rendered again.
5.  Remove the test entry if the application provides a delete function.

Fields and behaviour can vary by DVWA version.

## Explanation

-   **Reflected XSS:** Untrusted input is included in an immediate
    response and interpreted as script by the browser.
-   **Stored XSS:** Untrusted content is saved and later rendered in a
    way that executes in a visitor's browser.
-   **DOM-based XSS:** Client-side code uses untrusted data in an unsafe
    DOM operation.

## Prevention

-   Apply context-aware output encoding.
-   Prefer safe DOM APIs such as `textContent`; avoid placing untrusted
    strings into `innerHTML`.
-   Sanitize HTML with a maintained sanitizer only when HTML input is
    genuinely required.
-   Use a suitable Content Security Policy (CSP) as defence in depth.
-   Do not rely on input validation as the only XSS defence.

## Observation sheet

  Item                           Student entry
  ------------------------------ ---------------
  Page tested                    
  Reflected or stored            
  Was the alert displayed?       
  Did it remain after refresh?   
  Root cause                     
  Mitigation                     

## Viva questions

1.  What is XSS?
2.  Differentiate reflected and stored XSS.
3.  What is DOM-based XSS?
4.  What is output encoding?
5.  What does CSP do?

------------------------------------------------------------------------

# Practical 3 --- Broken Access Control and File Upload

## Aim

Understand missing server-side authorization checks and identify
controls required for safe file uploads.

## Part A: Access-control testing

Use local OWASP Juice Shop or a purpose-built two-user training
application. DVWA does not provide a dedicated, repeatable IDOR exercise
in every version; do not assume it has an IDOR module.

1.  Start local Juice Shop and open `http://127.0.0.1:3000`.
2.  Follow a built-in access-control training challenge.
3.  Use only test accounts and designated training data.
4.  Identify a resource that should be restricted to its owner.
5.  Check whether the server verifies authorization before returning
    that resource.
6.  Record whether access is correctly denied or incorrectly granted.

Changing an identifier is not automatically a vulnerability. It is a
vulnerability when the server grants access without checking the
requester's permission.

### Key concepts

-   **Authentication:** Establishes who the user is.
-   **Authorization:** Determines what the authenticated user may access
    or do.
-   **IDOR:** A broken-access-control case where an object reference can
    be manipulated and the server fails to enforce ownership or
    permission checks.

## Part B: File-upload security

1.  Open the local DVWA **File Upload** page.
2.  Create a harmless text file:

``` bash
mkdir -p ~/web-security-lab
cd ~/web-security-lab
echo "This is a harmless upload test file." > lab-note.txt
```

3.  Upload `lab-note.txt` if permitted by the lab page.
4.  Record the response and whether the file can be accessed.
5.  If supported, repeat with a harmless image.
6.  Do not upload executable files, scripts, malware, or files
    containing sensitive information.

## Secure upload checklist

-   Allowlist required file types.
-   Check actual file content/signature as well as extension and MIME
    type.
-   Enforce size limits.
-   Generate random server-side filenames.
-   Store uploads outside the web root where practical.
-   Prevent uploaded files from executing.
-   Enforce authorization for upload and download.
-   Scan files where appropriate.
-   Apply safe download headers and access controls.

## Observation sheet

  Item                                Student entry
  ----------------------------------- ---------------
  Application used                    
  Challenge tested                    
  Was authorization enforced?         
  File type uploaded                  
  Upload result                       
  Was the file publicly accessible?   
  Recommended mitigation              

## Viva questions

1.  Differentiate authentication and authorization.
2.  What is broken access control?
3.  What is IDOR?
4.  Why must authorization be checked server-side?
5.  Why is extension-only file validation insufficient?

------------------------------------------------------------------------

# Practical 4 --- Digital File Forensics

## Aim

Examine a sample file using file identification, metadata extraction,
readable strings, hexadecimal inspection, and SHA-256 hashing.

## Requirements

Kali Linux, ExifTool, `file`, `strings`, `xxd`, and `sha256sum`.

## Procedure

### 1. Create a workspace

``` bash
mkdir -p ~/forensics-lab
cd ~/forensics-lab
```

### 2. Add a sample file

Copy a non-sensitive image into this folder as `sample.jpg`, or create a
text sample:

``` bash
echo "Digital forensics practice file" > sample.txt
```

Use the matching filename in subsequent commands.

### 3. Identify the file type

``` bash
file sample.txt
```

For an image, use `file sample.jpg`.

### 4. Extract image metadata

``` bash
exiftool sample.jpg
```

Metadata may be absent, altered, or misleading.

### 5. Inspect printable strings

``` bash
strings sample.jpg | less
```

Press `q` to exit. This shows printable character sequences, not a
complete interpretation of the file.

### 6. Inspect the file header

``` bash
xxd -l 64 sample.jpg
```

This displays the first 64 bytes. A file signature can help identify a
format but does not prove the file is safe.

### 7. Calculate a SHA-256 hash

``` bash
sha256sum sample.jpg
```

For the text sample use `sha256sum sample.txt`.

### 8. Compare identical and modified copies

``` bash
cp sample.txt sample-copy.txt
sha256sum sample.txt sample-copy.txt
echo "Changed" >> sample-copy.txt
sha256sum sample.txt sample-copy.txt
```

The hashes should match before modification and differ afterward.

## Explanation

A cryptographic hash is a fixed-length digest of file content. SHA-256
is useful for checking whether two files have identical byte content. A
matching hash does not prove who created a file or that it is benign.

Preserve original evidence and document every action in a real forensic
investigation. Timestamps alone do not prove when a photograph was
taken.

## Observation sheet

  Examination               Result
  ------------------------- --------
  File name                 
  File size                 
  File type                 
  Metadata found            
  Header observation        
  Initial SHA-256           
  Copy SHA-256              
  Did hashes match?         
  Hash after modification   
  Conclusion                

## Viva questions

1.  What is digital forensics?
2.  What is metadata?
3.  What does `file` do?
4.  What is a cryptographic hash?
5.  Why is SHA-256 useful?
6.  Does a matching hash prove a file is safe?
7.  Why preserve original evidence?

------------------------------------------------------------------------

# Practical 5 --- Network Traffic Analysis with Wireshark

## Aim

Capture local HTTP traffic and identify the client request, server
response, TCP connection, and application-layer information.

## Requirements

Kali Linux, Wireshark or TShark, Python 3, and curl.

## Procedure

### 1. Create a local web page

``` bash
mkdir -p ~/network-lab
cd ~/network-lab
echo "Cybersecurity Network Lab" > index.html
```

### 2. Start a local HTTP server

``` bash
python3 -m http.server 8000
```

Keep this terminal open.

### 3. Start Wireshark

1.  Launch Wireshark.
2.  Select the loopback interface, usually `lo`.
3.  Start packet capture.

### 4. Generate traffic in a second terminal

``` bash
curl http://127.0.0.1:8000
```

The page text should appear in the terminal.

### 5. Apply display filters

``` text
http
```

``` text
tcp.port == 8000
```

``` text
ip.addr == 127.0.0.1
```

### 6. Inspect packets

Look for: - TCP connection establishment. - HTTP GET request. - HTTP
response status. - Response content. - Source and destination ports.

Use **Follow → TCP Stream** where appropriate.

### 7. Stop and save

Stop the capture and save it as `network-lab.pcapng` if required.

## Explanation

HTTP sends application data without TLS encryption, so the local request
and response can be inspected in this demonstration. HTTPS uses TLS to
protect data in transit. A packet capture can still show network
metadata such as IP addresses, ports, and connection information, but
protected application content is generally not readable without the
necessary decryption material.

## Observation sheet

  Item                 Student entry
  -------------------- ---------------
  Interface captured   
  Server address       
  Server port          
  HTTP method          
  Request path         
  Response status      
  Source port          
  Destination port     
  Visible data         
  How HTTPS differs    

## Viva questions

1.  What is packet capture?
2.  What is the loopback interface?
3.  What is a Wireshark display filter?
4.  Difference between capture and display filters?
5.  What is the TCP three-way handshake?
6.  Why can HTTP content be read in a capture?
7.  What does TLS provide?

------------------------------------------------------------------------

# Practical Report Template

## Experiment details

-   Experiment number:
-   Experiment title:
-   Student name:
-   Register number:
-   Date:
-   Lab environment:
-   Tools and versions:

## Objective

State the purpose in two or three sentences.

## Environment

Record operating system, application, tool versions, and local target
address.

## Procedure

List the steps performed in order. Include commands and configuration
details.

## Evidence

Attach screenshots, packet captures, command output, or other relevant
evidence. Redact passwords, tokens, personal data, and unrelated
information.

## Observations

Record actual results, including unexpected behaviour.

## Security analysis

-   What weakness or concept was demonstrated?
-   What conditions made the behaviour possible?
-   What is the potential impact?
-   What evidence supports the finding?

## Remediation

Describe practical controls that would prevent or reduce the issue.

## Conclusion

Summarize what was learned and whether the objective was achieved.

------------------------------------------------------------------------

# Troubleshooting

  ---------------------------------------------------------------------------
  Problem                             Suggested checks
  ----------------------------------- ---------------------------------------
  Docker command not found            Install `docker.io`, then run
                                      `sudo systemctl enable --now docker`.

  Docker inactive                     Check `sudo systemctl status docker`
                                      and `sudo journalctl -u docker`.

  DVWA does not open                  Check `sudo docker ps`,
                                      `sudo docker logs dvwa`, and port 8080.

  Port already allocated              Stop the conflicting service or select
                                      another unused local port and update
                                      the URL.

  DVWA database setup error           Follow the DVWA database initialization
                                      page.

  Juice Shop does not open            Check `sudo docker ps`,
                                      `sudo docker logs juice-shop`, and port
                                      3000.

  Wireshark shows no packets          Capture on `lo` and generate traffic
                                      with `curl`.

  `exiftool` not found                Install `libimage-exiftool-perl`.

  `xxd` not found                     Install `vim-common`.

  Sample file not found               Check the current directory with `pwd`
                                      and list files with `ls -l`.
  ---------------------------------------------------------------------------

Useful diagnostic commands:

``` bash
ip addr
sudo docker ps
sudo ss -lntp
which wireshark
which exiftool
which xxd
```

------------------------------------------------------------------------

# Assessment Rubric

Suggested total: **100 marks**

  Component                                         Marks
  --------------------------------------------- ---------
  Lab setup and safe configuration                     10
  SQL injection demonstration and explanation          15
  XSS demonstration and explanation                    15
  Access control and file-upload analysis              15
  Digital forensics and evidence                       15
  Wireshark capture and interpretation                 15
  Report, remediation, and viva                        15
  **Total**                                       **100**

### Performance descriptors

-   **Excellent:** Works independently, records reproducible evidence,
    explains the weakness accurately, and proposes effective
    remediation.
-   **Good:** Completes most steps with minor guidance and gives a
    mostly correct explanation.
-   **Satisfactory:** Completes the basic demonstration with guidance
    but has gaps in evidence or analysis.
-   **Needs improvement:** Cannot reproduce the experiment reliably or
    explain its security implications.

# Suggested Three-Hour Workshop Schedule

  Practical                                        Duration
  --------------------------------------- -----------------
  SQL Injection                                  35 minutes
  XSS                                            25 minutes
  Broken Access Control and File Upload          35 minutes
  Digital File Forensics                         40 minutes
  Wireshark                                      35 minutes
  **Total**                                 **170 minutes**

Use remaining time for setup checks, breaks, questions, and submission.

# Instructor Notes

-   Test commands and container images before the workshop.
-   Keep vulnerable services bound to localhost or an isolated lab
    network.
-   Pre-download container images if internet access may be unreliable.
-   Prepare non-sensitive sample files for forensics.
-   Take a clean VM snapshot before the session.
-   Do not ask students to scan or test public systems.
-   Distinguish a demonstration from a confirmed real-world
    vulnerability.
-   Require evidence, impact analysis, and remediation---not only
    payload screenshots.
-   Reset the lab if a vulnerable service becomes reachable outside the
    intended environment.

# References

1.  NIST SP 800-115 --- Technical Guide to Information Security Testing
    and Assessment: https://csrc.nist.gov/pubs/sp/800/115/final
2.  OWASP Web Security Testing Guide:
    https://owasp.org/www-project-web-security-testing-guide/
3.  OWASP Top 10: https://owasp.org/www-project-top-ten/
4.  OWASP Juice Shop: https://owasp.org/www-project-juice-shop/
5.  DVWA: https://github.com/digininja/DVWA
6.  Wireshark User's Guide: https://www.wireshark.org/docs/
7.  Nmap Reference Guide: https://nmap.org/book/man.html
8.  ExifTool Documentation: https://exiftool.org/
9.  FIRST CVSS: https://www.first.org/cvss/

## Suggested website page slugs

-   `/`
-   `/setup`
-   `/practicals/sql-injection`
-   `/practicals/xss`
-   `/practicals/access-control-file-upload`
-   `/practicals/digital-forensics`
-   `/practicals/wireshark`
-   `/report-template`
-   `/troubleshooting`
-   `/assessment`
-   `/references`

This file can be used as one long Markdown page or split into individual
pages by heading for a documentation website. It is suitable as content
input for a static-site generator; navigation, styling, search, and
interactive quizzes should be implemented by the website framework.
