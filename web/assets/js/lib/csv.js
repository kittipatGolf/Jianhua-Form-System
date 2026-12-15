const escapeCell = (value) => {
  const text = value === null || value === undefined ? "" : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

export function toCsv(rows) {
  if (!rows.length) return "";
  const keys = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  return [keys, ...rows.map((row) => keys.map((key) => row[key]))].map((row) => row.map(escapeCell).join(",")).join("\r\n");
}

export function downloadUtf8Csv(filename, rows) {
  const blob = new Blob(["\uFEFF", toCsv(rows)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function flattenForCsv(value, prefix = "", output = {}) {
  if (Array.isArray(value)) {
    output[prefix] = value.map((item) => typeof item === "object" ? JSON.stringify(item) : item).join(" | ");
  } else if (value && typeof value === "object") {
    Object.entries(value).forEach(([key, child]) => flattenForCsv(child, prefix ? `${prefix}.${key}` : key, output));
  } else if (prefix) {
    output[prefix] = value ?? "";
  }
  return output;
}
