export default function RoastCard({ image, text }:{ image:string; text:string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md grid gap-4 md:grid-cols-[220px,1fr] dark:border-slate-800 dark:bg-slate-900">
      <img src={image} alt="uploaded" className="h-52 w-52 object-cover rounded-lg ring-1 ring-slate-200 dark:ring-slate-800" />
      <p className="whitespace-pre-wrap text-[15px] leading-7 text-slate-800 dark:text-slate-200">{text}</p>
    </div>
  );
}
