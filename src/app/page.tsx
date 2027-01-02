import { Person } from "@/components/metadata/Person";
import { AskRizinLauncher } from "@/components/ask-rizin/AskRizinLauncher";
import { Header } from "@/components/navigation/Header";
import { getPublishedPortfolio } from "@/lib/content/portfolio";
import { Hero } from "@/components/home/Hero";
import { HomeMotion } from "@/components/home/HomeMotion";
import { About } from "@/components/home/About";
import { Journey } from "@/components/journey/Journey";
import { Activity } from "@/components/lab/Activity";
import { ProjectNavigation } from "@/components/work/ProjectNavigation";

import { Contact, Credentials } from "@/components/contact/Contact";
export default async function Home() {
  const content = await getPublishedPortfolio();
  const ask = process.env.ASK_RIZIN_ENABLED === "true";
  return (
    <>
      <Header
        links={[
          { href: "#work", label: "Work" },
          { href: "#about", label: "About" },
          { href: "#journey", label: "Journey" },
          { href: "#activity", label: "Code" },
          { href: "#atlas", label: "Atlas" },
          { href: "#contact", label: "Contact" },
          { href: "/resume", label: "Résumé" },
        ]}
      />
      <HomeMotion>
        <Person profile={content.profile} />
        <Hero profile={content.profile} ask={ask} />
        <ProjectNavigation systems={content.systems}>
          <About profile={content.profile} />
          <Journey chapters={content.chapters} />
        </ProjectNavigation>
        <section id="activity" className="wrap practice-section">
          <div className="section-intro">
            <div>
              <p className="eyebrow">Beyond the work</p>
              <h2>
                Always <em>learning.</em>
              </h2>
            </div>
            <p>How I keep building, experimenting and sharpening my skills.</p>
          </div>
          <div className="practice-grid">
            <Activity data={content.activity} profile={content.profile} />
            <Credentials credentials={content.credentials} />
          </div>
        </section>
        <Contact profile={content.profile} ask={ask} />
      </HomeMotion>
      {ask && <AskRizinLauncher />}
    </>
  );
}
