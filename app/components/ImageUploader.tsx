"use client";
import { useRef, useState, useCallback } from "react";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED = ["image/png", "image/jpeg", "image/webp"];

export default function ImageUploader({ onValid }: { onValid: (dataUrl: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>("");
  const [drag, setDrag] = useState(false);

  const handleFile = useCallback((file: File | undefined) => {
    if (!file) return;
    setError("");
    if (!ALLOWED.includes(file.type)) {
      setError("Only PNG, JPEG, or WebP allowed.");
      inputRef.current && (inputRef.current.value = "");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("File exceeds 5 MB limit.");
      inputRef.current && (inputRef.current.value = "");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => onValid(String(reader.result));
    reader.readAsDataURL(file);
  }, [onValid]);

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFile(e.target.files?.[0]);
  };

  const onDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDrag(false);
    const file = e.dataTransfer.files?.[0];
    handleFile(file);
  };

  return (
    <div className="space-y-2">
      <label
        htmlFor="file-input"
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}
        className={`relative block cursor-pointer rounded-lg border border-dashed p-8 text-center transition ${drag ? "border-sky-500 bg-sky-50/60 dark:bg-sky-900/20" : "border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600"}`}
      >
        <div className="mx-auto mb-3 h-12 w-12 rounded-full bg-slate-100 ring-1 ring-inset ring-slate-200 flex items-center justify-center dark:bg-slate-800 dark:ring-slate-700">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" strokeWidth="1.5" stroke="currentColor" className="h-6 w-6 text-slate-500 dark:text-slate-300">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V3.75m0 0L7.5 8.25M12 3.75l4.5 4.5M6.75 12a6.75 6.75 0 1013.5 0 6.75 6.75 0 00-13.5 0z" />
          </svg>
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium">Drop an image here</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">or click to browse (PNG, JPG, WebP, ≤5 MB)</p>
        </div>
        <input
          id="file-input"
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={onChange}
          className="sr-only"
        />
      </label>
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          {error}
        </div>
      )}
    </div>
  );
}
