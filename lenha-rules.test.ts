import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// The game is one inline script; the wood rules live in a marked pure block.
const html = readFileSync("public/assentamento.html", "utf8");
const block = html.split("/*LENHA-RULES*/")[1]!.split("/*END-LENHA-RULES*/")[0]!;
const { LENHA, treeWood, carryPlan } = new Function(
  `${block};return {LENHA,treeWood,carryPlan};`,
)() as {
  LENHA: { cap: number };
  treeWood: (size: number) => number;
  carryPlan: (carry: number, kind: string | undefined, want: string, cap: number) => string;
};

describe("coleta de madeira", () => {
  it("leva 5 por viagem, igual à sucata", () => {
    expect(LENHA.cap).toBe(5);
    expect(carryPlan(4, "wood", "wood", LENHA.cap)).toBe("work");
    expect(carryPlan(5, "wood", "wood", LENHA.cap)).toBe("deliver");
  });

  it("entrega a carga antes de trocar de recurso", () => {
    expect(carryPlan(2, "scrap", "wood", LENHA.cap)).toBe("deliver");
    expect(carryPlan(1, "wood", "scrap", LENHA.cap)).toBe("deliver");
    expect(carryPlan(0, "scrap", "wood", LENHA.cap)).toBe("work");
  });

  it("árvore maior rende mais madeira", () => {
    expect(treeWood(1.3)).toBe(8);
    expect(treeWood(1.9)).toBe(11);
  });
});
