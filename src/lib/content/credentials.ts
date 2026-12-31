export interface Credential {
  title: string;
  issuer: string;
  date: string;
  icon: string;
  link: string;
  action: "Verify" | "Course details";
}
export const credentials: Credential[] = [
  {
    title: "Advanced React",
    issuer: "Meta",
    date: "Dec 2025",
    icon: "meta.svg",
    link: "https://www.coursera.org/account/accomplishments/records/2KB3DSVG1O0O",
    action: "Verify",
  },
  {
    title: "React Basics",
    issuer: "Meta",
    date: "Oct 2025",
    icon: "meta.svg",
    link: "https://www.coursera.org/account/accomplishments/records/2V9P0SV3LYJ5",
    action: "Verify",
  },
  {
    title: "Research Methodologies",
    issuer: "Queen Mary University of London",
    date: "Dec 2026",
    icon: "queen-mary.jpg",
    link: "https://www.coursera.org/learn/research-methodologies",
    action: "Course details",
  },
];
