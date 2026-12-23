# Angular Interview Prep — Running Notes

> Padhne ka order interview se pehle: **Six Rules → Day 3 round trip → counter story → Day 4 router one-liners.**

---

## 🧠 THE SIX RULES (sirf yeh yaad karo)

| # | Rule | Kyun permanent |
|---|---|---|
| 1 | **Data DOWN `[ ]`, Events UP `( )`** | Direction rule |
| 2 | **Child parent state kabhi mutate nahi karta. Emit karta, parent mutate karta.** | Ownership rule |
| 3 | **Signal read karne ke liye `()` chahiye** — template aur TS dono mein | Real bug tha, aage bhi aayega |
| 4 | **OnPush REFERENCES dekhta, CONTENTS nahi** | Stale-UI bug |
| 5 | **`track` ko STABLE key do (`id`), object khud nahi** | List-lag bug |
| 6 | **`any` kabhi nahi. Har input/output type karo.** | Compile-time bug runtime ban jata |

---

## Day 1 — Environment & Skeleton

- Angular = **even-numbered Node LTS** (20, 22, 24). Odd (21, 23) unsupported.
- `ng new <name>` → CSS, SSR **No**.
- **Standalone components** — koi `app.module.ts` nahi.

### Bootstrap chain
```
index.html → main.ts → bootstrapApplication(App, appConfig) → App + providers
```
- `<app-root>` matches `selector`. `<base href="/">` deployment subpath se match kare, warna deep-link 404.
- `main.ts` mein `.catch(...)` — warna bootstrap failure = **silent white screen**.
- `app.config.ts` = global providers. Purana `AppModule.providers` replace karta hai.

### Component anatomy
- **`imports: []`** — template jo bhi use kare (directive/component/pipe) yahan hona chahiye. Missing → `"app-x is not a known element"`. **Recurring trap.**
- File naming: `app.ts` / `app.html` / `app.css` — `.component` suffix nahi.
- Styles **scoped**. `:host` = component ka own element.

### Template syntax
| Syntax | Matlab |
|---|---|
| `{{ expr }}` | Interpolation |
| `[prop]="expr"` | Input binding — down |
| `[attr.name]="expr"` | Attribute binding |
| `(event)="handler()"` | Output binding — up |
| `sig()` | Signal read — parentheses zaroori |

---

## Day 2 — Signals, OnPush, Parent→Child

### TypeScript
- `interface Job` — object shape.
- `type JobStatus = 'applied' | 'interview' | 'offer' | 'rejected'` — union, invalid value compile pe reject.
- **interface vs type:** interface mergeable; type unions/intersections ke liye.

### Signal input
```ts
job = input.required<Job>();
```
- Template `job()`, class `this.job()`.
- `.required()` = parent bhoola toh **compile error**. Purana `@Input() job!: Job` ka silent-undefined bug khatam.
- Inputs child side se **read-only**.

### OnPush — sabse important rule
- Re-check sirf jab: input **reference** badle / event fire ho / signal emit ho / parent checked ho.
- **⭐ References dekhta hai, contents nahi.**
- ❌ `job.status = 'interview'` → **stale UI**
- ✅ `jobs.update(js => js.map(j => j.id === id ? { ...j, status: 'interview' } : j))`

### Template control flow
```html
@for (job of jobs(); track job.id) { ... } @empty { ... }
```
- **`track`** = reuse key, stable honi chahiye. `track job` = reference compare → sab rebuild → lag.
- `@empty` = collection khaali ho toh.
- Legacy `*ngFor` / `*ngIf` purane code mein milenge — dono pehchano.

### ⭐ Parent → Child (mental model)
> **`=` ke LEFT = child ke port ka naam. RIGHT = parent ki value. Angular delivery karta hai. Child apni copy padhta hai.**

- Dono naam same dikhna **coincidence**. Proof: parent ka loop var `item` kar do → `[job]="item"` — left side `job` hi rahega.
- **Dispatcher = `@for` loop.** Child ke paas **zero agency**. Loop index order mein har item ek child instance ko deta hai.

**Reorder nuance:**
| Track | Behaviour |
|---|---|
| `track job.id` | ID match → instances **item ke saath move** |
| `track $index` | Position match → instances **jagah rehte**, naya data |

### Smart / Dumb pattern
- **Smart** (`App`, `JobsPage`) — state own, structure decide, dispatch.
- **Dumb** (`JobCard`) — input leta, render karta, source nahi jaanta.

---

## Day 3 — Outputs (Child → Parent)

### Ek idea
> **Child parent data touch nahi kar sakta. Phone uthata, bolta "kuch hua". Parent decide karta.**

- Child ke paas **pen nahi**, sirf phone.
- Button → `emit` → rakh deta, intezaar.
- Parent **likhta** naya state, **naya copy** door ke neeche sarakta.
- Child naya copy dekhta, re-render.

### Do channels
- `[ ]` = value **in** (down) → `input()`
- `( )` = event **out** (up) → `output()`

### 4 rules
1. Child output declare karta (`statusChange = output<number>()`).
2. Parent listen karta (`(changedNumber)="onClickButton($event)"`).
3. Child `emit(payload)` — **kuch nahi badalta**.
4. Parent handler hi state likhta — OnPush mein **naya reference**.

### Round trip (canonical answer)
```
1. Parent state           count = signal(0)
2. Down bhejta            [pcount]="count()"
3. Child render           {{ pcount() }}
4. User click
5. Child emit UP          emit(...)            ← KUCH NAHI badla
6. Parent handler         onClickButton($event)
7. Parent NEW REF         count.set(newValue)
8. Signal propagate
9. Child re-render
```
**5–7 heart hain: child sirf report, parent mutate.**

> **"Child parent state update nahi karta. Emit karta, parent update karta."**

### ⭐ Child kya bheje — ek line ka rule
> **"Munshi wohi bhejta jo uske paas hai — kam se kam, bas itna ki Seth kaam kar sake."**

| | Child ke paas | Calculate kar sakta? | Bhejta |
|---|---|---|---|
| **Counter** | Value + button | Haan | **Naya value** |
| **JobCard** | Sirf "kaunsi card" | Nahi (policy parent ke paas) | **Sirf id** |

*Policy involved → child **fact** bheje (id). Sab kuch child ke paas → **value** bhi bhej sakta.*

### Interview framing (memorize)
> "Inputs down, outputs up — `[ ]` in, `( )` out. Child `output()` declare karta aur emit karta jab kuch hota; woh input mutate nahi karta, parent tak nahi pahunchta. Parent `(eventName)="handler($event)"` se bind karta, aur woh handler **single place** hai jahan state badalta. OnPush mein **naya object reference** likhna zaroori — warna child re-render nahi hota."

*"Child parent state kaise update karta?"* → **"Nahi karta. Emit karta, parent update karta."**

### OnPush vs track — mat fuse karo
| Mechanism | Sawaal | Compare |
|---|---|---|
| **OnPush** | "Template re-check karein?" | **Input references** |
| **`track`** | "Kaunse DOM reuse honge?" | **Identity key** |

*"Naye references OnPush, stable IDs `track`. Dono milke re-render jo DOM reuse karta."*

### ⭐ Meri counter story (interview anchor)
> "Parent-child flow seekhne ke liye counter banaya. Parent `count = signal(0)` own karta. `[pcount]="count()"` se value down. Child mein buttons, `output<number>()` se delta emit. Parent `(changedNumber)="onClickButton($event)"` se sunta, apna signal update karta.
>
> Ek bug mila — signal pe `()` bhool gaya, screen pe `[Signal (count): 0]1`. Sikhaya: signal `()` se read hota, aur `any` ne string ko number channel mein jaane diya."

