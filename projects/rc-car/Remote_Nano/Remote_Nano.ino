#include "RcLink.h"

constexpr uint8_t STEERING_PIN = A0;
constexpr uint8_t THROTTLE_PIN = A1;
constexpr uint8_t GEAR_A_PIN = 2;
constexpr uint8_t GEAR_B_PIN = 3;

constexpr int STEERING_CENTER = 512;
constexpr int THROTTLE_CENTER = 512;
constexpr int STEERING_MIN = 0;
constexpr int STEERING_MAX = 1023;
constexpr int THROTTLE_MIN = 0;
constexpr int THROTTLE_MAX = 1023;
constexpr bool INVERT_STEERING = false;
constexpr bool INVERT_THROTTLE = false;
constexpr int DEADZONE = 45;

constexpr uint32_t SEND_INTERVAL_MS = 20;
constexpr uint32_t GEAR_DEBOUNCE_MS = 40;

uint32_t lastSend = 0;
uint32_t gearChangedAt = 0;
uint8_t lastReadSwitches = 0;
uint8_t stableSwitches = 0;

uint8_t readSwitches() {
    uint8_t switches = 0;
    if (digitalRead(GEAR_A_PIN) == LOW) {
        switches |= 1;
    }
    if (digitalRead(GEAR_B_PIN) == LOW) {
        switches |= 2;
    }
    return switches;
}

int readAxis(uint8_t pin, int minimum, int center, int maximum, bool inverted) {
    const int value = constrain(analogRead(pin), minimum, maximum);
    int axis = 0;
    if (value > center + DEADZONE) {
        axis = map(value, center + DEADZONE, maximum, 0, 100);
    } else if (value < center - DEADZONE) {
        axis = map(value, minimum, center - DEADZONE, -100, 0);
    }
    return inverted ? -axis : axis;
}

void setup() {
    pinMode(GEAR_A_PIN, INPUT_PULLUP);
    pinMode(GEAR_B_PIN, INPUT_PULLUP);
    lastReadSwitches = readSwitches();
    stableSwitches = lastReadSwitches;
    Serial.begin(LINK_BAUD);
}

void loop() {
    const uint32_t now = millis();
    const uint8_t switches = readSwitches();
    if (switches != lastReadSwitches) {
        lastReadSwitches = switches;
        gearChangedAt = now;
    }
    if (now - gearChangedAt >= GEAR_DEBOUNCE_MS) {
        stableSwitches = lastReadSwitches;
    }

    if (now - lastSend >= SEND_INTERVAL_MS) {
        lastSend = now;
        const int steering = readAxis(STEERING_PIN, STEERING_MIN, STEERING_CENTER,
                                      STEERING_MAX, INVERT_STEERING);
        const int throttle = readAxis(THROTTLE_PIN, THROTTLE_MIN, THROTTLE_CENTER,
                                      THROTTLE_MAX, INVERT_THROTTLE);
        const RcFrame frame = makeRcFrame(steering, throttle, stableSwitches);
        Serial.write(frame.bytes, sizeof(frame.bytes));
    }
}
