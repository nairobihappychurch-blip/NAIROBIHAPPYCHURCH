"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

type Props = { mode: "contact" | "prayer" | "hall-booking" | "pastor-appointment" };

export default function PublicRequestForm({ mode }: Props) {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");
  const isPrayer = mode === "prayer";
  const isBooking = mode === "hall-booking" || mode === "pastor-appointment";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (String(data.get("website") || "").trim()) return;

    setStatus("sending");
    setFeedback("");
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const requestedAt = String(data.get("requested_at") || "").trim();

    try {
      const supabase = createClient();
      const result = isBooking
        ? await supabase.from("bookings").insert({
            booking_type: mode === "hall-booking" ? "church_hall" : "pastor_appointment",
            name,
            email,
            phone: phone || null,
            requested_at: requestedAt ? new Date(requestedAt).toISOString() : null,
            details: message,
          })
        : isPrayer
          ? await supabase.from("prayer_requests").insert({
              name: name || null,
              email: email || null,
              request: message,
              is_confidential: data.get("confidential") === "on",
            })
          : await supabase.from("contact_messages").insert({
              name,
              email,
              subject: String(data.get("subject") || "").trim() || null,
              message,
            });

      if (result.error) throw result.error;
      setStatus("success");
      setFeedback(isBooking
        ? "Your request has been received. It is pending review; the church office will contact you to confirm availability."
        : isPrayer
          ? "Your prayer request has been received. The prayer team will handle it confidentially."
          : "Thank you. Your message has been sent to the church team.");
      form.reset();
    } catch {
      setStatus("error");
      setFeedback("We could not send your request just now. Please check your connection and try again.");
    }
  }

  return (
    <form className="public-form" onSubmit={handleSubmit}>
      <div className="public-form-heading">
        <p className="eyebrow green">{isBooking ? "BOOKING ENQUIRY" : isPrayer ? "SHARE YOUR REQUEST" : "SEND US A MESSAGE"}</p>
        <h2>{isBooking
          ? mode === "hall-booking" ? "Enquire about hiring the church hall." : "Request a pastoral appointment."
          : isPrayer ? "How can we pray with you?" : "Let’s start a conversation."}</h2>
        <p>{isBooking
          ? "This is an enquiry only. Your booking is not confirmed until the church office contacts you."
          : isPrayer
            ? "Your request is private by default and is shared only with authorised church prayer-team staff."
            : "Complete the form below and the church team will get back to you."}</p>
      </div>
      <div className="form-grid">
        <label>Your name <span>{isPrayer ? "(optional)" : "*"}</span>
          <input name="name" autoComplete="name" required={!isPrayer} maxLength={120} />
        </label>
        <label>Email address <span>{isPrayer ? "(optional)" : "*"}</span>
          <input name="email" type="email" autoComplete="email" required={!isPrayer} maxLength={254} />
        </label>
      </div>
      {isBooking && <div className="form-grid">
        <label>Phone number <span>(optional)</span>
          <input name="phone" type="tel" autoComplete="tel" maxLength={40} />
        </label>
        <label>Preferred date and time <span>(optional)</span>
          <input name="requested_at" type="datetime-local" />
        </label>
      </div>}
      {!isPrayer && !isBooking && <label>Subject <span>(optional)</span>
        <input name="subject" maxLength={160} />
      </label>}
      <label>{isBooking ? "Tell us about your event or appointment *" : isPrayer ? "Your prayer request *" : "Your message *"}
        <textarea name="message" required minLength={5} maxLength={4000} rows={6} />
      </label>
      {isPrayer && <label className="form-check">
        <input type="checkbox" name="confidential" defaultChecked />
        <span>Please keep this request confidential and limit it to the authorised prayer team.</span>
      </label>}
      <div className="form-honeypot" aria-hidden="true">
        <label>Leave this field empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <button className="button button-primary form-submit" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : isBooking ? "Submit enquiry" : isPrayer ? "Send prayer request" : "Send message"}
      </button>
      {feedback && <p className={`form-feedback ${status}`} role="status" aria-live="polite">{feedback}</p>}
    </form>
  );
}
