// Lucrările lungi (texturile mari) se fac pe bucăți, câteva milisecunde pe cadru, ca jocul să nu se oprească.
// O lucrare e un generator: face o bucată, cedează (`yield`), iar la final întoarce rezultatul.

export type Job<T> = Generator<unknown, T, unknown>;

/** Face o lucrare dintr-o dată (de exemplu în teste). */
export function finish<T>(job: Job<T>): T {
  let step = job.next();
  while (!step.done) step = job.next();
  return step.value;
}

interface Entry {
  key: string;
  priority: number;
  job: Job<unknown>;
  done: (value: unknown) => void;
}

/** Coada lucrărilor de fundal ale scenei: întâi cele cu prioritatea mai mică, apoi în ordinea cererii. */
export class JobQueue {
  private readonly entries: Entry[] = [];

  /** Adaugă o lucrare; una cu aceeași cheie, încă în coadă, nu se mai adaugă o dată. */
  add<T>(key: string, job: Job<T>, done: (value: T) => void, priority = 1) {
    if (this.entries.some((entry) => entry.key === key)) return;
    const entry = { key, priority, job, done: done as (value: unknown) => void };
    // O lucrare începută nu se întrerupe: cea nouă poate trece doar înaintea celor care încă așteaptă.
    let at = this.entries.length;
    while (at > 1 && this.entries[at - 1].priority > priority) at--;
    this.entries.splice(at, 0, entry);
  }

  /** Renunță la lucrările care nu mai folosesc nimănui (de exemplu ale unui sector părăsit). */
  drop(unwanted: (key: string) => boolean) {
    for (let i = this.entries.length - 1; i >= 0; i--) if (unwanted(this.entries[i].key)) this.entries.splice(i, 1);
  }

  has(key: string) {
    return this.entries.some((entry) => entry.key === key);
  }

  /** Lucrează cel mult `budgetMs` milisecunde (cel puțin un pas, dacă e ceva de făcut). */
  run(budgetMs: number) {
    const end = performance.now() + budgetMs;
    while (this.entries.length > 0) {
      const entry = this.entries[0];
      const step = entry.job.next();
      if (step.done) {
        this.entries.shift();
        entry.done(step.value);
      }
      if (performance.now() >= end) return;
    }
  }

  clear() {
    this.entries.length = 0;
  }
}
