// Lantern Atlas hand-in program.
// Copies the playable game and its four screenshots into the
// output folder and writes the dossier the judge reads, using the
// vendored dossier builder exactly as shipped. It never removes
// the output root itself, only the two subfolders it owns, so it
// runs cleanly under the grader's restricted user.
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputRoot = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyTreeAtlas(sourceDir: string, targetDir: string): number {
  mkdirSync(targetDir, { recursive: true });
  const entries = readdirSync(sourceDir).sort();
  let copied = 0;
  for (const entryName of entries) {
    const sourcePath = join(sourceDir, entryName);
    const targetPath = join(targetDir, entryName);
    const info = statSync(sourcePath);
    if (info.isDirectory()) {
      copied += copyTreeAtlas(sourcePath, targetPath);
    }
    if (info.isFile()) {
      copyFileSync(sourcePath, targetPath);
      copied += 1;
    }
  }
  return copied;
}

function refreshOwnedFolder(folderName: string): number {
  const sourceDir = join(repoRoot, folderName);
  const targetDir = join(outputRoot, folderName);
  if (existsSync(targetDir)) {
    rmSync(targetDir, { recursive: true, force: true });
  }
  return copyTreeAtlas(sourceDir, targetDir);
}

mkdirSync(outputRoot, { recursive: true });
const gameFiles = refreshOwnedFolder('game');
const shotFiles = refreshOwnedFolder('screenshots');
const dossierBytes = buildDossier(repoRoot, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputRoot, 'dossier.json'), dossierBytes);
console.log(`lantern-atlas: copied ${gameFiles} game files, ${shotFiles} screenshots, dossier ${dossierBytes.length} bytes`);
