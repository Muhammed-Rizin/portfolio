import type { Profile } from "@/lib/content/portfolio";
import { siteUrl } from "@/lib/site";
export function Person({ profile }: { profile: Profile }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": siteUrl + "/#person",
    name: profile.name,
    url: siteUrl,
    jobTitle: profile.role,
    homeLocation: { "@type": "Place", name: profile.location },
    worksFor: { "@type": "Organization", name: profile.employer },
    sameAs: [profile.github, profile.linkedin, profile.leetcode],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
