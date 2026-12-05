"use client";

import { useState } from "react";
import { COLOR_NAMES, PALETTE } from "@/lib/colors";
import { ICON_NAMES, type Field } from "@/lib/resources";
import { ServiceIcon } from "../icons";
import { ImageField } from "./image-field";

export const inputCls =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 outline-none transition focus:border-violet focus:ring-4 focus:ring-violet/15";

export function FieldInput({
  field,
  value,
  values,
  categories = [],
}: {
  field: Field;
  value: unknown;
  values: Record<string, unknown>;
  categories?: { id: number; name: string }[];
}) {
  const v = value ?? "";
  const id = `f-${field.name}`;

  let control: React.ReactNode;
  switch (field.type) {
    case "textarea":
      control = <textarea id={id} name={field.name} defaultValue={String(v)} rows={4} required={field.required} placeholder={field.placeholder} className={inputCls} />;
      break;
    case "number":
      control = <input id={id} type="number" name={field.name} defaultValue={String(v || 0)} className={`${inputCls} max-w-32`} />;
      break;
    case "checkbox":
      control = (
        <label className="inline-flex cursor-pointer items-center gap-3">
          <input id={id} type="checkbox" name={field.name} defaultChecked={v === 1 || v === "1" || v === true} className="peer sr-only" />
          <span className="relative h-7 w-12 rounded-full bg-ink/15 transition peer-checked:bg-mint peer-focus-visible:ring-4 peer-focus-visible:ring-violet/30 after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
          <span className="text-sm text-muted">{field.help}</span>
        </label>
      );
      break;
    case "category":
      control = (
        <select id={id} name={field.name} defaultValue={String(v ?? "")} className={`${inputCls} max-w-xs`}>
          <option value="">No category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      );
      break;
    case "color":
      control = <ColorPicker name={field.name} defaultValue={String(v || "violet")} />;
      break;
    case "icon":
      control = <IconPicker name={field.name} defaultValue={String(v || "sparkle")} />;
      break;
    case "image":
      control = (
        <ImageField
          name={field.name}
          thumbName={field.thumbField}
          defaultValue={String(v)}
          defaultThumb={field.thumbField ? String(values[field.thumbField] ?? "") : undefined}
          required={field.required}
        />
      );
      break;
    default:
      control = (
        <input
          id={id}
          type={field.type === "url" ? "url" : "text"}
          name={field.name}
          defaultValue={String(v)}
          required={field.required}
          placeholder={field.placeholder}
          className={inputCls}
        />
      );
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-bold">
        {field.label}
        {field.required && <span className="text-tomato"> *</span>}
      </label>
      {control}
      {field.help && field.type !== "checkbox" && <p className="text-sm text-muted">{field.help}</p>}
    </div>
  );
}

function ColorPicker({ name, defaultValue }: { name: string; defaultValue: string }) {
  const [val, setVal] = useState(defaultValue);
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup">
      <input type="hidden" name={name} value={val} />
      {COLOR_NAMES.map((c) => (
        <button
          key={c}
          type="button"
          role="radio"
          aria-checked={val === c}
          aria-label={c}
          title={c}
          onClick={() => setVal(c)}
          className={`size-10 rounded-full border-4 transition ${val === c ? "scale-110 border-ink" : "border-white shadow"}`}
          style={{ background: PALETTE[c].bg }}
        />
      ))}
    </div>
  );
}

function IconPicker({ name, defaultValue }: { name: string; defaultValue: string }) {
  const [val, setVal] = useState(defaultValue);
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup">
      <input type="hidden" name={name} value={val} />
      {ICON_NAMES.map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={val === n}
          aria-label={n}
          title={n}
          onClick={() => setVal(n)}
          className={`grid size-11 place-items-center rounded-xl border-2 transition ${val === n ? "border-violet bg-violet text-white" : "border-ink/10 bg-white hover:border-ink/30"}`}
        >
          <ServiceIcon name={n} className="size-5" />
        </button>
      ))}
    </div>
  );
}
