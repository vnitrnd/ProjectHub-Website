# Repository Guide and Reproduction

## Source tree

The GitHub repository contains the firmware, hardware references, installer scripts, and supporting documentation.

| Path | Purpose |
|---|---|
| `firmware/anchor/esp32s3_anchor_survey/` | Sketch shared by all anchors; set a unique anchor index |
| `firmware/rover_tag/esp32s3_rover_web_autodetect_IMU/` | Rover/tag sketch, including the embedded browser page |
| `scripts/install.bat` | Windows installer and upload workflow |
| `scripts/install.sh` | Linux/macOS installer and upload workflow |
| `hardware/BOM.md` | Component list |
| `hardware/PINOUT.md` | Rover pin mapping |
| `hardware/wiring.svg` | Wiring diagram |
| `hardware/enclosure/` | 3D-printable enclosure source and previews |
| `docs/UWB_Rover_User_Manual.pdf` | Illustrated build and operation manual |
| `README.md` | Repository overview and getting-started path |

## Important configuration

- Give each anchor a unique `ANCHOR_INDEX` from 0 to 3.
- Use matching 2.4 GHz Wi-Fi credentials on all boards.
- Keep the network-wide UWB tag capacity and survey slot settings consistent across the sketches.
- Enter actual anchor and tag heights; the ranging data does not infer them.
- Do not commit real Wi-Fi credentials to the public repository.

## Reproducing a working setup

1. Build the rover hardware using [hardware requirements](03-hardware-requirements.md).
2. Install the required toolchain and upload the four anchor sketches plus the rover sketch using [software setup](04-software-setup.md).
3. Place and power the anchors, start the rover, and use [anchor auto-survey](07-anchor-survey.md) to create the map.
4. Verify the position by carrying the rover to known points.
5. Verify motor direction using the test-drive panel with the rover secured.
6. Run a supervised short mission and record the final position independently.

## Key firmware areas

Function names below follow the project report and repository source; line numbers are omitted because they can move as the firmware changes.

| Function or block | Role |
|---|---|
| `handleRangeLine()` | Parse range reports received over UART |
| `medianFilter()` and `slantCorrect()` | Filter ranges and correct for height difference |
| `solvePositionLinear()` | Solve the 2-D least-squares position |
| `processUpdate()` and `clampToBounds()` | Complete position pipeline and bound fixes |
| `surveyTick()` | Coordinate anchor survey stages and retries |
| `refineAnchorsLeastSquares()` | Refine the surveyed layout with all pair distances |
| `imuInit()`, `imuUpdate()` | Initialise and integrate gyro heading |
| `roverOnPosition()`, `roverTick()` | Advance mission state from position and timeouts |
| `steerMix()` | Mix wheel commands while maintaining a minimum PWM |
| `batteryTick()` | Estimate pack voltage and battery percentage |
| `registerRoverRoutes()` | Register HTTP and WebSocket interfaces |
| `oledUpdate()` | Refresh local status display |

See the [project source repository](https://github.com/vnitrnd/Ultrawideband-UWB-Ranging-Based-Rover-Navigation.) for the full sketches and up-to-date installation details.
