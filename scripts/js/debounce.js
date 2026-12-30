#!/usr/bin/node

// @title: My script
// @description: What it does, in one line.
// @tags: fun, bash
// @run: ./my-script.sh
// @date: MM/DD/YYYY


export function debounce(fn, wait = 250) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}
