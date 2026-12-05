# CCNA Automation (200-901 CCNAAUTO v1.1) – Simplified Study Notes

Concise, domain-wise study notes for the Cisco CCNA Automation exam, plus an interactive study portal built from them. The portal has a chapter reader with readiness tracking, exam-style drills (flash cards, fill-in-the-blank, drag-and-drop, exhibit reading), answer-key errata and a last-day cram sheet.

**[Open the study portal →](https://wwwin-github.cisco.com/pages/ikataria/CCNA_200-901/)**

These notes are built from three sources:

- The official exam topics, [200-901 CCNAAUTO v1.1](https://learningnetwork.cisco.com/s/ccnaauto-exam-topics).
- The Cisco U. learning path [Developing Applications and Automating Workflows Using Cisco Platforms](https://u.cisco.com/paths/developing-applications-automating-workflows-using-cisco-platforms-10). It needs a login, so the notes follow the official topic list, which is what the path covers.
- The 324-question practice bank in [ikataria/ccna-200-901-practice](https://wwwin-github.cisco.com/ikataria/ccna-200-901-practice). Only the main bank was used, not the video set.

Each domain file has the same layout:

1. **Core notes**: the simplified theory, one section per exam objective.
2. **Practice-bank patterns**: how the question is usually asked, and the answer to pick.
3. **Answer-key warnings**: places where the practice bank marks something that is wrong or garbled.

## Exam facts

| Item | Value |
| --- | --- |
| Exam | 200-901 CCNAAUTO v1.1 (this was the "DevNet Associate" exam) |
| Time | 120 minutes, about 90–110 questions (the practice test uses 75) |
| Question types | Multiple choice (single and multi), drag-and-drop, fill-in-the-blank, code reading |
| Price | USD 300 |
| Passing score | Not published. Aim for 85% or higher on the practice bank. |

## Domains and weights

| # | Domain | Weight | Notes file |
| --- | --- | --- | --- |
| 1 | Software Development and Design | 15% | [01-software-development-and-design.md](01-software-development-and-design.md) |
| 2 | Understanding and Using APIs | **20%** | [02-understanding-and-using-apis.md](02-understanding-and-using-apis.md) |
| 3 | Cisco Platforms and Development | 15% | [03-cisco-platforms-and-development.md](03-cisco-platforms-and-development.md) |
| 4 | Application Deployment and Security | 15% | [04-application-deployment-and-security.md](04-application-deployment-and-security.md) |
| 5 | Infrastructure and Automation | **20%** | [05-infrastructure-and-automation.md](05-infrastructure-and-automation.md) |
| 6 | Network Fundamentals | 15% | [06-network-fundamentals.md](06-network-fundamentals.md) |
| – | Last-day revision | – | [99-last-day-cheat-sheet.md](99-last-day-cheat-sheet.md) |

## Product name changes in v1.1

The exam now uses the new product names, but most practice questions and docs still use the old ones. Know both.

| New name (exam v1.1) | Old name (in dumps and docs) |
| --- | --- |
| Cisco Catalyst Center | Cisco DNA Center (DNAC); APIC-EM was the earlier version |
| Cisco Catalyst SD-WAN Manager / Controller / Validator | vManage / vSmart / vBond (Viptela) |
| Cisco XDR | SecureX |
| Cisco Secure Endpoint | AMP for Endpoints (Advanced Malware Protection) |
| Cisco Secure Malware Analytics | Threat Grid |
| Cisco Secure Firewall (exam still says Firepower) | Firepower (FMC, FTD, FDM) |
| Cisco Modeling Labs (CML) | VIRL |
| Webex (messaging) | Webex Teams, Cisco Spark (`api.ciscospark.com`) |

## Suggested 3-week plan

| Week | Focus |
| --- | --- |
| 1 | Domains 2 and 5 (40% of the exam). Practise `curl` and Python `requests` against the free DevNet sandboxes (Meraki, Catalyst Center, IOS XE always-on). |
| 2 | Domains 1 and 3. Do Git commands hands-on. Read one SDK example each for Meraki, Catalyst Center, Webex and UCS. |
| 3 | Domains 4 and 6, then two full practice tests a day. Review every miss against these notes. |

## Exam-day tips

- Most questions are "read this code, request or output and say what it does". Read the exhibit **before** the options.
- In multi-select questions, the question tells you how many to pick. Rule out wrong options first.
- For a 4xx error, look at: wrong header name (`Authentication` vs `Authorization`), wrong method, malformed JSON (missing comma), wrong URL path, or an expired token.
- Know the port numbers, HTTP status codes, Git commands, Dockerfile instructions and NETCONF/RESTCONF operations by heart. They are the cheapest marks on the exam.
