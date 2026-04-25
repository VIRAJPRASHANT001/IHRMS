// backend/src/utils/csv.js

function escapeCsv(value) {
  if (value === null || value === undefined) return "";
  const s = String(value);
  // Quote if contains comma, quote, or newline
  if (/[,"\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function toCsv(headers, rows) {
  const head = headers.map(escapeCsv).join(",");
  const body = rows
    .map((r) => headers.map((h) => escapeCsv(r[h])).join(","))
    .join("\n");
  return `${head}\n${body}\n`;
}

module.exports = { toCsv };
