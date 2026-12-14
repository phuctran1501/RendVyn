#!/usr/bin/env node
// Sinh cấu hình Claude Code từ nguồn Antigravity trong .agents/.
// Cách dùng:
//   node scripts/sync-agents.mjs          ghi lại .claude/rules, .claude/skills, .claude/agents, .claude/settings.json
//   node scripts/sync-agents.mjs --check  chỉ so sánh, lệch thì thoát mã 1, dùng trong CI

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, ".agents");
const out = join(root, ".claude");
const agentsDir = join(root, "scripts", "agents");
const checkOnly = process.argv.includes("--check");

// Các thư mục và file trong .claude do script quản lý hoàn toàn
const managedDirs = ["rules", "skills", "agents"];
const managedFiles = ["settings.json"];

const toPosix = (p) => p.split(sep).join("/");
// Đọc file văn bản và đưa ký tự xuống dòng về LF, để Windows bật autocrlf không bị báo lệch giả
const readText = (p) => readFileSync(p, "utf8").replace(/\r\n/g, "\n");
const isText = (p) => /\.(md|json|ya?ml|txt|mjs|js|cjs|ts|sh)$/i.test(p);
const header = (from) => `<!-- Sinh tự động từ ${from} bằng scripts/sync-agents.mjs. Không sửa tay. -->\n\n`;

// Tách frontmatter YAML đơn giản: key: value, danh sách "- item", chuỗi có ngoặc kép
function parseFrontmatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { data: {}, body: text };
  const data = {};
  let listKey = null;
  for (const line of match[1].split(/\r?\n/)) {
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item && listKey) {
      data[listKey].push(unquote(item[1]));
      continue;
    }
    const pair = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (!pair) continue;
    const [, key, value] = pair;
    if (value === "") {
      data[key] = [];
      listKey = key;
    } else {
      data[key] = unquote(value);
      listKey = null;
    }
  }
  return { data, body: text.slice(match[0].length) };
}

function unquote(value) {
  const v = value.trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) return v.slice(1, -1);
  return v;
}

const yamlString = (v) => JSON.stringify(String(v));

function listFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? listFiles(full) : [full];
  });
}

// Rule: trigger glob chuyển thành paths, các trigger khác thành rule luôn nạp
function buildRules(files) {
  const warnings = [];
  for (const file of listFiles(join(src, "rules")).filter((f) => f.endsWith(".md"))) {
    const name = relative(join(src, "rules"), file);
    const { data, body } = parseFrontmatter(readText(file));
    const from = `.agents/rules/${toPosix(name)}`;
    if (data.trigger === "manual") {
      warnings.push(`${from}: trigger manual không có tương đương trong Claude Code, bỏ qua`);
      continue;
    }
    let fm = "";
    if (data.trigger === "glob") {
      const globs = String(data.globs ?? data.glob ?? "").split(",").map((g) => g.trim()).filter(Boolean);
      if (!globs.length) warnings.push(`${from}: trigger glob nhưng thiếu globs`);
      fm = `---\npaths:\n${globs.map((g) => `  - ${yamlString(g)}`).join("\n")}\n---\n\n`;
    } else if (!["always_on", "model_decision"].includes(data.trigger)) {
      warnings.push(`${from}: trigger "${data.trigger}" không hợp lệ, Antigravity sẽ bỏ qua rule này`);
    }
    files.set(join(out, "rules", name), fm + header(from) + body.replace(/^\s+/, ""));
  }
  return warnings;
}

// Skill: định dạng SKILL.md giống nhau ở hai nền tảng nên chép nguyên văn
function buildSkills(files) {
  const base = join(src, "skills");
  for (const file of listFiles(base)) {
    files.set(join(out, "skills", relative(base, file)), isText(file) ? readText(file) : readFileSync(file));
  }
  return [];
}

// Subagent: đổi frontmatter Antigravity sang Claude Code theo sync.config.json
function buildAgents(files, config) {
  const warnings = [];
  for (const file of listFiles(join(src, "agents")).filter((f) => f.endsWith(".md"))) {
    const { data, body } = parseFrontmatter(readText(file));
    const from = `.agents/agents/${toPosix(relative(join(src, "agents"), file))}`;
    const name = data.name;
    if (!name || !data.description) {
      warnings.push(`${from}: thiếu name hoặc description`);
      continue;
    }
    const tools = [];
    for (const tool of Array.isArray(data.tools) ? data.tools : []) {
      if (tool === "send_message") continue;
      const mapped = config.toolMap[tool];
      if (!mapped) warnings.push(`${from}: tool "${tool}" chưa có trong toolMap, bỏ qua`);
      else mapped.forEach((t) => !tools.includes(t) && tools.push(t));
    }
    const model = config.agents?.[name]?.model ?? config.defaultClaudeModel ?? "inherit";
    const fm = [
      "---",
      `name: ${name}`,
      `description: ${yamlString(data.description)}`,
      tools.length ? `tools: ${tools.join(", ")}` : null,
      `model: ${model}`,
      "---",
      "",
    ].filter((l) => l !== null).join("\n");
    files.set(join(out, "agents", `${name}.md`), fm + "\n" + header(from) + body.replace(/^\s+/, ""));
  }
  return warnings;
}

// Settings: phần hooks lấy từ file base, phần permissions lấy từ command-policy.json
function buildSettings(files) {
  const base = JSON.parse(readText(join(agentsDir, "claude-settings.base.json")));
  const policy = JSON.parse(readFileSync(join(agentsDir, "command-policy.json"), "utf8"));
  const pick = (rules) => (rules ?? []).flatMap((r) => r.claude ?? []);
  const settings = {
    $schema: base.$schema,
    permissions: {
      allow: policy.allow?.claude ?? [],
      ask: pick(policy.ask),
      deny: pick(policy.deny),
    },
    ...Object.fromEntries(Object.entries(base).filter(([k]) => k !== "$schema")),
  };
  files.set(join(out, "settings.json"), JSON.stringify(settings, null, 2) + "\n");
  return [];
}

function existingManaged() {
  const found = managedDirs.flatMap((d) => listFiles(join(out, d)));
  for (const f of managedFiles) if (existsSync(join(out, f))) found.push(join(out, f));
  return found;
}

function sameContent(path, content) {
  if (!existsSync(path)) return false;
  if (typeof content === "string") return readText(path) === content;
  return readFileSync(path).equals(content);
}

function main() {
  const config = JSON.parse(readFileSync(join(agentsDir, "sync.config.json"), "utf8"));
  const files = new Map();
  const warnings = [
    ...buildRules(files),
    ...buildSkills(files),
    ...buildAgents(files, config),
    ...buildSettings(files),
  ];
  warnings.forEach((w) => console.warn(`Cảnh báo: ${w}`));

  const stale = existingManaged().filter((f) => !files.has(f));
  const changed = [...files].filter(([path, content]) => !sameContent(path, content)).map(([path]) => path);

  if (checkOnly) {
    if (!changed.length && !stale.length) {
      console.log(".claude đã khớp với .agents.");
      return;
    }
    changed.forEach((f) => console.error(`Lệch: ${toPosix(relative(root, f))}`));
    stale.forEach((f) => console.error(`Thừa: ${toPosix(relative(root, f))}`));
    console.error("Chạy: node scripts/sync-agents.mjs");
    process.exit(1);
  }

  stale.forEach((f) => rmSync(f));
  for (const path of changed) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, files.get(path));
  }
  console.log(`Đã đồng bộ: ${changed.length} file ghi mới, ${stale.length} file thừa đã xóa, tổng ${files.size} file.`);
}

main();
