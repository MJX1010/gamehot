import { parse } from "@babel/parser";
import { existsSync, globSync, readFileSync } from "node:fs";
import path from "node:path";
import { sourceFiles } from "./source-checks.ts";

const root = path.resolve(import.meta.dirname, "..");
const code = /\.(?:tsx?|m?js)$/;

// Check the source graph even when node_modules contains compiled packages instead of links.
const workspaces: string[] = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8")).workspaces;
const packages = new Map<string, { dir: string; exports: Record<string, string> }>();
for (const file of globSync(workspaces.map(dir => dir + "/package.json"), { cwd: root })) {
  const manifest = JSON.parse(readFileSync(path.join(root, file), "utf8"));
  packages.set(manifest.name, { dir: path.dirname(file).split(path.sep).join("/"), exports: manifest.exports ?? {} });
}

/** The web alias uses Vite's extension lookup. Local packages export a file or a trailing wildcard. */
export function workspaceImportPath(file: string, spec: string): string | undefined {
  if (spec.startsWith(".")) return path.posix.join(path.posix.dirname(file), spec);
  if (spec.startsWith("@aihot/web/")) return path.posix.join("apps/web/app", spec.slice("@aihot/web/".length));
  if (!spec.startsWith("@aihot/")) return;
  const [, name, ...parts] = spec.split("/");
  const pkg = packages.get("@aihot/" + name);
  const key = parts.length ? "./" + parts.join("/") : ".";
  if (pkg) {
    if (pkg.exports[key]) return path.posix.join(pkg.dir, pkg.exports[key]);
    for (const [pattern, target] of Object.entries(pkg.exports)) {
      if (pattern.endsWith("/*") && key.startsWith(pattern.slice(0, -1))) {
        return path.posix.join(pkg.dir, target.replace("*", key.slice(pattern.length - 1)));
      }
    }
  }
  throw Error(`无法解析工作区导出：${file} → ${spec}`);
}

/** Static ES imports and re-exports load both files during initialization. A later import() does not. */
export function staticImportGraph() {
  const files = sourceFiles("apps", "packages", "modules", "site", "industry", "clients", "scripts", "ops")
    .filter(file => code.test(file) && !/(?:^|\/)tests?\/|\.test\.|\.d\.ts$/.test(file));
  const graph = new Map(files.map(file => [file, new Set<string>()]));
  for (const [file, imports] of graph) {
    const program = parse(readFileSync(path.join(root, file), "utf8"), {
      sourceType: "unambiguous", plugins: ["typescript", ...(file.endsWith(".tsx") ? ["jsx" as const] : []), "importAttributes"],
    }).program;
    for (const node of program.body) {
      if (node.type !== "ImportDeclaration" && node.type !== "ExportNamedDeclaration" && node.type !== "ExportAllDeclaration") continue;
      if (node.type === "ImportDeclaration" ? node.importKind === "type" : node.exportKind === "type") continue;
      const spec = node.source?.value;
      if (!spec || /\?(?:raw|url)$/.test(spec)) continue;
      const name = workspaceImportPath(file, spec.split("?")[0]!);
      if (name === undefined) continue;
      const target = [name, name + ".ts", name + ".tsx", name + "/index.ts", name + "/index.tsx"].find(f => graph.has(f));
      if (target) imports.add(target);
      else if (code.test(name) || !existsSync(path.join(root, name))) throw Error(`无法解析本地依赖：${file} → ${spec}`);
    }
  }
  return graph;
}

/** Report a path back to each ancestor encountered by depth-first traversal. */
export function importCycles(graph: Map<string, Set<string>>) {
  const visited = new Set<string>();
  const stack = new Set<string>();
  const found: string[][] = [];
  function visit(file: string) {
    if (stack.has(file)) {
      const chain = [...stack];
      found.push([...chain.slice(chain.indexOf(file)), file]);
      return;
    }
    if (visited.has(file)) return;
    visited.add(file);
    stack.add(file);
    for (const dependency of graph.get(file)!) visit(dependency);
    stack.delete(file);
  }
  for (const file of graph.keys()) visit(file);
  return found;
}

// Inspect the same graph used by CI without storing a second copy of the dependency map: `node tests/import-graph.ts`.
// Queue names, hook callbacks, SQL references, Vite assets and dynamic imports are not in it; follow those by hand.
if (import.meta.main) console.log(JSON.stringify(Object.fromEntries([...staticImportGraph()].map(([file, deps]) => [file, [...deps]])), null, 2));
