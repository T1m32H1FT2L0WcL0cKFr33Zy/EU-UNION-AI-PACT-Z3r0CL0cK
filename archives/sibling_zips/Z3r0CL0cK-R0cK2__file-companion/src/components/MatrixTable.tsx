type Props = {
  caption: string;
  headers: string[];
  rows: string[][];
};

export function MatrixTable({ caption, headers, rows }: Props) {
  return (
    <div className="overflow-x-auto border border-border">
      <table className="w-full min-w-[640px] border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="bg-secondary">
            {headers.map((h) => (
              <th
                key={h}
                scope="col"
                className="border-b border-border px-4 py-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]} className="odd:bg-card/60">
              {row.map((cell, i) => (
                <td
                  key={i}
                  className={
                    "border-b border-border px-4 py-3 align-top " +
                    (i === 0 ? "text-foreground" : "text-foreground/80")
                  }
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
