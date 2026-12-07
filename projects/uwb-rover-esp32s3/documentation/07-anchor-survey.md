# Anchor Auto-Survey

## Why the anchors are surveyed

The rover solver needs anchor coordinates in a shared map. Rather than measuring and entering every coordinate, the survey temporarily makes each anchor act as a tag and measures its distance to the other three anchors. Across all four boards this yields six unique pairwise distances.

The automatic survey determines the relative layout, not absolute room coordinates. A0 is fixed at $(0,0)$, A1 is placed on the positive X axis, and A2 is placed on the positive-Y side. This removes arbitrary translation and rotation; choosing the anchor order counter-clockwise from above also fixes the intended map orientation.

## Survey sequence

1. The rover requests the survey from A0, then A1, A2, and A3.
2. Each selected anchor switches its radio to tag role, collects multiple readings to its neighbours, and sends the distances back to the rover over Wi-Fi.
3. The rover averages measurements gathered in both directions for each pair.
4. It builds an initial layout using geometric trilateration, then refines all six distances together.
5. If all pairs are valid, the new coordinates are saved and sent to connected browsers.

Each anchor takes about 15-20 seconds, so a complete survey typically takes around one to two minutes. The report describes retries and up to three overall passes when a board does not answer.

## Geometry and refinement

For A0, A1, and A2, the law of cosines gives an initial triangle. A3 is initially placed by trilateration. The solver then adjusts the five free coordinates while keeping A0 at the origin and A1 on the X axis.

The refinement minimises the six distance residuals:

$$r_{ij}(\theta)=\|p_i-p_j\|-d_{ij}.$$

A numerical Jacobian and Gauss-Newton update solve a small least-squares system. The report specifies a maximum of 20 iterations and retains the direct geometric solution if the refinement system is singular. This uses the redundant sixth distance to reduce accumulated error.

## Survey bias and height

Inter-anchor ranging has its own systematic bias because two radios contribute to the measurement. The firmware uses a global `ANCHOR_SURVEY_OFFSET_CM`, separate from the per-anchor tag-to-anchor offsets. The report's default is 25 cm, but it should be calibrated by measuring a known anchor separation; do not assume the default is correct for every set of boards.

The survey determines X and Y only. Anchor height and rover tag height remain entered constants or values from the Manual form. If the actual heights differ from the configured values, the horizontal range correction will be wrong.

## Checking a new map

- Place the anchors in counter-clockwise order: A0, A1, A2, A3.
- Keep them around the work area and at a consistent height.
- Compare the displayed side lengths with tape measurements.
- Carry the rover to known spots and check that the red marker follows and the residual remains reasonable.
- Re-survey after moving an anchor or when the interface reports sustained anchor drift.

The report describes an anchor-health warning when position residuals stay high for an extended period. A survey briefly interrupts each anchor's normal ranging and writes the new layout to flash, so run it when the rover is stopped and only when needed.
