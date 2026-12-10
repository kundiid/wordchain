const {nanoid} = require('nanoid');
const players = {};

function createPlayerId(){
    while(true) {
        let playerId = nanoid();
        if(!(playerId in players)){
            return playerId;
        }
    }
}

function createPlayer(name, socketId ){
    
    let playerId = createPlayerId();

    players[playerId]={
        id: playerId,
        name : name,
        socketId :socketId,
        team : null, 
        connected : true
    }
    return players[playerId];
}



module.exports  = { players, createPlayer}