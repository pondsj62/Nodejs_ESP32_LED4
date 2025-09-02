#define LED1 2
#define LED2 4
#define LED3 16
#define LED4 17

String inputString = "";

void setup() {
  Serial.begin(115200);

  pinMode(LED1, OUTPUT);
  pinMode(LED2, OUTPUT);
  pinMode(LED3, OUTPUT);
  pinMode(LED4, OUTPUT);

  // เริ่มต้นปิด LED ทั้งหมด
  digitalWrite(LED1, LOW);
  digitalWrite(LED2, LOW);
  digitalWrite(LED3, LOW);
  digitalWrite(LED4, LOW);

  Serial.println("ESP32 Ready");
}

void loop() {
  // อ่านข้อความจาก Serial
  while (Serial.available()) {
    char c = Serial.read();
    if (c == '\n') {
      inputString.trim();
      processCommand(inputString);
      inputString = "";
    } else {
      inputString += c;
    }
  }
}

void processCommand(String cmd) {
  cmd.trim();
  if (cmd.startsWith("LED")) {
    int ledNum = cmd.substring(3, 4).toInt();   // ตัวเลข 1-4
    bool turnOn = cmd.endsWith("_ON");

    int pin;
    switch (ledNum) {
      case 1: pin = LED1; break;
      case 2: pin = LED2; break;
      case 3: pin = LED3; break;
      case 4: pin = LED4; break;
      default: return; // ไม่รู้จัก LED
    }

    digitalWrite(pin, turnOn ? HIGH : LOW);

    // ตอบกลับ ACK
    Serial.printf("ACK:LED%d:%s\n", ledNum, turnOn ? "ON" : "OFF");
  }
}
