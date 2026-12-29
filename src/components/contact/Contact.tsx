import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { Credential } from "@/lib/content/credentials";
import type { Profile } from "@/lib/content/portfolio";
import "./contact.css";
export function Contact({ credentials, profile }: { credentials:Credential[]; profile:Profile }) {
  return <footer id="contact" className="section contact-footer"><div className="section-head"><h2>Certifications</h2></div>
    <div className="credentials">{credentials.map(c=><a key={c.title} href={c.link}><span className={`issuer ${c.icon==="queen-mary.png"?"queen":""}`}><Image src={"/icons/issuers/"+c.icon} alt="" width={58} height={32}/></span><span><strong>{c.title}</strong><small>{c.issuer} · {c.date} · {c.action}</small></span><ArrowUpRight size={15}/></a>)}</div>
    <div className="contact-line"><h2>Let’s connect.</h2><div>{(["github","linkedin"] as const).map(id=><a key={id} aria-label={id==="github"?"GitHub profile":"LinkedIn profile"} href={profile[id]}><Image className={id+"-icon"} src={`/icons/brands/${id}.svg`} alt="" width={23} height={23}/></a>)}</div></div>
    <small>© 2026 {profile.name}</small></footer>;
}
