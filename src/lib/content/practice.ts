export interface LabItem {
  id: string;
  title: string;
  description: string;
  url: string;
}
export interface ActivitySnapshot {
  repos: readonly { name: string; detail: string }[];
  observed: string;
  solved: readonly { level: string; count: number }[];
  source: string;
}
export const lab: readonly LabItem[] = [
  {
    id: "vault",
    title: "Link Vault",
    description: "Organize saved links and resources with enriched metadata.",
    url: "https://github.com/Muhammed-Rizin/link-vault",
  },
  {
    id: "land",
    title: "Land Price Predictor",
    description:
      "Estimate land prices with a scikit-learn model trained on a custom Kannur dataset.",
    url: "https://github.com/Muhammed-Rizin/land-value-predictor",
  },
] as const;
export const activity: ActivitySnapshot = {
  repos: [
    { name: "broadcast-hls", detail: "HLS streaming" },
    { name: "payment-gateway", detail: "Payment integration" },
    { name: "portfolio", detail: "Personal website" },
  ],
  observed: "2026-12-29",
  solved: [
    { level: "Easy", count: 157 },
    { level: "Medium", count: 179 },
    { level: "Hard", count: 48 },
  ],
  source: "https://leetcode-api-faisalshohag.vercel.app/muhammed-rizin",
} as const;
