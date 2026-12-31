export function sulaimanDetail(q: string, ml: boolean) {
  if (/agent|specialist|how many|ഏജന്റ/.test(q))
    return ml
      ? "2026 ഡിസംബറിലെ ക്രമീകരണത്തിൽ എട്ട് ഏജന്റുകളുണ്ട്. സുലൈമാൻ ജോലികൾ ഏകോപിപ്പിക്കുന്നു. Career കരിയർ ആസൂത്രണം, Jobs ജോലി തിരയൽ, Entertainment സിനിമയും ടിവിയും, Finance (Mono) വ്യക്തിഗത ധനകാര്യം, Research ഗവേഷണം, Radar സാങ്കേതിക വാർത്തകൾ, Forge പ്രോഗ്രാമിങ് എന്നിവ കൈകാര്യം ചെയ്യുന്നു."
      : "The December 2026 configuration had eight agents. Sulaiman routes tasks and verifies results.\n\n• Career plans professional development. Jobs researches openings and tracks applications.\n• Entertainment tracks film and TV. Finance (Mono) handles personal financial organization.\n• Research investigates topics. Radar prepares technology digests. Forge assists with planning and programming.";
  if (/architecture|workflow|integrat|build|offline|host/.test(q))
    return ml
      ? "Windowsൽ പ്രവർത്തിക്കുന്ന OpenClaw ഏകോപകനാണ് സുലൈമാൻ. Telegram വഴി ചോദ്യങ്ങൾ സ്വീകരിച്ച് പ്രത്യേക വർക്ക്‌സ്‌പേസുകളിലേക്ക് നൽകുന്നു. Discord, OpenRouter, MCP എന്നിവ ബന്ധിപ്പിച്ചിട്ടുണ്ട്. മോഡലുകൾ ക്ലൗഡിലും പ്രവർത്തിക്കാം. ബാഹ്യ പ്രവർത്തനങ്ങൾക്ക് റിസിൻ അനുമതി നൽകുന്നു."
      : "Rizin configured OpenClaw on Windows. Telegram reaches the main assistant, while Discord connects specialist workspaces. OpenRouter provides model routing and fallback. Jobs and CineTrack/TMDB tools support job and media workflows through MCP. The setup keeps domain-specific memory and requires human approval for external actions. Local orchestration can use cloud inference.";
}
