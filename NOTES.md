# Angular Interview Prep — Running Notes

> Status: Day 1 and Day 2 complete and committed. Day 3 concept learned via the counter app — **final verification pending**, JobCard integration not yet applied.
> Format: concept → why it exists → isolated example → project integration → interview framing → verification questions.
> Reading order before an interview: **Six Rules → Day 3 round trip → Your counter story.**

---

## 🧠 THE SIX RULES (memorize only these — everything else is derivable)

| # | Rule | Why it never changes |
|---|---|---|
| 1 | **Data flows DOWN with `[ ]`. Events flow UP with `( )`.** | The direction rule. Every Angular app obeys it. |
| 2 | **The child NEVER mutates parent state. It emits; the parent mutates.** | Ownership rule. Violating it breaks one-way flow. |
| 3 | **A signal needs `()` to be READ** — in templates *and* in TypeScript. Without `()`, you hold the function, not the value. | This is a real bug I hit. It will recur forever. |
| 4 | **OnPush compares REFERENCES, not contents.** | The stale-UI bug. Asked in every mid-level interview. |
| 5 | **`track` needs a STABLE key (like `id`), never the object itself.** | The list-lag bug. |
| 6 | **Never `any`. Type every input and output.** | `any` hides compile-time bugs and turns them into runtime bugs. |

**If I can recite these six, I can rebuild everything else with a docs tab open.**

---

## Day 1 — Environment & App Skeleton

### Environment setup
- Angular requires an **even-numbered Node LTS** (20, 22, 24). Odd versions (21, 23) are unsupported and cause warnings/failures. We installed **Node 24 LTS**.
- Install CLI globally: `npm install -g @angular/cli`. Verify: `ng version`.
- Create project: `ng new job-tracker` — prompts for stylesheet (chose **CSS**) and SSR (chose **No**).
- Modern Angular uses **standalone components** — there is **no `app.module.ts`**.

### The bootstrap chain
```
index.html → main.ts → bootstrapApplication(App, appConfig) → App + providers
```

- `index.html` contains `<app-root>` (matches `selector: 'app-root'`) and `<base href="/">`.
  - **`<base href>`** must match the deployment subpath or deep-link routing 404s on refresh (e.g. GitHub Pages needs `/job-tracker/`).
- `main.ts` calls `bootstrapApplication(App, appConfig)` with `.catch(...)` — without it, a bootstrap failure = silent white screen.
- `app.config.ts` holds **global providers**: `provideRouter(routes)`, `provideBrowserGlobalErrorListeners()`. This **replaces the old `AppModule.providers`**.
- `app.ts` is the root component. CLI does **not** set `OnPush` by default.

### Component anatomy
- A component = `@Component({...})` decorator + TS class + template + styles.
- **`imports: []`** is the standalone replacement for module imports. **Every directive/component/pipe the template uses must be listed here.** Missing → `"app-x is not a known element"`.
- Modern file naming: `app.ts` / `app.html` / `app.css` — **no `.component` suffix**. Don't rename files.
- Styles are **scoped per component**. Use **`:host`** to style the component's own host element (`<app-root>`, `<app-job-card>`).

### Template syntax cheat-sheet
| Syntax | Meaning |
|---|---|
| `{{ expr }}` | Interpolation — renders text |
| `[prop]="expr"` | Property / input binding (one-way **down**) |
| `[attr.name]="expr"` | Attribute binding (e.g. `[attr.data-status]`) |
| `(event)="handler()"` | Event / output binding (one-way **up**) |
| Signal in template | **Needs parentheses**: `{{ title() }}`, `{{ job().company }}` |

### Git on Windows
- `LF will be replaced by CRLF` warnings are **cosmetic** (Windows line endings). Ignore them.

---

## Day 2 — Components, Signals, OnPush

### Generating a component
`ng generate component job-card` → creates `job-card.ts`, `.html`, `.css`, `.spec.ts` under `src/app/job-card/`.

