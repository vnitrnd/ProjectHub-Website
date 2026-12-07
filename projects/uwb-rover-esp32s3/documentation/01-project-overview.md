# Project Overview

## Goal

Build a small four-wheel rover that can estimate its position indoors without GPS and navigate to a point selected on a browser page. Four UWB anchors are arranged around the test area. The rover carries the fifth UWB board, an MPU6050 gyro and the motor-control electronics.

The rover hosts its own web interface. A phone or laptop on the same Wi-Fi network can open the page to view the map and select destinations; a separate app or internet connection is not part of the normal operating setup.

## What distinguishes this version

This is the **ESP32-S3** implementation. It uses five ESP32-S3 + DW3000 boards and has dedicated anchor and rover firmware, plus scripts that automate installation and upload. The website's other UWB rover entry is an **ESP32-WROVER** implementation with its own repository, hardware configuration and documentation.

## Main components

- Five Makerfabs MaUWB boards with ESP32-S3 and DW3000 UWB radios: four anchors and one rover tag.
- Four-wheel rover chassis and DC motors with an L298N or TB6612FNG motor driver.
- MPU6050 gyro module for rover heading.
- Battery, fuse, switch and buck converter for rover power.
- A 2.4 GHz Wi-Fi network for the boards and browser interface.

Refer to the linked [bill of materials](https://github.com/vnitrnd/Ultrawideband-UWB-Ranging-Based-Rover-Navigation./blob/main/hardware/BOM.md) and [user manual](https://raw.githubusercontent.com/vnitrnd/Ultrawideband-UWB-Ranging-Based-Rover-Navigation./main/docs/UWB_Rover_User_Manual.pdf) for the exact parts and assembly instructions.

## Safety and scope

The repository cautions that the rover has no obstacle sensors. Keep a clear operating area, remain beside the rover and keep the stop control within reach. The build is a demonstration platform and is not certified for hazardous mine environments.
