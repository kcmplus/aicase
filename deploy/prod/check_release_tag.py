"""Check that the selected tag still identifies this commit in main history."""
import json
import os
import re
import subprocess
import urllib.request


def check_release(tag, commit, lookup):
    if not re.fullmatch(r"v[0-9]+\.[0-9]+\.[0-9]+", tag):
        raise ValueError(f"Expected a release tag such as v1.2.3, got {tag!r}")
    obj = lookup(f"git/ref/tags/{tag}")["object"]
    while obj["type"] == "tag":  # Peel annotated tags to the release commit.
        obj = lookup(f"git/tags/{obj['sha']}")["object"]
    if obj["type"] != "commit" or obj["sha"] != commit:
        raise ValueError("Release tag no longer points to the checked-out commit")
    comparison = lookup(f"compare/{commit}...main?per_page=1")
    if comparison["status"] not in {"ahead", "identical"}:
        raise ValueError("The selected release commit must be part of main history")


def github_lookup(path):
    url = f"{os.environ['GITHUB_API_URL']}/repos/{os.environ['GITHUB_REPOSITORY']}/{path}"
    request = urllib.request.Request(url, headers={"Authorization": "Bearer " + os.environ["GH_TOKEN"]})
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.load(response)


if __name__ == "__main__":
    head = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
    check_release(os.environ["GITHUB_REF_NAME"], head, github_lookup)
