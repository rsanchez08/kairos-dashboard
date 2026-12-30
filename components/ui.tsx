"use client";
export const input = "border rounded-lg px-3 py-2 text-sm bg-white outline-none w-full border-[#F5B83D]";
export const btn = "px-4 py-2 text-sm font-medium rounded-lg cursor-pointer bg-[#0F1C36] text-white";
export const link = "text-xs underline cursor-pointer text-[#B8841A]";

export function Panel({ title, children, open }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details className="bg-white rounded-xl shadow p-4" open={open}>
      <summary className="font-semibold cursor-pointer text-[#0F1C36]">{title}</summary>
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
