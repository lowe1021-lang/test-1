# Bond duration and convexity figure

- On 2026-12-06 the user asked for an interactive isometric figure explaining duration and convexity, built with the [Anatomy skill](anatomy-skill.md).
- Design chosen 2026-12-06 (Figure tier): a cam bench. The cam edge is the bond's true price–yield curve; a ruler pivoted tangent at the base yield is the duration estimate (slope −D_mod·P); a dial gauge on the yield carriage reads the gap ruler-to-cam, which is the convexity effect (≈ ½·C·P·Δy², always positive for an option-free bond).
- Example bond (illustrative, not real data): face 100, 10 years, 4% annual coupon, base yield 4%. Expected D_mod ≈ 8.11, C ≈ 78–79 (to be confirmed by the build's model).
- Output location: `figures/bond-duration/` (`model.mjs`, `build.mjs`, generated HTML, `shots/`).
- Status 2026-12-06: build delegated to a subagent; result pending.
