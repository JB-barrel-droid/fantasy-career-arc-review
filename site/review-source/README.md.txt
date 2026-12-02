# Fantasy Career ARC

Editable source, historical research, data lineage and tests for NFL career-arc
forecasts and league-adjusted DDF draft values. Start with the handoff below.

- [Agent handoff](collaboration/HANDOFF.md)
- [Prompt for Claude or Muse](collaboration/REVIEW_PROMPT.md)
- [Research pipeline](research_pipeline/README.md)
- [Current forecast pointer](dist/active-forecast-release.json)
- [Current value explanation](dist/value-explanations.html)

## Run the app

No frontend package installation is required. Use Node 22 for the JS checks.

```sh
python3 -m http.server 8817 --bind 127.0.0.1 --directory dist
```

Open `http://127.0.0.1:8817/draft.html` or `/players.html`.

## Validate

```sh
python3 -m venv .venv
.venv/bin/pip install -r collaboration/requirements.txt
```

Restore the private release data archive using the commands in the handoff,
then run `.venv/bin/python scripts/check_current_release.py` (add `--deep` for
the historical audit). Even the current-release checks verify rookie source
hashes against pinned raw inputs, so they require this restore. The restored
files must match their pinned hashes. Do not refresh them from changing upstream
URLs and call the result the same historical snapshot.

## Publication

The owner-private production app is maintained in its separate Sites repository.
This GitHub repo is the collaboration source. A generated public review copy is
published independently; a merge here is not a production model promotion.

See `collaboration/PUBLICATION.md` for the review publisher and owner-private
production synchronization process.
