export type TeamCandidate = { id: string; departmentId: string };
export type TeamMethod = "BALANCED" | "RANDOM";

type Bucket = {
  size: number;
  members: TeamCandidate[];
  departments: Map<string, number>;
  tieOrder: number;
};

const compareId = (left: string, right: string) => left < right ? -1 : left > right ? 1 : 0;

function seededNumber(seed: string) {
  let state = 2166136261;
  for (const character of seed) state = Math.imul(state ^ character.codePointAt(0)!, 16777619);
  state = state || 1;
  // Reproducible ordering for drafts. This seed is never a credential.
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const other = Math.floor(random() * (i + 1));
    [result[i], result[other]] = [result[other], result[i]];
  }
  return result;
}

function rankBucket(left: Bucket, right: Bucket, departmentId: string) {
  const balance = (left.departments.get(departmentId) ?? 0) - (right.departments.get(departmentId) ?? 0);
  if (balance) return balance;
  const fill = left.members.length * right.size - right.members.length * left.size;
  return fill || left.tieOrder - right.tieOrder;
}

export function generateTeams(pool: readonly TeamCandidate[], maxSize: 4 | 5, method: TeamMethod, seed: string) {
  const count = Math.ceil(pool.length / maxSize);
  const minimum = Math.floor(pool.length / count);
  if (!count || minimum < 4) return null;

  const random = seededNumber(seed);
  const ordered = [...pool].sort((left, right) => compareId(left.id, right.id));
  const tieOrders = shuffle(Array.from({ length: count }, (_, index) => index), random);
  const buckets: Bucket[] = tieOrders.map((tieOrder, index) => ({
    size: minimum + Number(index < pool.length % count), members: [], departments: new Map(), tieOrder,
  }));

  if (method === "RANDOM") {
    const shuffled = shuffle(ordered, random);
    let offset = 0;
    for (const bucket of buckets) {
      bucket.members = shuffled.slice(offset, offset + bucket.size);
      offset += bucket.size;
    }
  } else {
    const departments = new Map<string, TeamCandidate[]>();
    for (const member of ordered) {
      const group = departments.get(member.departmentId) ?? [];
      group.push(member);
      departments.set(member.departmentId, group);
    }
    const groups = [...departments.entries()].sort(([leftId, left], [rightId, right]) =>
      right.length - left.length || compareId(leftId, rightId));
    for (const [departmentId, group] of groups) {
      for (const member of shuffle(group, random)) {
        const target = buckets.reduce<Bucket | undefined>((best, bucket) =>
          bucket.members.length < bucket.size && (!best || rankBucket(bucket, best, departmentId) < 0) ? bucket : best,
        undefined);
        if (!target) throw new Error("Target ukuran tim tidak tersedia.");
        target.members.push(member);
        target.departments.set(departmentId, (target.departments.get(departmentId) ?? 0) + 1);
      }
    }
  }

  return buckets.map(({ members }, index) => ({
    name: "Tim " + String(index + 1).padStart(2, "0"),
    captainId: members[0].id,
    memberIds: members.map(({ id }) => id),
    repeatedDepartment: new Set(members.map(({ departmentId }) => departmentId)).size < members.length,
  }));
}
