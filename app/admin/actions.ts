"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const allowedRoles = ["super_admin", "senior_pastor", "church_admin", "media_team", "communications_team", "ministry_leader"];

async function staffClient() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (!allowedRoles.includes(profile?.role ?? "")) throw new Error("You are not authorised to manage church content.");
  return supabase;
}
function field(data: FormData, name: string) { return String(data.get(name) ?? "").trim(); }
function slugify(value: string) { return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 90); }
function safeUrl(value: string) { if (!value) return null; try { const url = new URL(value); return ["https:", "http:"].includes(url.protocol) ? url.toString() : null; } catch { return null; } }

export async function createEvent(data: FormData) {
  const supabase = await staffClient();
  const title = field(data, "title");
  const startsAt = field(data, "starts_at");
  if (!title || !startsAt) throw new Error("Event title and date are required.");
  const eventDate = new Date(startsAt);
  if (Number.isNaN(eventDate.getTime())) throw new Error("Please enter a valid event date and time.");
  const slug = slugify(field(data, "slug") || title);
  if (!slug) throw new Error("Please provide a valid event title or slug.");
  const { error } = await supabase.from("events").insert({
    title, slug, description: field(data, "description") || null,
    starts_at: eventDate.toISOString(), location: field(data, "location") || null,
    published: data.get("published") === "on",
  });
  if (error) throw new Error("Could not save event: " + error.message);
  revalidatePath("/admin"); revalidatePath("/events");
}

export async function createSermon(data: FormData) {
  const supabase = await staffClient();
  const title = field(data, "title");
  if (!title) throw new Error("Sermon title is required.");
  const youtube = field(data, "youtube_url");
  const youtubeUrl = safeUrl(youtube);
  if (youtube && (!youtubeUrl || !["youtube.com", "www.youtube.com", "youtu.be", "m.youtube.com"].includes(new URL(youtubeUrl).hostname))) {
    throw new Error("Please enter a valid YouTube link.");
  }
  const { error } = await supabase.from("sermons").insert({
    title, speaker: field(data, "speaker") || null, scripture: field(data, "scripture") || null,
    summary: field(data, "summary") || null, youtube_url: youtubeUrl,
    pdf_path: field(data, "pdf_path") || null, audio_path: field(data, "audio_path") || null,
    published: data.get("published") === "on",
  });
  if (error) throw new Error("Could not save sermon: " + error.message);
  revalidatePath("/admin"); revalidatePath("/sermons");
}

export async function setEventPublished(data: FormData) {
  const supabase = await staffClient();
  const id = field(data, "id");
  const published = field(data, "published") === "true";
  if (!id) throw new Error("Missing event identifier.");
  const { error } = await supabase.from("events").update({ published }).eq("id", id);
  if (error) throw new Error("Could not update event: " + error.message);
  revalidatePath("/admin"); revalidatePath("/events");
}

export async function setSermonPublished(data: FormData) {
  const supabase = await staffClient();
  const id = field(data, "id");
  const published = field(data, "published") === "true";
  if (!id) throw new Error("Missing sermon identifier.");
  const { error } = await supabase.from("sermons").update({ published }).eq("id", id);
  if (error) throw new Error("Could not update sermon: " + error.message);
  revalidatePath("/admin"); revalidatePath("/sermons");
}


const managementRoles = ["super_admin", "senior_pastor", "church_admin"];

async function managementClient() {
  const supabase = await staffClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (!managementRoles.includes(profile?.role ?? "")) {
    throw new Error("Only church management can update prayer and booking statuses.");
  }
  return supabase;
}

export async function updatePrayerStatus(data: FormData) {
  const supabase = await managementClient();
  const id = field(data, "id");
  const status = field(data, "status");
  if (!id || !["new", "in_progress", "prayed_for", "closed"].includes(status)) {
    throw new Error("Please choose a valid prayer request status.");
  }
  const { error } = await supabase.from("prayer_requests").update({ status }).eq("id", id);
  if (error) throw new Error("Could not update prayer request: " + error.message);
  revalidatePath("/admin");
}

export async function updateBookingStatus(data: FormData) {
  const supabase = await managementClient();
  const id = field(data, "id");
  const status = field(data, "status");
  if (!id || !["pending", "approved", "declined", "cancelled"].includes(status)) {
    throw new Error("Please choose a valid booking status.");
  }
  const { error } = await supabase.from("bookings").update({ status }).eq("id", id);
  if (error) throw new Error("Could not update booking: " + error.message);
  revalidatePath("/admin");
}
