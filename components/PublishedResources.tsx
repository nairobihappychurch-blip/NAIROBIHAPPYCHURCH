"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { CalendarDays, BookOpen, PlayCircle, FileText, Headphones, Search } from "lucide-react";

type EventItem = { id:string; title:string; description:string|null; starts_at:string|null; location:string|null; slug:string|null };
type SermonItem = { id:string; title:string; speaker:string|null; scripture:string|null; summary:string|null; youtube_url:string|null; audio_path:string|null; pdf_path:string|null; created_at:string };

export default function PublishedResources({ mode }:{mode:"events"|"sermons"}) {
  const [events,setEvents] = useState<EventItem[]>([]);
  const [sermons,setSermons] = useState<SermonItem[]>([]);
  const [loading,setLoading] = useState(true);
  const [query,setQuery] = useState("");
  const [error,setError] = useState("");
  useEffect(()=>{
    let active=true;
    async function load(){
      setLoading(true); setError("");
      const supabase=createClient();
      if(mode==="events"){
        const {data,error}=await supabase.from("events").select("id,title,description,starts_at,location,slug").eq("published",true).order("starts_at",{ascending:true});
        if(!active)return;
        if(error)setError("Events could not be loaded right now.");
        else setEvents((data||[]) as EventItem[]);
      } else {
        const {data,error}=await supabase.from("sermons").select("id,title,speaker,scripture,summary,youtube_url,audio_path,pdf_path,created_at").eq("published",true).order("created_at",{ascending:false});
        if(!active)return;
        if(error)setError("Sermons could not be loaded right now.");
        else setSermons((data||[]) as SermonItem[]);
      }
      if(active)setLoading(false);
    }
    void load();
    return ()=>{active=false;};
  },[mode]);
  const filteredEvents=useMemo(()=>events.filter(x=>[x.title,x.description,x.location].join(" ").toLowerCase().includes(query.toLowerCase())),[events,query]);
  const filteredSermons=useMemo(()=>sermons.filter(x=>[x.title,x.speaker,x.scripture,x.summary].join(" ").toLowerCase().includes(query.toLowerCase())),[sermons,query]);
  return <section className="published-resources" aria-live="polite">
    <div className="resource-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={mode==="events"?"Search church events":"Search sermons, speakers or Scripture"} aria-label="Search published content"/></div>
    {loading?<p className="resource-empty">Loading {mode}…</p>:error?<p className="resource-empty">{error}</p>:mode==="events"?
      filteredEvents.length===0?<p className="resource-empty">No published events yet. Please check back soon.</p>:
      <div className="resource-grid">{filteredEvents.map(item=><article className="resource-card" key={item.id}><span className="resource-icon"><CalendarDays size={20}/></span><h3>{item.title}</h3>{item.starts_at&&<p className="resource-meta">{new Intl.DateTimeFormat("en-KE",{dateStyle:"full",timeStyle:"short",timeZone:"Africa/Nairobi"}).format(new Date(item.starts_at))}</p>}{item.location&&<p className="resource-meta">{item.location}</p>}{item.description&&<p>{item.description}</p>}</article>)}</div>:
      filteredSermons.length===0?<p className="resource-empty">No published sermons yet. New messages will appear here.</p>:
      <div className="resource-grid">{filteredSermons.map(item=><article className="resource-card" key={item.id}><span className="resource-icon"><BookOpen size={20}/></span><h3>{item.title}</h3>{item.speaker&&<p className="resource-meta">Speaker: {item.speaker}</p>}{item.scripture&&<p className="resource-scripture">{item.scripture}</p>}{item.summary&&<p>{item.summary}</p>}<div className="resource-actions">{item.youtube_url&&<a href={item.youtube_url} target="_blank" rel="noreferrer"><PlayCircle size={16}/> Watch</a>}{item.audio_path&&<a href={item.audio_path} target="_blank" rel="noreferrer"><Headphones size={16}/> Listen</a>}{item.pdf_path&&<a href={item.pdf_path} target="_blank" rel="noreferrer"><FileText size={16}/> Notes PDF</a>}</div></article>)}</div>}
  </section>;
}
