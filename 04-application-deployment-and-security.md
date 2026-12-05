# Domain 4 – Application Deployment and Security (15%)

## 4.1 Edge computing

- Edge computing moves **processing close to where the data is created**, such as IoT sensors, branch sites or factories.
- Benefits:
  - **Lower latency**.
  - **Less bandwidth used** on the network, because less data goes back to the cloud.
  - Works offline.
  - Data stays local, which helps with privacy and compliance.
- **Fog computing**: a layer between the edge devices and the cloud that **links cloud computing to IoT**.
- Downsides: many distributed devices to manage and secure.

## 4.2 Deployment models

| Model | Key point |
| --- | --- |
| **Private cloud** | **Dedicated** resources for one organisation, self-service and elastic. Best for **strict security and control**. |
| **Public cloud** | **Shared** platform offered over the internet. **Pay only for what you use.** Examples: AWS, Azure, GCP. |
| **Hybrid cloud** | Private plus public combined. **Cloud bursting**: overflow traffic moves to the public cloud at peak times (for example, tax season). |
| **Community cloud** | Shared by organisations with common needs (for example, government agencies) |
| **Edge** | Low-latency compute **close to the data source** |

- Service models:
  - **IaaS**: you manage the OS and above (for example, VMs).
  - **PaaS**: you manage only the code.
  - **SaaS**: you only use the application (for example, Webex or Intersight).
- NIST cloud characteristics: on-demand **self-service**, broad network access, resource pooling, rapid elasticity, measured service.

## 4.3 VMs, bare metal and containers

```text
 Bare metal         Virtual machines                 Containers
 +--------+    +-----+-----+-----+          +-----+-----+-----+
 |  App   |    | App | App | App |          | App | App | App |
 |  OS    |    |GuestOS each   |          +-----+-----+-----+
 |Hardware|    |   Hypervisor    |          | Container engine|  (OS virtualisation layer)
 +--------+    |   Hardware      |          | Host OS         |
               +-----------------+          | Infrastructure  |
                                            +-----------------+
```

| | Bare metal | Virtual machine | Container |
| --- | --- | --- | --- |
| Runs on | Hardware directly | A **hypervisor** | A container engine on the host OS |
| OS | One OS | **A guest OS per VM** | **Shares the host OS kernel** |
| Size and start time | – | GBs, minutes | MBs, seconds |
| Isolation | Physical | Strong (own virtual CPU, memory, disk, network) | Process level (namespaces, cgroups) |
| Best for | Maximum performance, **direct access to hardware features**, **legacy apps that cannot be virtualised** | Mixed operating systems, strong isolation | Microservices, CI/CD, portability ("runs the same everywhere") |

- **Hypervisor**: software that creates and runs VMs and **allocates system resources** to them. It supervises many operating systems.
  - **Type 1** runs on bare metal: ESXi, KVM, Hyper-V.
  - **Type 2** runs on top of a host OS: VirtualBox, VMware Workstation.
- Containers rely on two Linux kernel features:
  - **namespaces**: isolation.
  - **cgroups** (`libcgroups`): limit the CPU and memory used by groups of tasks.
- Container stack (three layers): **infrastructure, host OS, OS virtualisation layer** (container engine).
- Docker security benefits:
  - Images contain only the app's dependencies, which makes them **easier to patch**.
  - Apps that used to share one host are **separated**.

## 4.4 CI/CD pipeline

```text
 Code -> Commit (Git) -> BUILD -> TEST (unit, integration) -> Artifact repo -> Deploy to staging -> Deploy to production
        \______________ Continuous Integration ____________/ \____ Continuous Delivery / Deployment ____/
```

- **Continuous Integration (CI)**: developers merge small changes into the main branch often. Each merge triggers an automatic **build** (the first phase) and automatic **tests**.
- **Continuous Delivery**: the code is always deployable. Production deployment is a **manual approval** (one click).
- **Continuous Deployment**: every change that passes the tests goes to production **automatically**.
- **Artifact repository** (Artifactory, Nexus, Docker registry):
  - **stores the files needed for, and produced by, the build** (binaries, images);
  - provides **traceability, search and management of binaries**.
