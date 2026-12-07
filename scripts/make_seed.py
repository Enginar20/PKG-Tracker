"""Build data/links.seed.json from data/source-links.xlsx (one doc per radio link)."""
import json, re, sys
import openpyxl

src = sys.argv[1] if len(sys.argv) > 1 else "data/source-links.xlsx"
out = sys.argv[2] if len(sys.argv) > 2 else "data/links.seed.json"
clean = lambda s: re.sub(r"\s+", " ", str(s or "")).strip()
ws = openpyxl.load_workbook(src).active
docs = {}
for i, r in enumerate(list(ws.iter_rows(values_only=True))[1:], 1):
    if not any(r):
        continue
    action = clean(r[5])
    docs[f"l{i:03d}"] = dict(
        n=i, siteA=clean(r[0]), codeA=clean(r[1]), siteB=clean(r[2]), codeB=clean(r[3]),
        project=clean(r[4]), action="New Site" if action.lower() == "new site" else action,
        pkgUrl="", coordinator="", status="todo", finishedAt="", note="")
json.dump(docs, open(out, "w"), ensure_ascii=False, indent=1)
print(len(docs), "links ->", out)
