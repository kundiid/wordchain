
const express = require('express');
const http = require('http');
const path = require('path');
const {Server} = require('socket.io');
const words = require('./modules/words.js');
const {createPlayer} = require('./modules/players.js');
const {rooms,createRoom ,addPlayerToRoom} = require('./modules/rooms.js');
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

        if(!socket.data.player){
            socket.emit('roomActionBlocked', {
                 message: 'Prvo se registriraj!'
            });
             return;
         }

        if(socket.data.roomCode){
            socket.emit('roomActionBlocked',{
                message : 'Prvo napusti trenutnu sobu!'
            });
            return;
        }
        
        const roundsValue = data?.totalRounds;
        if (roundsValue === undefined || roundsValue === null ||
            (typeof roundsValue === 'string' && roundsValue.trim() === '')) {
            socket.emit("roomCreationError", {errorMessage : 'Morate prosljediti vrijednost!'})
            return;
        }

        if (typeof roundsValue !== 'number' && typeof roundsValue !== 'string') {
            socket.emit("roomCreationError", {errorMessage : 'Prosljeđena vrijednost nije broj'})
            return;
        }

        const totalRounds = Number(roundsValue);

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
        socket.join(room.code);
        socket.emit('roomCreated', {code : room.code , numberOfPlayers : Object.keys(room.players).length });

    }
    );

    socket.on('registerPlayer', (data)=>{

        if(typeof data?.name !== "string" || !data.name.trim()){
            socket.emit('registratinActionBlocked', {
                message : 'Ime je obavezno!'
            })
            return;
        }
        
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
        const roomCode = socket.data.roomCode;
        if (!removePlayerFromRoom()) return;

        const room = rooms[roomCode];
        const numberOfPlayers = room ? Object.keys(room.players).length : 0;

        socket.leave(roomCode);
       
        socket.emit('roomLeaved');
         io.to(roomCode).emit('roomPlayerCounterUpdated',{
            numberOfPlayers
        })
        
    })

    socket.on('joinRoom', (data)=>{

         if(!socket.data.player){
            socket.emit('roomActionBlocked', {
                 message: 'Prvo se registriraj'
            });
             return;
         }

        if (socket.data.roomCode) {
            socket.emit('roomActionBlocked', {
                 message: 'Prvo napusti trenutnu sobu.'
            });
             return;
        }

        const joinRoomCode = typeof data?.joinRoomCode === 'string'
            ? data.joinRoomCode.trim().toUpperCase()
            : '';
        if (!joinRoomCode) {
                        socket.emit('joinRoomError', {errorMessage : 'Kod sobe je obavezan!'})
                        return;
        }
            
        if(joinRoomCode.length !== 6){
            socket.emit('joinRoomError', {errorMessage : 'Kod sobe mora sadržavati 6 znakova!'})
            return;
        }
        
        if(!rooms[joinRoomCode]){
            socket.emit('joinRoomError', {errorMessage : 'Kod sobe nije ispravan!'})
            return;
        }

        

        const existingRoom = rooms[joinRoomCode];
        if (Object.keys(existingRoom.players).length >= 8) {
            socket.emit('joinRoomError', {errorMessage: 'Soba je puna!'});
            return;
        }

        

        const room = addPlayerToRoom(socket.data.player, joinRoomCode);
        if (!room) return;

        socket.data.roomCode = room.code;
        socket.join(room.code);
        socket.emit('playerJoinedRoom', {code: room.code });

        const numberOfPlayers = Object.keys(room.players).length;

        io.to(room.code).emit('roomPlayerCounterUpdated',{
            numberOfPlayers
        })

    })

    socket.on('disconnect', ()=>{
        const roomCode = socket.data.roomCode;
        removePlayerFromRoom();
        if(rooms[roomCode]){
            const numberOfPlayers = Object.keys(rooms[roomCode].players).length;
          io.to(roomCode).emit('roomPlayerCounterUpdated',{
            numberOfPlayers
        })
        }
        console.log("Otišao je ", socket.id);
    })


})


server.listen(PORT, ()=>{
  console.log(`Server radi na http://localhost:${PORT}`);
  console.log(`Učitano riječi: ${words.length}`);
})


