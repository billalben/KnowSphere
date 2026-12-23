/** Turns a single-word enum value such as "BEGINNER" into "Beginner". */
export function formatEnumLabel(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}
