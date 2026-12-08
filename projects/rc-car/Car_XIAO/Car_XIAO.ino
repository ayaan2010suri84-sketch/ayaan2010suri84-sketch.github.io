#include <WiFi.h>
#include <esp_now.h>
#include <esp_wifi.h>
#include <freertos/FreeRTOS.h>
#include <freertos/queue.h>
#include <cstring>
#include "RcLink.h"

constexpr uint8_t REMOTE_MAC[6] = {0, 0, 0, 0, 0, 0};
constexpr uint8_t WIFI_CHANNEL = 6;

QueueHandle_t controlsQueue = nullptr;
const char *statusText = "Enter the remote XIAO MAC in REMOTE_MAC.";
uint32_t lastStatusAt = 0;
bool radioReady = false;

void onReceive(const esp_now_recv_info_t *info, const uint8_t *data, int length) {
    if (length == static_cast<int>(sizeof(RcFrame)) &&
        memcmp(info->src_addr, REMOTE_MAC, sizeof(REMOTE_MAC)) == 0) {
        xQueueOverwrite(controlsQueue, data);
    }
}

void setup() {
    Serial.begin(115200);
    Serial1.begin(LINK_BAUD, SERIAL_8N1, D7, D6);
    if (!WiFi.mode(WIFI_STA)) {
        statusText = "Wi-Fi setup failed.";
        return;
    }

    const uint8_t emptyMac[6]{};
    if (memcmp(REMOTE_MAC, emptyMac, sizeof(REMOTE_MAC)) == 0) {
        return;
    }

    WiFi.setSleep(false);
    controlsQueue = xQueueCreate(1, sizeof(RcFrame));
    if (controlsQueue == nullptr ||
        esp_wifi_set_channel(WIFI_CHANNEL, WIFI_SECOND_CHAN_NONE) != ESP_OK ||
        esp_now_init() != ESP_OK ||
        esp_now_register_recv_cb(onReceive) != ESP_OK) {
        statusText = "ESP-NOW setup failed.";
        return;
    }

    radioReady = true;
    statusText = "Listening for the remote.";
}

void loop() {
    const uint32_t now = millis();
    if (now - lastStatusAt >= 2000) {
        lastStatusAt = now;
        Serial.print("Car XIAO MAC: ");
        Serial.println(WiFi.macAddress());
        Serial.println(statusText);
    }

    if (!radioReady) {
        delay(10);
        return;
    }

    RcFrame frame;
    if (xQueueReceive(controlsQueue, &frame, pdMS_TO_TICKS(10)) == pdTRUE &&
        validRcFrame(frame)) {
        Serial1.write(frame.bytes, sizeof(frame.bytes));
    }
}
