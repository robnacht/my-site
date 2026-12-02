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

  return (
    <main className="mx-auto max-w-3xl px-6 py-14">
      <OutcomeChart
        candidates={latest.probe.candidates}
        results={results}
        atLeast={latest.probe.limit.atLeast}
        unit={String(latest.probe.scenario.params.unit ?? "")}
      />
    </main>
  );
}
