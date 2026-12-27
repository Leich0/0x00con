#!/usr/bin/env bash
# @title: Scream
# @description: Runs any command and yells its output in ALL CAPS, because quiet output is suspicious.
# @tags: fun, prank, terminal
# @run: ./scream.sh echo "hello world"
# @date: 2026-12-20

"$@" 2>&1 | tr '[:lower:]' '[:upper:]'
