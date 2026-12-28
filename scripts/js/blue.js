#!/usr/bin/env node

const colors = ["\x1b[44m", "\x1b[104m", "\x1b[46m", "\x1b[94m"];
const reset = "\x1b[0m";
const line = "  da ba dee da ba di  ";

for (let i = 0; i < 8; i++) {
  const c = colors[i % colors.length];
  console.log(`${c}${line.repeat(3)}${reset}`);
}
console.log("\nI'm blue. The script is done. :)");
