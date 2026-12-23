import type { FieldDef } from "./types";

/**
 * Converts between stored content (typed arrays, records, nullable numbers) and the
 * flat string/boolean model that HTML form controls work with.
 */
type Obj = Record<string, unknown>;

export function toForm(fields: FieldDef[], data: Obj): Obj {
  const out: Obj = {};
  for (const f of fields) {
    const v = data?.[f.name];
    switch (f.type) {
      case "lines":
        out[f.name] = Array.isArray(v) ? v.join("\n") : "";
        break;
      case "record":
        out[f.name] = v && typeof v === "object"
          ? Object.entries(v as Obj).map(([k, x]) => `${k}=${x === true ? "yes" : x === false ? "no" : String(x)}`).join("\n")
          : "";
        break;
      case "number":
        out[f.name] = v == null ? "" : String(v);
        break;
      case "boolean":
        out[f.name] = Boolean(v);
        break;
      case "group":
        out[f.name] = toForm(f.fields, (v as Obj) ?? {});
        break;
      case "list":
        out[f.name] = Array.isArray(v) ? v.map((i) => toForm(f.fields, i as Obj)) : [];
        break;
      default:
        out[f.name] = v == null ? "" : String(v);
    }
  }
  return out;
}

export function fromForm(fields: FieldDef[], values: Obj): Obj {
  const out: Obj = {};
  for (const f of fields) {
    const v = values?.[f.name];
    switch (f.type) {
      case "lines":
        out[f.name] = String(v ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
        break;
      case "record": {
        const rec: Record<string, string | boolean> = {};
        for (const line of String(v ?? "").split("\n")) {
          const i = line.indexOf("=");
          if (i < 1) continue;
          const k = line.slice(0, i).trim();
          const x = line.slice(i + 1).trim();
          rec[k] = x.toLowerCase() === "yes" ? true : x.toLowerCase() === "no" ? false : x;
        }
        out[f.name] = rec;
        break;
      }
      case "number": {
        const s = String(v ?? "").trim();
        out[f.name] = s === "" ? null : Number(s);
        break;
      }
      case "boolean":
        out[f.name] = Boolean(v);
        break;
      case "group":
        out[f.name] = fromForm(f.fields, (v as Obj) ?? {});
        break;
      case "list":
        out[f.name] = Array.isArray(v) ? v.map((i) => fromForm(f.fields, i as Obj)) : [];
        break;
      default:
        out[f.name] = String(v ?? "").trim();
    }
  }
  return out;
}

/** Blank item for a list field, used by "Add" buttons. */
export function emptyItem(fields: FieldDef[]): Obj {
  return toForm(fields, {});
}
