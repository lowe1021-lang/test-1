"""
Lesson 1 exercise: does the euro AAA curve slope predict 10-year bond excess returns?
=====================================================================================

What you will do (about 10 minutes):
  1. Load month-end euro area AAA spot rates (ECB data, already in ../data/).
  2. Build the predictor (10y - 2y slope) and the target (next-12-month excess
     return of a 10-year zero-coupon bond over the 1-year rate).
  3. Split the months by TIME into a training set and a test set.
  4. Fit a straight line (linear regression) on the training set only.
  5. Compare in-sample R^2 with out-of-sample R^2.
  6. Do the same with a deliberately over-flexible model and compare.

How to run (from this folder, in a terminal):
    pip install pandas scikit-learn        # only the first time
    python 0001_oos_r2_curve_slope.py

Read the comments as you go. Lines starting with # are notes for you;
Python ignores them.
"""

from pathlib import Path

import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures

# ---------------------------------------------------------------------------
# 1. Load the data
# ---------------------------------------------------------------------------
# The CSV sits in the data/ folder next to this exercises/ folder.
csv_path = Path(__file__).resolve().parent.parent / "data" / "ea_aaa_spot_monthly.csv"

# read_csv gives us a "DataFrame": think of it as a spreadsheet table.
# index_col="date" makes the date column the row labels; parse_dates turns
# the text "2004-09-30" into real dates we can compare.
df = pd.read_csv(csv_path, index_col="date", parse_dates=True)

# Columns y1, y2, y9, y10 are spot rates in percent (continuous compounding).
print("First rows of the data:")
print(df.head(3))
print()

# ---------------------------------------------------------------------------
# 2. Build the predictor (X) and the target (y)
# ---------------------------------------------------------------------------
# Predictor: the curve slope you know well, 10y minus 2y, in percentage points.
df["slope"] = df["y10"] - df["y2"]

# Target: the log excess return, over the next 12 months, of buying a 10-year
# zero today and selling it as a 9-year zero in a year, minus the 1-year rate:
#     rx(t) = 10 * y10(t) - 9 * y9(t+12) - 1 * y1(t)        (in percent)
# .shift(-12) pulls the value from 12 rows (12 months) LATER onto today's row.
# So each row holds today's slope and the return we will only know in a year.
df["rx"] = 10 * df["y10"] - 9 * df["y9"].shift(-12) - df["y1"]

# The last 12 months have no future yet, so rx is missing there: drop them.
data = df.dropna()
print(f"Usable months: {len(data)} "
      f"({data.index[0]:%Y-%m} to {data.index[-1]:%Y-%m})")

# ---------------------------------------------------------------------------
# 3. Split by time (never shuffle time series!)
# ---------------------------------------------------------------------------
TEST_STARTS_AFTER = pd.Timestamp("2015-12-31")

# A training row dated t needs y9 at t+12 months to compute its target.
# To be sure no training answer uses data from inside the test period, we only
# train on rows whose 12-month answer was already known by the split date:
# that means rows dated at least 12 months before it. (This 12-month gap
# protects against look-ahead bias.)
last_train_date = TEST_STARTS_AFTER - pd.DateOffset(months=12)

train = data[data.index <= last_train_date]
test = data[data.index > TEST_STARTS_AFTER]
print(f"Training set: {len(train)} months ({train.index[0]:%Y-%m} to {train.index[-1]:%Y-%m})")
print(f"Test set:     {len(test)} months ({test.index[0]:%Y-%m} to {test.index[-1]:%Y-%m})")
print()

# scikit-learn wants X as a table (double brackets) and y as one column.
X_train, y_train = train[["slope"]], train["rx"]
X_test, y_test = test[["slope"]], test["rx"]


# ---------------------------------------------------------------------------
# Helper: out-of-sample R^2 against the historical-mean benchmark
# ---------------------------------------------------------------------------
def oos_r2(actual, predicted, benchmark):
    """1 - (model's squared errors) / (benchmark's squared errors).
    > 0: the model beat the benchmark in the test period.
    < 0: you would have done better just forecasting the benchmark."""
    sse_model = ((actual - predicted) ** 2).sum()
    sse_bench = ((actual - benchmark) ** 2).sum()
    return 1 - sse_model / sse_bench


# The benchmark: "excess returns will be what they averaged in training".
# It uses only training data, so it was knowable at the split date.
benchmark = y_train.mean()
print(f"Benchmark forecast (training-mean excess return): {benchmark:.2f}% a year")
print()

# ---------------------------------------------------------------------------
# 4. Model A: a straight line (ordinary linear regression)
# ---------------------------------------------------------------------------
line = LinearRegression()
line.fit(X_train, y_train)        # learns intercept and slope from TRAINING only

r2_in = line.score(X_train, y_train)            # R^2 on data it has seen
r2_out = oos_r2(y_test, line.predict(X_test), benchmark)  # data it has NOT seen

print("Model A: straight line, rx = a + b * slope")
print(f"  fitted: rx = {line.intercept_:.2f} + {line.coef_[0]:.2f} * slope")
print(f"  in-sample R^2      = {r2_in:.2f}")
print(f"  out-of-sample R^2  = {r2_out:.2f}")
print()

# ---------------------------------------------------------------------------
# 5. Model B: a deliberately over-flexible curve (degree-5 polynomial)
# ---------------------------------------------------------------------------
# Same single predictor, but the model may use slope, slope^2, ..., slope^5.
# More knobs = it can bend to fit the training noise.
wiggly = make_pipeline(PolynomialFeatures(degree=5), LinearRegression())
wiggly.fit(X_train, y_train)

r2_in_b = wiggly.score(X_train, y_train)
r2_out_b = oos_r2(y_test, wiggly.predict(X_test), benchmark)

print("Model B: degree-5 polynomial in slope")
print(f"  in-sample R^2      = {r2_in_b:.2f}")
print(f"  out-of-sample R^2  = {r2_out_b:.2f}")
print()

# ---------------------------------------------------------------------------
# 6. A clue about WHY model B fails
# ---------------------------------------------------------------------------
print(f"Slope range in training: {X_train['slope'].min():.2f} to {X_train['slope'].max():.2f} pp")
print(f"Slope range in test:     {X_test['slope'].min():.2f} to {X_test['slope'].max():.2f} pp")

# ---------------------------------------------------------------------------
# Try this (optional, 2 minutes):
#   * Change TEST_STARTS_AFTER to "2012-12-31" or "2019-12-31" and re-run.
#     Do the numbers stay similar? Small test sets give noisy answers.
#   * Change degree=5 to degree=3. Then ask yourself: if I pick the degree
#     because it scored best on the test set, is my test still honest?
# ---------------------------------------------------------------------------
