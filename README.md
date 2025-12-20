# problem statement 
- TCP server
- monitor director
- generate alerts when changes happen
- send those alerts to another system over the TCP
- recieve alert from another machine
- act on those alerts
    - create & delete file

# solution i came up with 
- TCP connection learn and run it forever
- find how to be alerted on file changes 
- best to way to communicate and compare those changes when recieved those changes from another pc  

# RUN THIS PROGRAMME
``` bash
node server.js <port>
node client.js <server_ip> <server_port>
```