### Data modeling (TypeScript)
- `interface Job { ... }` — idiomatic for object shapes; supports declaration merging.
- `type JobStatus = 'applied' | 'interview' | 'offer' | 'rejected'` — union of string literals; rejects invalid values at **compile time**.
- **`interface` vs `type` (interview Q):** interfaces are mergeable and idiomatic for object contracts; type aliases handle unions/intersections/primitives and cannot be re-opened.

### Signal inputs (modern, replaces `@Input()`)
```ts
job = input.required<Job>();
```
- Read in template: `job()`. Read in class: `this.job()`.
- **`.required()`** → compile-time error if the parent forgets to pass it. Kills the silent-`undefined` bug of `@Input() job!: Job`.
- Inputs are **read-only from the child's side** — the child must not mutate them.
- Old `@Input()` decorator still exists in legacy code — know both, write the new one.

### OnPush — the single most important rule
```ts
changeDetection: ChangeDetectionStrategy.OnPush
```
- Re-checks the component **only when**:
  1. An input's **reference** changes, **or**
  2. An **event** fires inside the component, **or**
  3. A **signal/observable** it reads emits, **or**
  4. Its parent (also OnPush) is checked and the input reference changed.
- **⭐ OnPush cares about REFERENCES, not CONTENTS.**
- Mutating an object in place → **stale UI**.
  - ❌ Never: `job.status = 'interview'`
  - ✅ Always: `jobs.update(jobs => jobs.map(j => j.id === id ? { ...j, status: 'interview' } : j))`

### Template control flow (Angular 17+)
```html
@for (job of jobs(); track job.id) { ... } @empty { ... }
```
- **`track`** = identity key enabling DOM/component **reuse**. Must be **stable across updates**.
- **`track job.id`** vs **`track job`**: `track job` compares object *references* — every `set()` creates new references → all cards destroyed & rebuilt → lag.
- **`@empty { }`** renders when the collection is empty. Replaces the old `*ngIf` double-template.
- Legacy `*ngFor` / `*ngIf` still exist in older codebases — know both.

### ⭐ Parent → Child data flow (the mental model)

**The two-scopes rule:**
> Left of `=` is the **child's port name**. Right of `=` is the **parent's value**. Angular does the delivery. The child reads its own copy.

