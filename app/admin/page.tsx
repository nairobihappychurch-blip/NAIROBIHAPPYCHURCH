import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: profile } = await supabase.from("profiles").select("full_name,role").eq("id",user.id).maybeSingle();
  const role = profile?.role ?? "pending access";
  const staff = ["super_admin","senior_pastor","church_admin","media_team","communications_team","ministry_leader"].includes(role);
  if (!staff) return <main className="admin-shell"><section className="admin-card"><h1>Access pending</h1><p>Your account is signed in, but it has not been assigned a church staff role. Please contact the church administrator.</p></section></main>;
  return <main className="admin-shell"><section className="admin-card"><p className="eyebrow green">HCM INTERNATIONAL</p><h1>Church administration</h1><p>Welcome{profile?.full_name ? `, ${profile.full_name}` : ""}. Your role: <strong>{role.replaceAll("_"," ")}</strong>.</p><div className="admin-grid">{["Events","Sermons & media","Prayer requests","Bookings","Members","Website content"].map(item=><div key={item} className="admin-tile"><strong>{item}</strong><span>Management module planned</span></div>)}</div><form action="/auth/signout" method="post"><button className="admin-signout">Sign out</button></form></section></main>;
}