#include <WiFi.h>
#include <esp_now.h>
#include <esp_wifi.h>
#include <cstring>
#include "RcLink.h"

constexpr uint8_t CAR_MAC[6] = {0, 0, 0, 0, 0, 0};
constexpr uint8_t WIFI_CHANNEL = 6;

RcReader reader;
const char *statusText = "Enter the car XIAO MAC in CAR_MAC.";
uint32_t lastStatusAt = 0;
bool radioReady = false;

void setup() {
    Serial.begin(115200);
    Serial1.begin(LINK_BAUD, SERIAL_8N1, D7, D6);
    if (!WiFi.mode(WIFI_STA)) {
        statusText = "Wi-Fi setup failed.";
        return;
    }

    const uint8_t emptyMac[6]{};
    if (memcmp(CAR_MAC, emptyMac, sizeof(CAR_MAC)) == 0) {
        return;
    }

    WiFi.setSleep(false);
    if (esp_wifi_set_channel(WIFI_CHANNEL, WIFI_SECOND_CHAN_NONE) != ESP_OK ||
        esp_now_init() != ESP_OK) {
        statusText = "ESP-NOW setup failed.";
        return;
    }

    esp_now_peer_info_t peer{};
    memcpy(peer.peer_addr, CAR_MAC, sizeof(CAR_MAC));
    peer.channel = WIFI_CHANNEL;
    peer.ifidx = WIFI_IF_STA;

    if (esp_now_add_peer(&peer) != ESP_OK) {
        statusText = "Could not add the car XIAO.";
        return;
    }

    radioReady = true;
    statusText = "Ready to forward Nano controls.";
}

void loop() {
    const uint32_t now = millis();
    if (now - lastStatusAt >= 2000) {
        lastStatusAt = now;
        Serial.print("Remote XIAO MAC: ");
        Serial.println(WiFi.macAddress());
        Serial.println(statusText);
    }

    if (!radioReady) {
        delay(10);
        return;
    }

    RcFrame frame;
    if (reader.read(Serial1, frame)) {
        esp_now_send(CAR_MAC, frame.bytes, sizeof(frame.bytes));
    }
    delay(1);
}
