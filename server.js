const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
<<<<<<< HEAD
const { SerialPort, ReadlineParser } = require('serialport');

const SERIAL_PATH = 'COM10'; // เปลี่ยนเป็น COM port ของคุณ เช่น 'COM5' บน Windows
const BAUD_RATE = 115200;
=======
const WebSocket = require('ws');
>>>>>>> 53923ac (Update)

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(__dirname + '/public'));

<<<<<<< HEAD
// Serial setup
let port;
try {
  port = new SerialPort({ path: SERIAL_PATH, baudRate: BAUD_RATE, autoOpen: true });
} catch (err) {
  console.error('SerialPort init error:', err.message);
}

const parser = port ? port.pipe(new ReadlineParser({ delimiter: '\n' })) : null;

// สถานะ LED 4 ดวง
let ledState = { 1: false, 2: false, 3: false, 4: false };

// รับ ACK จาก ESP32 Transmitter
if (parser) {
  parser.on('data', (line) => {
    const text = line.trim();
    console.log('Serial <-', text);

    // ตัวอย่าง ACK: "ACK:LED1:ON"
    if (text.startsWith('ACK:LED')) {
      const parts = text.split(':'); // ['ACK','LED1','ON']
      if (parts.length === 3) {
        const ledNum = parseInt(parts[1].replace('LED',''));
        const state = parts[2] === 'ON';
        ledState[ledNum] = state;
        io.emit('state-update', ledState);
      }
    }

    io.emit('serial-data', text); // log สำหรับ client
  });

  port.on('open', () => console.log(`Serial open ${SERIAL_PATH} @ ${BAUD_RATE}`));
  port.on('error', (err) => console.error('Serial error:', err.message));
}

// Socket.IO events
io.on('connection', (socket) => {
  console.log('Client connected', socket.id);

  // ส่งสถานะปัจจุบันให้ client
  socket.emit('state-update', ledState);

  socket.on('toggle-led', (payload) => {
    const id = Number(payload.id);
    const state = !!payload.state;
    if (!(id >= 1 && id <= 4)) return;

    const cmd = `LED${id}_${state ? 'ON' : 'OFF'}`;
    console.log('Send -> serial:', cmd);

    if (port && port.writable) {
      port.write(cmd + '\n', (err) => {
        if (err) {
          console.error('Serial write error:', err.message);
          socket.emit('error-msg', 'ไม่สามารถส่งคำสั่งไปยัง ESP32 ได้');
        }
      });
    }
  });

  socket.on('disconnect', () => console.log('Client disconnected', socket.id));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
=======
// WebSocket สำหรับ ESP32
const wss = new WebSocket.Server({ port: 8081 });
let espClients = [];

wss.on('connection', (ws) => {
  console.log('ESP32 connected');
  espClients.push(ws);

  ws.on('message', (msg) => {
    console.log('ESP32 -> NodeJS:', msg);
    // broadcast log ไป browser
    io.emit('serial-data', msg);

    // update state ถ้าเป็น JSON
    try {
      const data = JSON.parse(msg);
      if (data.type === 'state') {
        io.emit('state-update', data.state);
      }
    } catch (e) {}
  });

  ws.on('close', () => {
    espClients = espClients.filter(c => c !== ws);
    console.log('ESP32 disconnected');
  });
});

// Socket.IO สำหรับ Browser
io.on('connection', (socket) => {
  console.log('Browser connected', socket.id);

  socket.on('toggle-led', (payload) => {
    // ส่งคำสั่งไป ESP32
    const cmd = JSON.stringify({ type: 'toggle', id: payload.id });
    espClients.forEach(c => {
      if (c.readyState === WebSocket.OPEN) c.send(cmd);
    });
  });

  socket.on('disconnect', () => console.log('Browser disconnected', socket.id));
});

server.listen(3000, () => console.log('Node.js server running at http://localhost:3000'));
>>>>>>> 53923ac (Update)
