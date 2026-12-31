export const technologyNames = {
  react: "React",
  node: "Node.js",
  express: "Express",
  mongo: "MongoDB",
  typescript: "TypeScript",
  aws: "AWS",
  docker: "Docker",
  firebase: "Firebase",
} as const;
export type TechId = keyof typeof technologyNames;
