import { createServer } from 'net';
import fs, { watch } from  "fs"
// const fs = require('fs');
const watchDir = process.env.npm_config_server ;
console.log(watchDir)
console.log(typeof(watchDir))
const server = createServer((socket) => {
  console.log('Client connected');
  console.log(`dir is ${watchDir} of type typeof${typeof watchDir}`)
  //1 
  socket.write(`Echo: `);

  try{fs.watch(watchDir, (event, filename) => {
  // This triggers INDEPENDENTLY when files change
    socket.write(`[FILE_EVENT] ${filename} ${event}\n`);
  });}
  catch (err){
    console.log(`error in server fs ${err}`)
  } 
  
  //2
  socket.on('data', (data) => {
    console.log('Received:', data.toString());
    //
    socket.write(`Echo: ${data}\r\n`);
  });
  
  socket.on('end', () => console.log('Client disconnected'));
});
// --------------------------
server.listen(3000, '0.0.0.0', () => { 
  console.log('Server on port 3000');
});
process.on('SIGINT', () => { 
  server.close(() => { process.exit(0); }); 
});
// Handle port already in use
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') server.listen(3001); 
  else console.error('Server error:', err);
});
