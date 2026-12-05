# Domain 1 – Software Development and Design (15%)

## 1.1 Data formats: XML, JSON, YAML

| | XML | JSON | YAML |
| --- | --- | --- | --- |
| Looks like | `<tag attr="x">value</tag>` | `{"key": "value"}` | `key: value` |
| Structure | Tags, elements, attributes (nested) | Objects `{}` and arrays `[]` | Indentation (spaces only, **no tabs**) |
| Lists | Repeat the same tag (no native array) | `[1, 2, 3]` (native arrays) | `- item` on each line, or `[a, b]` |
| Comments | `<!-- comment -->` | **None** | `# comment` |
| Strings | Text inside tags | Must use **double quotes** | Quotes optional |
| Notes | Verbose; supports namespaces (`xmlns`) and schemas (XSD). First line can be `<?xml version="1.0"?>` | Lightweight; most common for REST APIs | Most human-readable; superset of JSON; used by Ansible, Docker Compose and pyATS |

- JSON value types: string, number, `true`/`false`, `null`, object, array. Empty values (`""`, `[]`, `null`) **are allowed**.
- JSON elements are separated by **commas**. A missing comma gives HTTP 400 "JSON parse error".
- YAML separates key and value with a **colon plus a space**. `---` starts a document; `...` ends it. One file can hold several documents.

Same data in all three formats:

```xml
<user id="1">
  <name>Al</name>
  <phone>555-1111</phone>
  <phone>555-2222</phone>
</user>
```

```json
{"user": {"id": 1, "name": "Al", "phone": ["555-1111", "555-2222"]}}
```

```yaml
user:
  id: 1
  name: Al
  phone:
    - 555-1111
    - 555-2222
```

## 1.2 Parsing data formats into Python

All three formats are parsed into **dictionaries and lists**.

| Format | Library | Text to Python | Python to text |
| --- | --- | --- | --- |
| JSON | `import json` | `json.loads(string)` / `json.load(file)` | `json.dumps(obj, indent=2)` / `json.dump(obj, file)` |
| XML | `import xml.etree.ElementTree as ET` | `ET.fromstring(string)` / `ET.parse(file).getroot()` | `ET.tostring(elem)` |
| XML | `import xmltodict` | `xmltodict.parse(string)` returns a dict | `xmltodict.unparse(d)` |
| YAML | `import yaml` (PyYAML) | `yaml.safe_load(stream)` / `yaml.load(stream, Loader=Loader)` | `yaml.dump(obj)` |

The "s" in `loads`/`dumps` means **string**. Without the "s", the function works with a file.

| JSON type | Python type |
| --- | --- |
| object `{}` | `dict` |
| array `[]` | `list` |
| string | `str` |
| number | `int` / `float` |
| `true` / `false` | `True` / `False` |
| `null` | `None` |

Navigating nested data (a common question):

```python
data = json.loads(text)
data["items"][0]["host"]["value"]   # [0] = first element of the "items" list
```

`ElementTree` basics: `root.find("tag")`, `root.findall("tag")`, `elem.text`, `elem.attrib["id"]`.

## 1.3 Test-driven development (TDD)

The cycle is **Red, Green, Refactor**:

1. **Red**: write a test for the new feature. It **fails**, because the code does not exist yet. This is always the first step.
2. **Green**: write the **minimum code** needed to make the test pass.
3. **Refactor**: clean up the code. The existing tests protect you while you change it.
4. Repeat.

