type Prefix = "OA" | "FL" | "SW" | "PR" | "RG";
const maxCounts: Record<Prefix, number> = { OA: 5, FL: 5, SW: 0, PR: 3, RG: 2 };
const prefixPriority: Prefix[] = ["OA", "FL", "SW", "PR", "RG"];

export { maxCounts, prefixPriority };
export type { Prefix };
