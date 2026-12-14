#!/usr/bin/env node
// Chuẩn bị máy để làm việc với repo: kiểm tra công cụ, tạo file .env từ mẫu, cài git hook.
// Không cài package và không sửa file .env đã có.
// Cách dùng:
//   node scripts/setup.mjs            chạy đầy đủ
//   node scripts/setup.mjs --dry-run  chỉ báo sẽ làm gì, không ghi gì

import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dryRun = process.argv.includes("--dry-run");
const isWindows = process.platform === "win32";

let problems = 0;
const ok = (msg) => console.log(`  [ok]     ${msg}`);
const warn = (msg) => console.log(`  [thiếu]  ${msg}`);
const fail = (msg) => {
  problems++;
  console.log(`  [lỗi]    ${msg}`);
};
const todo = (msg) => console.log(`  [sẽ làm] ${msg}`);

function run(cmd, args) {
  try {
    return execFileSync(cmd, args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], shell: isWindows }).trim();
  } catch {
    return null;
  }
}

function requiredNodeMajor() {
  const nvmrc = join(root, ".nvmrc");
  if (existsSync(nvmrc)) return parseInt(readFileSync(nvmrc, "utf8").replace(/[^\d.]/g, ""), 10);
  return 20;
}

// Bước 1: công cụ trên máy
function checkTools() {
  console.log("\n1. Công cụ trên máy");
  const need = requiredNodeMajor();
  const major = parseInt(process.versions.node.split(".")[0], 10);
  if (major >= need) ok(`Node.js ${process.versions.node}`);
  else fail(`Node.js ${process.versions.node}, cần từ ${need} trở lên`);

  const tools = [
    { name: "git", args: ["--version"], required: true, hint: "https://git-scm.com" },
    { name: "gitleaks", args: ["version"], required: false, hint: "winget install gitleaks, hoặc brew install gitleaks" },
    { name: "graphify", args: ["--help"], required: false, hint: "xem hướng dẫn cài graphify, dùng cho agent tra cứu code" },
    { name: "playwright-cli", args: ["--version"], required: false, hint: "npm install -g @playwright/cli, dùng cho agent kiểm tra giao diện" },
    { name: "gh", args: ["--version"], required: false, hint: "winget install GitHub.cli, dùng để tạo repo và PR" },
    { name: "docker", args: ["--version"], required: false, hint: "Docker Desktop, chỉ cần khi chạy bằng Docker Compose" },
  ];
  for (const tool of tools) {
    const out = run(tool.name, tool.args);
    if (out !== null) ok(`${tool.name} ${out.split("\n")[0]}`);
    else if (tool.required) fail(`${tool.name} chưa cài. ${tool.hint}`);
    else warn(`${tool.name} chưa cài. ${tool.hint}`);
  }
}

// Thư mục gốc và mọi thư mục FE_* và BE_* ở gốc repo
function appDirs() {
  return [root, ...readdirSync(root).filter((n) => /^(FE|BE)_/.test(n)).map((n) => join(root, n)).filter((p) => statSync(p).isDirectory())];
}

// Bước 2: tạo .env từ .env.example nếu chưa có
function prepareEnv() {
  console.log("\n2. File môi trường");
  for (const dir of appDirs()) {
    const example = join(dir, ".env.example");
    const target = join(dir, ".env");
    const label = relative(root, target) || ".env";
    if (!existsSync(example)) continue;
    if (existsSync(target)) {
      ok(`${label} đã có, giữ nguyên`);
      continue;
    }
    if (dryRun) todo(`tạo ${label} từ .env.example`);
    else {
      copyFileSync(example, target);
      ok(`đã tạo ${label} từ .env.example, hãy điền giá trị thật`);
    }
  }
}

// Bước 3: dùng thư mục .githooks của repo làm nơi chứa git hook
function installHooks() {
  console.log("\n3. Git hook");
  if (run("git", ["rev-parse", "--is-inside-work-tree"]) !== "true") {
    warn("thư mục này chưa phải repo git, bỏ qua. Chạy lại sau khi git init");
    return;
  }
  const current = run("git", ["config", "core.hooksPath"]);
  if (current === ".githooks") {
    ok("core.hooksPath đã trỏ tới .githooks");
    return;
  }
  if (dryRun) todo("git config core.hooksPath .githooks");
  else if (run("git", ["config", "core.hooksPath", ".githooks"]) !== null) ok("đã đặt core.hooksPath = .githooks, hook pre-commit sẽ quét bí mật trước khi commit");
  else fail("không đặt được core.hooksPath");
}

// Bước 4: những việc người dùng tự làm vì cần xin phép hoặc cần thông tin riêng
function nextSteps() {
  console.log("\n4. Việc tiếp theo, tự chạy");
  const dirs = appDirs().filter((d) => d !== root && existsSync(join(d, "package.json")));
  if (dirs.length) dirs.forEach((d) => console.log(`  cd ${relative(root, d)} && npm install`));
  else console.log("  Chưa có thư mục FE_* hoặc BE_*. Làm theo KIT.md để bắt đầu dự án.");
  console.log("  Điền giá trị thật vào các file .env, xem SETUP.md mục Biến môi trường");
  console.log("  Antigravity: Settings > Projects > Permission Preset chọn Request Review cho repo này");
}

console.log(dryRun ? "Chạy thử, không ghi gì:" : "Chuẩn bị môi trường:");
checkTools();
prepareEnv();
installHooks();
nextSteps();
console.log(problems ? `\nCó ${problems} lỗi cần xử lý trước khi làm việc.` : "\nXong.");
process.exit(problems ? 1 : 0);
