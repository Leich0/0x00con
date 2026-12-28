#!/usr/bin/env bash


target="${1:-.}"
du -h --max-depth=1 "$target" 2>/dev/null | sort -hr | head -n 10
