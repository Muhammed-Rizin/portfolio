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
import { Work } from "@/components/work/Work";
import { Contact } from "@/components/contact/Contact";
export default async function Home() {
  const content = await getPublishedPortfolio();
  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `if (matchMedia("(prefers-reduced-motion: no-preference)").matches) {
            const root = document.documentElement;
            root.dataset.homeIntro = "";
            setTimeout(() => delete root.dataset.homeIntro, 1200);
          }`,
        }}
      />
      <Header
        links={[
          { href: "#about", label: "About" },
          { href: "#journey", label: "Journey" },
          { href: "#activity", label: "Code" },
          { href: "#atlas", label: "Atlas" },
          { href: "#work", label: "Work" },
          { href: "#contact", label: "Contact" },
          { href: "/resume", label: "Résumé" },
        ]}
      />
      <HomeMotion>
        <Person profile={content.profile} />
        <Hero profile={content.profile} />
        <About profile={content.profile} />
        <Journey chapters={content.chapters} />
        <Activity data={content.activity} profile={content.profile} />
        <ProjectNavigation systems={content.systems}>
          <Work projects={content.systems.projects} />
        </ProjectNavigation>
        <Contact credentials={content.credentials} profile={content.profile} />
      </HomeMotion>
      {process.env.ASK_RIZIN_ENABLED === "true" && <AskRizinLauncher />}
    </>
  );
}
