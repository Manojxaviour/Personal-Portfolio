"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { uploadImage } from "@/app/admin/actions";

/** Resizes an image in the browser and returns it as a WebP file. */
async function toWebp(file: File, maxWidth: number, quality: number): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxWidth / bitmap.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", quality));
  if (!blob) throw new Error("Could not process this image.");
  return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" });
}

export function ImageField({
  name,
  thumbName,
  defaultValue,
  defaultThumb,
  required,
}: {
  name: string;
  thumbName?: string;
  defaultValue: string;
  defaultThumb?: string;
  required?: boolean;
}) {
  const [url, setUrl] = useState(defaultValue);
  const [thumb, setThumb] = useState(defaultThumb ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const fd = new FormData();
      if (file.type === "image/gif") {
        fd.set("file", file); // keep animation
      } else {
        fd.set("file", await toWebp(file, 1800, 0.82));
        if (thumbName) fd.set("thumb", await toWebp(file, 720, 0.76));
      }
      const res = await uploadImage(fd);
      if (res.error || !res.url) throw new Error(res.error ?? "Upload failed.");
      setUrl(res.url);
      setThumb(res.thumb ?? res.url);
    } catch (e) {
      setError((e as Error).message || "Upload failed.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div>
      <input type="hidden" name={name} value={url} />
      {thumbName && <input type="hidden" name={thumbName} value={thumb} />}
      <div className="flex flex-wrap items-start gap-4">
        <button
          type="button"
          onClick={() => input.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            onFile(e.dataTransfer.files[0]);
          }}
          className="group relative grid size-40 place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-ink/20 bg-paper transition hover:border-violet"
        >
          {url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumb || url} alt="" className="size-full object-contain" />
          ) : (
            <span className="flex flex-col items-center gap-1 px-3 text-center text-sm text-muted">
              <ImagePlus className="size-7" />
              Click or drop an image
            </span>
          )}
          {busy && (
            <span className="absolute inset-0 grid place-items-center bg-white/80">
              <Loader2 className="size-7 animate-spin text-violet" />
            </span>
          )}
        </button>
        <div className="flex flex-col gap-2 text-sm">
          <button
            type="button"
            onClick={() => input.current?.click()}
            className="rounded-full bg-ink px-4 py-2 font-semibold text-white hover:bg-violet"
            disabled={busy}
          >
            {url ? "Replace image" : "Upload image"}
          </button>
          {url && !required && (
            <button
              type="button"
              onClick={() => {
                setUrl("");
                setThumb("");
              }}
              className="inline-flex items-center gap-1 rounded-full px-4 py-2 font-semibold text-tomato hover:bg-tomato/10"
            >
              <Trash2 className="size-4" /> Remove
            </button>
          )}
          <p className="max-w-56 text-muted">Large photos are shrunk and converted to WebP automatically before upload.</p>
        </div>
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
      {error && <p className="mt-2 text-sm font-semibold text-tomato">{error}</p>}
    </div>
  );
}
