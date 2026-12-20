"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
export default function AdminLogin() {
  const router = useRouter();
  const [email,setEmail] = useState(""); const [password,setPassword] = useState("");
  const [error,setError] = useState(""); const [busy,setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    try { const supabase = createClient(); const { error } = await supabase.auth.signInWithPassword({email,password}); if(error) throw error; router.push("/admin"); router.refresh(); }
    catch(err) { setError(err instanceof Error ? err.message : "Unable to sign in."); }
    finally { setBusy(false); }
  }
  return <main className="login-shell"><form className="login-card" onSubmit={submit}><a href="/" className="login-brand">NAIROBI HAPPY CHURCH</a><p className="eyebrow green">HCM INTERNATIONAL</p><h1>Admin sign in</h1><p>Sign in with your authorised church account.</p><label>Email address<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label>{error&&<div className="login-error">{error}</div>}<button disabled={busy}>{busy?"Signing in…":"Sign in securely"}</button><a href="/">Return to website</a></form></main>;
}