---

## Day 4 — Routing

### Teen pieces
| Piece | Kaam | Kahan |
|---|---|---|
| **Routes array** | URL → component mapping | `app.routes.ts` |
| **`routerLink`** | URL badalta **bina reload** | template |
| **`<router-outlet />`** | Socket jahan routed component aata | `app.html` |

### Route syntax
```ts
const routes: Routes = [
  { path: '', redirectTo: 'jobs', pathMatch: 'full' },
  { path: 'jobs', component: JobsPage },
  { path: 'stats', component: Stats },
];
```

### Interview one-liners
- **`routerLink` vs `<a href>`:** `href` = browser naya page load (poora reload, state gaya). `routerLink` = Angular router URL History API se badalta, **document reload nahi** — yahi SPA banata.
- **`<router-outlet>`:** placeholder directive. Matching component outlet ke **saath (baaju)** render hota, andar nahi.
- **`RouterLink` import karna padta** — `imports: []` mein. Warna: *"Can't bind to 'routerLink'..."* — app **compile hi nahi hoti**.

### ⭐ Sabse important lesson
- **Component state navigation pe reset hota hai.** Component ke andar data = component destroy hone pe gaya.
- **Interview Q:** *"Where should shared state live?"* → **Component mein nahi, service mein.** (Day 5 fix.)

### Trap — output ka naam exact match
- Child `output()` variable ka naam = parent ke `( )` ke andar ka naam. **Exact.**
- Mismatch → Angular DOM event samajhta → `$event` type `Event` → error: *"Argument of type 'Event' is not assignable to parameter of type 'number'."*

---

## 🔁 RETENTION

### Kya yaad karna
Sirf **Six Rules**. Baaki docs tab se 60 sec mein derive ho jata hai.

### Kya yaad nahi karna
`input.required<number>()` ka syntax, `Record<>`, `.map()`, CSS, file paths, `$event` mechanics. **Rules > syntax.**

### 2-minute end-of-day drill (poora secret)
Files band. Blank page. Memory se:
1. **Six Rules.**
2. **Round trip** numbered steps mein, counter ke liye — bina dekhe.
3. **Ek "why"** — e.g. *"Naya reference kyun?"* → *"OnPush references compare karta; mutation same reference rakhta, isliye signal emit nahi hota."*

Phir code kholke check. **Jo gap hai — sirf woh padho.**

### Schedule
| Kab | Kya | Time |
|---|---|---|
| Har din end | 2-min drill | 2 min |
| Day +1, +3, +7 | Drill dobara | 2 min |
| Day +30 | Six Rules + round trip reread | 10 min |
| Interview se pehle raat | Poora file | 20 min |

~15 min/month. **4 recalls > 4 hours cramming.**

### Teach-it test
Hafte mein ek baar: one-way data flow 60 sec mein bolke samjhao, notes ke bina. Atak gaye = abhi nahi aata.

### Ek line
> **"Six rules, 2-minute drill, aur ek story jo main suna sakta hoon."**

---
## Day 5 — Service (Shared State)

### Kyun service
- Component state **navigation pe destroy** hone se mar jata hai.
- `/jobs` → `/stats` → `/jobs` = naya component, fresh data. Card ka status change **gaya**.
- **Interview Q:** *"Where should shared state live?"* → **Component mein nahi, service mein.**

### `@Service()` vs `@Injectable()`
- **Angular 22 shorthand:** `@Service()` = `@Injectable({ providedIn: 'root' })`. Dono same kaam.
- `@Service()` sirf **`inject()`** ke saath chalta; constructor injection ke saath nahi.
- CLI ab service files ko **`.service` suffix ke bina** generate karta hai — `job.ts`. Rename `job.service.ts` convention ke liye recommended.

### `inject()` — instance kaise milta
- `inject(JobService)` = *"Angular, iska instance do."*
- Angular **registry** mein dekhta hai: *"pehle se hai?"*
  - **Nahi:** `new JobService()` banata, save karta, deta.
  - **Haan:** **wahi** instance deta.
- **Lazy:** instance tab banti jab **pehli baar** inject ho — app start pe nahi.

### `providedIn: 'root'` ka matlab
> **Root injector mein register — poore app ke liye ek instance, har component ko wahi instance.**

### Service file pattern
```ts
@Service()
export class JobService {
  private readonly _jobs = signal<Job[]>([...]);   // asli data
  readonly jobs = this._jobs.asReadonly();         // read-only window
  updateStatus(id: number): void { ... }           // single place
}
```

### `_jobs` vs `jobs` — live window, copy nahi
- `_jobs` = **private** signal (asli data).
- `jobs` = `_jobs.asReadonly()` = **live read-only view**. Same signal, sirf write block.
- **Copy nahi** — `_jobs` badle → `jobs()` turant naya value deta.
- **Interview:** *"asReadonly returns a live read-only view over the same signal, not a copy. Reads reflect updates immediately; writes are blocked at compile time."*

### Encapsulation — data + policy ek jagah
- Data sirf **service** badalti hai (`updateStatus` ke through). Bahar `jobs.set(...)` **compile pe reject**.
- **Policy** (`getNextStatus`) service mein — ek jagah. Kal badle toh **1 jagah**.
- **Component = display. Service = logic.** Smart/Dumb pattern ka extension.

### ⭐ Flow trace (card click)
```
1. User card click
2. JobCard.advanceStatus()
3. this.statusChange.emit(this.job().id)        ← child report, kuch nahi badla
4. JobsPage template: (statusChange)="onStatusChange($event)"
5. JobsPage.onStatusChange(id)
6. this.jobService.updateStatus(id)             ← godown ko bolo
7. Service: _jobs.update(...) → naya array, naya object (spread)
8. Signal emit → subscribers ko pata chala
9. JobsPage + changed JobCard re-render
```

### Naya object kyun — root cause (⭐ #1 interview sawaal)
- **`OnPush` references compare karta, contents nahi** (Day 2 Rule 4).
- `job.status = 'interview'` → **same reference** → OnPush skip → **UI stale**.
- `{ ...job, status: 'interview' }` → **naya reference** → OnPush re-check → **re-render**.
- Unchanged jobs **same reference** rakhte — `track job.id` unko skip karta (fayda, root cause nahi).

### Re-render: routing ke saath kya update hota
- **Turant:** `JobsPage` template + **badla hua `JobCard`**.
- **`Stats`:** `/jobs` pe **DOM mein hi nahi** (router outlet mein JobsPage). `/stats` pe jaate hi **naya banta hai**, godown se **fresh data** padhta. **"Live update" nahi — re-create + fresh read.**
- **Agar dono ek page pe visible** hote, tab `Stats` bhi **signal se live update** hota.

### `computed()` vs method — ek line
- **`computed`** = cached, dependency badle tab recalculate. Optimized.
- **Method** = har change-detection cycle pe chalta. Simple.
- Chhoti apps mein farak nahi. **Method se shuru, `computed` optimization ke liye.**

### Traps jo hume mile
1. **File name:** Angular 22 `job.ts` banata hai (`.service` suffix nahi). Import path `'../job.service'` likha → resolve nahi hua → `JobService` type `unknown` → `TS7006 Parameter 'j' implicitly has an 'any' type`. **Root cause: import/file mismatch.**
2. **Class name:** `class Job` galat — `Job` interface hai, collision. `class JobService` sahi.
3. **Duplicate property:** `_jobs` do baar = compile error. Ek `_jobs` (private) + ek `jobs` (public read-only).
4. **`@Service()` sahi hai** — Angular 22 mein exist karta hai. `@Injectable({ providedIn: 'root' })` ka shorthand.