- **The two names are NOT the same thing.** Left = a label on the door (the child's declared input). Right = a value in the parent's room. Same spelling = coincidence, chosen for readability.
- **Proof it's a coincidence:** rename the parent's loop variable →
  ```html
  @for (item of jobs(); track item.id) { <app-job-card [job]="item" /> }
  ```
  Left side **must** stay `job` (the child's port). Right side can be anything.

**What Angular compiles it to (conceptually):**
```ts
const card = new JobCard();          // one per @for iteration
card.job.set(app.jobs()[i]);         // [job]="job" is sugar for this
// child's template then reads its own input: card.job().company
```

**The dispatcher — who decides which card gets which data?**
- **NOT the child.** The child has **zero agency**. It cannot see the parent's array or sibling cards.
- **The `@for` loop is the dispatcher.** It walks the array **in index order** and delivers each item to a child instance.
- 4 items → **4 instances → 4 input signals → 4 doors.**

**Reordering the array — track by ID vs track by index (interview nuance):**
| Track strategy | Behaviour on reorder |
|---|---|
| `track job.id` | Angular matches by **ID** → instances **follow their items** |
| `track $index` (or legacy no-track) | Angular matches by **position** → instances **stay in place**, receive new data |

### Smart / Dumb component pattern
- **Smart / container** (`App`) — owns state, decides structure, dispatches data.
- **Dumb / presentational** (`JobCard`) — receives inputs, renders, knows nothing about the data's origin.

### Interview one-liner (memorize)
> "Parent owns state; child declares what it needs via `input()`. Data flows down by property binding — the parent's template expression is evaluated in the parent's scope, and Angular writes the result into the child's input signal. The `@for` loop dispatches each item to a child instance in array order. The child never mutates the input; it emits via `output()` if it needs to notify the parent. One-way flow makes state changes traceable."

---

## Day 3 — Outputs: Child → Parent

### The one idea (phone call)
> **The child cannot touch the parent's data. So it picks up a phone and says "something happened." The parent decides what to do.**

- Parent's room = the signal. **Only the parent has a pen.**
- Child's room = a copy + a button + a phone.
- Button pressed → child **calls** the parent (`emit`) → **hangs up and waits**.
- Parent **writes** the new state, makes a **new copy**, slides it under the door (new input reference).
- Child sees the new copy and re-renders.

**The child reports. The parent writes. The child never writes.**

### Two separate one-way channels
```
         DATA (down)                          EVENTS (up)
    ┌──────────────────►┐              ┌◄──────────────────────┐
    │   [pcount]="x()"  │              │  (changedNumber)="..." │
    │      PARENT       │              │        PARENT          │
    │       CHILD       │              │        CHILD           │
    └──────────────────►┘              └◄──────────────────────┘
          input()                            output()
```

### The four rules of the buzzer
1. **The child declares the output** — it owns the port (`changedNumber = output<number>()`).
2. **The parent listens** — `(changedNumber)="onClickButton($event)"` in the parent's template.
3. **The child fires upward with a payload** — `emit(value)`. **It changes nothing.**
4. **The parent's handler is the only place state changes** — and under OnPush it must write a **new reference**.

**Bracket symmetry:** `[ ]` = value **in** (down). `( )` = event **out** (up). The syntax encodes directionality.

### ⭐ The round trip (canonical answer)
```
1. Parent holds state              count = signal(0)
2. Parent dispatches DOWN          [pcount]="count()"
3. Child renders its input         {{ pcount() }}
4. User clicks inside the child
5. Child emits UP with a payload   emit(this.pcount() + 1)     ← NOTHING changes
6. Parent handler receives it      onClickButton($event)
7. Parent updates state w/ NEW REF this.count.set(newValue)
8. Signals propagate               child receives new input
9. Child re-renders                new value shows
```

**Steps 5–7 are the heart:** the child only *reports*; the parent *mutates*.
> **"A child never updates parent state. It emits, and the parent updates."**

### ⭐ Children report FACTS, parents own POLICY
- Child emits **`1` / `-1`** (a delta = a fact) — parent does the math. **Preferred.**
- Child emitting the computed new value also works, but pushes business logic into the child.
- The child must emit **new information**, not echo the current value. Emitting `this.pcount` (current value) tells the parent nothing and makes increment/decrement indistinguishable.

### The four bugs I actually hit building the counter
| Bug | Symptom | Root cause | Fix |
|---|---|---|---|
| Forgot `()` on the signal | Screen showed `[Signal (count): 0]1` | `function + 1` → JS stringifies the function | `this.pcount() + 1` |
| Emitted the current value | Increment and decrement were indistinguishable | No new information in the payload | Emit a delta (`1` / `-1`) |
| Empty parent handler | Emit worked, nothing changed | Parent never wrote state | `this.count.set(newValue)` |
| Binding without `()` | Passed the signal object, "worked by accident" | `[pcount]="count"` passes the function | `[pcount]="count()"` |

**The `[Signal (count): 0]1` bug is the important one** — `any` let a string flow through a channel that should carry a number. Types would have caught it at compile time.

### Interview framing (memorize)
> "Inputs flow down, outputs flow up — `[ ]` in, `( )` out. The child declares an `output()` and emits a payload when something happens; it never mutates its input and never reaches into the parent. The parent binds a handler with `(eventName)="handler($event)"`, and that handler is the **single place** state changes. Under OnPush, that handler must update with a **new object reference** — otherwise the child won't re-render. Data down, events up, mutations only in the owner."

If asked *"how does a child update parent state?"* — the answer begins: **"It doesn't. It emits, and the parent updates."**

### OnPush vs `track` — two different mechanisms (don't fuse them)
| Mechanism | Question it answers | Compares |
|---|---|---|
| **OnPush** | "Should Angular re-check this template at all?" | **Input references** |
| **`track`** | "Which DOM nodes can be reused when the list re-renders?" | **Identity key (`id`)** |

*"New references satisfy OnPush. Stable IDs satisfy `track`. Together they give a re-render that reuses the DOM."*

### ⭐ MY COUNTER APP STORY (interview anchor — tell it like this)
> "I built a counter with a parent and child to learn the flow. The parent owns `count = signal(0)`. It passes the value down with `[pcount]="count()"`. The child has increment/decrement buttons and emits a delta up with `output<number>()`. The parent listens with `(changedNumber)="onClickButton($event)"` and updates its own signal. The child never touches parent state — it reports, the parent decides.
>
> Along the way I hit the bug where I forgot `()` on the signal, and the screen showed `[Signal (count): 0]1`. That taught me two things: a signal needs `()` to be read, and `any` was hiding the bug from TypeScript — it let a string flow through a channel that should carry a number."

**Why this is a strong answer:** it's mine, it has a real bug and a real fix, and it proves the *why* rather than reciting syntax.

### Status
- ✅ Concept proven by building the counter app.
- ⏳ Counter final verification (increment/decrement confirmed working, zero console errors) — **pending**.
- ⏳ `JobCard` integration of `statusChange` output — **not yet applied**.

---

## 🔁 HOW TO REMEMBER THIS (retention system)

### The six rules (see top of file)
Memorize only those six. Everything else is derivable with a docs tab open.

### What NOT to memorize
- Exact syntax of `input.required<number>()` — look it up; the *concept* is what matters.
- `Record<>`, `.map()`, spread `{ ...job }` — that's JavaScript, not Angular.
- CSS, file paths, CLI commands — reference material.
- Exact `$event` mechanics — you only need **"`$event` is whatever the child emitted."**

**Rules > syntax.** Forgetting syntax costs 60 seconds. Forgetting a rule produces subtly wrong code you can't diagnose.

### The 2-minute end-of-day drill (this is the whole secret)
Close all files. On a blank page, write from memory:
1. **The six rules.**
2. **The round trip** in numbered steps, for the counter app — *without looking.*
3. **One "why" answer** — e.g. *"Why new references?"* → *"OnPush compares references; mutation keeps the same reference, so the signal doesn't emit and the UI goes stale."*

Then open the code and check. **The gap between what you wrote and what's correct is the only thing worth studying.**

### The schedule (the part people skip)
| When | What | Time |
|---|---|---|
| End of each day | The 2-min drill | 2 min |
| Day +1 | Redo yesterday's drill | 2 min |
| Day +3 | Redo it | 2 min |
| Day +7 | Redo it | 2 min |
| Day +30 | Reread the six rules + round trip | 10 min |
| Night before interview | Reread this file | 20 min |

~15 minutes total across a month. **Four recalls spread over a month beat four hours of cramming.**

### The teach-it test (strongest)
Once a week, explain **one-way data flow with `[ ]` / `( )`** out loud, to an imaginary interviewer, in **under 60 seconds**, no notes. If you stumble, you don't know it yet — stumbling tells you exactly what to re-drill.

### The one-sentence version
> **"Six rules, a 2-minute drill, and a story I can retell."**

---

## Progress log
- ✅ Day 1: Node LTS installed, CLI 22.3.0, project created, skeleton understood, placeholder replaced, committed.
- ✅ Day 2: `Job` model + `JobCard` component (signal input + OnPush), `@for`/`track`/`@empty` in `App`, parent→child flow understood, committed.
- 🔄 Day 3: Outputs concept learned by building a parent/child counter. Four bugs found and fixed. **Final counter verification + `JobCard` integration pending.**