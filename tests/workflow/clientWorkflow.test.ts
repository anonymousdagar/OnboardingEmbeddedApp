import { describe, expect, it } from "vitest";
import { assertClientTransition, canTransitionClient } from "@/services/workflow/clientWorkflow";

describe("client workflow", () => {
  it("allows configured client transitions", () => {
    expect(canTransitionClient("DRAFT", "SUBMITTED")).toBe(true);
    expect(canTransitionClient("AGREEMENT_PENDING", "ORIENTATION_PENDING")).toBe(true);
  });

  it("rejects invalid client transitions", () => {
    expect(() => assertClientTransition("REJECTED", "ACTIVE")).toThrow("Invalid client workflow transition");
  });
});

