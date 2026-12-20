import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createEvent, createSermon, setEventPublished, setSermonPublished, updatePrayerStatus, updateBookingStatus } from "@/app/admin/actions";

type Row = Record<string, any>;
const staffRoles = ["super_admin", "senior_pastor", "church_admin", "media_team", "communications_team", "ministry_leader"];
const managementRoles = ["super_admin", "senior_pastor", "church_admin"];

function dateLabel(value?: string) {
  if (!value) return "Date not set";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date not set" : new Intl.DateTimeFormat("en-KE", { dateStyle: "medium", timeStyle: "short" }).format(date);
}
function Section({ title, href, children }: { title: string; href?: string; children: React.ReactNode }) {
  return <section className="admin-panel"><div className="admin-panel-heading"><h2>{title}</h2>{href && <Link href={href}>View public page ↗</Link>}</div>{children}</section>;
}
function Empty({ children }: { children: React.ReactNode }) { return <p className="admin-empty">{children}</p>; }

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: profile } = await supabase.from("profiles").select("full_name,role").eq("id", user.id).maybeSingle();
  const role = profile?.role ?? "pending access";
  if (!staffRoles.includes(role)) return <main className="admin-shell"><section className="admin-card"><p className="eyebrow green">HCM INTERNATIONAL</p><h1>Access pending</h1><p>Your account is signed in, but it has not been assigned a church staff role. Please contact the church administrator.</p><form action="/auth/signout" method="post"><button className="admin-signout">Sign out</button></form></section></main>;

  const isManagement = managementRoles.includes(role);
  const canSeeContent = ["super_admin", "senior_pastor", "church_admin", "media_team", "communications_team", "ministry_leader"].includes(role);
  const [eventsRes, sermonsRes, prayersRes, bookingsRes, contactsRes, membersRes] = await Promise.all([
    canSeeContent ? supabase.from("events").select("id,title,starts_at,location,published").order("starts_at", { ascending: true }).limit(6) : Promise.resolve({ data: [], error: null }),
    canSeeContent ? supabase.from("sermons").select("id,title,speaker,scripture,published,created_at").order("created_at", { ascending: false }).limit(6) : Promise.resolve({ data: [], error: null }),
    isManagement ? supabase.from("prayer_requests").select("id,status,created_at,is_confidential").order("created_at", { ascending: false }).limit(6) : Promise.resolve({ data: [], error: null }),
    isManagement ? supabase.from("bookings").select("id,booking_type,name,status,requested_at").order("created_at", { ascending: false }).limit(6) : Promise.resolve({ data: [], error: null }),
    isManagement ? supabase.from("contact_messages").select("id,name,subject,created_at").order("created_at", { ascending: false }).limit(6) : Promise.resolve({ data: [], error: null }),
    isManagement ? supabase.from("profiles").select("id,full_name,role,created_at").order("created_at", { ascending: false }).limit(6) : Promise.resolve({ data: [], error: null }),
  ]);
  const events = (eventsRes.data ?? []) as Row[];
  const sermons = (sermonsRes.data ?? []) as Row[];
  const prayers = (prayersRes.data ?? []) as Row[];
  const bookings = (bookingsRes.data ?? []) as Row[];
  const contacts = (contactsRes.data ?? []) as Row[];
  const members = (membersRes.data ?? []) as Row[];
  const failed = [eventsRes, sermonsRes, prayersRes, bookingsRes, contactsRes, membersRes].some((r: any) => r.error);

  return <main className="admin-shell admin-shell-wide"><div className="admin-dashboard">
    <header className="admin-top"><div><Link href="/" className="login-brand">NAIROBI HAPPY CHURCH</Link><p className="eyebrow green">HCM INTERNATIONAL · ADMINISTRATION</p><h1>Church dashboard</h1><p>Welcome{profile?.full_name ? `, ${profile.full_name}` : ""}. Signed in as <strong>{role.replaceAll("_", " ")}</strong>.</p></div><div className="admin-top-actions"><Link href="/">Open website ↗</Link><form action="/auth/signout" method="post"><button className="admin-signout">Sign out</button></form></div></header>
    {failed && <p className="admin-notice">Some records could not be loaded with your current permissions. The sections below show only data your account can access.</p>}
    <div className="admin-stat-grid">
      <div className="admin-stat"><span>Upcoming / recent events</span><strong>{events.length}</strong></div>
      <div className="admin-stat"><span>Sermons listed</span><strong>{sermons.length}</strong></div>
      {isManagement && <><div className="admin-stat"><span>Prayer requests</span><strong>{prayers.length}</strong></div><div className="admin-stat"><span>Booking enquiries</span><strong>{bookings.length}</strong></div><div className="admin-stat"><span>Contact messages</span><strong>{contacts.length}</strong></div><div className="admin-stat"><span>Member profiles</span><strong>{members.length}</strong></div></>}
    </div>
    <div className="admin-section-grid">
      <Section title="Events" href="/events">{events.length ? <ul className="admin-record-list">{events.map(row=><li key={row.id}><div><strong>{row.title}</strong><span>{dateLabel(row.starts_at)}{row.location ? ` · ${row.location}` : ""}</span></div><div className="admin-record-controls"><em className={row.published ? "is-published" : ""}>{row.published ? "Published" : "Draft"}</em><form action={setEventPublished}><input type="hidden" name="id" value={row.id}/><input type="hidden" name="published" value={row.published ? "false" : "true"}/><button className="admin-mini-button">{row.published ? "Unpublish" : "Publish"}</button></form></div></li>)}</ul> : <Empty>No event records are available yet.</Empty>}<details className="admin-editor"><summary>Add an event</summary><form action={createEvent}><label>Event title<input name="title" required maxLength={150}/></label><label>Event date and time<input name="starts_at" type="datetime-local" required/></label><label>Location<input name="location" maxLength={180}/></label><label>URL slug <span>(optional)</span><input name="slug" maxLength={90}/></label><label>Description<textarea name="description" rows={3}/></label><label className="admin-check"><input type="checkbox" name="published"/> Publish immediately</label><button className="admin-save">Save event</button></form></details></Section>
      <Section title="Sermons & media" href="/sermons">{sermons.length ? <ul className="admin-record-list">{sermons.map(row=><li key={row.id}><div><strong>{row.title}</strong><span>{row.speaker || "Speaker not set"}{row.scripture ? ` · ${row.scripture}` : ""}</span></div><div className="admin-record-controls"><em className={row.published ? "is-published" : ""}>{row.published ? "Published" : "Draft"}</em><form action={setSermonPublished}><input type="hidden" name="id" value={row.id}/><input type="hidden" name="published" value={row.published ? "false" : "true"}/><button className="admin-mini-button">{row.published ? "Unpublish" : "Publish"}</button></form></div></li>)}</ul> : <Empty>No sermon records are available yet.</Empty>}<details className="admin-editor"><summary>Add a sermon</summary><form action={createSermon}><label>Sermon title<input name="title" required maxLength={180}/></label><label>Speaker<input name="speaker" maxLength={120}/></label><label>Scripture reference<input name="scripture" maxLength={120}/></label><label>YouTube URL<input name="youtube_url" type="url" placeholder="https://youtu.be/..."/></label><label>Summary<textarea name="summary" rows={3}/></label><label>PDF storage path <span>(upload integration pending)</span><input name="pdf_path"/></label><label>Audio storage path <span>(upload integration pending)</span><input name="audio_path"/></label><label className="admin-check"><input type="checkbox" name="published"/> Publish immediately</label><button className="admin-save">Save sermon</button></form></details></Section>
      {isManagement && <>
        <Section title="Prayer requests">{prayers.length ? <ul className="admin-record-list">{prayers.map(row=><li key={row.id}><div><strong>{row.is_confidential ? "Confidential prayer request" : "Prayer request"}</strong><span>{dateLabel(row.created_at)}</span></div><form action={updatePrayerStatus} className="admin-status-form"><input type="hidden" name="id" value={row.id}/><select name="status" defaultValue={row.status || "new"} aria-label="Prayer request status"><option value="new">New</option><option value="in_progress">In progress</option><option value="prayed_for">Prayed for</option><option value="closed">Closed</option></select><button className="admin-mini-button">Update</button></form></li>)}</ul> : <Empty>No prayer requests have been received yet.</Empty>}<p className="admin-private-note">Request details are intentionally not displayed in this overview.</p></Section>
        <Section title="Booking enquiries">{bookings.length ? <ul className="admin-record-list">{bookings.map(row=><li key={row.id}><div><strong>{row.booking_type === "church_hall" ? "Church hall" : "Pastor appointment"} · {row.name}</strong><span>{dateLabel(row.requested_at)}</span></div><form action={updateBookingStatus} className="admin-status-form"><input type="hidden" name="id" value={row.id}/><select name="status" defaultValue={row.status || "pending"} aria-label="Booking status"><option value="pending">Pending</option><option value="approved">Approved</option><option value="declined">Declined</option><option value="cancelled">Cancelled</option></select><button className="admin-mini-button">Update</button></form></li>)}</ul> : <Empty>No booking enquiries have been received yet.</Empty>}</Section>
        <Section title="Contact messages">{contacts.length ? <ul className="admin-record-list">{contacts.map(row=><li key={row.id}><div><strong>{row.subject || "General enquiry"}</strong><span>{row.name} · {dateLabel(row.created_at)}</span></div></li>)}</ul> : <Empty>No contact messages have been received yet.</Empty>}</Section>
        <Section title="Member profiles">{members.length ? <ul className="admin-record-list">{members.map(row=><li key={row.id}><div><strong>{row.full_name || "Name not provided"}</strong><span>{dateLabel(row.created_at)}</span></div><em>{String(row.role || "member").replaceAll("_", " ")}</em></li>)}</ul> : <Empty>No member profiles have been registered yet.</Empty>}</Section>
      </>}
    </div>
    <p className="admin-footnote">Staff access is role-restricted. Church management can update prayer and booking statuses; authorised content teams can add events and sermons and publish or unpublish them. Full editing, media uploads and member-role administration are still being developed.</p>
  </div></main>;
}
