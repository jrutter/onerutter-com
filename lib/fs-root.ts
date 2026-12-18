import fs from "node:fs";

/**
 * Prefer the Node path (`process.cwd()` is the project root). On Workers,
 * cwd is `/bundle`, so fall back to that root and to OpenNext's traced copy.
 */
export function existingPath(nodePath: string, relativeFromRoot: string) {
  if (fs.existsSync(nodePath)) return nodePath;

  const fallbacks = [
    `/bundle/${relativeFromRoot}`,
    `/bundle/server-functions/default/${relativeFromRoot}`,
    `${process.cwd()}/server-functions/default/${relativeFromRoot}`,
  ];
  for (const candidate of fallbacks) {
    if (fs.existsSync(/* turbopackIgnore: true */ candidate)) return candidate;
  }
  return nodePath;
}
