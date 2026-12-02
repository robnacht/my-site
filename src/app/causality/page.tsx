import { ComingSoon } from "@/components/ComingSoon";
import { StratifiedComparison } from "@/components/causality/StratifiedComparison";
import { loadLatest } from "@/lib/causality-store";

export const metadata = { title: "Causality Audit" };

// Freshness contract: re-render on every request, so the grader never sees
// a cached copy from before your API answered.
export const dynamic = "force-dynamic";

const STRUCTURE_NAMES: Record<string, string> = {
  fork: "a fork (a common cause)",
  pipe: "a pipe (a mediator)",
  collider: "a collider (a common effect)",
  direct: "a direct effect (the third variable is a bystander)",
};

export default async function CausalityPage() {
  const latest = await loadLatest();

  // Until the first probe arrives, keep the honest placeholder.
  if (!latest) {
    return (
      <ComingSoon
        lane={4}
        title="Causality Audit"
        description="A service that tells forks from pipes from colliders, and knows when to stratify. Built after Lane 4."
      />
    );
  }

  const { probe, answer, summary } = latest;
  const ctx = probe.context;
  const structure = String(answer.structure);
  const outcome = String(ctx.yLabel).replace(/\s*\(\$\)/g, "");
  const asChoice = (text: string) => String(text).replace(/checkoutFlow/g, "checkout-flows");
  const choice = asChoice(String(ctx.xLabel));

  return (
    <main className="mx-auto max-w-3xl px-6 py-14">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent underline">
        Lane 4 · Live Causality Audit
      </p>
      <h1
        className="mt-3 text-4xl font-bold capitalize underline"
        style={{ lineHeight: 1.45 }}
      >
        {answer.causal
          ? `Changing ${choice} would change ${outcome}`
          : `Changing ${choice} would not change ${outcome}`}
      </h1>
      <p className="mt-4 max-w-prose text-muted">
        The auditor looks at the dataset and story, evaluates if there is any causal relationship
        shown in the data, and reports if the pattern is causal or coincidental.
      </p>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">The Latest Audit</h2>
        <p className="mt-2 max-w-prose text-muted">{asChoice(String(ctx.narrative))}</p>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">The Verdict</h2>
        <ul className="mt-3 space-y-1 text-lg">
          <li>
            Verdict:{" "}
            <strong data-causality="verdict" className="text-accent">
              {answer.causal ? "causal" : "not causal"}
            </strong>
          </li>
          <li>
            Structure:{" "}
            <strong data-causality="structure" className="text-accent">
              {structure}
            </strong>
            <span className="text-base text-muted"> ({STRUCTURE_NAMES[structure] ?? structure})</span>
          </li>
          <li>
            Stratified effect on {String(ctx.yLabel)}:{" "}
            <strong data-causality="stratified-effect" className="text-accent">
              {Number(answer.stratifiedEffect).toFixed(2)}
            </strong>
          </li>
          <li>
            Advice:{" "}
            <strong>{answer.advice === "stratify" ? `compare within each level of ${ctx.zLabel}` : `do not split the data by ${ctx.zLabel}`}</strong>
          </li>
        </ul>
        <p className="mt-3 max-w-prose text-muted">{asChoice(String(answer.reasoning))}</p>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">The Evidence</h2>
        <StratifiedComparison
          summary={summary}
          x0={String(ctx.x0)}
          x1={String(ctx.x1)}
          yLabel={String(ctx.yLabel)}
        />
        <p className="mt-6 max-w-prose text-muted">
          The top row compares the two groups across the whole dataset. The rows below compare the corresponding groups
          within each level of the third variable. We can recall the story about &ldquo;Doc Dreamy &amp; Doc Duck&rdquo; when analyzing the third variable
          to conclude which row to trust. If the third variable acts as a collider (as in the Doc Dreamy case), it comes after the other variables and is their common effect.
          Since the two groups match in the top row, and a gap appears in lower rows after you split them on that collider, this would result in a false pattern and proves we 
          can trust the top row. 
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">The Causal Structure</h2>
        <img
          data-causality="dag"
          src={`/images/causality/${structure}.png`}
          alt={`DAG of ${STRUCTURE_NAMES[structure] ?? structure}: X is ${ctx.xLabel}, Z is ${ctx.zLabel}, Y is ${ctx.yLabel}.`}
          className="mx-auto mt-3 mb-6 block w-full max-w-md rounded-lg border border-line bg-white p-3"
        />
        <p className="mt-6 max-w-prose text-muted">
          This image shows the result of the audit. X is the variable that you can change, Y is the outcome, and Z represents the third
          variable. Causal relationships have an arrow connecting X to Y (either straight or through Z), and non-causal relationships miss this
          X to Y connection.
        </p>
        <p className="mt-3 max-w-prose text-muted">
          {answer.causal
            ? `Changing ${choice} changes ${ctx.yLabel}: an arrow runs from ${choice} to ${ctx.yLabel}, directly or through ${ctx.zLabel}.`
            : `The gap between the ${choice} groups does not come from an arrow from ${choice} to ${ctx.yLabel}. It comes from ${ctx.zLabel}.`}
        </p>
      </section>
    </main>
  );
}
