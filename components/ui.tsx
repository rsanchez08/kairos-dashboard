"use client";
export const input = "border rounded-lg px-3 py-2 text-sm bg-white outline-none w-full border-[#7dd3fc]";
export const btn = "px-5 py-2.5 text-sm font-semibold rounded-xl cursor-pointer bg-[#2f7d5b] text-white shadow-sm hover:bg-[#276a4d] active:scale-[.98] transition disabled:opacity-60";
export const link = "text-xs underline cursor-pointer text-[#0f766e]";

export function Panel({ title, children, open }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details className="bg-white rounded-xl shadow p-4" open={open}>
      <summary className="font-semibold cursor-pointer text-[#14505c]">{title}</summary>
      <div className="mt-3">{children}</div>
    </details>
  );
}
export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block text-xs text-slate-500 space-y-1"><span>{label}</span>{children}</label>;
}
export function Confirm({ onYes, children, text }: { onYes: () => void; children: React.ReactNode; text: string }) {
  return <button type="button" className={link} onClick={() => { if (window.confirm(text)) onYes(); }}>{children}</button>;
}
