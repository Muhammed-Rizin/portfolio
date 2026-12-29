import { Header } from "@/components/navigation/Header";
import { getPublishedPortfolio } from "@/lib/content/portfolio";
import { Hero } from "@/components/home/Hero";
import { About } from "@/components/home/About";
export default async function Home() {
  const content = await getPublishedPortfolio();
  return <><Header links={[{"href":"#about","label":"About"}]}/><main id="main" className="wrap">
    <Hero profile={content.profile}/>
    <About profile={content.profile}/>
  </main></>;
}
