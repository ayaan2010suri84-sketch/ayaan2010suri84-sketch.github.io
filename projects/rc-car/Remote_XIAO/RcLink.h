#pragma once

#include <Arduino.h>

constexpr unsigned long LINK_BAUD = 38400;
constexpr uint8_t FRAME_START = 0xFF;

struct RcFrame {
    uint8_t bytes[6];
};

inline uint8_t rcChecksum(const uint8_t *bytes) {
    uint8_t crc = 0;
    for (uint8_t index = 1; index <= 3; ++index) {
        crc ^= bytes[index];
        for (uint8_t bit = 0; bit < 8; ++bit) {
            const bool highBit = (crc & 0x80) != 0;
            crc = static_cast<uint8_t>(crc << 1);
            if (highBit) {
                crc ^= 0x07;
            }
        }
    }
    return crc;
}

inline RcFrame makeRcFrame(int steering, int throttle, uint8_t switches) {
    RcFrame frame{{
        FRAME_START, static_cast<uint8_t>(steering + 100),
        static_cast<uint8_t>(throttle + 100), switches, 0, 0
    }};
    const uint8_t crc = rcChecksum(frame.bytes);
    frame.bytes[4] = crc >> 4;
    frame.bytes[5] = crc & 0x0F;
    return frame;
}

inline bool validRcFrame(const RcFrame &frame) {
    const uint8_t *bytes = frame.bytes;
    if (bytes[0] != FRAME_START || bytes[1] > 200 || bytes[2] > 200 ||
        bytes[3] > 3 || bytes[4] > 15 || bytes[5] > 15) {
        return false;
    }

    return rcChecksum(bytes) == ((bytes[4] << 4) | bytes[5]);
}

class RcReader {
public:
    bool read(Stream &port, RcFrame &frame) {
        while (port.available() > 0) {
            const int value = port.read();
            if (value < 0) {
                break;
            }
            if (value == FRAME_START) {
                pending.bytes[0] = FRAME_START;
                index = 1;
                continue;
            }
            if (index == 0) {
                continue;
            }

            pending.bytes[index++] = static_cast<uint8_t>(value);
            if (index == sizeof(pending.bytes)) {
                index = 0;
                if (validRcFrame(pending)) {
                    frame = pending;
                    return true;
                }
            }
        }
        return false;
    }

    void reset() {
        index = 0;
    }

private:
    RcFrame pending{};
    uint8_t index = 0;
};