- When a test fails, you change the **code**, not the test.
- Benefits: requirements are written down as tests, code meets the requirements (the practice bank's answer is "strict adherence to product requirements"), it is safe to refactor, and there are fewer bugs.
- **Green bar patterns** (ways to make a test pass): *Fake It*, *Triangulate*, *Obvious Implementation*.
- Red bar patterns (choosing the next test) include *Starter Test*, *Another Test* and *Break*. These are not green bar patterns.

## 1.4 Software development methods

| Waterfall | Agile | Lean |
| --- | --- | --- |
| Sequential phases. Each phase must finish before the next starts. | Iterative, with short **sprints** (1–4 weeks) | Eliminate **waste**; the **customer defines value** |
| Requirements fixed at the start | Requirements can change, even late in development | Decide **as late as possible**; deliver **as fast as possible** |
| Testing comes after the build | Working software delivered frequently | Amplify learning; empower the team |
| Good for fixed, well-understood projects | Daily collaboration between business and developers | Avoid multitasking, extra features nobody asked for, handoffs and delays |

- Waterfall phases: Requirements, Design, Implementation, Verification (testing), Maintenance.
- SDLC phases: Requirements and analysis, Design, Implementation (coding), Testing, **Deployment** (install into production), Maintenance.
- **Agile Manifesto**. Teams value the items on the left more than the items on the right:
  - Individuals and interactions over processes and tools
  - Working software over comprehensive documentation
  - **Customer collaboration over contract negotiation**
  - Responding to change over following a plan
- Agile frameworks: **Scrum** (sprints, product owner, scrum master, backlog, daily stand-up) and **Kanban** (a board that limits work in progress).

## 1.5 Organising code: functions, classes, modules

| Unit | What it is | Benefit |
| --- | --- | --- |
| **Function** | A standalone, named block of code: `def f(x):` | Reuse; splits a problem into smaller pieces; less repetition; easier to read; **faster development** |
| **Method** | A function that belongs to an object or class (`obj.method()`) | Behaviour grouped with its data |
| **Class** | A blueprint for objects: attributes plus methods. `__init__` is the constructor, `self` is the instance. | Encapsulation, inheritance |
| **Module** | A `.py` file. Load it with `import fibo`, **not** `import fibo.py`. | **Code reuse** across applications; isolation |
| **Package** | A folder of modules (often with an `__init__.py`) | Organises larger projects |

- `dir(module)` lists the names defined in a module.
- A leading underscore (`_name`) means private by convention. Python does not enforce it.
- `from module import name` imports one name; `import module` means you call it as `module.name`.
- If you see `NameError: name 'requests' is not defined`, add `import requests`. If you see `ModuleNotFoundError`, run `pip install requests`.

Python you must be able to read:

```python
for item in data["response"]:        # loop over a list
    if item["status"] == "up":        # dict lookup
        print(item["hostname"])
try:
    r = requests.get(url, timeout=5)
except requests.exceptions.RequestException as e:
    print(e)
with open("out.txt", "w") as f:       # file handling
    f.write(text)
```

## 1.6 Design patterns: MVC and Observer

**Model-View-Controller (MVC)**

| Part | Role |
| --- | --- |
| **Model** | The application **data** (and business rules). Knows nothing about the user interface. |
| **View** | Presents data to the user. There can be many views of one model. |
| **Controller** | Takes user input, updates the model and picks the view. |

Advantages: **separation of concerns**, which makes future changes easier; **several views of the same data**; parallel development.

**Observer (publish/subscribe)**

- The **subject** keeps a list of **observers**. When its state changes, it notifies all of them.
- Subject methods: `registerObserver()`, `unregisterObserver()`, `notifyObservers()`.
- Observer method: `notify()` / `update()`. This defines **what the observer does** when it receives data. The practice bank's answer is `notify()`.
- Advantages: loose coupling, and real-time updates without polling. Webhooks follow this idea.

## 1.7 Why use version control

- Tracks **every change**: who changed what, when, and why.
- **Compare revisions** (diff) and roll back.
- **Branching and merging**: work on tasks in isolation, then merge them.
- Several engineers can work on the same files, and conflicts get **managed and resolved**.
- New team members get the current code and its full history.
- Types: centralised (SVN) or **distributed (Git)**. Hosting services: GitHub, GitLab, Bitbucket.

## 1.8 Git operations

The three areas are **working directory**, **staging area (index)** and **local repository**, plus the **remote repository**.

```text
working dir --git add--> staging --git commit--> local repo --git push--> remote
            <--------------- git pull (= fetch + merge) --------------------
```

| Task | Command |
| --- | --- |
| Create a new repository | `git init` |
| Copy a remote repository locally | `git clone <url>` (creates the folder `my-project`) |
| Check state | `git status`, `git log --oneline` |
| Stage a file or everything | `git add README.md` / `git add .` |
| Remove a file (from disk and Git) | `git rm file` |
| Stop tracking but keep the file | `git rm --cached file` |
| Unstage | `git restore --staged file` / `git reset file` |
| Commit | `git commit -m "msg"` |
| Send to the remote | `git push` / `git push origin main` |
| Get from the remote | `git pull` (fetch and merge) / `git fetch` (download only) |
| List branches | `git branch` |
| Create a branch | `git branch dev` |
| Create **and switch** to a branch | `git checkout -b my-bug-fix` / `git switch -c my-bug-fix` |
| Switch branch | `git checkout dev` / `git switch dev` |
| Delete a merged branch (safe) | `git branch -d dev` |
| **Force delete** without a warning | `git branch -D dev` |
| Delete remote-tracking branches | `git branch -dr origin/todo` |
| Merge a branch into the current one | `git merge feature` |
| Merge all of a branch's changes as **one commit** | `git merge --squash feature` |
| Show unstaged changes | `git diff` |
| Show staged changes | `git diff --staged` (same as `--cached`) |
| Compare branches or commits | `git diff main dev` |
| Put work aside temporarily | `git stash` / `git stash pop` |
| Undo a commit with a new commit | `git revert <commit>` |
| Add a remote | `git remote add origin <url>` |

Sending modified files to the remote, in order: `git add .`, then `git commit -m "..."`, then `git push`.

**Merge conflicts.** These happen when the same lines changed in both branches. Git marks them in the file:

```text
<<<<<<< HEAD
your version
=======
their version
>>>>>>> feature
```

To fix: edit the file, remove the markers, then run `git add` and `git commit`.

## Practice-bank patterns

| Question pattern | Pick this |
| --- | --- |
| First task in TDD | Write a **failing** test |
| What TDD lets you do | Refactor code that existing tests cover |
| After a test fails in TDD, change the… | Code |
| Two green bar patterns | Triangulate, Fake it |
| Advantage of version control | Makes resolving conflicts easier when merging; tracks all changes |
| `git merge` does what | Combines several sequences of commits into one unified history |
| Prepare `README.md` for the next commit | `git add README.md` |
| Python type returned by `json.loads()` | `dict` |
| Parse a JSON string | `json.loads(input)` |
| Python module for XML | `xml.etree.ElementTree` |
| PyYAML parse | `yaml.load(stream, Loader=Loader)` |
| Use `fibo.py` in your program | `import fibo` |
| Main YAML vs JSON difference | YAML uses indentation; JSON uses brackets and braces |
| YAML vs JSON on comments | YAML supports comments; JSON does not |
| JSON vs XML on arrays | JSON has native arrays; XML does not |
| What has tags, elements and attributes | XML (JSON is key-value pairs) |
| Three true facts about JSON | Sent from server to web page; no comments; hierarchical |
| Start of a new YAML document | `---` |
| YAML key-value separator | `:` |
| `print(filter(lambda l: l['type']=='fruit', veg)[0]['items'][0]['items'][0])` | `kiwi` |
| Agile manifesto value | Customer collaboration over contract negotiation |
| Agile over waterfall | Add or update features with incremental delivery |
| Waterfall vs agile | In waterfall a phase starts only after the previous one ends |
| Who decides value in Lean | The customer |
| Lean principle | Decide as late as possible |
| Lean characteristic | Amplifies learning and delivers as fast as possible |
| Requirements, Design, Implementation, Verification, Maintenance | Waterfall |
| Agile (choose 3) | Late changes allowed; daily business and developer cooperation; frequent working software |
| SDLC phase that installs into production | Deployment |
| MVC advantages | Several views of the same model; separation of responsibilities |
| MVC model | Holds only the application data |
| Benefit of modules | Reuse of code (also separation from the rest of the app) |
| Benefit of functions | Split problems into smaller groups, less repetition; faster development |
| Function vs method | A function is standalone; a method belongs to an object |
| Private convention in Python | Single leading underscore `_` |
| CI characteristic | Code changes are merged into main continually, so change sets are small |
| Two RESTful constraints | Stateless; cacheable |
| RESTCONF data formats | JSON, XML |

## Answer-key warnings

- **XML to JSON (Q33 and Q114).** The marked answer, `"books": [ "science": {...} ]`, is **not valid JSON**: an array cannot hold `key: value` pairs. The correct conversion is nested **objects**: `{"books": {"science": {...}, "math": {...}}}`. On the real exam, pick the valid nested-object answer.
- **Dev-plus-Ops component with a new job role (Q237).** The options were garbled. The intended answer is the **SRE (Site Reliability Engineering) approach**: Google's job role that does operations with software methods.
- The `filter(...)[0]` code only works in Python 2, because Python 3's `filter` returns an iterator. The exam still expects `kiwi`.
