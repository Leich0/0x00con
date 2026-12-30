#!/usr/bin/env bash

# @title: disk usage
# @description: What it does, in one line.
# @tags: fun, bash
# @run: ./disk_usage.sh
# @date: 12/27/2026

target="${1:-.}"
du -h | awk '{$1=$1; print}'

# (this one is kinda silly)
