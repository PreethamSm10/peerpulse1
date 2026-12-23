import { describe, expect, it } from "vitest";
import { studentDisplayName } from "@/lib/student-display";

describe("Student display names", () => {
  it("uses Indian names for the original sample identities", () => {
    expect(studentDisplayName("00000000-0000-0000-0000-000000000001", "Demo Student")).toBe(
      "Aarav Sharma",
    );
    expect(studentDisplayName("00000000-0000-0000-0000-000000000002", "Demo Volunteer A")).toBe(
      "Ananya Rao",
    );
  });
  it("preserves the chosen name of a real account", () => {
    expect(studentDisplayName("89d04789-69ad-44e4-9e80-266f7f07b378", "Preetham")).toBe("Preetham");
  });
});
