import type { ReactNode } from "react";
import { HistoryChart } from "@/components/capstone/HistoryChart";
import { RecipeDag } from "@/components/capstone/RecipeDag";
import { OutcomeChart } from "@/components/capstone/OutcomeChart";
import { loadLatest } from "@/lib/capstone-store";
import { simulateAll } from "@/lib/capstone-simulate";
import type { Outcome } from "@/lib/capstone-helpers";

export const metadata = { title: "Capstone" };

// Fresh on every request, so the report matches the latest saved answer.
export const dynamic = "force-dynamic";

function Sentence({ children, capstone }: { children: ReactNode; capstone?: string }) {
  return (
    <p
      data-capstone={capstone}
      className="mt-3 rounded-md border border-dashed border-line bg-surface px-3 py-2 text-muted"
    >
      {children}
    </p>
  );
}

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="font-medium tabular-nums text-ink">{children}</dd>
    </div>
  );
}

function money(n: number): string {
  const rounded = Math.round(n);
  const body = Math.abs(rounded).toLocaleString("en-US");
  return rounded < 0 ? `-$${body}` : `$${body}`;
}

function in100(share: number): string {
  return `${Math.round(share * 100)} in 100`;
}

function savedAt(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  }).format(date);
}

function OutcomeNumbers({ outcome }: { outcome: Outcome }) {
  const rows = [
    ["Typical", money(outcome.typical)],
    ["Low", money(outcome.low)],
    ["High", money(outcome.high)],
    ["Falls short", in100(outcome.chanceShort)],
  ] as const;
  return (
    <dl className="mt-3 space-y-1 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-baseline justify-between gap-3">
          <dt className="text-muted">{label}</dt>
          <dd className="font-medium whitespace-nowrap tabular-nums text-ink">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default async function CapstonePage() {
  const latest = await loadLatest();
  const results = latest ? simulateAll(latest.probe) : null;

  if (!latest || !results) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-14">
        <h1 className="font-heading text-4xl font-bold">Capstone</h1>
        <Sentence>[Sentence: no saved decision yet.]</Sentence>
      </main>
    );
  }

  const { probe, answer } = latest;
  const chosen = answer.outcomes[answer.action];
  const params = probe.scenario.params;
  const other = probe.candidates.find((candidate) => candidate.id !== answer.action);

  return (
    <main className="mx-auto max-w-3xl px-6 py-14">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent underline">Lane 5</p>
      <h1 className="mt-3 font-heading text-4xl font-bold underline">Capstone</h1>

      <section className="mt-10">
        <h2 className="font-heading text-2xl font-bold">Recommendation</h2>
        <Sentence capstone="recommendation">Spend the extra money on search. A typical quarter brings in $4,089 on average. 
        Additionally, search only fails to pay for itself 4 times in 100, which satisfies the team's limit of 10 times in 100.</Sentence>
        <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
          <div>
            <dt className="text-sm text-muted">Option</dt>
            <dd className="font-medium text-ink" data-capstone="action">
              {answer.action}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Label</dt>
            <dd className="font-medium text-ink">
              {probe.candidates.find((candidate) => candidate.id === answer.action)?.label}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Reader</dt>
            <dd className="font-medium text-ink">{String(params.reader ?? "")}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Unit</dt>
            <dd className="font-medium text-ink">{String(params.unit ?? "")}</dd>
          </div>
          {chosen && (
            <>
              <div>
                <dt className="text-sm text-muted">Typical result</dt>
                <dd className="font-medium tabular-nums text-ink" data-capstone="typical-result">
                  {money(chosen.typical)}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Low</dt>
                <dd className="font-medium tabular-nums text-ink">{money(chosen.low)}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">High</dt>
                <dd className="font-medium tabular-nums text-ink">{money(chosen.high)}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Falls short</dt>
                <dd className="font-medium tabular-nums text-ink" data-capstone="chance-short">
                  {in100(chosen.chanceShort)}
                </dd>
              </div>
            </>
          )}
        </dl>
      </section>

      <section className="mt-10">
        <h2 className="font-heading text-2xl font-bold">Comparing Both Channels</h2>
        <Sentence>Although email's average & stronger quarters perform higher than search's, 
          email fails to pay for itself 16 times in 100. The revenue increase isn't worth the potential of having more 
          losing quarters than the team can afford. 


        </Sentence>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {probe.candidates.map((candidate) => {
            const outcome = answer.outcomes[candidate.id];
            if (!outcome) return null;
            return (
              <article key={candidate.id} className="rounded-lg border border-line bg-surface p-4">
                <h3 className="font-heading text-lg font-bold">{candidate.label}</h3>
                <p className="text-sm text-muted">{candidate.id}</p>
                <OutcomeNumbers outcome={outcome} />
              </article>
            );
          })}
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
          <Stat label="Choice ahead">{in100(answer.chanceActionBeatsOther)}</Stat>
          <Stat label="Other option">{other?.label ?? ""}</Stat>
          <Stat label="Short limit">{money(probe.limit.atLeast)}</Stat>
          <Stat label="Allowed short">{in100(probe.limit.maxChance)}</Stat>
        </dl>
      </section>

      <section className="mt-10">
        <h2 className="font-heading text-2xl font-bold">Simulated quarters</h2>
        <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
          <Stat label="Runs">{Number(params.runs).toLocaleString("en-US")}</Stat>
          <Stat label="Period">{`${params.periodLength} ${params.periodUnit}`}</Stat>
          <Stat label="Period name">{String(params.periodName ?? "")}</Stat>
        </dl>
        <div className="mt-4">
          <OutcomeChart
            candidates={probe.candidates}
            results={results}
            atLeast={probe.limit.atLeast}
            unit={String(params.unit ?? "")}
          />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-heading text-2xl font-bold">Past weeks</h2>
        <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
          <Stat label="Extra budget">{money(Number(params.extraBudget))}</Stat>
          <Stat label="Weeks">{Number(params.periodLength)}</Stat>
          <Stat label="Rows">{probe.history.length}</Stat>
          <div className="col-span-2 sm:col-span-3">
            <dt className="text-sm text-muted">Saved</dt>
            <dd className="font-medium text-ink">{savedAt(latest.updated_at)}</dd>
          </div>
        </dl>
        <HistoryChart history={probe.history} />
      </section>

      <section className="mt-10">
        <h2 className="font-heading text-2xl font-bold">Recipe</h2>
        <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
          <Stat label="Nodes">{probe.dag.nodes.length}</Stat>
          <Stat label="Edges">{probe.dag.edges.length}</Stat>
          <Stat label="Quarter spend">{money(Number(params.periodLength) * Number(params.extraBudget))}</Stat>
        </dl>
        <RecipeDag
          nodes={probe.dag.nodes}
          edges={probe.dag.edges}
          periodLength={Number(params.periodLength)}
          extraBudget={Number(params.extraBudget)}
        />
      </section>

      <section className="mt-10" data-capstone="uncertainty">
        <h2 className="font-heading text-2xl font-bold">How Sure</h2>
        <Sentence> In 9 out of 10 quarters, search's net gain ranged from $185 to $7,969, while emails were between -$3,738 to $15,108 net gain.
          Within the same quarter, search outperforms email in 40 out of 100 times. Search has an average of $807.50 from the 
          four 'high-spend' weeks. Including another quarter of high spend weeks would change the average, and potentially move 
          the extra budget elsewhere, just running the simulation more would not affect results.
          
          </Sentence>
        {chosen && (
          <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
            <Stat label="Choice ahead">{in100(answer.chanceActionBeatsOther)}</Stat>
            <Stat label="Low">{money(chosen.low)}</Stat>
            <Stat label="High">{money(chosen.high)}</Stat>
            <Stat label="Falls short">{in100(chosen.chanceShort)}</Stat>
            <Stat label="Runs">{Number(params.runs).toLocaleString("en-US")}</Stat>
          </dl>
        )}
      </section>

      <section className="mt-10" data-capstone="uncertainty">
      <h2 className="font-heading text-2xl font-bold">What Would Change the Recommendation?</h2>
      <Sentence>The recommendation is based on the teams set floor of $0. If the team moved the floor lower, and accepted some
        losing quarters, email's may be considered good enough since it averages higher net gains than search. Another instance
        the recommendation may change is if additional quarters of high spend weeks were included within the data. If that data 
        proves that emails quarters are steadier and lose money in less than 10 out of 100 quarters, the recommendation would change
        to email. </Sentence>
    </section>
    </main>
  );
}
