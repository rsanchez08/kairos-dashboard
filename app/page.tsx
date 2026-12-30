import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth";

export default async function Page() {
  const s = await requireSession();
  redirect(s.director ? "/director" : `/clase/${s.classId}`);
}
