# PKG Tracker

Single-page tracker where engineers record, for each radio link: the PKG download link,
the coordinator, the finish date, and where it stopped if it is not complete.
Includes an Excel export. Sign-in is Claude's own; access is controlled from the Share menu.

## Files
- `index.html` - the whole app (HTML/CSS/JS). Uses the Artifact `db`, `user` and `downloads` capabilities and SheetJS (cdnjs).
- `data/source-links.xlsx` - original list of 97 links.
- `data/links.seed.json` - seed documents for the `links` collection (status `todo`).
- `scripts/make_seed.py` - regenerates the seed from the spreadsheet.

## Publish
Publish `index.html` as a Claude Artifact with capabilities
`{"db": {}, "user": {"scopes": ["profile"]}, "downloads": true}`, then write each entry of
`data/links.seed.json` into the `links` collection (doc id = key).

## Data model (`links/<id>`)
`n, siteA, codeA, siteB, codeB, project, action, pkgUrl, coordinator, status (todo|partial|done), finishedAt (YYYY-MM-DD), note, updatedAt, updatedBy`
