import { q } from "@/lib/db";
import RegistroForm from "@/components/RegistroForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mis datos · Jóvenes IBBA" };

export default async function Page({ searchParams }: { searchParams: Promise<{ clase?: string }> }) {
  const { clase } = await searchParams;
  const classes = await q<{ id: string; name: string; ages: string }>("select id, name, ages from classes order by orden");
  return <RegistroForm classes={classes} clase={classes.find((c) => c.id === clase)?.id ?? ""} />;
}
