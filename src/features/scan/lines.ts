// The text read from a screenshot, one entry per line. Positions are optional: without them the
// lines are used as they come; with them, pieces on the same row are joined up first.

export type TextLine = {
  text: string;
  /** Position of the piece, from the top left of the picture. Any unit, as long as all use it. */
  x?: number;
  y?: number;
  height?: number;
};

type Placed = Required<TextLine>;

const isPlaced = (line: TextLine): line is Placed =>
  line.x !== undefined && line.y !== undefined && line.height !== undefined;

/** Rows from top to bottom, each read left to right, so "Total" and "£18.40" end up together. */
export function joinRows(lines: readonly TextLine[]): string[] {
  if (!lines.every(isPlaced)) return lines.map((line) => line.text);

  const middle = (line: Placed) => line.y + line.height / 2;
  const rows: Placed[][] = [];
  for (const line of [...lines].sort((a, b) => middle(a) - middle(b))) {
    const row = rows.at(-1);
    const near = row && Math.abs(middle(line) - middle(row[0])) < Math.min(line.height, row[0].height) / 2;
    if (row && near) row.push(line);
    else rows.push([line]);
  }
  return rows.map((row) =>
    row
      .sort((a, b) => a.x - b.x)
      .map((line) => line.text)
      .join("  "),
  );
}
