/** Avatar initials from a name, falling back to the email address. */
export function getInitials(name: string, email = ""): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  const source = parts[0] ?? email.split("@")[0];
  return source.slice(0, 2).toUpperCase() || "?";
}
