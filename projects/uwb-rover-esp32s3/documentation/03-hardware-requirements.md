# Hardware Requirements

## Bill of materials

The table summarises the hardware described in the project report. The reported rupee prices are estimates and can change with supplier, date, and shipping.

| Component | Qty. | Notes |
|---|---:|---|
| Makerfabs MaUWB ESP32-S3 + DW3000 board | 5 | Four anchors and one rover tag; on-board OLED and UWB module |
| USB power source for anchors | 4 | 5 V, at least 500 mA per board |
| Non-metal poles or tripods | 4 | Keep the antennas clear of metal; report setup uses roughly 135 cm height |
| Four-wheel skid-steer chassis and DC gear motors | 1 set | Two left motors share one side; two right motors share the other |
| Dual-channel motor driver | 1 | L298N or TB6612FNG, with PWM inputs |
| MPU6050 breakout | 1 | 3-axis gyro and accelerometer; used for rover yaw |
| Li-ion cells and holder/pack | 4 cells | 4S pack: 14.8 V nominal, 16.8 V full |
| Buck converter | 1 | Battery input to regulated 5 V USB supply for the rover board |
| Wi-Fi router/access point | 1 | 2.4 GHz network shared by all boards and the operator device |
| Switch, fuse, wiring, connectors | 1 set | Main battery disconnect and common ground |
| Battery monitor divider | 1 set | 100 kΩ, 20 kΩ, and 100 nF capacitor |
| Measuring tools | 1 set | Tape measure/calipers for heights and checks |

The report's indicative hardware total is **INR 45,321**, assuming the operator already has a phone or computer and excluding shipping and incidental costs. Treat this as a historical estimate, not a current quote.

## Power and wiring

The 4S battery feeds the motor driver through the main switch and fuse. A buck converter feeds the ESP32-S3 board through its USB input. The battery monitor samples the pack through a 100 kΩ / 20 kΩ divider on GPIO 4; a 100 nF capacitor smooths the ADC input. Join the grounds of the battery, buck converter, ESP32-S3, gyro, and motor driver.

The four anchors need no external signal wiring: power each board from USB. The rover requires the motor-driver signals and MPU6050 connections below.

> **Power safety:** switch off the battery while changing wiring. Verify the buck converter output with a multimeter before connecting it to the board. This board has no VIN pin; do not feed the battery or 5 V into a header pin. Use a fuse and a proper charger for the Li-ion pack.

## ESP32-S3 rover pin map

| Signal | GPIO | Connection |
|---|---:|---|
| UWB UART RX / TX | 18 / 17 | MaUWB co-processor at 115200 baud |
| UWB module reset | 16 | Kept high by the sketch |
| On-board OLED SDA / SCL | 39 / 38 | SSD1306 display, I²C address 0x3C |
| MPU6050 SDA / SCL | 41 / 42 | Separate I²C bus, address 0x68 |
| MPU6050 AD0 | 40 | Driven low so the sensor uses address 0x68 |
| Left motor IN1 / IN2 / PWM | 5 / 6 / 7 | L298N IN1/IN2/ENA or TB6612 AIN1/AIN2/PWMA |
| Right motor IN1 / IN2 / PWM | 8 / 9 / 10 | L298N IN3/IN4/ENB or TB6612 BIN1/BIN2/PWMB |
| Battery ADC | 4 | Divider midpoint; keep below 3.3 V |

GPIO 21 is not an ADC input on the ESP32-S3. The firmware uses GPIO 4 (ADC1) because the other ADC options are occupied or unsuitable while Wi-Fi is active. Keep the MPU6050 and its wiring away from motor leads, which can introduce electrical noise.

## Board and placement notes

- Use the same anchor height for all four anchors and measure the tag height above the floor.
- Keep the antennas clear of people, metal, and other obstructions during ranging.
- Place anchors around the usable area. A rectangle gives useful geometry; near-collinear layouts make the position solve poorly conditioned.
- The report lists an approximate anchor height of 135 cm and tag height of 10 cm as defaults. Enter actual heights for the physical build.
- The motor PWM and battery thresholds are tunable; the lowest PWM that moves the rover depends on its chassis, battery, and floor.

For the wiring diagram and hardware source files, see the [project repository](https://github.com/vnitrnd/Ultrawideband-UWB-Ranging-Based-Rover-Navigation./tree/main/hardware).
