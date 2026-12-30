#!/usr/bin/env python3


# @title: Excuse Generator
# @description: Prints a random, extremely plausible excuse for why the code doesn't work.
# @tags: fun, python, generator
# @run: python3 excuse-generator.py
# @date: 12/14/2026

import random

SUBJECTS = ["the cache", "the DNS", "a stale build", "the staging server", "cosmic rays"]
VERBS = ["didn't refresh", "is lying", "is haunted", "timed out", "ate the config"]
ENDINGS = ["again.", "on purpose.", "only on Tuesdays.", "when nobody is watching.", "between 3 and 4 pm."]

print(f"It's not a bug: {random.choice(SUBJECTS)} {random.choice(VERBS)} {random.choice(ENDINGS)}")
