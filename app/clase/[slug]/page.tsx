import { notFound } from "next/navigation";
import { requireClass } from "@/lib/auth";
import { getClassData } from "@/lib/data";
import { q } from "@/lib/db";
import { getGoogle } from "@/lib/calendar";
import Dashboard from "@/components/Dashboard";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = await requireClass(slug);
  const data = await getClassData(slug);
  if (!data) notFound();
  const google = await getGoogle();
  const classes = s.director ? await q<{ id: string; name: string }>("select id, name from classes order by orden") : [];
  return <Dashboard key={slug} data={data} director={s.director} classes={classes} google={google} />;
}