### Interview one-liner (memorize)
> "Shared state should live in a root-provided service, not in a component. The service exposes a read-only signal via `asReadonly()` — components read but can't mutate. All mutations go through service methods, where the business logic also lives. The root injector ensures a single instance, **created lazily on first injection**, shared by all consumers. Under OnPush, updates must produce **new references**."


## Day 6 — HTTP (HttpClient)

### Kyun
- Data hardcoded tha (`signal([...])`). Ab server se aayega — `public/jobs.json` se fetch.
- **Interview Q:** *"How do you fetch data from a backend?"* → `HttpClient` + `Observable` → signal mein convert.

### Setup
- `provideHttpClient()` `app.config.ts` mein add — bina yeh `inject(HttpClient)` pe **"NullInjectorError: No provider for HttpClient"**.
- Service mein: `private http = inject(HttpClient)`. Wahi `inject()` jo service ke liye use kiya.

### GET — Observable, signal nahi
```ts
loadJobs() {
  this._loading.set(true);
  this.http.get<Job[]>('jobs.json').subscribe((data) => {
    this._jobs.set(data);
    this._loading.set(false);
  });
}
```
- `get<Job[]>(url)` — **type dena zaroori** (Rule 6, `any` nahi).
- **Observable lazy hai** — `get()` likhne se request **nahi** jaati. **`.subscribe()` pe jaati hai.** ⭐
- `subscribe(data => ...)` — success callback. Data aaye → signal `set` → UI update.
- **Observable kyun, signal nahi:** HTTP async hai, time lagta hai. Signal abhi ki value rakhta, Observable future ki wada.

### `ngOnInit` — HTTP call ki jagah
```ts
export class JobsPage implements OnInit {
  ngOnInit(): void {
    this.jobService.loadJobs();
  }
}
```
- Component **ready** hone pe ek baar chalta. Constructor se alag — HTTP calls ke liye correct.
- `jobs = this.jobService.jobs` — service signal ko expose. `loading = this.jobService.loading` — loading state ke liye.

### Loading state — signal se
```ts
private readonly _loading = signal(false);
readonly loading = this._loading.asReadonly();
```
Template:
```html
@if (loading()) { <p>Loading jobs...</p> }
@else { @for (job of jobs(); track job.id) { <app-job-card ... /> } }
```

### ⭐ Trap — output naam exact match (2 baar ho chuka)
- Child `statusChangeChild` = parent `(statusChange)` **nahi match** → Angular DOM event samajhta → error: *"Argument of type 'Event' is not assignable to parameter of type 'number'."*
- Child ke `output()` variable ka naam = parent ke `( )` mein exact same. **Hamesha.**

### TODO (baad mein — abhi happy path chal raha hai)
- **Error handling:** `catchError` + `of([])` — request fail hone pe `loading` stuck rehta hai. Fix: `catchError` mein safe fallback return karo, ya `HttpClient` **interceptors** mein centralize karo (Day 7+).
- **`toSignal()`:** Observable → signal bridge (`@angular/core/rxjs-interop`). Abhi manual `.subscribe` use kiya, yeh alternative hai.

### Interview one-liner (memorize)
> "I inject `HttpClient` in a service. GET returns an Observable — I subscribe in a method called from `ngOnInit`, then set a signal with the data. I track loading with a separate signal. The Observable is lazy — the request only fires on subscribe. Components never call HTTP directly; they read the service's signal."

## Day 7 — Error Handling & Interceptors

### Asli bug jo mila
- `loadJobs()` mein `.subscribe(data => ...)` sirf **success** pe chalta hai.
- Request **fail** ho → success callback **nahi chalta** → `loading.set(false)` **nahi chalta** → **"Loading..." hamesha stuck**.
- **Interview Q:** *"How do you handle HTTP errors?"* → **Error channel alag hota hai**, success callback nahi chalta.

### Fix — do tareeke (dono valid)
**1. Simple — `subscribe` mein `error` callback:**
```ts
this.http.get<Job[]>('jobs.json').subscribe({
  next: (data) => { this._jobs.set(data); this._loading.set(false); },
  error: () => { this._jobs.set([]); this._loading.set(false); },
});
```
**2. RxJS — `catchError` + `of([])`:**
- `pipe(catchError(...))` = error pakdo
- `of([])` = error ki jagah empty array do (safe fallback)
- Phir success callback **bhi chalta** → loading off

**Rule:** Error pe **hamesha** `loading.set(false)` chale — warna stuck spinner.

### Interceptor — concept (syntax yaad nahi karna)
> **"An HTTP interceptor is a function that sits between the app and the server. It can inspect or modify every request before it goes out, and every response before it comes back. I use it for cross-cutting concerns: auth tokens, centralized error logging, global loading spinner. One interceptor covers all HTTP calls — no need to repeat logic in every service."**

**Kab use:** Auth header, error logging, retry, global spinner, request timing.

**Register:** `provideHttpClient(withInterceptors([myInterceptor]))` — `app.config.ts` mein.

### Ek line mein
> **"Component mein HTTP nahi — service mein. Service mein success + error dono handle. Cross-cutting concerns interceptor mein."**


## Day 8 (Part 1) — Reactive Forms

### Kyun reactive
- **Template-driven** = form HTML mein (`ngModel`). Simple forms ke liye.
- **Reactive** = form **TypeScript mein** (`FormGroup`). Bade/complex forms, validation, dynamic fields. **Industry standard.**
- **Interview Q:** *"Reactive vs template-driven?"* → **"Reactive keeps the form model in TypeScript — the template mirrors it. Easier to validate, test, and generate dynamically."**

### Do words
- **`FormControl`** = **ek field** (value + valid state)
- **`FormGroup`** = **fields ka container** (poora form)

### TS side — form define
```ts
form = new FormGroup({
  company: new FormControl('', [Validators.required]),
});
```

### Template side — form se jodo
```html
<form [formGroup]="form" (ngSubmit)="onSubmit()">
  <input formControlName="company" />
  <button type="submit" [disabled]="form.invalid">Add Job</button>
</form>
```

**Do bindings (⭐ interview):**
| Code | Kaam |
|---|---|
| `[formGroup]="form"` | Form ko TS group se jodta (**square brackets**) |
| `formControlName="company"` | Input ko group ke field se jodta (**bina brackets** — directive hai) |

### `ReactiveFormsModule` import karna zaroori
- Component ke `imports: []` mein add karo. Warna: *"Can't bind to 'formGroup'"* — **compile error**.
- Wahi Rule — template jo use kare, imports mein hona chahiye.

### `(ngSubmit)` vs `(click)`
- **`(ngSubmit)`** = Enter key + button click dono pe chalta. **Forms mein hamesha yeh use karo.**
- `(click)` = sirf mouse click pe.

### Validators — basic
- `Validators.required` — khaali allowed nahi.
- `form.invalid` — form mein koi bhi error ho toh `true`.
- Submit handler mein **guard**: `if (this.form.invalid) return;` — invalid form kabhi submit nahi ho.

### Submit ke baad — `form.reset()`
- Form ko empty kar deta. User agla job add kar sake.
- **Reset ke bina** — purani value input mein reh jaati, user ko manually delete karni padti.

