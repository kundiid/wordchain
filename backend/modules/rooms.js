const rooms = {};

function createRoomCode(){
  var characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  var char_lenght = characters.length;
  var result = '';
  for (let i = 0; i<6; i++){
    result += characters.charAt(Math.floor(Math.random() * char_lenght));
  }
     return result;
}

function generateUniqueRoomCode(){
  
  while (true){
    let roomCode = createRoomCode();
    if (!(roomCode in rooms)){
      return roomCode;
    }
    
  }

}



function createRoom(player,totalRounds){
  const code = generateUniqueRoomCode();

  rooms[code] = {
    code ,
    hostId : player.id,
    phase : "lobby",
    totalRounds : totalRounds,
    round : 0,
    scores : {red : 0 , blue : 0},
    players : { [player.id] : player }
  }

  return rooms[code];
}

function addPlayerToRoom(player, roomCode){
  const room = rooms[roomCode];
  if (!room) return null;

  if (room.players[player.id]) return room;

  if (Object.keys(room.players).length >= 8) {
    return null;
  }

  room.players[player.id] = player;

  return room;
}

module.exports = {rooms, createRoom, addPlayerToRoom};