- Tools:
  - Source: Git, GitHub, GitLab.
  - CI servers: **Jenkins** (**"Build Now"** runs a pipeline), GitLab CI, GitHub Actions, Travis CI, CircleCI.
  - Build tools: Gradle, Maven.
- A good pipeline is **fast, reliable and accurate**, with minimal manual work.

| Environment | Purpose |
| --- | --- |
| Development | Developers write code |
| Testing | Automated and QA tests |
| **Staging** | **As close to production as possible**; final **acceptance testing** in a realistic environment |
| Production | Real users |

## 4.5 Python unit tests

- A **unit test** checks the **smallest component** (a function or method) on its own.
- An integration test checks that components work together. A functional or end-to-end test checks the whole system.
- **Mock objects** replace complex real dependencies (APIs, databases) **so that tests have no side effects**.

```python
import unittest
from calc import add

class TestCalc(unittest.TestCase):          # inherit from unittest.TestCase
    def setUp(self):                         # runs before each test
        self.a, self.b = 2, 3

    def test_add(self):                      # method names MUST start with test_
        self.assertEqual(add(self.a, self.b), 5)

    def test_returns_true(self):
        self.assertTrue(my_func())           # my_func() returns True

    def test_bad_input(self):
        with self.assertRaises(TypeError):
            add("a", 1)

    def tearDown(self):                      # runs after each test
        pass

if __name__ == "__main__":
    unittest.main()                          # or: python -m unittest test_calc.py
```

Assertions: `assertEqual`, `assertNotEqual`, `assertTrue`, `assertFalse`, `assertIs`, `assertIsNone`, `assertIn`, `assertIsInstance`, `assertRaises`. With **pytest**, you write plain `assert x == y` in a `def test_...()` function.

## 4.6 Dockerfile

```dockerfile
FROM python:3.11-slim            # base image; must be the FIRST instruction
LABEL maintainer="me@x.com"      # metadata
ENV APP_ENV=prod                 # environment variable (build time AND runtime)
ARG VERSION=1.0                  # build-time-only variable
WORKDIR /app                     # cd for the following instructions
COPY requirements.txt .          # copy from the build context into the image
RUN pip install -r requirements.txt   # runs at BUILD time; creates a layer
COPY . .
ADD app.tar.gz /opt/             # like COPY, plus it accepts URLs and auto-extracts tar
EXPOSE 5000                      # documents the port the container listens on (does not publish it)
VOLUME ["/data"]                 # creates a mount point
USER appuser                     # run as a non-root user
ENTRYPOINT ["python"]            # fixed executable: the container runs as an executable
CMD ["app.py"]                   # default command/arguments at RUN time (overridable; only the last CMD counts)
```

Build cache:

- **Each instruction creates a new layer (image)**. Layers that have not changed are reused.
- For `COPY` and `ADD`, the cache compares **file contents**. The last-modified time is **not** used.
- A `RUN` instruction is cached by its command string, so the same RUN does **not** invalidate the cache.
- `docker build --no-cache=true .` skips the cache.

## 4.7 Docker images locally

| Command | Purpose |
| --- | --- |
| `docker build -t myapp:1.0 .` | Build an image from the Dockerfile in `.`. With no tag, it is tagged **`latest`**. |
| `docker images` | List images |
| `docker pull nginx` / `docker push user/myapp` | Download from / upload to a registry (Docker Hub) |
| `docker run -d -p 8080:80 --name web nginx` | Run detached. **`-p HOST:CONTAINER`**: host port 8080 maps to container port 80. |
| `docker run -it ubuntu bash` | Interactive terminal |
| `docker run -v /host/dir:/data -e KEY=val ...` | Mount a volume; set an environment variable |
| `docker ps` / `docker ps -a` | Running containers / all containers |
| `docker exec -it web bash` | Get a shell inside a running container |
| `docker logs web` | Show the container's output |
| `docker stop web` / `docker start web` / `docker rm web` | Stop / start / remove a container |
| `docker rmi myapp` | Remove an image |
| `docker tag myapp user/myapp:1.0` | Add a tag |
| `docker compose up -d` | Start a multi-container app from `docker-compose.yml` |