### Service mein add — naya reference
```ts
addJob(company: string) {
  const newJob = { id: Date.now(), company, role: 'Developer', status: 'applied' };
  this._jobs.update((jobs) => [...jobs, newJob]);   // ← naya array
}
```
- **`[...jobs, newJob]`** — spread. **Naya array** → OnPush re-render (Rule 4).

### Signal ki wajah se sab kuch apne aap update
- `_jobs` signal update → `JobsPage` + `Stats` dono **apne aap** re-render.
- **Manual "refresh" nahi karna** — signal ka fayda.

### Interview one-liner (memorize)
> "Reactive forms define the model in TypeScript with FormGroup and FormControl. The template binds via `[formGroup]` and `formControlName`. Validation is added as validators on the control, and the button disables when `form.invalid`. On submit, the handler guards against invalid state, calls the service, and resets the form."


## Day 8 (Part 2) — Validation Error Messages

### `touched` vs `dirty` — interview classic
| Flag | Kab `true` |
|---|---|
| **`touched`** | Field pe click kiya, phir **blur** kiya |
| **`dirty`** | Field mein **kuch type** kiya |
| **`invalid`** | Validation fail (required khaali) |

**`touched` = user ne field chhoda. `dirty` = user ne likha.** Alag flags.

### ⭐ Error dikhane ka rule
> **Error tabhi dikhao jab `invalid` **AUR** `touched` — dono ho.**

- Sirf `invalid` check karo → page load pe **saare fields red** (sab khaali hain) → bura UX.
- `touched` ke bina error dikhana = user ko darr, jabki usne kuch kiya hi nahi.

### Getter pattern — template saaf rakhne ke liye
```ts
get companyInvalid(): boolean {
  const c = this.form.controls.company;
  return c.invalid && c.touched;
}
```
Template:
```html
@if (companyInvalid) {
  <p class="error">Company required hai</p>
}
```
Bina getter ke template mein lamba expression hota — getter padhne mein saaf.

### ⭐ Angular ki automatic CSS classes (interview Q)
Jab control ki state badalti hai, Angular **automatically** yeh classes add karta:
| Class | Kab |
|---|---|
| `ng-invalid` | Control invalid |
| `ng-valid` | Control valid |
| `ng-touched` | Blur ho chuka |
| `ng-untouched` | Abhi blur nahi hua |
| `ng-dirty` | Type kiya |
| `ng-pristine` | Abhi type nahi kiya |

**Koi code nahi likhna** — CSS mein target karo:
```css
input.ng-invalid.ng-touched {
  border-color: #dc2626;
}
```

**Interview:** *"How do you style invalid fields?"* → *"Angular adds `ng-invalid`, `ng-touched`, `ng-dirty` automatically. I style them in CSS — no component code needed."*

### Multiple fields ka pattern
- Har field ka **apna `FormControl`** (`company`, `role`)
- Har field ka **apna getter** (`companyInvalid`, `roleInvalid`)
- Har field ke neeche **apna error message**
- `form.invalid` = **koi bhi field** invalid ho toh `true` (button disable ke liye)

### Submit pe guard
```ts
if (this.form.invalid) return;
```
- `(ngSubmit)` **Enter** pe bhi chalta — invalid form Enter se submit na ho.
- `[disabled]="form.invalid"` button ko rokta, par Enter key ko nahi. **Guard dono cover karta.**

### Interview one-liner (memorize)
> "I show validation errors only when a control is both invalid and touched — otherwise errors would flash on page load before the user has interacted. Angular adds `ng-invalid`, `ng-touched`, `ng-dirty` classes automatically, so I style them in CSS. On submit, I guard against `form.invalid` because ngSubmit also fires on Enter."


## Day 9 — Lazy Loading

### Kyun
- Eager: saare components **initial bundle** mein — user ne dekhe bhi nahi, download ho gaye.
- Lazy: har route ka **alag chunk**, sirf route pe jaate hi download.
- **Fayda:** initial load tez, bundle chhota.

### Eager vs Lazy — syntax
**Eager (nahi karte ab):**
```ts
import { JobsPage } from './jobs-page/jobs-page';
{ path: 'jobs', component: JobsPage }
```
**Lazy (yeh use karte hain):**
```ts
{
  path: 'jobs',
  loadComponent: () => import('./jobs-page/jobs-page').then((m) => m.JobsPage),
}
```

### ⭐ static `import` vs dynamic `import()` — interview Q
| | `import { X } from './x'` (static) | `import('./x')` (dynamic) |
|---|---|---|
| Kab run | **Compile time** (file top) | **Runtime** (jab call ho) |
| Result | Direct value | **Promise** (resolve hoti) |
| Bundle | Main chunk mein | **Alag chunk** |
| Use | Turant chahiye | **On-demand** |

**`loadComponent` dynamic import use karta hai** → chunk alag banta → route pe download.

### `loadComponent` line ka matlab
```ts
loadComponent: () => import('./jobs-page/jobs-page').then((m) => m.JobsPage)
```
- `() => ...` — function jo Angular **route match pe** call karta
- `import('./path')` — dynamic, **Promise** deta
- `.then((m) => m.JobsPage)` — module `m` se **`JobsPage` class** nikaalo
- `m` = module object — saare exports usme

### `loadComponent` vs `loadChildren`
- **`loadComponent`** — **ek standalone component** lazy load
- **`loadChildren`** — **feature module ki child routes** lazy load (jab multiple pages ek feature mein hon)

### Kaise verify
**Network tab:**
1. F12 → Network → filter **JS** → cache disable
2. Page reload → `main.js` aata
3. `stats` ka chunk **nahi** dikhta ❗
4. `/stats` pe click → **naya `.js` chunk** download

**Build se:**
```bash
ng build
```
→ `dist/job-tracker/browser/` mein **alag `.js` files** per lazy route (`chunk-XXXX.js`, `jobs-page-XXXX.js`, etc.) — **proof.**

### Interview one-liner (memorize)
> "Lazy loading uses dynamic `import()` to split the app into chunks. Each lazy route loads its component only when the route is first visited, reducing the initial bundle. I verify by checking the Network tab — the chunk isn't downloaded until navigation — and by inspecting `ng build` output, where each lazy route produces its own chunk file."

## Day 10 (Part 1) — RxJS Operators: debounceTime, distinctUntilChanged

### Problem
- Har keystroke pe filter/API call = lag + wasteful (4 keystrokes = 4 calls)
- Chahiye: user type kare, **ruk jaye**, tab action

### Observable = stream
- `valueChanges` = har keystroke pe **naya value emit**
- **Operator** = stream ke **beech mein** baithta, stream **badal deta** (kam emissions, delayed, transformed)

### `debounceTime(300)` — silence ka intezaar
- *"Agar agla value 300ms ke andar aaye → purana drop. 300ms tak **koi naya value na aaye** (silence) → tab emit."*
- 4 keystrokes jaldi-jaldi → **1 emission**
- **Matlab:** user type karna band kare 300ms tak, tab action

### `distinctUntilChanged()` — consecutive duplicates skip
- *"Agar naya value **pichle emitted** ke barabar → skip."*
- **Sirf consecutive** — `abc` → `ab` → `abc` = **skip nahi** (beech mein `ab` aa gaya)
- **Asli use cases:** route params re-navigation, BehaviorSubject same value, WebSocket duplicate messages
- **Form typing mein rare** — value change hone pe hi event fire hota

