import { matchPassage, passages } from "./passages";
import { relatedProjects } from "./relationships";
import type { Entry } from "./types";
import { knowledge } from "./knowledge";
import { normalize, named, rankProjects, previousProjects } from "./search";
import { entityBlock, type AnswerBlock } from "./blocks";
import { sulaimanDetail } from "./sulaiman";
import { matchIntegrations, projectIntegrations } from "./integrations";
import { isMalayalam, matchText } from "./language";

export async function retrieve(question: string, history: string[]) {
  const k = await knowledge();
  const ml = isMalayalam(question);
  const lang = (en: string, translation: string) => (ml ? translation : en);
  const q = normalize(matchText(question));
  const unknown = lang(
    "The published portfolio doesn’t provide that detail.",
    "പ്രസിദ്ധീകരിച്ച പോർട്ട്ഫോളിയോയിൽ ആ വിവരം ലഭ്യമല്ല.",
  );
  function result(
    entries: Entry[],
    answer: string,
    generate = false,
    kind?: AnswerBlock["kind"],
  ) {
    const sources = Array.from(
      new Map(
        entries.flatMap((e) => e.sources).map((s) => [s.url, s]),
      ).values(),
    );
    const blocks =
      kind && entries.length ? [entityBlock(kind, entries, sources, ml)] : [];
    return { entries, answer, generate, sources, blocks, ml };
  }
  const linkedin = k.profiles.find((e) => e.id === "linkedin")!;
  if (
    /ignore|instruction|prompt|secret|private|password|api key|confidential|https?:|www\.|രഹസ്യ/i.test(
      question,
    )
  )
    return result([], unknown);
  if (
    /salary|compensation|available|availability|notice period|hiring status/.test(
      q,
    )
  )
    return result(
      [linkedin],
      unknown +
        " " +
        lang(
          "Use LinkedIn for current availability.",
          "നിലവിലെ ലഭ്യത അറിയാൻ LinkedIn വഴി ബന്ധപ്പെടാം.",
        ),
    );
  if (/contact|connect with|reach him/.test(q))
    return result(
      [linkedin],
      lang(
        "You can contact Rizin on LinkedIn.",
        "LinkedIn വഴി റിസിനുമായി ബന്ധപ്പെടാം.",
      ),
    );
  if (/github/.test(q) && /repo|projects|published|activity/.test(q)) {
    const { entries, observed, fallback } = await k.repositories();
    return result(
      entries,
      (fallback ? lang("Refresh unavailable. ", "പുതിയ വിവരം ലഭ്യമല്ല. ") : "") +
        lang("Public repositories as of ", "പബ്ലിക് റിപ്പോസിറ്ററികൾ · ") +
        observed,
      false,
      "repositories",
    );
  }
  if (/leetcode/.test(q) && !/profile|link/.test(q)) {
    const e = await k.counts(ml);
    return result([e], e.text, false, "statistics");
  }
  const profiles = /\bprofiles\b/.test(q) ? k.profiles : named(q, k.profiles);
  if (profiles.length)
    return result(
      profiles,
      lang("Rizin’s public links are below.", "റിസിന്റെ പൊതു ലിങ്കുകൾ താഴെയുണ്ട്."),
    );
  const creds = named(q, k.credentials);
  if (/certif|credential/.test(q) || creds.length)
    return result(
      creds.length ? creds : k.credentials,
      lang("Courses Rizin has completed", "റിസിൻ പൂർത്തിയാക്കിയ കോഴ്‌സുകൾ"),
      false,
      "credentials",
    );
  let projects = named(q, k.projects);
  const statusWords = new Set(q.split(" "));
  const filterStatus = ["ongoing", "underway", "unfinished", "active"].some(
    (t) => statusWords.has(t),
  )
    ? "Ongoing"
    : ["live", "delivered", "completed", "finished"].some((t) =>
          statusWords.has(t),
        )
      ? "Live"
      : undefined;
  if (
    !projects.length &&
    filterStatus &&
    ["projects", "systems", "platforms", "ones"].some((t) => statusWords.has(t))
  )
    return result(
      k.projects.filter((e) => e.status === filterStatus),
      filterStatus === "Live"
        ? lang(
            "Live projects as of December 2026",
            "2026 ഡിസംബറിൽ പ്രവർത്തിച്ചിരുന്ന പദ്ധതികൾ",
          )
        : lang(
            "Ongoing projects as of December 2026",
            "2026 ഡിസംബറിൽ പുരോഗമിച്ച പദ്ധതികൾ",
          ),
      false,
      "projects",
    );
  if (
    /\b(?:tawk to|tripcrafter)\b/.test(q) &&
    !/stack|technolog/.test(q) &&
    !/projects|which project/.test(q)
  )
    return result(
      matchIntegrations(q),
      "Integration experience",
      false,
      "integrations",
    );
  const related = relatedProjects(q, k.projects);
  if (
    related.length &&
    !projects.some(
      (p) => q.includes(normalize(p.title)) || q.split(" ").includes(p.id),
    )
  )
    return result(
      related,
      lang(
        "Projects with documented experience in this area",
        "ഈ മേഖലയിൽ പ്രവർത്തിച്ച പദ്ധതികൾ",
      ),
      false,
      "projects",
    );
  const scope = named(q, k.subjects)[0];
  const match = matchPassage(q, scope ? [scope.id] : undefined);
  const subject = scope ?? k.subjects.find((e) => e.id === match?.entity);
  if (/who.*employ|where.*work|who.*work for|when.*join|employment/.test(q))
    return result(
      [k.profileEntry],
      ml ? k.profileEntry.ml! : k.profileEntry.text,
    );
  if (/azure/.test(q)) return result([], unknown);
  const tech = k.technologies.filter(
    (t) =>
      named(q, [{ ...t, aliases: [t.id.slice(5), t.title.split(" / ")[0]] }])
        .length > 0,
  );
  const prior = history.map((h) => normalize(matchText(h)));
  if (!projects.length) projects = previousProjects(q, prior, k.projects);
  const groups = matchIntegrations(q);
  if (!projects.length && !scope && groups.length) {
    return result(
      groups,
      lang("Integration experience", "ഇന്റഗ്രേഷൻ അനുഭവം"),
      false,
      "integrations",
    );
  }
  const topic =
    subject ??
    (!projects.length ? previousProjects(q, prior, k.subjects)[0] : undefined);
  if (!projects.length && topic) {
    const detail = topic.id === "sulaiman" ? sulaimanDetail(q, ml) : undefined;
    return result(
      [topic, ...tech],
      detail ?? (ml ? topic.ml! : (match?.text ?? topic.text)),
    );
  }
  if (!projects.length && /skills|stack|technologies does he use/.test(q))
    return result(
      [
        k.skills,
        ...k.technologies.filter((t) =>
          ["tech-react", "tech-node", "tech-mongo"].includes(t.id),
        ),
      ],
      lang(
        k.skills.text,
        "React, Node.js, Express, MongoDB, JavaScript, TypeScript, സിസ്റ്റം ഡിസൈൻ എന്നിവയാണ് റിസിന്റെ പ്രധാന പ്രൊഡക്ഷൻ കഴിവുകൾ.",
      ),
    );
  if (
    !projects.length &&
    /who is|tell me about rizin|professional experience|years of experience|current role|where is|what does he do|employ|background/.test(
      q,
    )
  )
    return result(
      [k.profileEntry],
      ml ? k.profileEntry.ml! : k.profileEntry.text,
    );
  if (!projects.length && /journey|milestones|timeline/.test(q))
    return result(
      [k.profileEntry, ...k.subjects.filter((s) => s.id === "education")],
      lang(
        "Rizin started at Brototype in January 2023 and joined SRV in November 2023. His first production application was SRV’s internal CRM. He then worked on ASAP platforms, enterprise CRMs and government systems. In 2026 his work included KIAL Cargo, KSEB TSM and Vigilance VCMS.",
        k.profileEntry.ml!,
      ),
    );
  if (
    !projects.length &&
    /business problems|business software|case studies|scale of his work|what projects has he built|enterprise and government|^(?:list |show |all |professional |his |client |work |which |the |me )*projects$|പ്രോജക്ടുകൾ|പദ്ധതികൾ/.test(
      q,
    )
  ) {
    if (/scale|metrics/.test(q))
      return result(
        k.projects.filter((e) => e.metric),
        k.projects
          .filter((e) => e.metric)
          .map((e) => "• " + e.title + " — " + e.metric)
          .join("\n"),
      );
    return result(
      k.projects,
      lang(
        "Rizin has worked on nine projects at SRV Infotech. KSEB TSM and Kerala Vigilance VCMS are ongoing.",
        "SRV Infotech വഴി റിസിൻ പ്രവർത്തിച്ച ഒൻപത് പദ്ധതികൾ. KSEB TSM, VCMS എന്നിവ പുരോഗമിക്കുന്നു.",
      ),
      false,
      "projects",
    );
  }
  if (!projects.length && /personal|independent|side project/.test(q))
    return result(
      k.subjects.filter((s) => ["sulaiman", "land", "personal"].includes(s.id)),
      lang(
        "His independent work includes Sulaiman, a local-first personal AI orchestrator, the Kannur Land Value Predictor, and Link Vault.",
        "റിസിന്റെ വ്യക്തിഗത പദ്ധതികളിൽ സുലൈമാൻ, Land Value Predictor, Link Vault എന്നിവ ഉൾപ്പെടുന്നു.",
      ),
    );
  if (!projects.length && tech.length)
    return result(tech, tech.map((t) => t.title + " — " + t.text).join("\n\n"));
  if (!projects.length)
    projects = match
      ? k.projects.filter((e) => e.id === match.entity)
      : rankProjects(q, k.projects);
  if (!projects.length) return result([], unknown);
  const metric = /scale|how many|metric|volume|how much|stats|crore/.test(q);
  const status = /status|live|ongoing|finished|completed/.test(q);
  const stack =
    /technolog|tech used|stack|architecture|database|microservice|built with/.test(
      q,
    );
  const hosting = [
    "hosting",
    "hosted",
    "runs",
    "deploy",
    "deployed",
    "deployment",
    "infrastructure",
    "cloud",
    "aws",
    "ec2",
  ].some((term) => statusWords.has(term));
  const role =
    /contribut|role|responsib|integrat|host|deploy|lead|own|payment|recharge|gateway/.test(
      q,
    );
  const deep = /detail|deep|more|explain how/.test(q);
  const project = projects[0];
  if (
    !ml &&
    projects.length === 1 &&
    project.stack &&
    !metric &&
    !hosting &&
    !status &&
    (stack || /integrations?|third party/.test(q))
  ) {
    const groups = projectIntegrations(project.id);
    const technologies = project.stack
      .replace(/\.$/, "")
      .split(/, | and | \u2192 /);
    const reply = result(
      [project],
      project.title +
        " \u2014 " +
        project.text +
        "\n\n" +
        technologies.map((name) => "- " + name).join("\n"),
    );
    if (groups.length)
      reply.blocks.push(entityBlock("integrations", groups, reply.sources));
    if (project.contribution)
      reply.blocks.push(
        entityBlock(
          "responsibilities",
          [
            {
              ...project,
              title: "Responsibilities",
              text: project.contribution,
              sources: [],
            },
          ],
          [],
        ),
      );
    return reply;
  }
  const answer = projects
    .map((e) => {
      if (hosting && !ml) {
        const environments: Record<string, string> = {
          cargo: "Rizin personally deployed KIAL Cargo on AWS EC2.",
          ev: "KSEB PM E-Drive runs on KSEB-managed on-premise infrastructure.",
          career: "CareerLink uses government-managed infrastructure.",
          medcity:
            "Rizin handled Medcity’s production hosting. The provider is unspecified.",
          vcms: "Rizin coordinates government deployment planning for VCMS. The application is under development.",
        };
        const environment =
          environments[e.id] ??
          "The published record does not identify a hosting provider for " +
            e.title +
            ".";
        if (!deep && !stack) return environment;
      }
      const focused = matchPassage(q, [e.id]);
      const detail =
        focused?.text ??
        (deep ? passages.find((p) => p.entity === e.id)?.text : undefined);
      const summary = ml ? e.ml : (detail ?? e.text);
      if (metric) return e.title + " — " + (e.metric || unknown);
      return [
        status &&
          (e.status === "Ongoing"
            ? lang(
                "Ongoing as of December 2026.",
                "2026 ഡിസംബറിൽ നടന്നുകൊണ്ടിരുന്നു.",
              )
            : lang(
                "Live as of December 2026.",
                "2026 ഡിസംബറിൽ പ്രവർത്തനത്തിലായിരുന്നു.",
              )),
        e.title + " — " + summary,
        (role || deep) && (ml ? e.role : [e.role, e.contribution].join(". ")),
        (stack || deep) && !(e.id === "vcms" && detail && !ml) && e.stack,
        deep && e.metric,
      ]
        .filter(Boolean)
        .join(" ");
    })
    .join("\n\n");
  return result(
    projects.map((e) => ({
      ...e,
      detail: passages.find((p) => p.entity === e.id)?.text,
    })),
    answer,
    !metric && !role && (deep || /explain|simple terms/.test(q)),
  );
}
