import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Dashboard from "@/components/dashboard-v2";
export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: admin } = await supabase.from("admin_users").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!admin) return <main className="login"><div className="login-card"><h1>Access denied</h1><p className="muted">This account is not approved for the EngMoh admin dashboard.</p><form action="/auth/signout" method="post"><button className="btn">Sign out</button></form></div></main>;
  return <Dashboard email={user.email ?? ""} />;
}