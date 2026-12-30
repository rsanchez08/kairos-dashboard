import Image from "next/image";

const corte = "border-t border-dashed border-[#c9cec9]";
const rotulo = "text-[9px] uppercase tracking-wider text-slate-500";

/** Gafete colgante de la pantalla de inicio. Solo decoración. */
export default function Gafete() {
  return (
    <div className="relative w-64 shrink-0 pt-10 md:pt-24">
      {/* cordones y ojal */}
      <div aria-hidden className="absolute top-0 left-1/2 h-14 md:h-28 w-0.5 origin-bottom -rotate-6 bg-[#1f2933]" />
      <div aria-hidden className="absolute top-0 left-1/2 h-14 md:h-28 w-0.5 origin-bottom rotate-6 bg-[#1f2933]" />
      <span aria-hidden className="absolute top-12 md:top-[6.5rem] left-1/2 z-10 size-5 -translate-x-1/2 rounded-full border-[5px] border-[#1f2933] bg-white" />
      <div className="rounded-2xl bg-[#f1f3f5] pt-2 text-[#12313a] shadow-[0_18px_40px_-20px_rgb(18_49_58/0.45)]">
        <div className="flex items-center justify-between px-4 pt-5 pb-3">
          <div>
            <p className="text-2xl font-extrabold leading-none">Jóvenes</p>
            <span className="mt-2 inline-block rounded-full border border-[#12313a] px-2 py-0.5 text-[10px] font-semibold">IBBA 2027</span>
          </div>
          <Image src="/logo-mano.png" alt="" width={52} height={52} priority />
        </div>
        <div className={`${corte} px-4 py-4`}>
          <div className="relative overflow-hidden rounded-md bg-[#10434f] px-4 py-8 text-center text-white">
            <div aria-hidden className="absolute top-0 right-0 size-9 rounded-bl-full bg-[#7dd3fc]" />
            <div aria-hidden className="absolute bottom-0 left-0 h-7 w-4 rounded-tr-full bg-[#2f7d5b]" />
            <div aria-hidden className="absolute bottom-0 left-4 h-7 w-5 rounded-t-full bg-[#14a098]" />
            <div aria-hidden className="absolute bottom-0 right-0 size-6 rounded-full bg-[#d5dfe4]" />
            <blockquote className="relative text-[15px] font-semibold leading-snug">
              «Y decía a todos: Si alguno quiere venir en pos de mí, niéguese a sí mismo, tome su cruz cada día, y sígame».
            </blockquote>
            <p className="relative mt-3 text-[11px] font-bold tracking-widest text-[#7dd3fc]">LUCAS 9:23 · RV1960</p>
          </div>
        </div>
        <div className={`${corte} grid grid-cols-3 divide-x divide-[#d5d9d5] px-2 py-3 text-center`}>
          {[["Clases", "7"], ["Edades", "11 +"], ["Año", "2027"]].map(([l, v]) => (
            <div key={l}><p className={rotulo}>{l}</p><p className="text-xs font-bold">{v}</p></div>
          ))}
        </div>
        <div className={`${corte} px-4 py-3`}>
          <div aria-hidden className="h-9 w-full bg-[repeating-linear-gradient(90deg,#12313a_0_2px,transparent_2px_4px,#12313a_4px_5px,transparent_5px_9px,#12313a_9px_12px,transparent_12px_14px)]" />
          <p className="mt-1 text-center font-mono text-[10px] tracking-[0.3em]">MJIBBA 2027</p>
        </div>
      </div>
    </div>
  );
}
