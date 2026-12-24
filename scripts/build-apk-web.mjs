import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const apiDir = path.join(root, "app", "api");
const backupDir = path.join(root, ".api-backup-for-apk");

let moved = false;

try {
  if (fs.existsSync(backupDir)) {
    throw new Error(
      `Found leftover ${backupDir}. Please inspect and restore app/api manually before rebuilding.`
    );
  }

  if (fs.existsSync(apiDir)) {
    fs.renameSync(apiDir, backupDir);
    moved = true;
    console.log("[build:apk-web] Temporarily moved app/api aside for static export...");
  }

  const result = spawnSync("npx", ["next", "build"], {
    stdio: "inherit",
    env: {
      ...process.env,
      BUILD_TARGET: "apk",
    },
    shell: process.platform === "win32",
  });

  if (result.status !== 0) {
    process.exitCode = result.status ?? 1;
  }
} finally {
  if (moved && fs.existsSync(backupDir)) {
    fs.renameSync(backupDir, apiDir);
    console.log("[build:apk-web] Restored app/api cleanly.");
  }
}
