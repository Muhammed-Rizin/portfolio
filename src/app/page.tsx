import { Person } from "@/components/metadata/Person";
import { Header } from "@/components/navigation/Header";
import { getPublishedPortfolio } from "@/lib/content/portfolio";
import { Hero } from "@/components/home/Hero";
import { About } from "@/components/home/About";
import { Journey } from "@/components/journey/Journey";
import { Lab } from "@/components/lab/Lab";
import { Activity } from "@/components/lab/Activity";
import { Atlas } from "@/components/atlas/Atlas";
import { Work } from "@/components/work/Work";
import { Contact } from "@/components/contact/Contact";
export default async function Home() {
  const content = await getPublishedPortfolio();
  return <><Header links={[{"href":"#about","label":"About"},{"href":"#journey","label":"Journey"},{"href":"#lab","label":"Lab"},{"href":"#activity","label":"Code"},{"href":"#atlas","label":"Atlas"},{"href":"#work","label":"Work"},{"href":"#contact","label":"Contact"},{"href":"/resume","label":"Résumé"}]}/><main id="main" className="wrap">
    <Person profile={content.profile}/><Hero profile={content.profile}/>
    <About profile={content.profile}/>
    <Journey stops={content.milestones}/>
    <Lab items={content.lab} github={content.profile.github}/>
    <Activity data={content.activity} profile={content.profile}/>
    <Atlas data={content.systems}/>
    <Work projects={content.systems.projects}/>
    <Contact credentials={content.credentials} profile={content.profile}/>
  </main></>;
}
