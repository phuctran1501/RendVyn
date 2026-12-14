#!/usr/bin/env node
// Đo độ tương phản WCAG cho các cặp màu khai báo trong DESIGN_SYSTEM.md.
// Cách dùng:
//   node scripts/design/contrast.mjs                     kiểm tra danh sách contrast trong frontmatter
//   node scripts/design/contrast.mjs "#1f2937" "#ffffff" đo nhanh một cặp mã màu
//   node scripts/design/contrast.mjs --if-approved       chỉ kiểm tra khi DESIGN_SYSTEM.md đã approved, dùng trong CI
// Thoát mã 1 nếu có cặp chưa đạt 4.5:1 hoặc thiếu giá trị màu.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

function hexToRgb(hex) {
  const clean = hex.replace("#", "").trim();
  const full = clean.length === 3 ? [...clean].map((c) => c + c).join("") : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) throw new Error(`Mã màu không hợp lệ: ${hex}`);
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
}

// Độ sáng tương đối theo công thức của WCAG 2.1
function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(fg, bg) {
  const [a, b] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

const verdict = (r) => (r >= 7 ? "AAA" : r >= 4.5 ? "AA" : r >= 3 ? "Chỉ chữ lớn" : "Không đạt");

// Đọc khối colors và contrast trong frontmatter, chỉ hỗ trợ đúng dạng đang dùng trong DESIGN_SYSTEM.md
function readTokens() {
  const text = readFileSync(join(root, "DESIGN_SYSTEM.md"), "utf8");
  const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
  const colors = {};
  const pairs = [];
  const status = fm.match(/^status:\s*"?(\w+)"?/m)?.[1] ?? "";
  let section = null;
  for (const line of fm.split(/\r?\n/)) {
    if (/^\S/.test(line)) section = line.split(":")[0];
    const color = line.match(/^\s{2}([\w-]+):\s*"?([^"]*)"?\s*$/);
    if (section === "colors" && color) colors[color[1]] = color[2].trim();
    const pair = line.match(/^\s{2}-\s*\[\s*([\w-]+)\s*,\s*([\w-]+)\s*\]/);
    if (section === "contrast" && pair) pairs.push([pair[1], pair[2]]);
  }
  return { colors, pairs, status };
}

function main() {
  const [fgArg, bgArg] = process.argv.slice(2);
  if (fgArg && bgArg) {
    const r = ratio(fgArg, bgArg);
    console.log(`${fgArg} trên ${bgArg}: ${r.toFixed(2)}:1 ${verdict(r)}`);
    process.exit(r >= 4.5 ? 0 : 1);
  }

  const { colors, pairs, status } = readTokens();
  // CI chỉ kiểm tra khi design system đã duyệt, để kit mới tạo chưa điền màu không bị báo đỏ
  if (process.argv.includes("--if-approved") && status !== "approved") {
    console.log(`DESIGN_SYSTEM.md đang ở trạng thái ${status || "chưa có"}, bỏ qua kiểm tra tương phản.`);
    return;
  }
  let failed = 0;
  for (const [fg, bg] of pairs) {
    if (!colors[fg] || !colors[bg]) {
      console.log(`${fg} trên ${bg}: thiếu giá trị màu`);
      failed++;
      continue;
    }
    const r = ratio(colors[fg], colors[bg]);
    if (r < 4.5) failed++;
    console.log(`${fg} trên ${bg}: ${r.toFixed(2)}:1 ${verdict(r)}`);
  }
  console.log(failed ? `${failed} cặp chưa đạt 4.5:1 hoặc thiếu màu.` : "Mọi cặp đều đạt 4.5:1.");
  process.exit(failed ? 1 : 0);
}

main();
