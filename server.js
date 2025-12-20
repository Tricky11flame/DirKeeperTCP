import { createServer } from 'net';
import fs from 'fs';
import path from 'path';
import { generateManifest } from './ops/manifest.js';
import { action } from './ops/modify.js'; 
import { detect } from './ops/modify.js';

// const PORT = 3000;
const syncDir = process.argv[2] || './server_storage';
// const ip = process.argv[3] || '127.0.0.1';
const port = process.argv[3] || '3000';
const RECORD_SEPARATOR = '\x1e'; 
const ignoreSet = new Set();

if (!fs.existsSync(syncDir)) fs.mkdirSync(syncDir, { recursive: true });

let clientSocket = null;
const knownFiles = new Set();
try { fs.readdirSync(syncDir).forEach(f => knownFiles.add(f)); } catch(e){}

fs.watch(syncDir, { recursive: true }, (event, filename) => {
    if (!filename || !clientSocket || ignoreSet.has(filename)) {
        if(ignoreSet.has(filename)) setTimeout(() => ignoreSet.delete(filename), 500); 
        return;
    }

    const eventData = detect(event, filename, knownFiles, syncDir);
    if (eventData) {
        let content = "";
        if (eventData.action !== 'DELETED') {
            try { content = fs.readFileSync(path.join(syncDir, filename), 'utf8'); } catch(e) { return; }
        }
        clientSocket.write(`${eventData.action}:${eventData.filename}\n${content}${RECORD_SEPARATOR}`);
        console.log(`pushed to client: ${eventData.action} -> ${filename}`);
    }
});

const server = createServer((socket) => {
  console.log('OK client connected');
  clientSocket = socket;

  const manifest = generateManifest(syncDir);
  socket.write(`MANIFEST:${JSON.stringify(manifest)}${RECORD_SEPARATOR}`); 

  let buffer = "";

  socket.on('data', (data) => {
    buffer += data.toString();

    if (buffer.includes(RECORD_SEPARATOR)) {
        const packets = buffer.split(RECORD_SEPARATOR);
        buffer = packets.pop();

        for (const packet of packets) {
            if (!packet.trim()) continue;
            if (packet.startsWith('REQUEST:')) {
                const reqFile = packet.split(':')[1];
                const filePath = path.join(syncDir, reqFile);
                if (fs.existsSync(filePath)) {
                    const content = fs.readFileSync(filePath, 'utf8');
                    socket.write(`CREATED:${reqFile}\n${content}${RECORD_SEPARATOR}`);
                    console.log(`served request: ${reqFile}`);
                }
                continue;
            }
            const firstLineEnd = packet.indexOf('\n');
            if (firstLineEnd !== -1) {
                const header = packet.substring(0, firstLineEnd); 
                const content = packet.substring(firstLineEnd + 1);
                const [cmd, filename] = header.split(':');
                
                if (cmd && filename) {
                    ignoreSet.add(filename);
                    action(syncDir, filename, cmd, content);
                }
            } else if (packet.startsWith('DELETED')) {
                 const [cmd, filename] = packet.split(':');
                 if (filename) {
                     ignoreSet.add(filename);
                     action(syncDir, filename, 'DELETED');
                 }
            }
        }
    }
  });

  socket.on('end', () => { console.log('!! client disconnected'); clientSocket = null; });
  socket.on('error', (err) => console.log('!! connection error'));
});

server.listen(port, () => console.log(`OK server listening on ${port}`));