### `pipe()` — operators chain
```ts
this.searchControl.valueChanges
  .pipe(
    debounceTime(300),
    distinctUntilChanged(),
  )
  .subscribe((term) => this.searchTerm.set(term));
```
- **Left → right** flow
- Har operator pichle ka output leta, transform karta, aage deta

### `[formControl]` (singular) vs `[formGroup]`
- **`[formGroup]`** = poora form group bind
- **`[formControl]`** = ek individual control (group ke bahar)
- Search input ke liye `[formControl]="searchControl"` — simple ek field

### `nonNullable: true`
```ts
new FormControl('', { nonNullable: true })
```
- Value **kabhi `null` nahi** hogi — TypeScript type clean (`string`, `string | null` nahi)
- `reset()` pe bhi empty string, `null` nahi

### Subscription kahan — `constructor` vs `ngOnInit`
- **`constructor`** — component banne pe ek baar (subscriptions ke liye common)
- **`ngOnInit`** — inputs set hone ke baad (HTTP calls ke liye standard)
- Dono chalte; team convention follow karo. Abhi: subscriptions constructor, HTTP ngOnInit.

### Derived state — getter se filter
```ts
protected get filteredJobs(): Job[] {
  const term = this.searchTerm().toLowerCase();
  if (!term) return this.jobs();
  return this.jobs().filter((j) => j.company.toLowerCase().includes(term));
}
```
- **Getter** template mein `filteredJobs` se padha jata
- Signal `searchTerm` badle → getter phir chalta → template update
- **Interview note:** bade lists ke liye `computed()` better (caching), par getter simple hai

### `debounceTime` vs `distinctUntilChanged` — alag kaam
| Operator | Kya karta |
|---|---|
| `debounceTime` | **Silence** ka intezaar — timing |
| `distinctUntilChanged` | **Consecutive same** skip — value |


### `CONST VS READONLY`

function foo() {
  const name = 'Rahul';   // ✅ works
  // name = 'Amit';       // ❌ reassignment fail
}

class Foo {
  const bar = '';          // ❌ SYNTAX ERROR
  readonly baz = '';       // ✅ works
}

Both cannot be reassignable but used at different places.



### Interview one-liner (memorize)
> "`debounceTime(300)` waits for 300ms of silence before emitting — prevents reacting on every keystroke. `distinctUntilChanged` skips consecutive duplicate values. Combined in a `pipe`, they throttle a search down to one action after the user pauses."



## Day 10 (Part 2) — switchMap & Flattening Operators

### Problem — race condition
- Search API pe har keystroke → request
- User `"ab"` type kare (slow, 800ms), phir `"abc"` (fast, 200ms)
- `"abc"` response **pehle** → screen sahi
- `"ab"` response **baad** → **screen overwrite** stale data ❌
- **User ne `"abc"` type kiya, screen pe `"ab"` results** — yeh race condition hai

### `switchMap` — latest only
- **Naya value aaye → purana internal subscription cancel, naya subscribe**
- Sirf **latest** ka response process hota
- **Desi:** delivery boy — naya order aaye → purana chhod, naya le

### Code pattern
```ts
valueChanges.pipe(
  debounceTime(300),
  distinctUntilChanged(),
  switchMap((term) => this.jobService.searchJobs(term)),  // ← real HTTP
).subscribe((results) => this.results.set(results));
```

### ⭐ Char flattening operators — interview table
| Operator | Policy | Kab use |
|---|---|---|
| **`switchMap`** | **Latest only** — purana **cancel** | **Search, typeahead** |
| **`concatMap`** | **Queue** — ek khatam, phir doosra | Ordered writes (step 1 → 2 → 3) |
| **`mergeMap`** | **Parallel** — sab saath | Independent parallel tasks |
| **`exhaustMap`** | **Ignore new** — jab tak ek chal raha | **Double submit prevent** |

**Trick:** switch = switch to new · concat = line mein · merge = sab saath · exhaust = busy toh mana

**Interview Q:** *"Difference between switchMap and concatMap?"*
→ **"switchMap cancels the previous inner Observable when a new value arrives — latest wins. concatMap queues them — each finishes before the next starts. No cancellation in concatMap."**

### Test pattern — kaise verify
- `delay(3000)` fake delay add karo (real API ki jagah)
- `tap(t => console.log('✔ Finished:', t))` — side effect log
- **Fast type karo** — `"ab"` → 1s ruko → `"c"` type
- **Expected:** `✔ Finished: ab` **NAHI aana chahiye** (cancel hua)
- Sirf `✔ Finished: abc` aaye → **switchMap proven**

**Agar purana log aata hai** → typing slow thi (purana request khatam ho gaya cancel karne se pehle). Test fast karo ya `delay` badhao.

### `tap` kya hai
- **`tap(fn)`** = side effect ke liye — value **nahi badalta**, bas kuch kaam karta (log, debug)
- **Interview:** *"tap is for side effects like logging without affecting the stream."*

### Demo ke baad revert
- Demo code (`of(term).pipe(delay(3000))`) sirf **seekhne** ke liye
- Real app mein: `switchMap((term) => this.jobService.searchJobs(term))`
- **Same pattern, sirf inner Observable badalta** (fake delay → real HTTP)

### Interview one-liner (memorize)
> "switchMap unsubscribes from the previous inner Observable when a new outer value arrives — only the latest response is processed. This prevents race conditions in search: if the user types faster than the API responds, older responses are discarded instead of overwriting newer ones. The other flattening operators differ in concurrency policy: concatMap queues, mergeMap runs in parallel, exhaustMap ignores new values while one is in flight."


## Day 11 — Route Params (`/jobs/:id`)

### Kyun
- Ek job ka detail page chahiye — URL se specific job identify ho
- Deep link: `/jobs/2` bookmark/share ho sake

### `:id` — URL ka placeholder
```ts
{ path: 'jobs/:id', loadComponent: () => ... }
```
- `/jobs/1` → `id` = `"1"` (string)
- `/jobs/42` → `id` = `"42"`
- **URL se aane wali har cheez STRING hoti hai** — convert karna padta hai
- **Interview trap:** `"42" === 42` → false. `Number(...)` se convert karo.

### `ActivatedRoute` — URL se value
```ts
private route = inject(ActivatedRoute);
const id = Number(this.route.snapshot.paramMap.get('id'));
```

### ⭐ `snapshot` vs `params` observable
| | `snapshot` | `params` observable |
|---|---|---|
| Kya | **Ek baar** ki value | **Har change** pe nayi value |
| Kab padha | Component bante waqt | Har param change pe |
| Kab use | Fresh component per navigation | Same component, param badal sakta |

**Bug scenario:** User `/jobs/1` → manually `/jobs/2`. **Component reuse** hota (same route pattern) → `ngOnInit` nahi chalta → **`snapshot` purani `"1"` deta** → XYZ hi dikhta ❌.

**Fix:** `route.params.subscribe(params => ...)` — har change pe nayi value.

**Tumhare app mein `snapshot` theek** — list → detail pe fresh component banta.

### `find` vs `filter`
| | `find` | `filter` |
|---|---|---|
| Return | **Pehla** match (ek object) ya `undefined` | **Saare** match (array) |
| Use | Unique ID se ek item | List chahiye |

**`getJobById` mein `find` kyun:** id unique, ek object chahiye. `filter` hota toh `@if (job)` mein array **hamesha truthy** (khaali bhi) → "not found" kabhi nahi dikhta ❌.

### `routerLink` — dynamic URL
```html
<a [routerLink]="['/jobs', job().id]">View details</a>
```
- **Array form** — pehla part path, doosra variable. `['/jobs', 2]` → `/jobs/2`
- String form `'/jobs/2'` bhi chalta, par dynamic ke liye array better

