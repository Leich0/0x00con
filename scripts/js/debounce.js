#!/usr/bin/node

// @title: debouncing
// @description: it pisses u off :)
// @tags: fun, bash
// @run: ./debounce.js
// @date: 12/29/2026


export function debounce(fn, wait = 250) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}
