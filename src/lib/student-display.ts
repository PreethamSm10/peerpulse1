// Display aliases apply only to the original sample identities, never real accounts.
const SAMPLE_NAMES: Record<string, string> = {
  "00000000-0000-0000-0000-000000000001": "Aarav Sharma",
  "00000000-0000-0000-0000-000000000002": "Ananya Rao",
  "00000000-0000-0000-0000-000000000003": "Rohan Patel",
  "00000000-0000-0000-0000-000000000004": "Meera Nair",
  "00000000-0000-0000-0000-000000000005": "Kavya Iyer",
};

export function studentDisplayName(id: string, name: string): string {
  return SAMPLE_NAMES[id] ?? name;
}