For `docker run -p 3000:5000 img`, a process **on the host** connects to **port 3000**.

## 4.8 Secrets, encryption and data handling

- **Secrets** (API keys, passwords, tokens):
  - **Never hard-code** them or commit them to Git.
  - Store them **in a vault** (HashiCorp Vault, a cloud secrets manager), **in environment variables**, or **encrypted in a configuration file kept separate from the code**.
  - Keep all secrets in the same secure store. If database credentials are already in a vault, API keys in a configuration file are the weak spot.
- **Encryption in transit**: TLS/HTTPS, SSH. Webhooks must use HTTPS, or credentials can leak.
- **Encryption at rest**: encrypted disks and databases (AES).
- **Passwords** are stored **hashed**, not encrypted and not Base64.
  - Use a slow hash such as bcrypt, scrypt or Argon2.
  - **Add a salt** (a random value per password) so the same password produces different hashes. This defeats rainbow tables.
- **Data handling**:
  - Collect the minimum.
  - Classify personal data (PII).
  - Follow GDPR, HIPAA and PCI rules.
  - Do not log secrets or personal data; turn off debug logging in production.
  - Validate all input.
- **Self-signed certificate**: the browser shows "Potential Security Risk Ahead" because no trusted CA signed it.
- Security terms:
  - **Authentication** = who you are.
  - **Authorization** = what you may do.
  - **Accounting** = what you did.

## 4.9 Firewalls, DNS, load balancers and reverse proxies

| Component | Role in application deployment |
| --- | --- |
| **Firewall** | **Allows only the ports and traffic the application needs**; blocks everything else |
| **DNS** | Translates the application's **hostname to an IP address**. Can be used for load sharing (several A records) and failover. |
| **Load balancer** | **Spreads traffic across a pool of servers** (round robin, least connections, IP hash). Adds health checks and high availability. |
| **Reverse proxy** | Sits **in front of servers** and receives client requests on their behalf. **All responses appear to come from one server.** Adds TLS termination, caching, security and hides the backend. Examples: NGINX, HAProxy. |
| Forward proxy | Sits in front of **clients** and fetches internet resources on their behalf |

- **HTTP 502 from an NGINX load balancer** means the **backend server behind it** has a problem. Fix the server configuration.
- If a request **fails every second time**, one server in the load-balancer pool is bad.

## 4.10 OWASP top threats

OWASP Top 10 (2021):

1. **A01** Broken Access Control
2. **A02** Cryptographic Failures (formerly "Sensitive Data Exposure")
3. **A03** **Injection**, including XSS
4. **A04** Insecure Design
5. **A05** Security Misconfiguration
6. **A06** Vulnerable and Outdated Components
7. **A07** Identification and Authentication Failures
8. **A08** Software and Data Integrity Failures
9. **A09** Security Logging and Monitoring Failures
10. **A10** Server-Side Request Forgery (SSRF)

| Threat | What happens | Defence |
| --- | --- | --- |
| **Injection** | An attacker sends hostile data to an **interpreter** (SQL, OS command, LDAP) | Validate input; use parameterised queries |
| **SQL injection** | A user **input field** changes a SQL query, for example `' OR 1=1 --` | 1. **Parameterised queries (prepared statements)**. 2. Stored procedures. 3. Allow-list input validation. 4. **Escaping user input, as a last resort only**. |
| **XSS** (cross-site scripting) | Malicious **script is injected into a web page** and runs in other users' browsers. Types: stored, reflected, DOM-based. | **Escape or encode output**, validate input, Content Security Policy. The vulnerable code is **unescaped user input** such as `request.getParameter("CC")`. |
| **CSRF** (cross-site request forgery) | Tricks a **logged-in user's browser** into sending a request they did not intend (for example, transfer money) | **Anti-CSRF tokens**, `SameSite` cookies, asking the user to re-authenticate |

