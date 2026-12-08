// "2026-12-15" or "2026-12-15T00:00:00.000Z" -> "15/12/2026"
export function formatDate(value) {
  if (!value) return "";
  const iso = String(value).slice(0, 10);
  const [y, m, d] = iso.split("-");
  return y && m && d ? `${d}/${m}/${y}` : String(value);
}
