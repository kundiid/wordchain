

const express = require('express');
const http = require('http');
const path = require('path');
const {Server} = require('socket.io');
const words = require('./modules/words.js');
const {createPlayer} = require('./modules/players.js');
const {rooms,createRoom } = require('./modules/rooms.js');
const PORT  = process.env.PORT || 3000;

const app = express();

const server = http.createServer(app);
const io = new Server(server);


app.use(express.static(path.join(__dirname,'..','frontend')));




io.on('connection', (socket)=>{
    console.log('Spojio se:', socket.id);

    const removePlayerFromRoom = () => {
                 console.log("Sobe prije  brisnaja : ",rooms);
      
        const player = socket.data.player;
        const roomCode = socket.data.roomCode;

        if (!player || !roomCode) return false;

        const room = rooms[roomCode];
        if (!room || !room.players[player.id]) {
            socket.data.roomCode = null;
            return false;
        }

        delete room.players[player.id];

        const remainingPlayerIds = Object.keys(room.players);
        if (remainingPlayerIds.length === 0) {
            delete rooms[roomCode];
        } else if (room.hostId === player.id) {
            room.hostId = remainingPlayerIds[0];
        }

        socket.data.roomCode = null;
                 console.log("Sobe posle  brisnaja : ",rooms);
        
        return true;
    };

    socket.on('createRoom', (data)=>{
        if(!socket.data.player) return;

       const totalRounds = Number(data.totalRounds);

        if(!Number.isInteger(totalRounds)){
            socket.emit("roomCreationError", {errorMessage : 'Prosljeđena vrijenost nije broj'})
            return;
        }

        if(!(totalRounds>=1)) {
            socket.emit("roomCreationError", {errorMessage : 'Broj koji ste unjeli je manji od 1'})
            return;
        }else if(!(totalRounds<=10)) {
            socket.emit("roomCreationError", {errorMessage : 'Broj koji ste unjeli je veći od 10'})
            return;
        }
        const room= createRoom(socket.data.player,totalRounds);
        socket.data.roomCode = room.code;
        socket.emit('roomCreated', {code : room.code});

    }
    );

    socket.on('registerPlayer', (data)=>{
        
         if (!data.name || !data.name.trim()) {
          socket.emit('registrationError', {
             message: 'Ime je obavezno!'
             });

            return;
        }

         if(socket.data.player) return;

        const player = createPlayer(data.name, socket.id);
    
        socket.data.player =player;

        socket.emit('playerRegistered', {
            id: player.id,
            name : player.name

        })



    })

    socket.on('changePlayerName',(data)=>{

        if(!(socket.data.player)|| typeof data?.newPlayerName !== 'string') return;
        const newPlayerName = data.newPlayerName.trim();

        if (!newPlayerName || newPlayerName.length > 24) return;

        socket.data.player.name = newPlayerName;

        socket.emit('playerNameChanged', {newPlayerName})
    })  

    socket.on('leaveRoom', ()=>{
        if (!removePlayerFromRoom()) return;

        socket.emit('roomLeaved');
    })

    socket.on('disconnect', ()=>{
        removePlayerFromRoom();
        console.log("Otišao je ", socket.id);
    })


})


server.listen(PORT, ()=>{
  console.log(`Server radi na http://localhost:${PORT}`);
  console.log(`Učitano riječi: ${words.length}`);
})