**Social engineering principles**:

- **Social proof**: "everyone else did it", for example co-workers filling in a survey.
- **Authority**: "this is IT calling".
- **Urgency / scarcity**: "only a few hours left".
- **Reciprocity**: "free gift".

## 4.11 Bash commands

| Task | Command |
| --- | --- |
| Where am I | `pwd` |
| List / with details / sorted newest first / including hidden | `ls`, `ls -l`, `ls -t`, `ls -a` |
| Change directory: home / root / up one level / previous | `cd ~` (or plain `cd`), `cd /`, `cd ..`, `cd -` |
| Create a directory (with parents) | `mkdir dir`, `mkdir -p a/b/c` |
| Create an empty file | `touch file` |
| Copy a file / copy a directory | `cp src dst`, `cp -r srcdir dstdir` |
| Move or rename | `mv old new` |
| Delete a file / delete a directory | `rm file`, `rm -r dir` (`rmdir` only for empty directories) |
| View a file | `cat`, `less`, `head -n 5`, `tail -f log` |
| Search text / find files | `grep "error" file`, `find / -name "*.py"` |
| Permissions / owner | `chmod 755 script.sh`, `chmod +x`, `chown user:group file` |
| Run as root | `sudo cmd` |
| Install packages | `sudo apt-get update && sudo apt-get install -y nginx` (Debian/Ubuntu), `yum`/`dnf` (RHEL) |
| Processes | `ps aux`, `top`, `kill PID` |
| **Set an environment variable** | `export API_KEY=abc` (current shell and its children) |
| Read one / list all / remove | `echo $API_KEY`, `env` or `printenv`, `unset API_KEY` |
| Make it permanent | Add the `export` line to `~/.bashrc` or `~/.bash_profile` |
| Redirect output: overwrite / append | `cmd > out.txt`, `cmd >> out.txt` |
| Input from a file / redirect errors | `cmd < in.txt`, `cmd 2> err.txt` |
| Pipe to another command | `cmd1 \| cmd2` |
| Python virtual environment | `python3 -m venv devenv` (**creates** an environment named `devenv`), `source devenv/bin/activate`, `deactivate` |
| Save dependencies / install them | `pip freeze > requirements.txt`, `pip install -r requirements.txt` |

Bash is the default shell on most Linux systems and on older macOS. Newer macOS uses zsh, but the exam answer is **Bash**.

## 4.12 DevOps principles

- **DevOps** brings development and operations together: shared responsibility, **cross-functional teams instead of silos**, **automation instead of documentation and manual steps**, fast feedback.
- **CALMS**: Culture, Automation, Lean, Measurement, Sharing.
- **The Three Ways**:
  1. **Flow**: systems thinking, left to right from development to operations.
  2. **Feedback**: right to left, from operations back to development.
  3. **Continuous learning** and experimentation.
- Practices: CI/CD, **automated provisioning** (infrastructure as code), **incremental testing**, monitoring, version control for everything.
- **SRE** (Site Reliability Engineering): Google's job role and best-practice playbook for doing operations with software engineering. Concepts: SLOs, error budgets.
- **Immutable infrastructure**: never change a running server by hand; replace it with a newly built one from code.

## Practice-bank patterns

