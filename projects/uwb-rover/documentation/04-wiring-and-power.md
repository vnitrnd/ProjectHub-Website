# 4. Wiring and power

The rover's complete circuit, with the battery protected by a 3S battery management system (BMS). Use the diagram and tables below, and tick off the checklist at the bench before you switch on.

![Complete circuit with the BMS](assets/images/circuit-diagram.png)

[Download the circuit diagram (PDF)](assets/UWB_Rover_Circuit_Diagram_BMS.pdf)

[Download the printable wiring guide (PDF)](assets/UWB_Rover_Wiring_with_BMS.pdf)

## Power path

```text
Cell groups -> BMS B-, B1, B2, B+
BMS P+ -+- FUSE 5 A - SWITCH SW1 -+-> REAR L298N +12V
        |                         +-> FRONT L298N +12V
        |                         +-> BUCK IN+ - BUCK OUT+ 5.0 V - J1 -+-> ESP32 5V/VIN
        |                                                             +-> MPU-6050 VCC
        +- CHARGE SOCKET + (12.6 V CC/CV charger, SW1 off)
BMS P- --- common ground: both drivers, buck, ESP32, MPU-6050, charge socket -
```

- Set the buck converter to **5.0 V with nothing on its output** before you connect the ESP32.
- **Open jumper J1** whenever the USB cable is plugged in, so the laptop and the buck never feed the ESP32 together. The grounds stay connected, so the motors still run from the battery during serial tests.
- The fuse sits directly after the BMS so it also protects the switch wiring; the charge socket sits before the fuse so you can charge with SW1 off.

## The battery management system

The 12 V pack is three cell groups in series (3S). The BMS disconnects the pack when a cell is over-charged (about 4.25 to 4.3 V) or over-discharged (2.5 to 3.0 V, depending on the module), when the current is too high or the output is short-circuited. While charging it balances the three groups.

1. **Measure the cell groups.** Each must read 3.0 to 4.2 V, all within about 0.1 V of each other. Charge a low group on its own first.
2. **Connect the taps in order:** B−, B1, B2, B+. Disconnect in the reverse order. A wrong order can destroy the BMS.
3. **Connect the rover to P+ and P− only.** Nothing but the pack goes on B− or B+. On most 3S boards the positive is not switched, so the protection works on the negative side: P− is the rover's ground, and B− must never be joined to it.
4. **Activate the BMS.** Many boards start switched off. Connect the charger once, then measure 11 to 12.6 V between P+ and P−.

> Does your pack already have a protection board? Then you do not need an external BMS: use the pack's + and − as P+ and P−.

## Pin map

| ESP32 pin | Goes to | Function |
|---|---|---|
| GPIO 32 | IN1 on both drivers | left direction |
| GPIO 33 | IN2 on both drivers | left direction |
| GPIO 25 | ENA on both drivers | left speed (PWM); 10 kΩ to GND |
| GPIO 14 | IN3 on both drivers | right direction |
| GPIO 13 | IN4 on both drivers | right direction |
| GPIO 26 | ENB on both drivers | right speed (PWM); 10 kΩ to GND |
| GPIO 21 | MPU-6050 SDA | under 15 cm, twisted with GND |
| GPIO 22 | MPU-6050 SCL | under 15 cm, twisted with GND |

Remove the ENA/ENB jumper caps on both L298N boards, keep their 5V-EN jumpers on, and leave their 5 V terminals unconnected. **Do not connect anything** to GPIO 4, 18, 19, 23, 27, 34 (UWB chip), 6 to 11 (flash), 1 and 3 (USB serial), or 16 and 17 (PSRAM).

Each motor gets a 100 nF ceramic capacitor across it. The MPU-6050 has GND and AD0 on the ground (address 0x68) and is supplied from 5 V after J1 (the first build used 3V3; 5 V is recommended).

## Charging

Charge only with a **12.6 V CC/CV Li-ion charger**, through the charge socket, with SW1 off, and never unattended. Never use a plain 12 V adapter or a lead-acid charger, and never charge through the buck converter or a driver. Stop driving below about 9.9 V.

## Assembly checklist

### Before power is applied

- Each cell group measured: 3.0 to 4.2 V, within about 0.1 V of each other.
- BMS taps connected in the order B−, B1, B2, B+; nothing but the pack on B−/B+.
- BMS P+ to fuse F1 (5 A) to switch SW1 to the 12 V line; BMS P− is the system ground.
- Charge socket on P+/P− before the fuse, correct polarity.
- BMS activated; 11 to 12.6 V between P+ and P−.
- SW1 off; buck output set to 5.0 V with a multimeter before the ESP32 is connected.
- ENA/ENB jumper caps removed; 10 kΩ from GPIO 25 and GPIO 26 to GND; 470 µF across the buck output.
- MPU-6050 wires short and twisted; 100 nF across each motor; all grounds joined at BMS P−.
- Perfboard checked for solder bridges with a continuity tester.

### First power-up

1. Wheels lifted, SW1 off, J1 open.
2. SW1 on: 12 V at both L298N +12V terminals, 5.0 V at the buck output.
3. SW1 off, J1 closed, SW1 on: the ESP32 starts.
4. Run `RoverWiringTest` (see [Rover setup and first trip](06-rover-setup-and-first-trip.md)).
