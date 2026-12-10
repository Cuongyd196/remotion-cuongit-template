/**
 * Render a papercraft film (scene + music + paper sounds) to public/papercraft/<Name>/film.mp4.
 *
 *   npx tsx scripts/papercraft-render.ts MoTrangWeb            # 9:16 Reel, duration from narration.json
 *   npx tsx scripts/papercraft-render.ts MoTrangWeb --still 12  # one frame at 12 s, to check a shot
 *
 * Needs the papercraft skill (npx skills add xikhar/papercraft), Python and uv (https://docs.astral.sh/uv/).
 * The skill's plumbing (lib/ and harness.js) is copied into the project when missing; the project itself only keeps
 * index.html, scene.js and narration.json.
 */
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import { spawnSync } from "child_process";

function findSkillDir(): string {
  const candidates = [
    process.env.PAPERCRAFT_SKILL_DIR,
    ".claude/skills/papercraft",
    ".agents/skills/papercraft",
    path.join(os.homedir(), ".claude/skills/papercraft"),
    path.join(os.homedir(), ".agents/skills/papercraft"),
  ].filter(Boolean) as string[];
  for (const c of candidates) {
    const dir = path.resolve(c);
    if (fs.existsSync(path.join(dir, "scripts", "capture.py"))) return dir;
  }
  throw new Error(
    "papercraft skill not found. Install it with:  npx skills add xikhar/papercraft\n" +
      "(or set PAPERCRAFT_SKILL_DIR to the folder that holds its SKILL.md)"
  );
}

function arg(flag: string): string | undefined {
  const i = process.argv.indexOf(flag);
  return i > 0 ? process.argv[i + 1] : undefined;
}

function main() {
  const name = process.argv[2];
  if (!name || name.startsWith("--")) throw new Error("Usage: npx tsx scripts/papercraft-render.ts <Name> [--size reel] [--still SEC]");
  const project = path.resolve("papercraft", name);
  if (!fs.existsSync(path.join(project, "scene.js"))) throw new Error(`Missing ${project}/scene.js`);
  const skill = findSkillDir();

  // the plumbing from the skill, as the skill's own templates ship it
  const libSrc = path.join(skill, "assets", "lib");
  fs.mkdirSync(path.join(project, "lib"), { recursive: true });
  for (const f of fs.readdirSync(libSrc)) {
    const dst = path.join(project, "lib", f);
    if (!fs.existsSync(dst)) fs.copyFileSync(path.join(libSrc, f), dst);
  }
  const harness = path.join(project, "harness.js");
  if (!fs.existsSync(harness)) fs.copyFileSync(path.join(skill, "assets", "templates", "popup-3d", "harness.js"), harness);

  if (spawnSync("uv", ["--version"], { stdio: "ignore" }).status !== 0) {
    throw new Error("uv not found. Install it: https://docs.astral.sh/uv/getting-started/installation/");
  }

  const narrationPath = path.join(project, "narration.json");
  const duration = Number(arg("--duration") ?? (fs.existsSync(narrationPath) ? JSON.parse(fs.readFileSync(narrationPath, "utf8")).duration : 60));
  const size = arg("--size") ?? "reel";
  const still = arg("--still");
  const shot = still ? `${name}-${still.replace(".", "_")}s:time=${still}` : `film:timeline=${duration},30`;
  const pyArgs = ["run", "--quiet", "--with", "playwright", "--with", "numpy", "--with", "pillow", "python",
    path.join(skill, "scripts", "capture.py"), project, shot, "--size", size, ...(still ? [] : ["--audio", "--verify-frames", "6"])];

  console.log(`🎞️  papercraft: ${still ? `still at ${still}s` : `${duration}s film`} (${size}) from ${path.relative(process.cwd(), project)}`);
  const run = spawnSync("uv", pyArgs, { cwd: skill, stdio: "inherit" });
  if (run.status !== 0) throw new Error(`capture.py failed (exit ${run.status}). If Chromium is missing: uv run --with playwright python -m playwright install chromium`);

  if (still) {
    console.log(`🖼️  ${path.join(project, "frames", `${name}-${still.replace(".", "_")}s.png`)}`);
    return;
  }
  const out = path.resolve("public", "papercraft", name);
  fs.mkdirSync(out, { recursive: true });
  fs.copyFileSync(path.join(project, "frames", "film.mp4"), path.join(out, "film.mp4"));
  console.log(`✅ public/papercraft/${name}/film.mp4 (verify frames in papercraft/${name}/frames/film_verify/)`);
}

try {
  main();
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 1;
}
