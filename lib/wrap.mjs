// Breaks lines between words, at 80 columns at most. Output that is not a terminal has no columns and stays on one line.
export function wrap(text, columns = process.stdout.columns) {
  if (!columns) return `  ${text}`;
  const width = Math.max(Math.min(columns, 80) - 2, 1);
  return text.replace(new RegExp(`(\\S.{0,${width - 1}})(?:\\s+|$)`, "g"), "  $1\n").trimEnd();
}
