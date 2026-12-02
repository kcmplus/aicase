import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from check_release_tag import check_release


class ReleaseTagTests(unittest.TestCase):
    def setUp(self):
        commit = {"object": {"type": "commit", "sha": "release"}}
        self.refs = {"git/ref/tags/v1.2.3": commit, "git/ref/heads/main": commit}

    def check(self, tag="v1.2.3"):
        check_release(tag, "release", self.refs.__getitem__)

    def test_lightweight_and_annotated(self):
        self.check()
        self.refs["git/ref/tags/v1.2.3"] = {"object": {"type": "tag", "sha": "annotation"}}
        self.refs["git/tags/annotation"] = self.refs["git/ref/heads/main"]
        self.check()

    def test_moved_or_missing_refs(self):
        for key in self.refs.copy():
            with self.subTest(key=key):
                original = self.refs.pop(key)
                with self.assertRaises(KeyError):
                    self.check()
                self.refs[key] = {"object": {"type": "commit", "sha": "different"}}
                with self.assertRaises(ValueError):
                    self.check()
                self.refs[key] = original

    def test_other_tag_names(self):
        for name in ("v1", "v1.2.3-rc.1", "checkpoint/v1.2.3"):
            with self.subTest(name=name), self.assertRaises(ValueError):
                self.check(name)
