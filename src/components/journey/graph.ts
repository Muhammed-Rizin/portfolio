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
    const chapter = path[0];
    const matches = (id: string) =>
      path.length === 1
        ? paths.get(id)?.[0] === chapter
        : path.some((node) => node.id === id);
    const ids = new Set<string>();
    for (const [a, b] of connections) {
      if (matches(a)) ids.add(b);
      if (matches(b)) ids.add(a);
    }
    if (path.length === 1)
      chapters.find((c) => c === chapter)?.related.forEach((id) => ids.add(id));
    return Array.from(ids)
      .flatMap((id) => {
        const target = paths.get(id);
        return target && target[0] !== chapter
          ? [target[target.length - 1]]
          : [];
      })
      .slice(0, 4);
  }
  return { paths, connected };
}
