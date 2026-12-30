#!/usr/bin/env bash

# @title: My script
# @description: What it does, in one line.
# @tags: fun, bash
# @run: ./my-script.sh
# @date: 12/27/2026

target="${1:-.}"
du -h --max-depth=1 "$target" 2>/dev/null | sort -hr | head -n 10
