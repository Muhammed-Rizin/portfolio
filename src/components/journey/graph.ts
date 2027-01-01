import {
  connections,
  type Chapter,
  type JourneyNode,
} from "@/lib/content/chapters";

export function indexJourney(chapters: Chapter[]) {
  const paths = new Map<string, JourneyNode[]>();
  function visit(node: JourneyNode, parents: JourneyNode[]) {
    const path = [...parents, node];
    paths.set(node.id, path);
    node.children?.forEach((child) => visit(child, path));
  }
  chapters.forEach((chapter) => visit(chapter, []));

  function connected(path: JourneyNode[]) {
    const chapter = path[0] as Chapter;
    const targets = new Map<string, string>();
    for (const [a, b, description] of connections) {
      for (const [source, target] of [
        [a, b],
        [b, a],
      ]) {
        if (
          paths.get(source)?.[0] !== chapter ||
          paths.get(target)?.[0] === chapter
        )
          continue;
        if (path.length > 1 && !path.some((node) => node.id === source))
          continue;
        // A selected branch can share a destination with its parent.
        if (!targets.has(target) || path.at(-1)?.id === source)
          targets.set(target, description);
      }
    }
    for (const id of chapter.related) {
      const target = paths.get(id)?.at(-1);
      if (target && !targets.has(id)) targets.set(id, target.desc);
    }
    return [...targets].flatMap(([id, description]) => {
      const target = paths.get(id)?.at(-1);
      if (!target) return [];
      return [{ target, description }];
    });
  }
  return { paths, connected };
}
