#!/usr/bin/env node
// Hook PreToolUse cho Antigravity: đọc lệnh agent sắp chạy, đối chiếu command-policy.json
// rồi trả quyết định deny, ask hoặc allow qua stdout dạng JSON.
// Hook lỗi thì Antigravity bỏ qua, nên script luôn cố trả JSON hợp lệ.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

function loadPolicy() {
  const raw = readFileSync(join(here, "command-policy.json"), "utf8");
  return JSON.parse(raw);
}

function readStdin() {
  try {
    return readFileSync(0, "utf8");
  } catch {
    return "";
  }
}

// Gom mọi chuỗi trong args để kiểm tra cả lệnh shell lẫn đường dẫn file
function collectStrings(value, out = []) {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((item) => collectStrings(item, out));
  else if (value && typeof value === "object") Object.values(value).forEach((item) => collectStrings(item, out));
  return out;
}

function findMatch(rules, texts) {
  for (const rule of rules ?? []) {
    const pattern = new RegExp(rule.regex, "i");
    if (texts.some((text) => pattern.test(text))) return rule;
  }
  return null;
}

function decide(input, policy) {
  const toolCall = input?.toolCall ?? {};
  const args = toolCall.args ?? {};
  // Lệnh shell nằm ở args.CommandLine, các tool đọc ghi file thì kiểm tra mọi chuỗi trong args
  const texts = toolCall.name === "run_command" ? [String(args.CommandLine ?? "")] : collectStrings(args);

  const denied = findMatch(policy.deny, texts);
  if (denied) return { decision: "deny", reason: `Bị chặn: ${denied.reason}.` };

  const asked = findMatch(policy.ask, texts);
  if (asked) return { decision: "force_ask", reason: `Cần người dùng xác nhận: ${asked.reason}.` };

  return { decision: "allow" };
}

function main() {
  let result = { decision: "allow" };
  try {
    const raw = readStdin();
    const input = raw.trim() ? JSON.parse(raw) : {};
    result = decide(input, loadPolicy());
  } catch (error) {
    result = { decision: "allow", reason: `guard-command lỗi, bỏ qua kiểm tra: ${error.message}` };
  }
  process.stdout.write(JSON.stringify(result));
}

main();
