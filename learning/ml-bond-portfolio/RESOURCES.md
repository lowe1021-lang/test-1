# Machine Learning Basics for Bond Portfolio Management Resources

_Last verified: 2026-12-06. Links were checked with web search, because direct page fetches were blocked in the session that built this list. Re-open any link you rely on before citing it._

## Knowledge

Ordered roughly beginner → advanced. **★ = start here.**

- ★ [Book: _An Introduction to Statistical Learning, with Applications in Python_ (ISLP) by James, Witten, Hastie, Tibshirani & Taylor (Springer, 2023)](https://www.statlearning.com)
  Free PDF. Covers regression, ridge/lasso, classification, cross-validation, trees/boosting, PCA and basic neural nets, with Python labs (`pip install ISLP`). The free companion course is [StanfordOnline: Statistical Learning with Python (edX)](https://www.edx.org/learn/python/stanford-university-statistical-learning-with-python). It is self-paced, and the certificate is paid. Use for: every core ML concept before touching finance data. It is also the glossary reference.
- [CFA Institute Refresher Reading: "Machine Learning" (CFA Program Level II, Quantitative Methods, 2026 curriculum)](https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/machine-learning)
  Covers supervised, unsupervised and deep learning, plus overfitting and how to address it, in CFA language with investment cases. Access is through CFA Institute membership. Use for: a fast map of the field in a framing you already know.
- [Book: _Handbook of Artificial Intelligence and Big Data Applications in Investments_, CFA Institute Research Foundation (2023)](https://rpc.cfainstitute.org/research/foundation/2023/ai-and-big-data-in-investments-handbook)
  Free to read online. A practitioner survey from Robeco, Goldman Sachs, Neuberger Berman and others. Ch. 1 "On Machine Learning Applications in Investments" is the most relevant. The book leans towards equity and NLP, with no dedicated bond chapter. Use for: how investment firms actually deploy ML, and the vocabulary for interviews.
- [Paper: "Forecasting the Term Structure of Government Bond Yields" by Diebold & Li (_Journal of Econometrics_ 130(2), 2006; free NBER WP 10048)](https://www.nber.org/papers/w10048)
  Dynamic Nelson-Siegel: level, slope and curvature factors with AR forecasts. Use for: the classical benchmark that any ML yield-curve forecast must beat, and the bridge from curve PCA to forecasting.
- [Paper: "The Probability of Backtest Overfitting" by Bailey, Borwein, López de Prado & Zhu (_Journal of Computational Finance_ 20(4), 2017; open access)](https://escholarship.org/uc/item/4w1110bb)
  Explains why hold-out testing fails when many strategies are tried, and introduces CSCV/PBO for measuring overfitting. Use for: judging any backtest, your own included, before you trust it.
- [Paper: "Empirical Asset Pricing via Machine Learning" by Gu, Kelly & Xiu (_Review of Financial Studies_ 33(5), 2020; free NBER WP 25398)](https://www.nber.org/papers/w25398)
  The standard method template: compares OLS, elastic net, PCR/PLS, random forests, boosted trees and neural nets out of sample, with expanding-window validation. Use for: how to set up a fair horse-race of models on financial data. Bianchi et al. reuse this design for bonds.
- [Paper: "Bond Risk Premiums with Machine Learning" by Bianchi, Büchner & Tamoni (_Review of Financial Studies_ 34(2), 2021; free accepted version on Warwick WRAP)](https://wrap.warwick.ac.uk/151797)
  Extreme trees and neural nets predict Treasury excess returns from yields and macro data. Read it together with the [corrigendum (RFS 34(2), pp. 1090–1103)](https://econpapers.repec.org/RePEc:oup:rfinst:v:34:y:2021:i:2:p:1090-1103.). The corrigendum corrects the use of data not available at forecast time, and out-of-sample R² falls as a result. Use for: the core "ML for bond excess returns" result, plus a real case study of look-ahead bias.
- [Paper: "Predicting Financial Market Stress with Machine Learning" by Aldasoro, Hördahl, Schrimpf & Zhu (BIS Working Paper 1250, 2025)](https://www.bis.org/publ/work1250.htm)
  A central-bank application: random forests forecast US Treasury market-condition indicators, such as deviations from a fitted curve and swap spreads, and beat AR benchmarks. Use for: a supervisor-grade, risk-oriented example close to Treasury/ALM work.
- [Paper: "Modeling Corporate Bond Returns" by Kelly, Palhares & Pruitt (_Journal of Finance_ 78(4), 2023; free working-paper version at AQR)](https://www.aqr.com/insights/research/working-paper/modeling-corporate-bond-returns)
  A conditional factor model for credit, where loadings are driven by bond characteristics (an instrumented-PCA idea). Use for: moving from yield-curve PCA to factor models for credit portfolios and spread risk.
- [Paper: "Glass Box Machine Learning and Corporate Bond Returns" by Bell, Kakhbod, Lettau & Nazemi (NBER WP 33320, 2024; _Journal of Financial Economics_ vol. 181, 2026)](https://www.nber.org/papers/w33320)
  Interpretable ML for corporate bond return prediction. Use for: credit-return ML where you must explain the model to a risk committee.
- [Book: _Advances in Financial Machine Learning_ by Marcos López de Prado (Wiley, 2018), Ch. 7 "Cross-Validation in Finance"](https://www.oreilly.com/library/view/advances-in-financial/9781119482086/c07.xhtml)
  Paywalled. Covers why standard k-fold leaks information with time series, purging and embargo, and (Ch. 12) combinatorial purged CV. Use for: setting up validation on overlapping bond-return horizons such as 12-month excess returns sampled monthly.
- [Survey: "Financial Machine Learning" by Kelly & Xiu (_Foundations and Trends in Finance_ 13(3–4), 2023; free on SSRN)](https://papers.ssrn.com/abstract=4501707)
  A 159-page survey of return prediction, factor models, the risk-return trade-off and ML portfolio construction. Use for: an advanced reference once the basics are solid, and as a map of the literature for any later research question.

### Open datasets for practice

- [ECB Data Portal: Euro area yield curves (dataset `YC`)](https://data.ecb.europa.eu/methodology/yield-curves)
  Daily Svensson-fitted euro area government curves from 6 Sep 2004 for AAA issuers and for all issuers. It gives spot, forward and par rates at 3M–30Y plus the fitted β/τ parameters, with bulk CSV download. For a single sovereign, the [Bundesbank daily term structure of German Federal securities](https://bundesbank.de/en/statistics/money-and-capital-markets/interest-rates-and-yields/daily-term-structure-on-listed-federal-securities-651570) is also available (Svensson, CSV/SDMX). Use for: euro-area curve PCA, Nelson-Siegel/Svensson fitting, and forecasting exercises.
- [Federal Reserve Board: Nominal Yield Curve (Gürkaynak, Sack & Wright zero-coupon curve)](https://www.federalreserve.gov/data/nominal-yield-curve.htm) and [FRED: 10-Year Treasury Constant Maturity (DGS10)](https://fred.stlouisfed.org/series/DGS10)
  Daily US zero-coupon yields going back to 1961, which is the long history used in most bond-premium papers, and FRED's easy API for constant-maturity yields. Note that the Fed's current GSW data differ from the 2006 paper's release. Use for: replicating Diebold-Li or Bianchi-style exercises on the long sample that the literature uses.

- Paper: Campbell, J. Y. & Thompson, S. B. (2008), "Predicting Excess Stock Returns Out of Sample: Can Anything Beat the Historical Average?", *Review of Financial Studies* 21(4). Not link-verified (added 2026-12-06 from memory, after Lesson 1 cited it).
  Source of the out-of-sample R² against a historical-mean benchmark. Use for: how to score a return forecast honestly.

## Wisdom (Communities)

- [CFA Society Austria](https://www.cfasociety.org/austria)
  The local CFA Institute member society, founded in 2001 as ASIP and active in 2025 (e.g. a Vienna conference in Sept 2025). Use for: meeting Vienna investment professionals working on data/AI, finding role leads, and presenting a portfolio project.
- [Vienna Data Science Group (VDSG) Meetup](https://www.meetup.com/vienna-data-science-group-meetup/)
  A non-profit Vienna association with about 6k Meetup members. It runs talks, workshops, hackathons and the beginner-friendly "Data Science Café", and events were listed in 2025. Use for: feedback on Python/ML work from practising data scientists, and networking outside banking.
- [Quantitative Finance Stack Exchange](https://quant.stackexchange.com)
  A moderated Q&A site for practitioners and academics, with active `yield-curve` and `fixed-income` tags (e.g. PCA of the curve, ESTR OIS bootstrapping). Use for: precise technical questions about curve fitting, bond analytics and model validation. Search before posting.

_Community preferences: none recorded yet._

## Gaps

- **Euro-area-specific ML on bonds:** no peer-reviewed or ECB/ESRB paper was found that applies ML to euro area yield-curve or sovereign-spread forecasting. Most of the evidence is on US Treasuries. Search the ECB Working Paper Series and Eurosystem central banks (OeNB, Bundesbank) later.
- **Credit default / PD modelling with ML:** the list covers corporate bond *returns*, not default-probability models. A high-trust source on ML for PD/LGD (e.g. EBA or central-bank work on ML in IRB models) is still needed.
- **IRRBB / ALM applications:** no high-trust source was found on ML for deposit behaviour, prepayment or balance-sheet interest-rate risk, which is the learner's home turf and a likely differentiator.
- **Python from zero for finance:** ISLP labs assume basic Python. Hilpisch, _Python for Finance_ 2e (O'Reilly, 2018), was verified but left out because it says it is not an intro to Python, and its 3rd edition is listed for 2027. A free beginner Python/pandas resource with a finance focus is still to be chosen.
- **Behavioural finance x ML:** not covered.
- **Open bond-level data:** no free euro-area corporate bond price/spread dataset was found. TRACE and the index data used in the credit papers are US-based and/or licensed.
- **Python community in Vienna:** the PyData Vienna Meetup appears dormant (its last activity was around 2017), so it was excluded.
