
const socket= io();
const stanje = document.getElementById('stanje');
const imeInput = document.getElementById('ime');
const registerForm = document.getElementById('registracija');
const registerButton = document.getElementById('registriraj');
const menu=document.getElementById('menu');
const infoName = document.getElementById('playerName');
const infoId = document.getElementById('playerId');
const errorMessage = document.getElementById('registracijskaPoruka');
const brojRundi= document.getElementById('brojRundi');
const commitRoomCreation= document.getElementById('potvrdiKreiranjeSobe');
const porukaRundi = document.getElementById('porukaRundi');
const roomLobby=document.getElementById('roomLobby');
const urediIme = document.getElementById('urediIme');
const createRoomDetails = document.querySelector('.create-room-details');;
const nameChangeForm = document.getElementById('nameChangeForm');
const cancelPlayerName = document.getElementById('cancelPlayerName');
const savePlayerName = document.getElementById('savePlayerName');
const roomCode = document.getElementById('roomCodeValue');
const leaveRoomButton =document.getElementById('leaveRoomButton')
const joinRoomButton = document.getElementById('pridružiSeSobi');
const joinRoomErrorMessage = document.getElementById('porukaPridružiSeSobi');
const copyRoomCodeButton = document.getElementById('copyRoomCode');
const numberOfPlayers = document.getElementById('numberOfPlayers');

joinRoomButton.addEventListener('click' , ()=>{
    const joinRoomCode = document.getElementById('kodSobeZaPridruživanje').value.trim().toUpperCase();
    joinRoomErrorMessage.textContent = '';
    socket.emit('joinRoom', {joinRoomCode});
    
})

copyRoomCodeButton.addEventListener('click', async ()=>{
    await navigator.clipboard.writeText(roomCode.textContent);
})

registerButton.addEventListener('click', ()=>{
    const ime = imeInput.value.trim();
    if (!ime) {
        errorMessage.textContent = 'Ime je obavezno!';
        imeInput.focus();
        return;
    }
    errorMessage.textContent = '';
    socket.emit('registerPlayer', {name: ime});
})

createRoomDetails.addEventListener('toggle' , ()=>{
    if(!createRoomDetails.open) {
        porukaRundi.textContent = '';
        brojRundi.value =null;
    }
})

imeInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') registerButton.click();
})

urediIme.addEventListener('click', ()=>{
    const otvorena = nameChangeForm.classList.toggle('is-open');
    urediIme.setAttribute('aria-expanded', otvorena);
})

cancelPlayerName.addEventListener('click', ()=>{
    nameChangeForm.classList.remove('is-open');
})

commitRoomCreation.addEventListener('click', () => {

    if (!brojRundi.checkValidity()) {

        if (brojRundi.validity.valueMissing) {
            porukaRundi.textContent = 'Morate unijeti broj rundi.';
        }
        else if (brojRundi.validity.rangeUnderflow) {
            porukaRundi.textContent = 'Minimalan broj rundi je 1.';
        }
        else if (brojRundi.validity.rangeOverflow) {
            porukaRundi.textContent = 'Maksimalan broj rundi je 10.';
        }
        else if (brojRundi.validity.stepMismatch) {
            porukaRundi.textContent = 'Broj rundi mora biti cijeli broj.';
        }

        return;
    }

    porukaRundi.textContent = '';

    socket.emit('createRoom', {
        totalRounds: brojRundi.value
    });
});

brojRundi.addEventListener('input', () => {
    porukaRundi.textContent = '';
});

savePlayerName.addEventListener('click',()=>{
    let newPlayerName = document.getElementById('newPlayerName').value.trim();
    if(newPlayerName === '') {
        nameChangeForm.classList.remove('is-open');
        return;
    }
    socket.emit('changePlayerName', {newPlayerName:newPlayerName})

})

leaveRoomButton.addEventListener('click' , ()=>{
    socket.emit('leaveRoom');
})






//primanje 

socket.on('playerRegistered', (data)=>{
    infoName.textContent=data.name;
    infoId.textContent=data.id;
    if(data.name){
        uiEffects.transitionScreens(registerForm, menu);
    }
})
socket.on('registrationError', (data) => {
    errorMessage.textContent = data.message;
});
socket.on('joinRoomError',(data)=>{
    joinRoomErrorMessage.textContent = data.errorMessage;
})

socket.on('roomCreationError', (data)=>{
    porukaRundi.textContent=data.errorMessage;
});

socket.on('roomCreated',(data)=>{
    roomCode.textContent = data.code;
    numberOfPlayers.textContent = data.numberOfPlayers;
    uiEffects.transitionScreens(menu, roomLobby);
})

socket.on('playerNameChanged', (data)=>{
    infoName.textContent=data.newPlayerName
    nameChangeForm.classList.remove('is-open');
   
})

socket.on('playerJoinedRoom',(data)=>{
    roomCode.textContent = data.code;
    uiEffects.transitionScreens(menu, roomLobby);
})

socket.on('roomPlayerCounterUpdated',(data)=>{
        numberOfPlayers.textContent = data.numberOfPlayers;

})

socket.on('roomActionBlocked', (data) => {
    alert(data.message);
});

socket.on('registratinActionBlocked', (data)=>{
    alert(data.message);
})
socket.on('roomLeaved' , ()=>{
    uiEffects.transitionScreens(roomLobby, menu, 150);
})
socket.on('connect', ()=>{
    stanje.textContent = 'Spojen je ' + socket.id;
})

socket.on('disconnect', ()=>{
    stanje.textContent = 'Veza je prekinuta ';
})