### ⭐ `stopPropagation()` — nested click
Card pe `(click)="advanceStatus()"` hai, aur andar link hai:
```html
<article (click)="advanceStatus()">
  ...
  <a [routerLink]="['/jobs', job().id]" (click)="$event.stopPropagation()">View</a>
</article>
```
- **Bina `stopPropagation`** — link click **bubbling** karta → `article` ka click bhi chalta → **status advance ho jata** ❌
- **`$event.stopPropagation()`** — event ko upar jaane se roko. **Sirf link navigate karega.**
- **Interview Q:** *"You have a click handler on a card and a link inside it — clicking the link triggers both. How do you fix?"* → `$event.stopPropagation()`.

### ⭐ Direct URL pe data load — edge case fix
- **Normal flow** (`/jobs` → `/jobs/2`): `JobsPage.ngOnInit` ne `loadJobs()` call kiya → data ready ✅
- **Direct `/jobs/2`**: `JobsPage` **banta hi nahi** → `loadJobs()` kabhi call nahi → `_jobs` khaali → "Job not found" ❌
- **Fix:** JobDetail constructor mein:
```ts
constructor() {
  if (this.jobService.jobs().length === 0) {
    this.jobService.loadJobs();
  }
}
```
- *"Data khaali hai toh load karo, warna skip."* — no double fetch.

### ⭐ `computed()` — reactive derived value
- **Pehle `job` plain property** — constructor mein ek baar `getJobById()` call → `undefined` → HTTP response aane pe **update nahi hota** (plain property reactive nahi) ❌
- **Ab `computed()`** — `_jobs` signal pe depend karta → jab `_jobs` badla, **khud recalculate** → template update ✅
```ts
protected readonly job = computed(() => this.jobService.getJobById(this.id));
```
- **`@if (job(); as j)`** — signal call, alias `j` (non-null value)
- **Method bhi chalta** (`getJob()` har check pe chale) — computed **cached** hai, sirf dependency badle tab. Farak chhoti apps mein nahi.

### Interview one-liner (memorize)
> "For route parameters I use `ActivatedRoute.snapshot.paramMap.get('id')` when the component is created fresh per navigation. If the user can navigate between `/jobs/1` and `/jobs/2` without leaving the component, I use the `params` observable — snapshot holds the old value. URL params are always strings, so I convert with `Number()`. For the detail data I use `computed()` so it recalculates when the service's signal updates."


## Day 12 — Route Guards (CanDeactivate)

### Guard kya hai
- **Bouncer** — route change hone se pehle chalta. `true` → allow, `false` → block.
- **Do types:**
| Guard | Kab chalta | Kab use |
|---|---|---|
| **`CanActivate`** | Target route pe **jaane se pehle** | Auth check — login hai? |
| **`CanDeactivate`** | Source route se **nikalne se pehle** | Unsaved changes warning |

**Interview Q:** *"Difference between CanActivate and CanDeactivate?"*
→ **"CanActivate runs before entering a route — used for auth. CanDeactivate runs before leaving — used for unsaved changes."**

### `form.dirty` — kab true
- **`dirty`** = user ne form mein **kuch type kiya** (Day 8)
- **`touched`** = blur hua
- `form.reset()` ke baad `dirty` **false**

### ⭐ Guard function (3 cheezein)
```ts
export const unsavedChangesGuard: CanDeactivateFn<JobsPage> = (component) => {
  if (component.hasUnsavedChanges()) {
    return confirm('Form bhara hua hai. Sach mein jaana hai?');
  }
  return true;
};
```
- **`CanDeactivateFn<JobsPage>`** — type, `<JobsPage>` batata kaunsa component
- **`(component)`** — Angular **khud** component deta
- **`confirm(...)`** — browser dialog. OK → `true`, Cancel → `false`

### Component mein method — **public** hona chahiye
```ts
hasUnsavedChanges(): boolean {
  return this.form.dirty;
}
```
**`protected`/`private` mat lagao** — guard **bahar se** call karta hai. Public (no modifier).

### Route pe register
```ts
{
  path: 'jobs',
  loadComponent: () => ...,
  canDeactivate: [unsavedChangesGuard],   // ← array
}
```
- Array of guards — sab chalte hain, **ek bhi `false` → block**
- Ek se zyada guard ho sakte

### Test flow
1. Form khaali → "Stats" click → **seedha jao**, no dialog
2. Form mein type karo → "Stats" click → **dialog**
3. **Cancel** → form **bacha** rehta
4. **OK** → Stats pe jao
5. `form.reset()` ke baad → **no dialog**

### ⚠️ Guard kya cover **nahi** karta
- **In-app navigation** cover karta: router link click, back button (router ke andar), `router.navigate()`
- **Page refresh (F5)** / **browser close** — **nahi** cover. Unke liye browser ka `beforeunload` event (Angular ka nahi — browser API)


### `CanActivate` — entry guard (auth)
```ts
export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';

  if (!isLoggedIn) {
    alert('Pehle login karo!');
    router.navigate(['/jobs']);
    return false;
  }
  return true;
};
```
- **`CanActivateFn`** — type (CanDeactivateFn jaisa, par `<Component>` nahi — kisi bhi route ke liye)
- **`inject(Router)`** — navigation ke liye
- **`localStorage`** — browser storage (mock auth)
- **`router.navigate(['/jobs'])`** — redirect
- Route pe: `canActivate: [authGuard]`

**Dono guards ek saath:** Source se nikalte waqt `CanDeactivate` → target pe enter karte waqt `CanActivate`. Order matter karta hai.

**Test ke baad:** `localStorage.removeItem('isLoggedIn')` — warna logged in reh jayega.

### Interview one-liner (memorize)
> "A CanDeactivate guard runs before navigating away from a route. It receives the component instance and returns true to allow navigation or false to block it. I use it with `form.dirty` to warn users about unsaved form data — if dirty, I call `confirm()` to let them decide. It's registered on the route as `canDeactivate: [guardFn]`. CanActivate does the same on entry — commonly for auth checks."



## Day 13-14 — NgRx (Concept + Counter)

### Problem — state 4 jagah bikhri
- Service (`_jobs`, `_loading`), component (`searchTerm`, `form`)
- Dhoondhna mushkil, record nahi, koi bhi badal sakta

### NgRx ka idea
> **"Saari state ek jagah rakho. State sirf rules se badle — koi seedha nahi chhu sake."**

### 5 pieces
| Piece | Kya | Kaam |
|---|---|---|
| **Store** | State ka ghar | State rakhta, action leta, reducer ko deta |
| **Action** | "Kya hua" ka message (past tense) | `{ type: '[Counter] Increment' }` |
| **Reducer** | State ka rule — **pure function** | `on(increment, (state) => ...)` |
| **Selector** | State se data nikaalo — **memoized** | `selectCount` → `1` |
| **Effect** | Side effects (HTTP, etc.) | Actions sunta, HTTP karta, naya action dispatch |

### ⭐ Reducer — pure function
- **Same input → same output. Koi side effect.**
- **Immutable** — nayi state return. `state.count = 1` ❌, `{ ...state, count: state.count + 1 }` ✅
- **Spread kyun** — `{ count: state.count + 1 }` naya object toh banata, par **`loading` jaisi baaki fields gayab** ho jaati. `...state` sab copy karta, sirf jo badalna hai woh badalta.
- Reducer **kabhi action dispatch nahi karta** — state badalta, bas.

