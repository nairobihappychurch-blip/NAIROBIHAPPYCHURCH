import Link from "next/link";
import { ArrowRight, CalendarDays, HeartHandshake, MapPin, PlayCircle, Users } from "lucide-react";

const links = [
  { title: "Our Story", text: "Discover our faith, vision and the heart behind Nairobi Happy Church.", href: "/about", icon: Users },
  { title: "Ministries", text: "Find a place to grow, connect and serve alongside others.", href: "/ministries", icon: HeartHandshake },
  { title: "Events", text: "Stay connected with services, conferences and upcoming gatherings.", href: "/events", icon: CalendarDays },
  { title: "Sermons", text: "Watch and revisit messages that encourage your walk with God.", href: "/sermons", icon: PlayCircle },
];

export default function Home() {
  return <main>
    <div className="topbar"><span>HCM INTERNATIONAL</span><span>Faith · Family · Purpose</span></div>
    <header className="nav wrap"><Link className="brand" href="/"><span className="brand-mark">H</span><span>NAIROBI HAPPY CHURCH<small>HCM INTERNATIONAL</small></span></Link><nav><Link href="/about">About</Link><Link href="/ministries">Ministries</Link><Link href="/sermons">Sermons</Link><Link href="/events">Events</Link><Link href="/contact">Contact</Link></nav><Link className="nav-cta" href="/give">Give <ArrowRight size={16}/></Link></header>
    <section className="hero"><div className="hero-shade"/><div className="hero-content wrap"><p className="eyebrow">WELCOME HOME</p><h1>A place to belong.<br/><em>A purpose to live.</em></h1><p className="hero-copy">Growing together in faith, discovering God's purpose, and sharing His love with our community.</p><div className="hero-actions"><Link className="button button-primary" href="/about">Discover our church <ArrowRight size={17}/></Link><Link className="button button-glass" href="/sermons"><PlayCircle size={18}/> Watch messages</Link></div><div className="hero-note"><MapPin size={16}/> Nairobi, Kenya <span>•</span> You are welcome here</div></div></section>
    <section className="welcome wrap"><div><p className="eyebrow green">YOU BELONG HERE</p><h2>More than a church.<br/><em>A family in Christ.</em></h2></div><div className="welcome-copy"><p>We are building a Christ-centred community where people encounter God, grow through His Word, and use their gifts to make a difference.</p><Link className="text-link" href="/about">Get to know us <ArrowRight size={16}/></Link></div></section>
    <section className="pathways"><div className="wrap"><div className="section-heading"><div><p className="eyebrow green">TAKE YOUR NEXT STEP</p><h2>Find your place here</h2></div><p>There is room to connect, grow and serve.</p></div><div className="path-grid">{links.map(({title,text,href,icon:Icon})=><Link className="path-card" href={href} key={title}><span className="path-icon"><Icon size={22}/></span><h3>{title}</h3><p>{text}</p><span className="card-arrow"><ArrowRight size={18}/></span></Link>)}</div></div></section>
    <section className="cta wrap"><div><p className="eyebrow">WE WOULD LOVE TO MEET YOU</p><h2>Your next chapter<br/>can start today.</h2><p>Have a question, need prayer, or planning a visit? We would be glad to hear from you.</p></div><div className="cta-actions"><Link className="button button-dark" href="/contact">Plan a visit <ArrowRight size={17}/></Link><Link className="text-link light" href="/prayer">Share a prayer request</Link></div></section>
    <footer><div className="wrap footer-inner"><div className="brand footer-brand"><span className="brand-mark">H</span><span>NAIROBI HAPPY CHURCH<small>HCM INTERNATIONAL</small></span></div><p>© {new Date().getFullYear()} Nairobi Happy Church. All rights reserved.</p><Link href="/admin/login">Admin</Link></div></footer>
  </main>;
}