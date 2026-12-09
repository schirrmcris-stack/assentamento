import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// The game is one HTML page; its Horta rules sit between two markers so they can be checked here.
type Step = { gt: number; food: number; water: number };
type Rules = {
  HORTA: Record<string, number>;
  hortaStep: (gt: number, dt: number, workers: number) => Step;
  hortaStage: (gt: number) => number;
};

const html = readFileSync("public/assentamento.html", "utf8");
const block = /\/\*HORTA-RULES\*\/([\s\S]*?)\/\*END-HORTA-RULES\*\//.exec(html)?.[1] ?? "";
const { HORTA, hortaStep, hortaStage } = new Function(
  `${block};return {HORTA,hortaStep,hortaStage}`,
)() as Rules;

describe("Horta", () => {
  it("costs 15 wood and 4 scrap and takes 12s to build", () => {
    expect(HORTA["wood"]).toBe(15);
    expect(HORTA["scrap"]).toBe(4);
    expect(HORTA["dur"]).toBe(12000);
  });

  it("holds at most 2 workers", () => {
    expect(HORTA["max"]).toBe(2);
  });

  it("produces nothing with nobody working", () => {
    expect(hortaStep(19990, 60, 0)).toEqual({ gt: 19990, food: 0, water: 0 });
  });

  it("gives +3 food and +2 water per worker every 20s", () => {
    expect(hortaStep(19950, 40, 1)).toEqual({ gt: 19990, food: 0, water: 0 });
    expect(hortaStep(19950, 50, 1)).toEqual({ gt: 0, food: 3, water: 2 });
    expect(hortaStep(19950, 50, 2)).toEqual({ gt: 0, food: 6, water: 4 });
  });

  it("shows sprouts, then medium, then mature plants within a cycle", () => {
    expect([0, 7000, 14000, 19999].map(hortaStage)).toEqual([0, 1, 2, 2]);
  });
});
