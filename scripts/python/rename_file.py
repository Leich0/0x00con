#!/usr/bin/env python3


# @title: Batch Renamer
# @description: Renames files in the current folder with a find/replace pair, showing a dry-run preview first.
# @tags: files, useful, regex
# @run: python3 rename-files.py "old" "new" [--apply]
# @date: 10/18/2026

import re
import sys
from pathlib import Path

if len(sys.argv) < 3:
    sys.exit("usage: rename-files.py FIND REPLACE [--apply]")

find, replace = sys.argv[1], sys.argv[2]
apply = "--apply" in sys.argv[3:]
for path in sorted(Path(".").iterdir()):
    if path.is_file():
        new_name = re.sub(find, replace, path.name)
        if new_name != path.name:
            print(f"{path.name} -> {new_name}")
            if apply:
                path.rename(path.with_name(new_name))
