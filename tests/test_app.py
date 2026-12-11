import re
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


class Collector(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.srcs, self.hrefs = set(), [], []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            assert a["id"] not in self.ids, f"duplicate id {a['id']}"
            self.ids.add(a["id"])
        if tag == "script" and "src" in a:
            self.srcs.append(a["src"])
        if tag == "link" and "href" in a:
            self.hrefs.append(a["href"])


def parse():
    c = Collector()
    c.feed((ROOT / "index.html").read_text())
    return c


def test_assets_linked_and_exist():
    c = parse()
    assert "script.js" in c.srcs and "styles.css" in c.hrefs
    for f in c.srcs + c.hrefs:
        assert (ROOT / f).is_file(), f


def test_script_ids_exist_in_html():
    ids = set(re.findall(r'getElementById\("([^"]+)"\)', (ROOT / "script.js").read_text()))
    assert ids, "script.js references no elements"
    assert ids <= parse().ids, ids - parse().ids
