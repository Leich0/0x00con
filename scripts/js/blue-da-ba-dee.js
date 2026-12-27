#!/usr/bin/env node
// @title: Blue Da Ba Dee
// @description: Paints your terminal blue-ish and prints a certain 1999 earworm. You have been warned.
// @tags: fun, music, eiffel65
// @run: node blue-da-ba-dee.js
// @date: 2026-12-01

const colors = ["\x1b[44m", "\x1b[104m", "\x1b[46m", "\x1b[94m"];
const reset = "\x1b[0m";
const line = "  da ba dee da ba di  ";

for (let i = 0; i < 8; i++) {
  const c = colors[i % colors.length];
  console.log(`${c}${line.repeat(3)}${reset}`);
}
console.log("\nI'm blue. The script is done. You're welcome.");