### ⭐ Selectors — memoized
- `createFeatureSelector<CounterState>('counter')` — poora slice `{ count: 0 }`
- `createSelector(selectCounter, (state) => state.count)` — sirf number `0`
- **Memoization** — agar `selectCounter` ka output same (same reference), project function **dobara nahi chalta** → cached result
- **Component `selectCount` use kare** (sirf number), `selectCounter` nahi — shape se independent, `loading` badle pe re-render nahi

### Store — library ki service
- `inject(Store)` — wahi pattern jo `inject(JobService)`
- Store ka **state ek object** hai — har feature apna **slice**
```ts
provideStore({ counter: counterReducer })  // Store: { counter: { count: 0 } }
```

### ⭐ Poora flow (ek click mein)
```
Component: dispatch(increment())          ← action bheja
  → Store: reducer ko diya
  → Reducer: { ...state, count: state.count + 1 }  ← nayi state
  → Store: state save
  → Selector: state badla, signal update
  → Component: template re-render → 1
```

**Ek disha:** Action → Reducer → State → Selector → Component. **Component kabhi state directly nahi badalta.**

### Effect — side effects ka ghar
- Reducer pure hai — HTTP **nahi** kar sakta
- Effect = action sunta, HTTP karta, naya action dispatch
- `actions$.pipe(ofType(loadJobs), switchMap(() => http.get(...).pipe(map(jobs => jobsLoaded({ jobs })))))`
- Do actions: `loadJobs` (shuru — reducer `loading: true`), `jobsLoaded` (khatam — reducer `jobs` set + `loading: false`)

### Service+signals vs NgRx
| | Service + signals | NgRx |
|---|---|---|
| State | Service signals | Store |
| Badalna | `_jobs.update()` — koi bhi | Sirf action → reducer |
| Side effects | Service method | Effect |
| Debug | console.log | DevTools time-travel |
| Chhota app | ✅ Perfect | Overkill |
| Bada app | Mushkil | ✅ Standard |

**Interview Q:** *"Why NgRx?"* → *"Complex shared state across features, strict mutation rules, time-travel debugging."*
**"Why not?"** → *"Boilerplate. For small apps, service + signals is simpler."*

### Interview one-liner (memorize)
> "Data flows in one direction: component dispatches an action describing what happened, the reducer computes a new state as a pure function, selectors derive memoized slices of state, and signals deliver it back. Side effects live in Effects — reducers stay pure."


## Day 15 — Angular Material

### Material kya hai
> **Google ke Material Design ka Angular implementation. Pre-built, styled, accessible components — apna CSS likhne ki zaroorat nahi.**

- **`mat-` prefix** — Material components/directives
- **Faayda:** consistent styling, accessibility (keyboard, screen reader), ripple, focus ring — sab ready
- **Theme centralized** — ek theme poori app pe

### Install — `ng add @angular/material`
- Package install + **theme choose** + **animations** (`provideAnimationsAsync()`) + **typography** + fonts link — sab ek command mein
- **Prompts:** theme choose karo (Azure/Blue etc.), typography **Yes**, animations **Yes**, browser polyfill **No**

### Components jo use kiye
| Component | Kaam |
|---|---|
| **`<mat-card>`** | Material card — border, padding, shadow |
| **`<mat-card-content>`** | Card ka content area |
| **`mat-button`** | Plain button pe Material style (text button) |
| **`mat-stroked-button`** | Border wala button |
| **`mat-flat-button`** | Solid background button (primary action) |
| **`<mat-form-field>`** | Input wrapper — label, underline, error |
| **`<mat-label>`** | Input ka label — form-field ke andar |
| **`<input matInput>`** | Normal input + Material style |
| **`<mat-error>`** | Error message — **automatic dikhta** |

### Imports — module-wise
```ts
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
```
Component ke `imports: []` mein add karo — Day 2 ka rule, wahi.

### ⭐ `mat-error` — automatic
- **`mat-error` khud check karta** — control **invalid + touched** ho → error dikhta
- **Getters (`companyInvalid` etc.) ki zaroorat nahi** — manual `@if` hatado
- **Interview Q:** *"How do you show validation errors in Material?"* → **"`mat-error` inside `mat-form-field` — it automatically displays when the control is invalid and touched."**

### Theme kya karta hai
- **Poori app ka color scheme** — primary, accent, warn
- **Ek jagah change** → sab components update
- **Interview Q:** *"How do you change the app's color?"* → **"Angular Material theming — one theme definition applies to all components. Centralized."**

### Animations — `provideAnimationsAsync()`
- `ng add @angular/material` **automatically add karta** `app.config.ts` mein
- Material components (ripple, expansion, transitions) ke liye zaroori
- **Bina iske** — Material components kaam karte, par animations nahi (ripple nahi)

### Manual CSS — kya hatao, kya rakho
- **Hatao:** card ka background/border/padding (`mat-card` handle karta), form input ke manual styles (`mat-form-field` handle karta)
- **Rakho:** custom status colors, `.job-list` grid, `.add-form` layout — jo Material cover nahi karta

### Interview one-liner (memorize)
> "Angular Material is Google's Material Design implementation for Angular. It provides pre-built, accessible, themeable components — buttons, form fields, cards. I use `mat-form-field` + `matInput` for forms; `mat-error` automatically shows errors when the control is invalid and touched, so no manual getters are needed. Theming is centralized — one theme applies to all components."




## Day 16 — Unit Tests (Jasmine + TestBed)

### Kyun tests
- **Automated check** — "yeh input do, yeh output aana chahiye"
- Ek baar likho, har baar chalao (seconds mein)
- Bug pakadta hai — *"expected 'interview', got 'applied'"*

### Jasmine — 3 building blocks
| Function | Kaam |
|---|---|
| **`describe(name, fn)`** | **Test group** — ek feature ke saare tests (chapter) |
| **`it(name, fn)`** | **Ek test** — ek cheez check (sawaal) |
| **`expect(value).toBe(expected)`** | **Check** — value expected hai kya (jawab) |

```ts
expect(getNextStatus('applied')).toBe('interview');
// pass → ✅ | fail → error "expected X, got Y"
```

### Arrange → Act → Assert (test pattern)
```ts
it('should move applied to interview', () => {
  // Arrange — setup
  service['_jobs'].set([{ id: 1, ..., status: 'applied' }]);
  // Act — karo
  service.updateStatus(1);
  // Assert — check
  expect(service.jobs()[0].status).toBe('interview');
});
```

### TestBed — test ka mini-app
```ts
TestBed.configureTestingModule({
  providers: [JobService, provideHttpClient(), provideHttpClientTesting()],
});
service = TestBed.inject(JobService);
```
- **`configureTestingModule`** — module setup (test ke liye)
- **`TestBed.inject(JobService)`** — service ka instance
- **`provideHttpClientTesting()`** — mock HTTP (real request nahi jaati)

### Component test — `fixture`
```ts
const fixture = TestBed.createComponent(JobCard);       // instance + DOM
fixture.componentRef.setInput('job', { ... });           // input set
fixture.detectChanges();                                 // render trigger
const el = fixture.nativeElement as HTMLElement;         // rendered DOM
expect(el.textContent).toContain('XYZ');                 // check
```
- **`createComponent`** — component ka fixture (wrapper)
- **`setInput`** — input manually set (parent template ka kaam)
- **`detectChanges()`** — *"template render karo"* — **bina iske DOM khaali**
- **`nativeElement`** — rendered HTML

