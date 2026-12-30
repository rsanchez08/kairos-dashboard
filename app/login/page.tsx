import { q } from "@/lib/db";
import LoginForm from "@/components/LoginForm";

export const dynamic = "force-dynamic";

export default async function Page() {
  const classes = await q<{ id: string; name: string; ages: string }>("select id, name, ages from classes order by orden");
  return <LoginForm classes={classes} />;
}
