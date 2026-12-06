# Data

## `ea_aaa_spot_monthly.csv`

Month-end euro area **AAA** government bond spot rates, in percent, continuously compounded. The yield curve is fitted with the Svensson model by the ECB.

| Column | Meaning | ECB series key (dataset `YC`) |
|---|---|---|
| `date` | Last calendar day of the month. The value is the last business day's observation in that month. | |
| `y1` | 1-year spot rate | `YC.B.U2.EUR.4F.G_N_A.SV_C_YM.SR_1Y` |
| `y2` | 2-year spot rate | `YC.B.U2.EUR.4F.G_N_A.SV_C_YM.SR_2Y` |
| `y9` | 9-year spot rate | `YC.B.U2.EUR.4F.G_N_A.SV_C_YM.SR_9Y` |
| `y10` | 10-year spot rate | `YC.B.U2.EUR.4F.G_N_A.SV_C_YM.SR_10Y` |

- **Source:** ECB Data Portal, euro area yield curves. API: `https://data-api.ecb.europa.eu/service/data/YC/<key>?format=csvdata`. Methodology: https://data.ecb.europa.eu/methodology/yield-curves
- **Downloaded:** 2026-12-06. The daily data run from 2004-09-06 to 2026-12-03. December 2026 was incomplete, so it was dropped. The file covers 267 months, 2004-09 to 2026-11.
- **Rebuild:** `python build_dataset.py` downloads the data again and overwrites the CSV. Later downloads will add months, and the ECB may revise history.
- **Caveats:** "AAA" is a changing set of issuers (the ECB title says "changing composition"), so the curve's membership changes when ratings change. The rates are model-fitted, not traded yields. Values are rounded to 4 decimals.
