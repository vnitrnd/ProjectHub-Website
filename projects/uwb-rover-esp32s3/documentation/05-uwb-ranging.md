# UWB Ranging and the Radio Interface

## Why ultra-wideband

The DW3000 transmits short, wideband radio pulses. Its fine-grained timestamps let the radio infer propagation time, which is converted to distance using the speed of light:

$$d = c\,t_{ToF}, \qquad c \approx 299{,}792{,}458\;\text{m/s}.$$

A 1 ns timing error corresponds to about 30 cm of one-way path length. The radio co-processor therefore performs the ranging exchange and clock handling; the ESP32-S3 consumes the resulting range instead of trying to timestamp the RF frames itself.

## Two-way ranging

The two radios have independent clocks, so a direct one-way time measurement is not available. Two-way ranging exchanges messages and uses intervals measured on each device. In single-sided TWR, a poll and reply provide a round-trip interval and a known reply delay. Clock mismatch can leave substantial error. Double-sided TWR uses an additional message and combines two round-trip measurements to reduce first-order clock-drift error.

The Makerfabs AT firmware handles the radio protocol internally. The rover sketch parses the final distances; it does not implement the DW3000 timestamp exchange. The project report explains both TWR variants but does not pin down one variant for every AT firmware build, so this documentation does not claim a specific one.

## Tag and anchor network

In normal operation, the rover is tag ID 0 and the four fixed boards are anchors A0-A3. The UWB module schedules ranging in slots. The firmware configures capacity for two tags: slot 0 is the rover; slot 1 is reserved for an anchor temporarily acting as a tag during survey. The network-wide `UWB_TAG_COUNT` setting must agree on every board.

The AT interface uses commands such as:

| Command | Purpose |
|---|---|
| `AT` / `AT?` | Check that the radio co-processor responds |
| `AT+SETCFG=<id>,<role>,1,1` | Set device ID and tag/anchor role |
| `AT+SETCAP=2,10,1` | Configure the shared two-tag network capacity |
| `AT+SETRPT=1` | Enable range-report lines |
| `AT+SAVE` | Save radio configuration |
| `AT+RESTART` | Restart after a role/configuration change |

The exact parameter definitions are given by Makerfabs' AT command documentation and the firmware in the project repository.

## Range report parsing

The tag receives text lines over UART. An example report is:

~~~text
AT+RANGE=tid:0,mask:0f,seq:12,range:(250,427,471,320),rssi:(...)
~~~

The sketch finds `range:(`, parses up to four comma-separated distances in centimetres, and associates them with the four anchor IDs. A non-positive or missing range is treated as unavailable. At least three valid anchor ranges are required for a two-dimensional fix.

## UWB and Wi-Fi have separate jobs

UWB provides the ranging measurements. Wi-Fi carries calibration requests/results, browser traffic, and status updates. A Wi-Fi interruption can prevent the survey or browser from working even if local UWB ranges are available; a ranging obstruction can produce bad positions even while the Wi-Fi connection remains healthy.

For the position-processing steps that follow the raw ranges, see [position estimation](06-position-estimation.md).
