# UWB Rover Navigation with ESP32-S3

This project builds an indoor, GPS-free rover using **ESP32-S3 + DW3000 UWB boards**. Four anchors provide the rover with ranging measurements; the rover combines those measurements with gyro information, drives toward a destination selected in a browser, and serves the control interface itself over Wi-Fi.

## A separate UWB rover project

The website already features **UWB Rover: GPS-less Navigation for Underground Mines**, which is built around an ESP32-WROVER rover. This entry describes a different implementation: the repository linked here uses ESP32-S3 boards, different firmware and an install workflow for five boards. The two entries remain separately documented.

## At a glance

| Item | This project |
|---|---|
| Radio system | Five Makerfabs MaUWB ESP32-S3 + DW3000 boards: four anchors and one rover |
| Rover sensors | DW3000 UWB and MPU6050 gyro |
| Control | Browser interface served by the rover |
| Firmware | Arduino sketches for anchors and rover |
| Installation | Windows batch installer and Linux/macOS shell installer |
| Source repository | [Ultrawideband-UWB-Ranging-Based-Rover-Navigation](https://github.com/vnitrnd/Ultrawideband-UWB-Ranging-Based-Rover-Navigation.) |

## Demo

[Watch the rover demonstration](https://github.com/vnitrnd/Ultrawideband-UWB-Ranging-Based-Rover-Navigation./releases/download/v1.0/Demo.Video.mp4) or browse the [full user manual](https://raw.githubusercontent.com/vnitrnd/Ultrawideband-UWB-Ranging-Based-Rover-Navigation./main/docs/UWB_Rover_User_Manual.pdf).

The repository README and manual contain the complete bill of materials, pin map, wiring, firmware, installation, setup steps and troubleshooting advice.
