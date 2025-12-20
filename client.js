import { Socket } from 'net';
import fs from 'fs';
import path from 'path';
import { detect, action } from './ops/modify.js';
import { generateManifest } from './ops/manifest.js';
import { calculateDiff } from './ops/diff.js';

const RECORD_SEPARATOR = '\x1e'; 
const watchDir = process.argv[2] || './sync';
const ip = process.argv[3] || '127.0.0.1';
const port = process.argv[4] || '3000';
const ignoreSet = new Set();

console.log(`Client watching: ${watchDir}`);
if (!fs.existsSync(watchDir)) fs.mkdirSync(watchDir, {recursive: true});

const socket = new Socket();
const knownFiles = new Set(); 
try { fs.readdirSync(watchDir).forEach(f => knownFiles.add(f)); } catch(e){}

socket.connect(port, ip, () => {
  console.log('OK connected... waiting for "manifest"...');
});

fs.watch(watchDir, { recursive: true }, (event, filename) => {
    if (!filename || filename.includes('.DS_Store') || ignoreSet.has(filename)) {
        if(ignoreSet.has(filename)) setTimeout(() => ignoreSet.delete(filename), 500);
        return;
    }

    const eventData = detect(event, filename, knownFiles, watchDir);
    if (eventData) {
        let content = "";
        if (eventData.action !== 'DELETED') {
            try { content = fs.readFileSync(path.join(watchDir, filename), 'utf8'); } catch (e) { return; }
        }
        const payload = `${eventData.action}:${eventData.filename}\n${content}${RECORD_SEPARATOR}`;
        socket.write(payload);
        console.log(`sent: ${eventData.action} -> ${filename}`);
    }    
});


let buffer = "";
socket.on('data', (data) => {
    buffer += data.toString();
    if (buffer.includes(RECORD_SEPARATOR)) {
        const packets = buffer.split(RECORD_SEPARATOR);
        buffer = packets.pop();

        for (const packet of packets) {
            if (!packet.trim()) continue;

            
            if (packet.startsWith('MANIFEST:')) {
                const jsonStr = packet.substring(9); 
                const serverManifest = JSON.parse(jsonStr);
                const localManifest = generateManifest(watchDir);
                
                const { toUpload, toDownload } = calculateDiff(localManifest, serverManifest);
                console.log(`OK sync: upload ${toUpload.length}, download ${toDownload.length}`);

                toUpload.forEach(f => {
                    const content = fs.readFileSync(path.join(watchDir, f), 'utf8');
                    socket.write(`CREATED:${f}\n${content}${RECORD_SEPARATOR}`);
                });

                toDownload.forEach(f => {
                    socket.write(`REQUEST:${f}${RECORD_SEPARATOR}`);
                    console.log(`requesting: ${f}`);
                });
                continue;
            }

            const firstLineEnd = packet.indexOf('\n');
            if (firstLineEnd !== -1) {
                const header = packet.substring(0, firstLineEnd); 
                const content = packet.substring(firstLineEnd + 1);
                const [cmd, filename] = header.split(':');
                
                if (cmd && filename) {
                    ignoreSet.add(filename); 
                    action(watchDir, filename, cmd, content);
                }
            } 
             else if (packet.startsWith('DELETED')) {
                 const [cmd, filename] = packet.split(':');
                 if(filename) {
                     ignoreSet.add(filename);
                     action(watchDir, filename, 'DELETED');
                 }
             }
        }
    }
});