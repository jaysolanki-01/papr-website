"use client";

import { useState, useTransition } from "react";
import { Controller, useFieldArray, useForm, type Control, type FieldValues, type UseFormRegister } from "react-hook-form";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { saveContent } from "@/lib/admin/actions-content";
import { emptyItem } from "@/lib/cms/codec";
import type { FieldDef } from "@/lib/cms/types";
import { Card, Label, Notice, inputCls } from "./ui";
import { MediaField } from "./media-field";

type Ctx = { control: Control<FieldValues>; register: UseFormRegister<FieldValues> };

function FieldInput({ f, path, ctx }: { f: FieldDef; path: string; ctx: Ctx }) {
  const id = path.replace(/\./g, "-");
  switch (f.type) {
    case "text":
      return <input id={id} className={inputCls} placeholder={f.placeholder} {...ctx.register(path)} />;
    case "url":
      return <Controller control={ctx.control} name={path} render={({ field }) => <MediaField id={id} value={String(field.value ?? "")} onChange={field.onChange} />} />;
    case "number":
      return <input id={id} type="number" min={0} step="any" className={inputCls} {...ctx.register(path)} />;
    case "textarea":
      return <textarea id={id} rows={3} className={inputCls} {...ctx.register(path)} />;
    case "lines":
      return <textarea id={id} rows={5} className={inputCls} {...ctx.register(path)} />;
    case "record":
      return <textarea id={id} rows={4} className={`${inputCls} font-mono`} spellCheck={false} {...ctx.register(path)} />;
    case "select":
      return (
        <select id={id} className={inputCls} {...ctx.register(path)}>
          {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      );
    case "boolean":
      return <input id={id} type="checkbox" className="size-5 accent-[#ED2830]" {...ctx.register(path)} />;
    default:
      return null;
  }
}

function Fields({ fields, prefix, ctx }: { fields: FieldDef[]; prefix: string; ctx: Ctx }) {
  return (
    <div className="space-y-4">
      {fields.map((f) => {
        const path = prefix ? `${prefix}.${f.name}` : f.name;
        if (f.type === "list") return <ListField key={path} f={f} path={path} ctx={ctx} />;
        if (f.type === "group")
          return (
            <fieldset key={path} className="rounded-lg border border-border p-4">
              <legend className="px-2 text-sm font-medium">{f.label}</legend>
              <Fields fields={f.fields} prefix={path} ctx={ctx} />
            </fieldset>
          );
        if (f.type === "boolean")
          return (
            <div key={path} className="flex items-center gap-3">
              <FieldInput f={f} path={path} ctx={ctx} />
              <Label htmlFor={path.replace(/\./g, "-")} help={f.help}>{f.label}</Label>
            </div>
          );
        return (
          <div key={path}>
            <Label htmlFor={path.replace(/\./g, "-")} help={f.help}>{f.label}</Label>
            <FieldInput f={f} path={path} ctx={ctx} />
          </div>
        );
      })}
    </div>
  );
}

function ListField({ f, path, ctx }: { f: Extract<FieldDef, { type: "list" }>; path: string; ctx: Ctx }) {
  const { fields, append, remove, move } = useFieldArray({ control: ctx.control, name: path });
  const btn = "grid size-9 place-items-center rounded-lg border border-border text-muted hover:text-white disabled:opacity-30";
  return (
    <div>
      <p className="mb-2 text-sm font-medium">{f.label}</p>
      <ul className="space-y-3">
        {fields.map((item, i) => (
          <li key={item.id} className="rounded-xl border border-border bg-black/40 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs text-muted">{f.itemLabel} {i + 1}</span>
              <span className="flex gap-1">
                <button type="button" aria-label={`Move ${f.itemLabel} ${i + 1} up`} disabled={i === 0} onClick={() => move(i, i - 1)} className={btn}><ArrowUp size={15} /></button>
                <button type="button" aria-label={`Move ${f.itemLabel} ${i + 1} down`} disabled={i === fields.length - 1} onClick={() => move(i, i + 1)} className={btn}><ArrowDown size={15} /></button>
                <button type="button" aria-label={`Remove ${f.itemLabel} ${i + 1}`} onClick={() => remove(i)} className={btn}><Trash2 size={15} /></button>
              </span>
            </div>
            <Fields fields={f.fields} prefix={`${path}.${i}`} ctx={ctx} />
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => append(emptyItem(f.fields))} className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm hover:bg-white/5">
        <Plus size={15} /> Add {f.itemLabel.toLowerCase()}
      </button>
    </div>
  );
}

export function ContentForm({ contentKey, fields, initial }: { contentKey: string; fields: FieldDef[]; initial: Record<string, unknown> }) {
  const form = useForm<FieldValues>({ defaultValues: initial });
  const [pending, start] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; error?: string } | null>(null);
  const ctx: Ctx = { control: form.control, register: form.register };

  return (
    <form
      onSubmit={form.handleSubmit((values) => {
        setResult(null);
        start(async () => setResult(await saveContent(contentKey, values)));
      })}
      className="space-y-6"
    >
      <Card><Fields fields={fields} prefix="" ctx={ctx} /></Card>
      <div className="sticky bottom-0 -mx-5 flex items-center gap-4 border-t border-border bg-black/90 px-5 py-4 backdrop-blur sm:-mx-8 sm:px-8">
        <button type="submit" disabled={pending} className="inline-flex min-h-10 items-center rounded-lg bg-accent-fill px-5 text-sm font-medium text-white hover:bg-[#C81F26] disabled:opacity-60">
          {pending ? "Saving…" : "Save changes"}
        </button>
        {result?.ok && <Notice tone="success">Saved. The website updates within moments.</Notice>}
        {result && !result.ok && <Notice tone="error">{result.error}</Notice>}
      </div>
    </form>
  );
}
