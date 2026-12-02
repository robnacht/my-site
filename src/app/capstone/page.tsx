import { HistoryChart } from "@/components/capstone/HistoryChart";
import { RecipeDag } from "@/components/capstone/RecipeDag";
import { OutcomeChart } from "@/components/capstone/OutcomeChart";
import { loadLatest } from "@/lib/capstone-store";
import { simulateAll } from "@/lib/capstone-simulate";

export const metadata = { title: "Capstone" };

// Fresh on every request, so the report matches the latest saved answer.
export const dynamic = "force-dynamic";

export default async function CapstonePage() {
  const latest = await loadLatest();
  const results = latest ? simulateAll(latest.probe) : null;

  if (!latest || !results) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-14">
        <p className="text-muted">No saved decision yet.</p>
      </main>
    );
  }

  const chosen = latest.answer.outcomes[latest.answer.action];
  const typical = Math.round(chosen.typical).toLocaleString("en-US");
  const shortIn100 = Math.round(chosen.chanceShort * 100);

  return (
    <main className="mx-auto max-w-3xl px-6 py-14">
      <dl className="mb-6 flex flex-wrap justify-center gap-x-8 gap-y-1 text-sm text-muted">
        <div>
          <dt className="inline">Option </dt>
          <dd className="inline font-medium text-ink" data-capstone="action">
            {latest.answer.action}
          </dd>
        </div>
        <div>
          <dt className="inline">Typical result </dt>
          <dd className="inline font-medium tabular-nums text-ink" data-capstone="typical-result">
            ${typical}
          </dd>
        </div>
        <div>
          <dt className="inline">Falls short </dt>
          <dd className="inline font-medium tabular-nums text-ink" data-capstone="chance-short">
            {shortIn100} in 100
          </dd>
        </div>
      </dl>
      <OutcomeChart
        candidates={latest.probe.candidates}
        results={results}
        atLeast={latest.probe.limit.atLeast}
        unit={String(latest.probe.scenario.params.unit ?? "")}
      />
      <HistoryChart history={latest.probe.history} />
      <RecipeDag nodes={latest.probe.dag.nodes} edges={latest.probe.dag.edges} />
    </main>
  );
}
