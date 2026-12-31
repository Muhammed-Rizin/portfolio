// Matching hints are separate from the visitor's original question and provider prompt.
const words: [RegExp, string][] = [
  [/സുലൈമാൻ|സുലൈമാന|സുലൈമാന്/, "sulaiman"],
  [/വിജിലൻസ്|വിജിലൻസ/, "vcms"],
  [/കാർഗോ|വിമാനത്താവള/, "cargo"],
  [/സബ്.?സ്റ്റേഷൻ/, "tsm"],
  [/മെഡ്സിറ്റി/, "medcity"],
  [/കരിയർലിങ്ക്/, "careerlink"],
  [/വിദ്യാഭ്യാസ|പഠനം|ബിരുദ/, "education"],
  [/സർട്ടിഫിക്ക|സാക്ഷ്യപത്ര/, "certifications"],
  [/ആരാണ്|പരിചയപ്പെടുത്ത|പ്രവൃത്തിപരിചയം|അനുഭവം/, "who is rizin"],
  [/സാങ്കേതിക|സാങ്കേതികവിദ്യ|ടെക് സ്റ്റാക്ക്/, "stack"],
  [/പദ്ധതികൾ|പ്രോജ[കക്]+്?റ്റുകൾ|പ്രോജക്ടുകൾ/, "projects"],
  [/ചുമതല|പങ്ക്/, "role"],
  [/ഹോസ്റ്റി|വിന്യാസ/, "hosting"],
  [/ഇന്റഗ്രേഷ|സംയോജന/, "integrations"],
  [/കണക്കുകൾ|എത്ര/, "stats"],
  [/വ്യക്തിഗത/, "personal projects"],
  [/ഗിറ്റ്ഹബ്/, "github repos"],
  [/ലീറ്റ്കോഡ്/, "leetcode stats"],
  [/ബന്ധപ്പെട/, "contact"],
  [/ലഭ്യത|ശമ്പളം/, "availability"],
  [/അതിന്റെ|അതിൽ/, "its"],
  [/വിശദമായി|കൂടുതൽ/, "tell me more"],
];
export const isMalayalam = (q: string) => /[\u0d00-\u0d7f]/u.test(q);
export const matchText = (q: string) =>
  [
    q,
    ...words.filter(([pattern]) => pattern.test(q)).map(([, hint]) => hint),
  ].join(" ");
