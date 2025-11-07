import { Server } from "socket.io";

let connections = {};
let messages = {};
let timeOnline = {};

export const connectToSocket = (server) => {
  const io = new Server(server,{
    cors:{
      origin:"*",
      methods:["GET","POST"],
      allowedHeaders:["*"],
        credentials:true
      
    }
  });

  io.on("connection", (socket) => {
    console.log("SOMETHING CONNECTED")
    
    // When user joins a call
    socket.on("join-call", (path) => {
      if (connections[path] === undefined) {
        connections[path] = [];
      }

      connections[path].push(socket.id);
      timeOnline[socket.id] = new Date();

      // Notify all users in the room about the new user
      for (let i = 0; i < connections[path].length; i++) {
        io.to(connections[path][i]).emit("user-joined", socket.id, connections[path]);
      }

      // Send previous chat messages to the new user
      if (messages[path] !== undefined) {
        for (let i = 0; i < messages[path].length; i++) {
          io.to(socket.id).emit(
            "chat-message",
            messages[path][i]["data"],
            messages[path][i]["sender"],
            messages[path][i]["socket-id-sender"]
          );
        }
      }
    });

    // When signaling (WebRTC peer connection)
    socket.on("signal", (toId, message) => {
      io.to(toId).emit("signal", socket.id, message);
    });

    // Chat message handler
    socket.on("chat-message", (data, sender) => {
      const [matchingRoom, found] = Object.entries(connections).reduce(
        ([room, isFound], [roomKey, roomValue]) => {
          if (!isFound && roomValue.includes(socket.id)) {
            return [roomKey, true];
          }
          return [room, isFound];
        },
        ["", false]
      );

      if (found) {
        if (messages[matchingRoom] === undefined) {
          messages[matchingRoom] = [];
        }

        messages[matchingRoom].push({
          sender: sender,
          data: data,
          "socket-id-sender": socket.id,
        });

        // Broadcast chat message to all users in room
        connections[matchingRoom].forEach((elem) => {
          io.to(elem).emit("chat-message", data, sender, socket.id);
        });
      }
    });

    // Handle disconnect
    socket.on("disconnect", () => {
      const timeNow = new Date();
      const timeConnected = timeOnline[socket.id];
      const diffTime = Math.abs(timeNow - timeConnected);

      let key = null;

      for (const [k, v] of Object.entries(connections)) {
        if (v.includes(socket.id)) {
          key = k;
          // Notify all users in room that someone left
          connections[key].forEach((elem) => {
            io.to(elem).emit("user-left", socket.id);
          });

          // Remove user from connections
          const index = connections[key].indexOf(socket.id);
          connections[key].splice(index, 1);

          if (connections[key].length === 0) {
            delete connections[key];
          }
        }
      }
    });
  });

  return io;
};
