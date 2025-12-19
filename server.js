import { createServer } from 'net';
import fs from 'fs';
import path from 'path';

const watchDir = process.argv[2] || './watch';
console.log(`Server watching: ${watchDir}`);
console.log('DEBUG argv:', process.argv);
console.log('DEBUG watchDir:', watchDir, 'type:', typeof watchDir);

if (!watchDir) {
  console.error('FATAL: No watch directory provided!');
  process.exit(1);
}

if (!fs.existsSync(watchDir)) {
  console.error(`FATAL: Directory does not exist: ${watchDir}`);
  process.exit(1);
}

const server = createServer((socket) => {
  console.log('✅ Client connected');
  
  let watcher = null;
  let isConnected = true;

  try {
    // Create watcher for THIS client connection
    watcher = fs.watch(watchDir, { persistent: true, recursive: true }, (event, filename) => {
      if (filename && isConnected && socket.writable) {
        const fullPath = path.join(watchDir, filename);
        
        // ✅ Fixed: Use 'event' not 'eventType'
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

  } catch (err) {
    console.error('❌ Failed to create watcher:', err.message);
    socket.write('Error: Could not watch directory\n');
    socket.end();
    return;
  }

  socket.on('data', (data) => {
    console.log('Client:', data.toString().trim());
    // if (socket.writable) {
    //   socket.write(`${data}\r\n`);
    // }
  });

  socket.on('end', () => {
    console.log('❌ Client disconnected');
    isConnected = false;
    if (watcher) {
      watcher.close();
    }
  });

  socket.on('error', (err) => {
    console.error('❌ Socket error:', err.message);
    isConnected = false;
    if (watcher) {
      watcher.close();
    }
  });
});

server.listen(3000, '0.0.0.0', () => {
  console.log('🖥️  Server listening on port 3000');
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error('❌ Port 3000 in use, trying 3001...');
    server.listen(3001);
  } else {
    console.error('❌ Server error:', err);
  }
});

process.on('SIGINT', () => {
  console.log('\n🛑 Server shutting down...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});
