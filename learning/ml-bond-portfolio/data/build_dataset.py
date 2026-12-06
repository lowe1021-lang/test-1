"""Download euro area AAA yield-curve spot rates from the ECB Data Portal
and save a small month-end CSV (ea_aaa_spot_monthly.csv) next to this file.

You do not need to run this for Lesson 1: the CSV is already here.
It exists so anyone can rebuild the data from the original source.

Run:  python build_dataset.py
"""
from datetime import date
from io import StringIO
from pathlib import Path
from urllib.request import urlopen

import pandas as pd

BASE = "https://data-api.ecb.europa.eu/service/data/YC/"
# AAA euro area government curve, Svensson model, spot rate, continuous compounding
SERIES = {
    "y1": "B.U2.EUR.4F.G_N_A.SV_C_YM.SR_1Y",
    "y2": "B.U2.EUR.4F.G_N_A.SV_C_YM.SR_2Y",
    "y9": "B.U2.EUR.4F.G_N_A.SV_C_YM.SR_9Y",
    "y10": "B.U2.EUR.4F.G_N_A.SV_C_YM.SR_10Y",
}

cols = {}
for name, key in SERIES.items():
    with urlopen(BASE + key + "?format=csvdata", timeout=120) as r:
        raw = pd.read_csv(StringIO(r.read().decode("utf-8")),
                          usecols=["TIME_PERIOD", "OBS_VALUE"],
                          parse_dates=["TIME_PERIOD"])
    cols[name] = raw.set_index("TIME_PERIOD")["OBS_VALUE"]

daily = pd.DataFrame(cols)
monthly = daily.resample("ME").last()          # last business day of each month
this_month_end = pd.Timestamp(date.today()) + pd.offsets.MonthEnd(0)
monthly = monthly[monthly.index < this_month_end]  # drop the unfinished month
monthly.index.name = "date"
out = Path(__file__).with_name("ea_aaa_spot_monthly.csv")
monthly.round(4).to_csv(out)
print(f"Saved {len(monthly)} months, {monthly.index[0]:%Y-%m} to {monthly.index[-1]:%Y-%m}, to {out}")
