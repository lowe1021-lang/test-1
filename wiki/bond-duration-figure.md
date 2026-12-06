# Bond duration and convexity figure

- On 2026-12-06 the user asked for an interactive isometric figure explaining duration and convexity, built with the [Anatomy skill](anatomy-skill.md).
- Design chosen 2026-12-06 (Figure tier): a cam bench. The cam edge is the bond's true price–yield curve; a ruler pivoted tangent at the base yield is the duration estimate (slope −D_mod·P); a dial gauge on the yield carriage reads the gap ruler-to-cam, which is the convexity effect (≈ ½·C·P·Δy², always positive for an option-free bond).
- Example bond (illustrative, not real data): face 100, 10 years, 4% annual coupon, base yield 4%. Expected D_mod ≈ 8.11, C ≈ 78–79 (to be confirmed by the build's model). *Superseded 2026-12-06: the convexity estimate was wrong, see below.*
- Output location: `figures/bond-duration/` (`model.mjs`, `build.mjs`, generated HTML, `shots/`).
- Status 2026-12-06: build delegated to a subagent; result pending. *Superseded below.*
- On 2026-12-06 the figure was finished. Model values (annual compounding): price 100.0000, Macaulay 8.4353, modified duration 8.1109, convexity **80.7543** (the earlier 78–79 estimate was too low), DV01 0.0811. Checked independently by the subagent (Python finite difference) and again in the main session.
- As built: cam strip on 7 posts (top edge = P(y), drawn at **3× true curvature**, stated in the caption); ruler pinned tangent at 4%; height-gauge carriage on rails over a yield scale; dial gauge reads the ruler-to-cam gap (one turn = 5 price points). About 60 parts. Readout shows true values: y, Δy, price, duration estimate, convexity term, residual.
- Checks 2026-12-06: `scripts/lines.mjs` = 0 line ends of 382 on both themes and three poses; console clean. Kit audit not run (no lathe or tube parts). Screenshots in `figures/bond-duration/shots/`.
- Known weak spot: the stylus on the cam is small and partly hidden at 1×.
- Friction: none significant. A mid-build WIP commit (`test-1@408f8cb`) was made by the main session because a stop hook asks for untracked files to be pushed; it caught stale screenshots the subagent later replaced.
