import { Header } from "@/components/navigation/Header";
import { getPublishedPortfolio } from "@/lib/content/portfolio";

export default async function Home() {
  const { profile } = await getPublishedPortfolio();
  return <><Header links={[]}/><main id="main" className="wrap"><section className="section">
    <p>{profile.name} · {profile.role}</p><h1>{profile.headline.map(line => <span key={line} className="block">{line}</span>)}</h1>
    <p>{profile.introduction}</p><a className="text-link" href={profile.github}>GitHub profile ↗</a>
  </section></main></>;
}
