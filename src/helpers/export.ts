export function exportCsv(rows: Record<string, unknown>[], filename = 'report.csv') {
  if (!rows?.length) return;
  const keys = Array.from(
    rows.reduce((acc, r) => { Object.keys(r).forEach(k => acc.add(k)); return acc; }, new Set<string>()),
  );
  const csv = [
    keys.join(','),
    ...rows.map(r =>
      keys.map(k => {
        const v = r[k] === null || r[k] === undefined ? '' : String(r[k]);
        return `"${v.replace(/"/g, '""')}"`;
      }).join(','),
    ),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}
