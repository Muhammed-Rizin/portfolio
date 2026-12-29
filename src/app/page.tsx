import { Header } from "@/components/navigation/Header";
import { getPublishedPortfolio } from "@/lib/content/portfolio";
import { Hero } from "@/components/home/Hero";
import { About } from "@/components/home/About";
import { Journey } from "@/components/journey/Journey";
export default async function Home() {
  const content = await getPublishedPortfolio();
  return <><Header links={[{"href":"#about","label":"About"},{"href":"#journey","label":"Journey"}]}/><main id="main" className="wrap">
    <Hero profile={content.profile}/>
    <About profile={content.profile}/>
    <Journey stops={content.milestones}/>
  </main></>;
}