| Question pattern | Pick this |
| --- | --- |
| Artifact repository (choose 2) | Stores files needed and created by the build; traceability, search and management of binaries |
| What runs directly on a hypervisor | Virtual machines |
| Save output to a file | `devnet > output.txt` |
| Docker security benefits | Easier to patch; separates applications |
| Hostile data sent to an interpreter | Injection |
| Dockerfile drag-and-drop | EXPOSE = listening port; VOLUME = mount point; ENTRYPOINT = run as an executable; FROM = first instruction |
| DevOps foundations | Cross-functional teams instead of silos; automate instead of document |
| `docker run -p 3000:5000`: host connects to | Port 3000 |
| Store API keys safely | Encrypted in a configuration file separate from the code |
| Bare metal (choose 2) | Direct access to hardware features; suits legacy apps that do not support virtualisation |
| Bash drag-and-drop | `ls -t`, `mkdir`, `cp`, `cd ~`, `export`, `cd /`, `mv`, `touch`, `ls -l`, `cp -r` |
| Benefit of edge computing | Lower latency by processing near the data source |
| Two edge benefits | Conserves network resources; reduces latency |
| CI/CD tool to build, test and deploy | Jenkins |
| Jenkins option that runs a pipeline | Build Now |
| Deployment model drag-and-drop | Public = pay per use, shared over the internet; Private = dedicated self-service; Hybrid = burst out for peaks; Edge = low latency near the data |
| Traffic grows tenfold at tax season | Cloud bursting |
| Strict security for employee data | Private cloud |
| Purpose of a firewall | Limit traffic to the ports the app needs |
| Store user passwords | Hashed |
| Make password hashes non-deterministic | Salting |
| Verifying identity | Authentication |
| Three container-stack layers | Host OS, infrastructure, OS virtualisation layer |
| Fog computing | Network architecture that links cloud computing to IoT |
| Hypervisor | Supervisor of many operating systems / creates and manages VMs |
| Limit CPU and memory for task groups | `libcgroups` |
| Good CI/CD pipeline (choose 3) | Accurate, fast, reliable |
| Two-tier app needing CI integration tests | Docker container |
| First phase of CI/CD | Build |
| DevOps attributes (choose 3) | Automated provisioning, continuous integration, incremental testing |
| Docker build cache (choose 3) | Each instruction creates an image; mtime not checked for COPY; `--no-cache=true` skips the cache |
| Test the smallest components | Unit tests |
| Mock objects | Remove the side effects of complex real objects |
| XSS-vulnerable part | Unescaped user input |
| API keys in configuration files, database credentials in a vault | API keys should be in the vault too |
| Webhook over HTTPS without a secret… | Credentials could leak in transport |
| Save installed packages | `pip freeze > requirements.txt` |
| 502 from an NGINX load balancer | Fix the server configuration behind the load balancer |
| SQL attack through an input field | SQL injection |
| SQL injection defence of last resort | Escaping all user-supplied input |
| Reverse proxy as a security solution | All responses look like they come from one server |
| Default `docker build` tag | `latest` |
| Default shell on macOS and Linux | Bash |
| Component that defines the steps to build an image | Dockerfile |
| VM characteristics (choose 3) | Guest OS; runs on a hypervisor; self-contained with emulated hardware |
| Staging (choose 2) | As close to production as possible; final acceptance testing |
| `python3 -m venv devenv` | Creates a Python 3 virtual environment named `devenv` |
| Browser warning on a CSR1000v web UI | Self-signed certificate |
| "Social proof" | Filling in a survey after seeing co-workers do it |

## Answer-key warnings

These questions mark answers that contradict Cisco's own material. Learn the correct version.

- **Q27, "Which platform runs directly on a hypervisor?"** The key says *Containers*. That is wrong: the correct answer is **virtual machines**, as the identical Q12 says. Containers run on a container engine on the host OS.
- **Q109, "What should a CI/CD pipeline aim to achieve?"** The key says *allow manual testing before deployment*. The correct answer is **require minimal manual interaction**.
- **Q110, "Test that `my_func()` returns True".** The key says `assertRaises(my_func())`. The correct answer is **`self.assertTrue(my_func())`**. `assertRaises` checks that an exception is raised.
- **Q297, "Characteristics of stateless apps".** The marked options ("must run on Kubernetes", "keep user state on the local machine") are wrong. The correct answers are **"can be freely scaled without disrupting customer connections"** and **"store user state in a separate, accessible database"**.
- **Q71, "Safely store API keys".** The key's answer (encrypted configuration file separate from the code) is fine. A vault or runtime environment variables are also good practice, so pick whichever of these appears.
