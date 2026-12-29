import { Header } from "@/components/navigation/Header";
import { getPublishedPortfolio } from "@/lib/content/portfolio";
import { Hero } from "@/components/home/Hero";
import { About } from "@/components/home/About";
import { Journey } from "@/components/journey/Journey";
import { Lab } from "@/components/lab/Lab";
import { Activity } from "@/components/lab/Activity";
import { Work } from "@/components/work/Work";
export default async function Home() {
  const content = await getPublishedPortfolio();
  return <><Header links={[{"href":"#about","label":"About"},{"href":"#journey","label":"Journey"},{"href":"#lab","label":"Lab"},{"href":"#activity","label":"Code"},{"href":"#work","label":"Work"}]}/><main id="main" className="wrap">
    <Hero profile={content.profile}/>
    <About profile={content.profile}/>
    <Journey stops={content.milestones}/>
    <Lab items={content.lab} github={content.profile.github}/>
    <Activity data={content.activity} profile={content.profile}/>
    <Work projects={content.systems.projects}/>
  </main></>;
}
