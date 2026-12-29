import { describe, expect, it } from "vitest";
import { modulePose, unionModules, unionSegment, unionStory } from "@/components/campaign/union-poses";

describe("Union Assembly poses", () => {
  it("clamps to the authored start and finish and preserves the final silhouette", () => {
    expect(unionSegment(-1)).toEqual({ next: 1, amount: 0 });
    expect(unionSegment(1.5)).toEqual({ next: unionStory.length - 1, amount: 1 });
    for (let i = 0; i < unionModules.length; i++) {
      expect(modulePose(unionStory.at(-2)!, i)).toEqual(modulePose(unionStory.at(-1)!, i));
    }
  });

  it("gives each of the four mission chapters its own lifted module", () => {
    for (const [index, center] of [.20, .36, .52, .68].entries()) {
      const beat = unionStory.find((frame) => frame.progress === center)!;
      const highest = unionModules.map((_, i) => modulePose(beat, i).z);
      expect(highest.indexOf(Math.max(...highest))).toBe(index);
    }
  });
});
