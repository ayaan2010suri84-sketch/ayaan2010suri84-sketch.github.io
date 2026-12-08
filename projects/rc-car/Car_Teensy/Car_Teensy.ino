#include "RcLink.h"

constexpr uint8_t LEFT_PWM_PIN = 5;
constexpr uint8_t RIGHT_PWM_PIN = 6;
constexpr uint8_t LEFT_DIR_PIN = 2;
constexpr uint8_t RIGHT_DIR_PIN = 3;
constexpr bool INVERT_LEFT_MOTOR = false;
constexpr bool INVERT_RIGHT_MOTOR = true;

constexpr int NORMAL_LIMIT = 55;
constexpr int SPORT_LIMIT = 100;
constexpr int REVERSE_LIMIT = 35;
constexpr int MIN_DRIVE_PWM = 22;
constexpr int MAX_DRIVE_PWM = 245;
constexpr int PWM_FREQUENCY_HZ = 490;

constexpr uint32_t LINK_TIMEOUT_MS = 200;
constexpr uint32_t NEUTRAL_HOLD_MS = 200;
constexpr uint32_t MOTOR_UPDATE_MS = 10;
constexpr int ACCELERATION_STEP = 2;
constexpr int DECELERATION_STEP = 5;
constexpr int BRAKE_STEP = 12;

RcReader reader;
uint32_t lastFrameAt = 0;
uint32_t neutralSince = 0;
uint32_t lastMotorUpdate = 0;
int steering = 0;
int throttle = 0;
int speedLimit = REVERSE_LIMIT;
int leftDrive = 0;
int rightDrive = 0;
bool linkActive = false;
bool armed = false;
bool neutralHeld = false;
bool reverseGear = true;

void stopMotors() {
    leftDrive = 0;
    rightDrive = 0;
    analogWrite(LEFT_PWM_PIN, 0);
    analogWrite(RIGHT_PWM_PIN, 0);
}

void disarm() {
    stopMotors();
    armed = false;
    neutralHeld = false;
    digitalWrite(LED_BUILTIN, LOW);
}

void receiveControls(const RcFrame &frame, uint32_t now) {
    steering = static_cast<int>(frame.bytes[1]) - 100;
    throttle = static_cast<int>(frame.bytes[2]) - 100;
    const uint8_t switches = frame.bytes[3];
    const bool nextReverse = switches == 0;
    speedLimit = NORMAL_LIMIT;
    if (nextReverse) {
        speedLimit = REVERSE_LIMIT;
    } else if (switches == 3) {
        speedLimit = SPORT_LIMIT;
    }

    if (nextReverse != reverseGear) {
        disarm();
        reverseGear = nextReverse;
    }

    lastFrameAt = now;
    linkActive = true;

    if (armed) {
        return;
    }

    if (throttle != 0) {
        neutralHeld = false;
    } else if (!neutralHeld) {
        neutralHeld = true;
        neutralSince = now;
    } else if (now - neutralSince >= NEUTRAL_HOLD_MS) {
        digitalWrite(LEFT_DIR_PIN, reverseGear == INVERT_LEFT_MOTOR ? HIGH : LOW);
        digitalWrite(RIGHT_DIR_PIN, reverseGear == INVERT_RIGHT_MOTOR ? HIGH : LOW);
        armed = true;
        digitalWrite(LED_BUILTIN, HIGH);
    }
}

int rampDrive(int current, int target, int downStep) {
    if (target > current) {
        return min(target, current + ACCELERATION_STEP);
    }
    return max(target, current - downStep);
}

int driveToPwm(int drive) {
    if (drive == 0) {
        return 0;
    }
    return map(drive, 1, 100, MIN_DRIVE_PWM, MAX_DRIVE_PWM);
}

void updateMotors() {
    const int baseDrive = max(0, throttle) * speedLimit / 100;
    int leftTarget = baseDrive;
    int rightTarget = baseDrive;
    if (steering > 0) {
        rightTarget = baseDrive * (100 - steering) / 100;
    } else if (steering < 0) {
        leftTarget = baseDrive * (100 + steering) / 100;
    }

    const int downStep = throttle < 0
        ? map(-throttle, 0, 100, DECELERATION_STEP, BRAKE_STEP)
        : DECELERATION_STEP;
    leftDrive = rampDrive(min(leftDrive, speedLimit), leftTarget, downStep);
    rightDrive = rampDrive(min(rightDrive, speedLimit), rightTarget, downStep);
    analogWrite(LEFT_PWM_PIN, driveToPwm(leftDrive));
    analogWrite(RIGHT_PWM_PIN, driveToPwm(rightDrive));
}

void setup() {
    pinMode(LEFT_PWM_PIN, OUTPUT);
    pinMode(RIGHT_PWM_PIN, OUTPUT);
    pinMode(LEFT_DIR_PIN, OUTPUT);
    pinMode(RIGHT_DIR_PIN, OUTPUT);
    pinMode(LED_BUILTIN, OUTPUT);

    analogWriteResolution(8);
    analogWriteFrequency(LEFT_PWM_PIN, PWM_FREQUENCY_HZ);
    analogWriteFrequency(RIGHT_PWM_PIN, PWM_FREQUENCY_HZ);
    disarm();
    Serial1.begin(LINK_BAUD);
}

void loop() {
    const uint32_t now = millis();
    if (linkActive && now - lastFrameAt >= LINK_TIMEOUT_MS) {
        disarm();
        linkActive = false;
        reader.reset();
    }

    RcFrame frame;
    while (reader.read(Serial1, frame)) {
        receiveControls(frame, now);
    }

    if (armed && now - lastMotorUpdate >= MOTOR_UPDATE_MS) {
        lastMotorUpdate = now;
        updateMotors();
    }
}
