import "server-only";
import { randomBytes, scryptSync, timingSafeEqual, createHash } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { q } from "./db";

const COOKIE = "ibba_sesion";
const sha = (s: string) => createHash("sha256").update(s).digest("hex");

export function hashPassword(p: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(p, salt, 64).toString("hex")}`;
}
function verify(p: string, stored: string) {
  const [salt, hash] = stored.split(":");
  return timingSafeEqual(scryptSync(p, salt, 64), Buffer.from(hash, "hex"));
}

/** account = id de clase, o "director" */
export async function login(account: string, password: string): Promise<string | null> {
  const [{ n }] = await q<{ n: number }>(
    "select count(*)::int n from login_attempts where account=$1 and at > now() - interval '15 minutes'", [account]);
  if (n >= 8) return "Demasiados intentos. Probá de nuevo en 15 minutos.";

  let ok = false;
  if (account === "director") {
    const expected = process.env.DIRECTOR_PASSWORD;
    ok = !!expected && timingSafeEqual(Buffer.from(sha(password)), Buffer.from(sha(expected)));
  } else {
    const [c] = await q<{ password_hash: string | null }>("select password_hash from classes where id=$1", [account]);
    ok = !!c?.password_hash && verify(password, c.password_hash);
  }
  if (!ok) {
    await q("insert into login_attempts (account) values ($1)", [account]);
    return "Contraseña incorrecta.";
  }
  const token = randomBytes(32).toString("hex");
  await q("delete from sessions where expires_at < now()");
  await q("insert into sessions (token_hash, class_id, expires_at) values ($1,$2, now() + interval '30 days')",
    [sha(token), account === "director" ? null : account]);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30,
  });
  return null;
}

export async function logout() {
  const jar = await cookies();
  const t = jar.get(COOKIE)?.value;
  if (t) await q("delete from sessions where token_hash=$1", [sha(t)]);
  jar.delete(COOKIE);
}

export type Session = { classId: string | null; director: boolean };

export async function getSession(): Promise<Session | null> {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  const [s] = await q<{ class_id: string | null }>(
    "select class_id from sessions where token_hash=$1 and expires_at > now()", [sha(t)]);
  return s ? { classId: s.class_id, director: s.class_id === null } : null;
}

export async function requireSession() {
  return (await getSession()) ?? redirect("/login");
}
export async function requireClass(classId: string) {
  const s = await requireSession();
  if (!s.director && s.classId !== classId) redirect("/");
  return s;
}
export async function requireDirector() {
  const s = await requireSession();
  if (!s.director) redirect("/");
  return s;
}
