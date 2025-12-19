import { Socket } from 'net';
import fs from "fs";
// const fs = require('fs');

// const watchDir = './watch';
const watchDir = process.env.npm_config_client;

const socket = new Socket();
try{fs.watch(watchDir, (event, filename) => {
  // This triggers INDEPENDENTLY when files change
    socket.write(`[FILE_EVENT] ${filename} ${event}\n`);
  });}
  catch (err){
    console.log(`error in CLIENT fs ${err}`)
  } 

socket.connect(3000, '127.0.0.1', () => {
  console.log('Connected to server');
});

socket.on('data', (data) => {
  console.log('Server:', data.toString());
});

socket.on('close', () => {
  console.log('Connection closed');
});
console.log(`dir is ${watchDir} of type typeof${typeof watchDir }`)  
// Send data anytime
// socket.write('Hello from socket!\r\n');

// Keep alive forever
process.on('SIGINT', () => {
  socket.destroy();
  process.exit();
});
