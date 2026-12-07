# 8. Working principle

Every position starts as four radio round trips of a few nanoseconds. This chapter follows one measurement from the radio pulse to the motor command.

## Ultra-wideband radio

An ordinary radio sends a long sine wave of a narrow band of frequencies. A UWB radio sends very short pulses, about 2 ns long, spread over a band about 500 MHz wide. A short pulse has a sharp leading edge, so its arrival time can be measured precisely, and its reflections arrive as separate pulses instead of smearing into the direct signal. With 500 MHz of bandwidth, two paths that differ by about 0.6 m in length arrive as separate pulses.

The receiver records the channel impulse response and takes the **first path above the noise** as the direct one, even when a later reflection is stronger.

The Qorvo DW3000 implements IEEE 802.15.4z. It is used on channel 5 (6.5 GHz) at 6.8 Mb/s. Its clock counts in units of 15.65 ps, in which a radio wave travels 4.7 mm.

## Two-way ranging

Distance is time of flight multiplied by the speed of light, about 30 cm per nanosecond. The tag and anchor clocks are not synchronised, so the time is measured as a round trip. The tag sends a poll and notes when it left; the anchor notes when it arrived, waits a fixed reply delay, and replies with both of its timestamps. The tag notes when the reply arrived.

$$t_{\text{flight}} = \frac{T_{\text{round}} - T_{\text{reply}}}{2}, \qquad d = c \cdot t_{\text{flight}}$$

$T_{\text{round}}$ is measured by the tag and $T_{\text{reply}}$ by the anchor, with two different crystals. If the anchor's clock runs only 10 parts per million fast, a 2 ms reply delay is mis-measured by 20 ns, which is 3 m of distance after halving. The DW3000 measures the offset of the other side's clock from the received carrier, and **the firmware removes it**.

With the correction, what remains comes from timestamp noise and from the small error of the offset estimate itself. In the tests, the four distances agreed with each other to within a median of 6 to 12 cm. Each anchor has its own reply delay (2, 7, 12 or 17 ms), so one poll collects all four distances. The antenna delay is the same constant, 16385 device units, on every board, and readings outside 0.05 to 60 m are rejected.

## From four distances to a position

### Solving in three dimensions

The anchors hang about 1.07 m higher than the tag, so each measured distance is a slant range. Converting it to a floor distance first would amplify the noise near an anchor. The solver therefore works in 3-D: it finds the (x, y) on the tag's known height that best fits all four slant ranges, with Gauss–Newton iterations started from the previous position.

### Rejecting bad distances

- A single distance more than 0.6 m away from the predicted one is dropped before solving.
- If one anchor's residual after solving is above 0.5 m and the others agree, that anchor is dropped and the position solved again.
- Each position gets an uncertainty from its fit error and its geometry factor: three anchors on one side give a weaker position than four around the rover.

## The Kalman filter

A moving average or median makes positions steady but late. In early tests the position lagged 0.35 s, 18 to 32 cm of travel, and the rover overshot its targets by about that much. The Kalman filter instead tracks position and velocity and knows what the rover is doing:

| Rover is | Process noise | Extra knowledge |
|---|---|---|
| standing | 0.002 | velocity is zero |
| turning on the spot | 0.05 | velocity is nearly zero |
| driving | 1.5 | moving along the gyro heading, when the heading is trusted |

Each new position is accepted only inside a 4σ gate; after three rejections in a row the filter restarts from the measurement. The estimate is predicted forward to the present moment (by at most 0.35 s), which removes the delay of the measurement itself. A standing rover's position then changes by a median of 0.2 cm between fixes.

## Heading

The MPU-6050 is read at 200 Hz and fused with the accelerometer in a Mahony filter. Readings that jump faster than 40 °/s against their neighbours are treated as I²C corruption and replaced by the median of three; if the gyro stops answering, the bus is recovered and the last heading is held for up to 0.7 s so a short gap does not stop a trip.

The gyro measures turning very precisely but does not know where the map's x axis points. The rover learns this offset from its own UWB track: on any straight run of at least 0.4 m, the direction of travel seen by UWB is compared with the gyro heading. A small filter keeps the offset and its uncertainty, accepts only updates within 3σ, and moves at most 8° at a time. With no known start direction the rover gets its first estimate from a 0.5 m measuring run, or from you driving it straight by hand.

## Navigation

```mermaid
flowchart LR
    S["Settle<br/>average positions"] --> A["Align<br/>turn on the spot"]
    A --> D["Drive straight<br/>hold heading"]
    D --> ST["Stop<br/>early cut-off"]
    ST --> C{"Check"}
    C -- "inside 20 cm" --> OK["Arrived"]
    C -- "within 60 cm" --> F["One slow straight move"]
    F --> S
    C -- "further" --> N["Plan a new leg"]
    N --> A
```

| Stage | What happens |
|---|---|
| Settle | After stopping, wait 0.4 s and average positions (0.5 s when far, up to 2.5 s near the target) until the position is known to about 2.5 cm |
| Align | Turn on the spot to face the target at up to 75 °/s, slowing to 20 °/s near the goal; done within 3° once still. Differences under 6° need no turn |
| Drive | Straight at PWM 115, holding the heading at 100 Hz. A gentle cross-track correction (12° per metre, at most 8°) keeps the rover on its line |
| Stop | From 1.5 m before the target the speed drops to PWM 98. The rover predicts where it will roll to and cuts the power early by a lead time it learns from its own stops |
| Check | Inside 20 cm: arrived. Within 60 cm: one slow straight move forward or backward along its own line. Further: plan a new leg |

A trip ends as *near* when three corrections in a row stop getting closer, and gives up after 3 minutes or if the rover does not move (8 cm in 5 s). If the drive starts in the wrong direction, the rover notices within 0.35 to 0.5 m, corrects its heading reference and turns again.

Because a four-wheel skid-steer chassis turns by letting its wheels slip sideways, the firmware does not rely on a turning model: it closes the loop on the gyro and turns at a controlled number of degrees per second. The motor power is ramped gently (300 PWM/s up, 700 PWM/s down) and the active brake is used only below PWM 120.
