export const firstDefined = (...values) =>
  values.find((value) => value !== undefined && value !== null && value !== "");

export function pickList(result, keys) {
  if (Array.isArray(result)) return result;
  for (const key of keys) {
    if (Array.isArray(result?.[key])) return result[key];
  }
  if (Array.isArray(result?.data)) return result.data;
  for (const key of keys) {
    if (Array.isArray(result?.data?.[key])) return result.data[key];
  }
  return [];
}

export function firstNonEmptyList(...values) {
  for (const value of values) {
    const list = toCleanStringList(value);
    if (list.length) return list;
  }
  return [];
}

function toISODateOnly(value) {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw) return "";
  const match = raw.match(/^\d{4}-\d{2}-\d{2}/);
  return match ? match[0] : "";
}

export function firstISODate(...values) {
  for (const value of values) {
    const iso = toISODateOnly(value);
    if (iso) return iso;
  }
  return "";
}

// Some list fields are stored as a JSON array string in the database.
export function parseJsonStringArray(value) {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw.startsWith("[") || !raw.endsWith("]")) return null;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Resolve the first populated field from `source` across `keys` into a
 * multi-line string (suitable for textarea defaults).
 */
export function extractMultilineFromSources(source, keys) {
  if (!source || typeof source !== "object") return "";
  for (const key of keys) {
    const value = source[key];
    if (Array.isArray(value) && value.length) return value.join("\n");
    if (typeof value === "string" && value.trim()) return value;
  }
  return "";
}

export function toCleanStringList(value) {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === "string") return item.trim();
        if (item && typeof item === "object") {
          return String(
            firstDefined(
              item.text,
              item.point,
              item.label,
              item.title,
              item.value,
              item.summary,
              item.description,
              item.detail,
              item.name,
              "",
            ) || "",
          ).trim();
        }
        return String(item ?? "").trim();
      })
      .filter(Boolean);
  }

  if (typeof value === "string") {
    const parsedArray = parseJsonStringArray(value);
    if (parsedArray) return toCleanStringList(parsedArray);

    return value
      .split(/\r?\n|[\u2022\u25CF\u25AA\u00B7]/)
      .map((line) =>
        line.replace(/^\s*(?:[-*\u2013\u2014]|\d+[.)])\s*/, "").trim(),
      )
      .filter(Boolean);
  }

  return [];
}

function coerceToText(value, depth = 0) {
  if (depth > 3) return "";
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean")
    return String(value);
  if (Array.isArray(value)) return toCleanStringList(value).join(" ");
  if (value && typeof value === "object") {
    const wrapped = firstDefined(
      value.text,
      value.value,
      value.label,
      value.message,
      value.content,
      value.point,
      value.title,
      value.name,
    );
    if (wrapped !== undefined) return coerceToText(wrapped, depth + 1);
  }
  return "";
}

export function extractStringFromSources(sources, aliases) {
  for (const source of sources) {
    if (!source || typeof source !== "object") continue;
    for (const alias of aliases) {
      const value = source[alias];
      if (value === undefined || value === null || value === "") continue;
      const text = coerceToText(value);
      if (text) return text;
    }
  }
  return "";
}

export function extractStringListFromSources(sources, aliases) {
  for (const source of sources) {
    if (!source || typeof source !== "object") continue;
    for (const alias of aliases) {
      const value = source[alias];
      if (value === undefined || value === null || value === "") continue;
      const list = toCleanStringList(value);
      if (list.length) return list;
    }
  }
  return [];
}
