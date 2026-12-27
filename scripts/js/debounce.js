// @title: Debounce
// @description: The tiny debounce function you keep re-writing in every project. Zero dependencies.
// @tags: snippet, useful, browser
// @run: import { debounce } from "./debounce.js";
// @date: 2026-09-09

export function debounce(fn, wait = 250) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}
