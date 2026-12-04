import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from check_release_tag import check_release


class ReleaseTagTests(unittest.TestCase):
    def setUp(self):
        commit = {"object": {"type": "commit", "sha": "release"}}
        self.refs = {"git/ref/tags/v1.2.3": commit, "compare/release...main?per_page=1": {"status": "identical"}}

    def check(self, tag="v1.2.3"):
        check_release(tag, "release", self.refs.__getitem__)

    def test_lightweight_and_annotated(self):
        self.check()
        self.refs["git/ref/tags/v1.2.3"] = {"object": {"type": "tag", "sha": "annotation"}}
        self.refs["git/tags/annotation"] = {"object": {"type": "commit", "sha": "release"}}
        self.check()

    def test_earlier_main_release(self):
        self.refs["compare/release...main?per_page=1"] = {"status": "ahead"}
        self.check()

    def test_unmerged_or_diverged_tag(self):
        for status in ("behind", "diverged"):
            with self.subTest(status=status), self.assertRaises(ValueError):
                self.refs["compare/release...main?per_page=1"] = {"status": status}
                self.check()

    def test_missing_or_moved_tag(self):
        del self.refs["git/ref/tags/v1.2.3"]
        with self.assertRaises(KeyError):
            self.check()
        self.refs["git/ref/tags/v1.2.3"] = {"object": {"type": "commit", "sha": "different"}}
        with self.assertRaises(ValueError):
            self.check()

    def test_other_tag_names(self):
        for name in ("v1", "v1.2.3-rc.1", "checkpoint/v1.2.3"):
            with self.subTest(name=name), self.assertRaises(ValueError):
                self.check(name)
