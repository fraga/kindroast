"use client";
import { useState } from "react";
import ImageUploader from "./components/ImageUploader";
import RoastCard from "./components/RoastCard";
import Spinner from "./components/Spinner";

type Roast = { roast: string; id: string; createdAt: number; image: string };

export default function HomePage() {
  const [image, setImage] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<Roast[]>([]);
  const [error, setError] = useState<string>("");

  const process = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/roast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setHistory((h) => [{ ...data, image }, ...h].slice(0, 5));
    } catch (e:any) {
      setError(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => setImage("");

  return (
    <main className="mx-auto max-w-5xl p-6 sm:p-10 space-y-8">
      <section className="mx-auto max-w-3xl text-center space-y-2">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">Kind Roast</h1>
        <p className="text-slate-600 dark:text-slate-400">Upload one photo. Get a playful, kind roast. Nothing mean — ever.</p>
      </section>

      <section className="mx-auto grid gap-6 lg:grid-cols-[1fr,1fr] max-w-5xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-sm font-medium text-slate-700 dark:text-slate-300">Upload</h2>
          <ImageUploader onValid={setImage} />
          {error && (
            <div className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">{error}</div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-sm font-medium text-slate-700 dark:text-slate-300">Preview</h2>
          {image ? (
            <div className="flex flex-col gap-4">
              <img src={image} alt="preview" className="max-h-80 w-full rounded-lg object-cover ring-1 ring-slate-200 dark:ring-slate-800" />
              <div className="flex items-center gap-3">
                <button
                  onClick={process}
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-sky-600 px-4 py-2 text-white shadow-sm transition hover:bg-sky-700 disabled:opacity-50"
                >
                  {loading ? (<><Spinner /> Processing...</>) : "Process"}
                </button>
                <button onClick={reset} className="rounded-md border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">Clear</button>
              </div>
            </div>
          ) : (
            <div className="flex h-40 items-center justify-center rounded-lg bg-slate-50 text-slate-500 dark:bg-slate-800 dark:text-slate-300">No image selected</div>
          )}
        </div>
      </section>

      {history.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-slate-800 dark:text-slate-200">Recent Roasts</h2>
            <button onClick={() => setHistory([])} className="text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">Clear history</button>
          </div>
          <div className="grid gap-4">
            {history.map((r) => (
              <RoastCard key={r.id + r.createdAt} image={r.image} text={r.roast} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
