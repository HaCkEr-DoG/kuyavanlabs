# Kuyavan Labs

Run the storefront with Python 3.10 or later.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python server.py
```

Open [the local storefront](http://127.0.0.1:8000/). The Python server saves orders and enquiries to the excluded private directory. On macOS, run Connect Google Drive.command to select a private synced folder for the enquiry export. The export is regenerated from local records and will overwrite manual edits.