### ⭐ Trap — `No provider for ActivatedRoute`
- JobCard template mein `routerLink` hai → `RouterLink` directive ko `ActivatedRoute` chahiye
- Test module mein Router nahi → error
- **Fix:** `providers: [provideRouter([])]` — khaali routes, bas provider ho

**Interview Q:** *"Test fails with 'No provider for X' — what do you do?"*
→ **"Any provider the component/template depends on must be registered in TestBed providers. For routerLink, `provideRouter([])`."**

### Test runner
- `ng test` — watch mode (file change pe re-run)
- `ng test --watch=false` — single run (CI style)
- Angular 22: **Vitest** (headless, terminal output) — `Test Files X passed, Tests Y passed`

### Auto-generated specs — delete karna theek hai
- `ng g component/service/guard` → `.spec.ts` bhi banata — **default boilerplate**
- Yeh `should create` test karte — **providers missing** → fail
- **Real projects mein** — fix (providers add) ya delete. Dono common.
- **Value nahi** — humne apne meaningful tests likhe (logic + rendering)

### Interview one-liner (memorize)
> "I use Jasmine with Angular's TestBed. `describe` groups, `it` defines one test, `expect` asserts. TestBed provides a mini-app — `configureTestingModule` registers dependencies, `inject` gets services. For components, `createComponent` returns a fixture; I set inputs with `setInput`, call `detectChanges` to render, and assert against `nativeElement`. Tests follow Arrange-Act-Assert."


## Day 17 — Kanban Board (CDK Drag-Drop)

### Kanban kya hai
- Jobs ko unke **status ke columns** mein baantna — 4 columns: Applied / Interview / Offer / Rejected
- **Drag-drop** — card ko column se column mein kheencho → status badal jata hai
- **Rule:** card ka status **column ke status ke barabar** ho jata hai (column nahi badalta — card badalta hai)

### Grid → Kanban (replace, convert nahi)
- `jobs-page.html` se `<section class="job-list">` **hataya** — poora `@for` grid block
- Uski jagah `<app-kanban [jobs]="filteredJobs" ... />` lagaya
- `jobs-page.css` se `.job-list` grid block **delete**
- **JobCard wahi reuse** — Kanban ke andar `@for` se render hota (per column)
- **Search** — `filteredJobs` Kanban ko jaata, Kanban columns mein baant deta

### CDK — 3 pieces
| Piece | Kya | Desi |
|---|---|---|
| **`cdkDropListGroup`** | Board — saare columns jodta | Board |
| **`cdkDropList`** | Ek drop zone (column) | Tray |
| **`cdkDrag`** | Ek draggable item (card) | Kaagaz |

**Bina `cdkDropListGroup`** — ek column se doosre mein drag nahi ho paata.

### ⭐ Do data points — drop pe `onDrop` ko chahiye
| Kya chahiye | Kahan se | Kaise set |
|---|---|---|
| **Kaunsa job?** | `event.item.data` | `[cdkDragData]="job.id"` — **card pe** |
| **Kaunsa column?** | `event.container.data` | `[cdkDropListData]="column.status"` — **column pe** |

- **`cdkDragData`** = *"main kaun hoon?"* — kaagaz pe id
- **`cdkDropListData`** = *"main kaunsa dabba hoon?"* — tray pe status
- **Bina in dono** — `event.item.data` / `event.container.data` undefined → kuch nahi hota

### `onDrop` logic
```ts
onDrop(event: CdkDragDrop<JobStatus>) {
  if (event.previousContainer === event.container) return;   // same column → kuch nahi
  const jobId = event.item.data as number;
  const newStatus = event.container.data;
  this.drop.emit({ id: jobId, status: newStatus });
}
```
- **Same column drop** → return (status wahi hai)
- **Alag column** → `drop.emit` → parent `setStatus(id, status)`

### Kanban component — input/output
```ts
jobs = input.required<Job[]>();
statusChange = output<number>();                    // JobCard click — bubble up
drop = output<{ id: number; status: JobStatus }>(); // drag-drop
```
- **JobCard ka `statusChange`** — Kanban sunta → **apna `statusChange` emit** → parent ko **bubble**
- **`drop`** — naya — drag-drop pe parent ko batao

### `imports` array — critical
```ts
imports: [CdkDrag, CdkDropList, CdkDropListGroup, JobCard]
```
**Ek bhi miss** → *"Argument of type 'Event' is not assignable to parameter of type 'CdkDragDrop'"* — Angular directive ko DOM event samajhta.

### CDK automatic CSS classes (interview Q)
CDK **khud** classes add karta — **CSS se style** karo (JS nahi):
| Class | Kab | Kya |
|---|---|---|
| **`.cdk-drag-preview`** | Drag ho raha | Elevated shadow |
| **`.cdk-drag-placeholder`** | Original jagah pe ghost | Opacity 0.3 |
| **`.cdk-drag-animating`** | Drop ke baad | Smooth transition |

**Interview Q:** *"How does CDK handle drag animation?"* → **"CDK adds classes automatically during drag phases — you style them in CSS. No JS for animations."**

### CSS — 4 columns
```css
.kanban { display: grid; grid-template-columns: repeat(4, minmax(220px, 1fr)); }
@media (max-width: 900px) { .kanban { grid-template-columns: repeat(2, 1fr); } }
```
- **`min-height: 300px`** column pe — khaali ho tab bhi drop zone dikhe

### Interview one-liner (memorize)
> "I built a Kanban board using Angular CDK drag-drop. Each status column is a `cdkDropList` with `[cdkDropListData]` set to the status. Cards use `cdkDrag` with `[cdkDragData]` as the job id. A `cdkDropListGroup` auto-connects columns. On drop, I read job id from `event.item.data` and target status from `event.container.data`, then call the service's `setStatus`. CDK adds animation classes automatically — styled in CSS."


## Day 18 — Persistence, Auth Interceptor, Deploy

### localStorage persistence
- `loadJobs()` — pehle localStorage check; data hai → use karo + `return` (HTTP skip); khaali → `jobs.json` fetch → `save()`
- Har mutation (`addJob`, `updateStatus`, `setStatus`, `deleteJob`) ke baad `save()`
- `save()` — `private`, `JSON.stringify(this._jobs())` → `localStorage.setItem`
- `JSON.stringify` (object → string), `JSON.parse` (string → object)
- **Trap:** `return` bhoolna → localStorage data ke baad HTTP fetch → stale data overwrite

### Auth interceptor
- `HttpInterceptorFn` — `req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })`
- `req` immutable — **hamesha clone**
- Register: `provideHttpClient(withInterceptors([authInterceptor, httpErrorInterceptor]))`
- Order: request pe auth pehle, response pe error pehle (reverse)
- Token from localStorage (mock) — production mein auth service se

### Delete feature — one-way flow
- `JobCard` — `deleteJob = output<number>()` + `(click)="deleteCard($event)"` + `event.stopPropagation()`
- Kanban — bubble up (`delete = output<number>()`)
- JobsPage — `confirm()` → `jobService.deleteJob(id)`
- Service — `filter((j) => j.id !== id)` + `save()`
- **stopPropagation** — warna card click se status bhi advance ho jata

### Deploy
- `netlify.toml` (root) — `command = "ng build"`, `publish = "dist/job-tracker/browser"`, SPA redirects
- Netlify → GitHub connect → auto-deploy on push
- README — live demo link + features
- **Cache:** `Ctrl+Shift+R` ya incognito

### Resume links
- GitHub: `github.com/Shaishav-Anand/job-tracker`
- Live: `https://jobtrackforall.netlify.app/`