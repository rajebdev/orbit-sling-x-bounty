import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

interface PostManifest {
  url: string;
}

const botRoot = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputRoot = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function loadPostManifest(filePath: string): PostManifest {
  const raw = readFileSync(filePath, 'utf8');
  const parsed = JSON.parse(raw) as Partial<PostManifest>;
  if (typeof parsed.url !== 'string' || parsed.url.trim().length === 0) {
    throw new Error('POST.json must contain a non-empty string "url" field');
  }
  const normalizedUrl = parsed.url.trim();
  if (!/^https:\/\/(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\//i.test(normalizedUrl)) {
    throw new Error(`POST.json url must point to x.com or twitter.com: ${normalizedUrl}`);
  }
  return { url: normalizedUrl };
}

function main(): void {
  const sourcePath = join(botRoot, 'POST.json');
  const destinationPath = join(outputRoot, 'POST.json');

  const manifest = loadPostManifest(sourcePath);
  mkdirSync(outputRoot, { recursive: true, mode: 0o755 });
  writeFileSync(destinationPath, `${JSON.stringify(manifest)}\n`, { encoding: 'utf8', mode: 0o644 });
}

main();
