import { describe, expect, it } from "vitest";
import { generateTeams } from "@/features/teams/generator";

const pool = (size: number, departments = 5) => Array.from({ length: size }, (_, index) => ({
  id: String(index).padStart(3, "0"), departmentId: "dept-" + index % departments,
}));

describe("team generator", () => {
  it.each([0, 3, 6, 7, 11])("does not create an invalid draft for %i candidates", (size) => {
    expect(generateTeams(pool(size), 5, "BALANCED", "sample")).toBeNull();
  });

  it.each([["BALANCED"], ["RANDOM"]] as const)("assigns 197 eligible candidates exactly once with %s", (mode) => {
    const teams = generateTeams(pool(197), 5, mode, "sample")!;
    expect(teams).toHaveLength(40);
    expect(teams.filter((team) => team.memberIds.length === 5)).toHaveLength(37);
    const ids = teams.flatMap((team) => team.memberIds).sort();
    expect(ids).toEqual(pool(197).map(({ id }) => id));
    expect(teams.every(({ captainId, memberIds }) => memberIds.includes(captainId))).toBe(true);
  });

  it("reproduces a seed regardless of API row order", () => {
    expect(generateTeams(pool(200), 5, "BALANCED", "order")).toEqual(
      generateTeams(pool(200).reverse(), 5, "BALANCED", "order"),
    );
  });

  it("balances five evenly represented departments across teams of five", () => {
    const teams = generateTeams(pool(20), 5, "BALANCED", "balance")!;
    expect(teams.every(({ repeatedDepartment }) => !repeatedDepartment)).toBe(true);
  });

  it("keeps a feasible roster when department repetition is unavoidable", () => {
    const teams = generateTeams(pool(12, 1), 4, "BALANCED", "one-department")!;
    expect(teams).toHaveLength(3);
    expect(teams.every(({ repeatedDepartment, memberIds }) => repeatedDepartment && memberIds.length === 4)).toBe(true);
  });
});
