#!/usr/bin/env bash

# @title: screamming
# @description: it uppercases what u give it.
# @tags: fun, bash
# @run: ./scream.sh
# @date: 12/27/2026

"$@" 2>&1 | tr '[:lower:]' '[:upper:]'
