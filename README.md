# Kuyavan Labs

Run the storefront with Python 3.10 or later.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python server.py
```

Open [the local storefront](http://127.0.0.1:8000/). The Python server saves orders and enquiries to the excluded private directory. On macOS, run Connect Google Drive.command to select a private synced folder for the enquiry export. The export is regenerated from local records and will overwrite manual edits.

## Cloudflare Pages

Connect this repository's main branch using the build command `node build.mjs` and output directory `dist`. Only publish that directory. Pages Functions handles POST /api/enquiries. Create the D1 database kuyavan-enquiries, apply migrations/0001_enquiries.sql, and bind it to production as DB before deploying. Use a separate database for previews.

To download a local Excel report from the authorised Cloudflare account, with Wrangler installed and the Python environment active:

```sh
wrangler d1 execute kuyavan-enquiries --env production --remote --command "SELECT * FROM enquiries ORDER BY received_utc" --json | python export_enquiries.py
```

The report is private/Kuyavan Cloud Enquiries.xlsx. The hosted form writes to D1. The local Python server's Drive folder export covers local records only.
