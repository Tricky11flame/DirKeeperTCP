import { Socket } from 'net';
import fs from 'fs';
import path from 'path';

const watchDir = process.argv[2] || './sync';
console.log(`Client watching: ${watchDir}`);

if (!watchDir) {
  console.error('FATAL: No watch directory provided!');
  process.exit(1);
}

const socket = new Socket();
let heartbeatInterval = null;
let isConnected = false;

// Start socket connection FIRST
socket.connect(3000, '127.0.0.1', () => {
  // socket event listener
  console.log('✅ Connected to server');
  isConnected = true;

  // Only START watcher AFTER socket connects
  const watcher = fs.watch(watchDir, { persistent: true, recursive: true }, (event, filename) => {
    if (filename && isConnected && socket.writable) {
      const fullPath = path.join(watchDir, filename);
      if (event === 'rename') {
        console.log(`[${new Date().toISOString()}] ${fullPath} was added or deleted`);
      } else if (event === 'change') {
        console.log(`[${new Date().toISOString()}] ${fullPath} was modified`);
      }
      socket.write(`[FILE_EVENT] ${filename} ${event}\n`);
    }
  });

  watcher.on('error', (err) => {
    console.error('❌ Watcher error:', err.message);
  });

  // Only START heartbeat AFTER socket connects
  // heartbeatInterval = setInterval(() => {
  //   if (isConnected && socket.writable) {
  //     const timestamp = Date.now();
  //     const heartbeatMsg = `[HEARTBEAT] ${timestamp}\n`;
  //     socket.write(heartbeatMsg);
  //     console.log(`💓 Heartbeat sent: ${new Date().toISOString().slice(11, 19)}`);
  //   }
  // }, 1750);
});

// data event listener
socket.on('data', (data) => {
  console.log('Server:', data.toString());
});

// close event listener
socket.on('close', () => {
  console.log('❌ Connection closed');
  isConnected = false;
  if (heartbeatInterval) clearInterval(heartbeatInterval);
});

// error event listener
socket.on('error', (err) => {
  console.error('❌ Socket error:', err.message);
  isConnected = false;
  if (heartbeatInterval) clearInterval(heartbeatInterval);
});

process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down...');
  if (heartbeatInterval) clearInterval(heartbeatInterval);
  socket.destroy();
  process.exit(0);
});
