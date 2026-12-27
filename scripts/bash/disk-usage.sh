#!/usr/bin/env bash
# @title: Disk Usage Detective
# @description: Lists the 10 biggest folders under a path so you can find what's eating your disk.
# @tags: linux, disk, useful
# @run: ./disk-usage.sh [path]
# @date: 2026-11-02

target="${1:-.}"
du -h --max-depth=1 "$target" 2>/dev/null | sort -hr | head -n 10
