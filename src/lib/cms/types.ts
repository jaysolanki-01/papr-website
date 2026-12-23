export type FieldBase = { name: string; label: string; help?: string; placeholder?: string };

export type FieldDef =
  | (FieldBase & { type: "text" | "textarea" | "url" | "number" | "boolean" | "lines" | "record" })
  | (FieldBase & { type: "select"; options: { value: string; label: string }[] })
  | (FieldBase & { type: "group"; fields: FieldDef[] })
  | (FieldBase & { type: "list"; itemLabel: string; fields: FieldDef[] });
