#!/usr/bin/env bash


"$@" 2>&1 | tr '[:lower:]' '[:upper:]'
