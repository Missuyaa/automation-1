import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const VENV_DIR = path.join(ROOT, ".venv");
const VENV_PYTHON =
  process.platform === "win32"
    ? path.join(VENV_DIR, "Scripts", "python.exe")
    : path.join(VENV_DIR, "bin", "python");

function findSystemPython(): string {
  const candidates =
    process.platform === "win32"
      ? [
          path.join(process.env.LOCALAPPDATA || "", "Programs", "Python", "Python311", "python.exe"),
          path.join(process.env.LOCALAPPDATA || "", "Programs", "Python", "Python312", "python.exe"),
          "C:\\Program Files\\Python311\\python.exe",
          "C:\\Program Files\\Python312\\python.exe",
          "python",
        ]
      : ["python3", "python"];

  for (const c of candidates) {
    if (c.includes(path.sep) && !fs.existsSync(c)) continue;
    try {
      const out = execSync(`"${c}" --version`, { encoding: "utf-8", stdio: ["ignore", "pipe", "ignore"] });
      if (out.includes("Python 3.")) return c;
    } catch {
      // continue
    }
  }
  throw new Error("Python 3.10+ not found. Please install Python 3.11+ first.");
}

function main() {
  console.log("🐍 Setting up ArboTTS Nina (.venv)...");
  if (!fs.existsSync(VENV_PYTHON)) {
    const sysPy = findSystemPython();
    console.log(`   Creating .venv using ${sysPy}...`);
    execSync(`"${sysPy}" -m venv "${VENV_DIR}"`, { stdio: "inherit" });
  } else {
    console.log(`   Reusing existing .venv at ${VENV_PYTHON}`);
  }

  console.log("📦 Installing ArboTTS & CPU runtime from https://github.com/ARBO-TEAM/arboTTS ...");
  execSync(`"${VENV_PYTHON}" -m pip install --upgrade pip`, { stdio: "inherit" });
  execSync(
    `"${VENV_PYTHON}" -m pip install torch --index-url https://download.pytorch.org/whl/cpu`,
    { stdio: "inherit" }
  );
  execSync(
    `"${VENV_PYTHON}" -m pip install "git+https://github.com/ARBO-TEAM/arboTTS.git"`,
    { stdio: "inherit" }
  );

  console.log("🔍 Verifying ArboTTS Nina FP32 model download & CPU compatibility...");
  execSync(`"${VENV_PYTHON}" scripts/local-tts.py --text "Halo" --out "output/s01-revised/.verify.wav" --verify-only`, {
    stdio: "inherit",
  });

  console.log("✅ ArboTTS Nina setup & verification complete!");
}

main();

