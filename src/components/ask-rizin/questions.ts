export const topics = {
  Overview: [
    "Tell me about Rizin",
    "Explore his professional experience",
    "What projects has he built?",
    "What are his technical skills?",
    "View his résumé and profiles",
  ],
  Hiring: [
    "How many years of experience does he have?",
    "What is his current role?",
    "Has he led engineering teams?",
    "What certifications does he hold?",
    "View his résumé and LinkedIn",
  ],
  Business: [
    "What business problems has he solved?",
    "Has he worked on enterprise and government projects?",
    "What is the scale of his work?",
    "Explain KIAL Cargo in simple terms",
    "How can I contact him?",
  ],
  Technical: [
    "Which technologies does he use?",
    "Does he have microservices experience?",
    "What payment integrations has he built?",
    "Does he have cloud deployment experience?",
    "Show his GitHub projects",
    "How does Sulaiman route tasks?",
    "What did the Land Value Predictor learn from?",
  ],
  Profiles: [
    "Show his LinkedIn profile",
    "What has he published on GitHub?",
    "Show his LeetCode statistics",
    "Where can I read his Medium articles?",
    "View his résumé",
  ],
};
export type Topic = keyof typeof topics;
export const descriptions: Record<Topic, string> = {
  Overview: "Profile & engineering journey",
  Hiring: "Experience, résumé & certifications",
  Business: "Leadership & project impact",
  Technical: "Stack, architecture & integrations",
  Profiles: "LinkedIn, GitHub, Medium & LeetCode",
};
