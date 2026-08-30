import { describe, expect, it } from "vitest";
import { assertEmployeeTransition, canTransitionEmployee } from "@/services/workflow/employeeWorkflow";

describe("employee workflow", () => {
  it("allows configured forward transitions", () => {
    expect(canTransitionEmployee("DRAFT", "SUBMITTED")).toBe(true);
    expect(canTransitionEmployee("READY_FOR_FINAL_APPROVAL", "APPROVED")).toBe(true);
  });

  it("rejects invalid transitions", () => {
    expect(() => assertEmployeeTransition("REJECTED", "POLICY_PENDING")).toThrow("Invalid employee workflow transition");
  });
});

