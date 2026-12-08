# Four-motor RC car

A Teensy 4.1 controls two pairs of motors. The two joysticks on the remote control steering and throttle. A two-contact switch selects normal, sport or reverse. These AI-assisted Arduino sketches are at the bench-test stage. Pin assignments and the radio receiver address are provisional.

| Board | Role | Sketch |
| --- | --- | --- |
| Arduino Nano | Reads the joysticks and mode switch | [Remote_Nano.ino](Remote_Nano/Remote_Nano.ino) |
| Remote XIAO (ESP32) | Sends control frames over ESP-NOW | [Remote_XIAO.ino](Remote_XIAO/Remote_XIAO.ino) |
| Vehicle XIAO (ESP32) | Relays received frames to the Teensy | [Car_XIAO.ino](Car_XIAO/Car_XIAO.ino) |
| Teensy 4.1 | Mixes left and right drive commands and stops the motors when incoming control frames time out | [Car_Teensy.ino](Car_Teensy/Car_Teensy.ino) |

The first hardware checks are steering direction, throttle response, and stopping after a radio-link interruption. The four sketch directories each include their matching frame header.
