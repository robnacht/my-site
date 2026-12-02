import { RUNS, draw, seededRandom, type CapstoneProbe } from "@/lib/capstone-helpers";

/**
 * Challenge 5: the simulation behind your decision service and your report.
 * Step 4 of the build guide ("Build Your Capstone", end of Lane 5 in the
 * course book) explains every line. Everything here is complete EXCEPT
 * simulateRun(), which is yours to write for the domain you chose.
 */

// TODO(yours): Step 4b of the build guide. Run the problem's recipe
// (probe.dag) once and return both options' results for that run, keyed by
// option id, for example { "shop-1": 4210, "shop-2": 4388 }.
//   - Draw every "once" node one time.
//   - Draw every "daily" or "weekly" node once per day or week of the period
//     (probe.scenario.params.periodLength), using the "once" value it is
//     centered on.
//   - Work out each "result" node as its `compute` text says.
// draw(probe, rand, id, center) does one draw for you.
export function simulateRun(probe: CapstoneProbe, rand: () => number): Record<string, number> | null {
  const steps = Number(probe.scenario.params.periodLength);
  const extraBudget = Number(probe.scenario.params.extraBudget);

  // Each channel's average extra revenue: drawn once per quarter, in recipe order.
  // Practice problems swap the channel names (search, email, social, events).
  const once: Record<string, number> = {};
  for (const n of probe.dag.nodes) {
    if (n.repeat !== "once") continue;
    const center = typeof n.draw?.mean === "string" ? once[n.draw.mean] : undefined;
    once[n.id] = draw(probe, rand, n.id, center);
  }

  // Every week: that channel's extra revenue varies around the average it points to.
  const totals: Record<string, number> = {};
  for (const n of probe.dag.nodes) {
    if (n.repeat === "weekly" || n.repeat === "daily") totals[n.id] = 0;
  }
  for (let i = 0; i < steps; i++) {
    for (const n of probe.dag.nodes) {
      if (n.repeat !== "weekly" && n.repeat !== "daily") continue;
      const center = typeof n.draw?.mean === "string" ? once[n.draw.mean] : undefined;
      totals[n.id] += draw(probe, rand, n.id, center);
    }
  }

  // Net gain = extra revenue over the quarter, minus the extra spending.
  const out: Record<string, number> = {};
  for (const n of probe.dag.nodes) {
    if (n.repeat !== "result" || !n.option) continue;
    let sum = 0;
    for (const [from, to] of probe.dag.edges) {
      if (to === n.id) sum += totals[from] ?? 0;
    }
    out[n.option] = sum - steps * extraBudget;
  }
  return out;
}

/**
 * Runs the recipe RUNS times and returns every option's list of results.
 * Seeded with the probe id, so the same problem always gives the same lists
 * (your report and your decide route see identical numbers).
 * Returns null until simulateRun() is written.
 */
export function simulateAll(probe: CapstoneProbe): Record<string, number[]> | null {
  const rand = seededRandom(probe.probeId);
  const results: Record<string, number[]> = {};
  for (const c of probe.candidates) results[c.id] = [];
  for (let i = 0; i < RUNS; i++) {
    const run = simulateRun(probe, rand);
    if (run === null) return null;
    for (const c of probe.candidates) {
      const v = run[c.id];
      if (typeof v !== "number" || !Number.isFinite(v)) {
        throw new Error(`simulateRun() gave no number for ${c.id} (Step 4b of the build guide)`);
      }
      results[c.id].push(v);
    }
  }
  return results;
}