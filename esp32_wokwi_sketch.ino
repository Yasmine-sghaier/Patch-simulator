/*
 Wokwi-compatible ESP32 sketch (simulated sensors)
 - Simulates DHT11/DS18B20/pH readings and sends HTTP POST to server
 - In Wokwi, set Serial monitor to see logs
*/

#include <WiFi.h>
#include <HTTPClient.h>

const char* ssid = "SIMULATED_SSID";
const char* password = "SIMULATED_PASS";

// change to your server (for Wokwi you can use http://host.docker.internal:3000 or a public ngrok address)
// when using Wokwi's HTTP testing, you may point to a reachable server
const char* serverUrl = "http://localhost:3000/api/data"; // change when needed

void setup() {
  Serial.begin(115200);
  delay(2000);
  Serial.println("ESP32 simulator starting...");
  // Simulate WiFi connected (in Wokwi, WiFi functions still behave)
  WiFi.begin(ssid, password);
  Serial.println("Connecting (simulated)...");
  // wait a bit
  delay(1000);
  Serial.println("(Simulated) connected");
}

float randomNormal(float mean, float spread) {
  return mean + ( (float)random(-1000,1000) / 1000.0f - 0.0f ) * spread;
}

void loop() {
  float temperature = randomNormal(36.6, 1.0);
  float humidity = randomNormal(55.0, 6.0);
  float ph = randomNormal(6.8, 0.6);

  // Build JSON
  String json = "{"; 
  json += "\"temperature\":" + String(temperature, 2) + ",";
  json += "\"humidity\":" + String(humidity, 2) + ",";
  json += "\"ph\":" + String(ph, 2);
  json += "}";

  Serial.println("Sending: " + json);

  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(serverUrl);
    http.addHeader("Content-Type", "application/json");
    int httpResponseCode = http.POST(json);
    Serial.print("HTTP response code: "); Serial.println(httpResponseCode);
    String payload = http.getString();
    Serial.println("Response: " + payload);
    http.end();
  } else {
    Serial.println("WiFi not connected (simulated). Skipping HTTP POST.");
  }

  delay(3000);
}
