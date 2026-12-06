import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const appRoot = path.join(root, "app");
const locales = [
  { name: "Hindi", code: "hi", source: "hindi.ts", generated: "generated/hindi.ts", exportName: "hindi", generatedExport: "generatedHindi" },
  { name: "Sindhi", code: "sd", source: "sindhi.ts", generated: "generated/sindhi.ts", exportName: "sindhi", generatedExport: "generatedSindhi" },
];

async function readTsObject(relativePath, exportName) {
  const filename = path.join(appRoot, "translations", relativePath);
  const source = await readFile(filename, "utf8");
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const translationModule = { exports: {} };
  vm.runInNewContext(js, { module: translationModule, exports: translationModule.exports, Object }, { filename });
  const value = translationModule.exports[exportName];
  if (!value || typeof value !== "object") throw new Error(`Could not load ${exportName} from ${relativePath}`);
  return value;
}

async function listTsx(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await listTsx(full));
    else if (entry.isFile() && entry.name.endsWith(".tsx")) files.push(full);
  }
  return files;
}

function sourceKeys(file, source) {
  const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const keys = new Set();
  const textProps = new Set(["title", "lead", "heading", "text", "description", "placeholder", "label", "alt", "aria-label"]);
  function visit(node) {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === "t") {
      const first = node.arguments[0];
      if (first && ts.isStringLiteral(first)) keys.add(first.text);
    }
    if (ts.isJsxAttribute(node) && ts.isIdentifier(node.name) && textProps.has(node.name.text) && node.initializer && ts.isStringLiteral(node.initializer)) {
      keys.add(node.initializer.text);
    }
    if (ts.isPropertyAssignment(node) && ts.isIdentifier(node.name) && textProps.has(node.name.text) && ts.isStringLiteral(node.initializer)) {
      keys.add(node.initializer.text);
    }
    ts.forEachChild(node, visit);
  }
  visit(ast);
  return keys;
}

const baseDictionaries = await Promise.all(locales.map(locale => readTsObject(locale.source, locale.exportName)));
const generatedDictionaries = await Promise.all(locales.map(locale => readTsObject(locale.generated, locale.generatedExport)));
const allKeys = new Set([...Object.keys(baseDictionaries[0]), ...Object.keys(baseDictionaries[1])]);
for (const file of await listTsx(appRoot)) {
  const source = await readFile(file, "utf8");
  for (const key of sourceKeys(file, source)) allKeys.add(key);
}

const missingByLocale = locales.map((_, index) => [...allKeys].filter(key => !(key in baseDictionaries[index]) && !(key in generatedDictionaries[index])).sort());
const totalMissing = missingByLocale.reduce((count, keys) => count + keys.length, 0);
if (totalMissing === 0) {
  console.log("UI translation dictionaries are complete; no external translation request was made.");
  process.exit(0);
}

const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY;
if (!apiKey) {
  console.error(`${totalMissing} new UI phrase(s) need translation. Set GOOGLE_TRANSLATE_API_KEY and rerun yarn translate:ui.`);
  process.exit(1);
}

function decodeEntities(value) {
  return value
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, String.fromCharCode(34)).replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}

async function translateBatch(strings, target) {
  const endpoint = `https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(apiKey)}`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ q: strings, source: "en", target, format: "text" }),
    signal: AbortSignal.timeout(30_000),
  });
  const body = await response.json();
  if (!response.ok) throw new Error(`Google Translation API returned ${response.status}: ${body.error?.message ?? "request failed"}`);
  const translated = body.data?.translations?.map(item => decodeEntities(item.translatedText));
  if (!Array.isArray(translated) || translated.length !== strings.length || translated.some(value => typeof value !== "string" || !value.trim())) {
    throw new Error(`Google Translation API returned an incomplete ${target} translation batch.`);
  }
  return translated;
}

for (let index = 0; index < locales.length; index++) {
  const locale = locales[index];
  const missing = missingByLocale[index];
  const generated = { ...generatedDictionaries[index] };
  for (let offset = 0; offset < missing.length; offset += 50) {
    const batch = missing.slice(offset, offset + 50);
    const translated = await translateBatch(batch, locale.code);
    batch.forEach((key, i) => { generated[key] = translated[i]; });
  }
  const entries = Object.entries(generated).sort(([a], [b]) => a.localeCompare(b));
  const body = entries.map(([key, value]) => `  ${JSON.stringify(key)}: ${JSON.stringify(value)},`).join("\n");
  const output = `export const ${locale.generatedExport}: Record<string, string> = {\n${body}${body ? "\n" : ""}};\n`;
  await writeFile(path.join(appRoot, "translations", locale.generated), output, "utf8");
  console.log(`${locale.name}: generated ${missing.length} translation(s).`);
}
