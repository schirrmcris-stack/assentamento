import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Water and power network rules (SimCity-style capacity vs demand), extracted from the game page.
type B = { id: number; t: string; done: boolean };
type Net = { cap: number; dem: number; use: number };
type Out = { pw: Net; wt: Net; st: Record<number, { w: boolean; p: boolean }> };

const html = readFileSync("public/assentamento.html", "utf8");
const block = /\/\*REDE-RULES\*\/([\s\S]*?)\/\*END-REDE-RULES\*\//.exec(html)?.[1] ?? "";
const { redeCalc } = new Function(`${block};return {REDE,redeCalc}`)() as {
  redeCalc: (list: B[]) => Out;
};
const b = (id: number, t: string, done = true): B => ({ id, t, done });

describe("Rede de água e energia", () => {
  it("the HQ alone is supplied by its own base of 4 water and 4 power", () => {
    const r = redeCalc([b(1, "hq")]);
    expect(r.wt).toEqual({ cap: 4, dem: 2, use: 2 });
    expect(r.pw).toEqual({ cap: 4, dem: 2, use: 2 });
    expect(r.st[1]).toEqual({ w: true, p: true });
  });

  it("the newest building goes dry when water demand passes capacity", () => {
    const r = redeCalc([b(1, "hq"), b(2, "lodge"), b(3, "hor")]);
    expect(r.wt.dem).toBe(6);
    expect(r.wt.cap).toBe(4);
    expect(r.st[2]?.w).toBe(true);
    expect(r.st[3]?.w).toBe(false);
  });

  it("a generator adds 12 power and a powered pump adds 10 water", () => {
    const r = redeCalc([b(1, "hq"), b(2, "lodge"), b(3, "hor"), b(4, "ger"), b(5, "bomba")]);
    expect(r.pw.cap).toBe(16);
    expect(r.wt.cap).toBe(14);
    expect(r.st[3]).toEqual({ w: true, p: true });
  });

  it("a pump without power pumps nothing", () => {
    const r = redeCalc([b(1, "hq"), b(2, "lodge"), b(3, "bomba")]);
    expect(r.st[3]?.p).toBe(false);
    expect(r.wt.cap).toBe(4);
  });

  it("buildings under construction neither supply nor demand", () => {
    const r = redeCalc([b(1, "hq"), b(2, "ger", false), b(3, "trn", false)]);
    expect(r.pw).toEqual({ cap: 4, dem: 2, use: 2 });
    expect(r.st[3]).toBeUndefined();
  });
});
