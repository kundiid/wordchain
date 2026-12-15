const joinRedTeamButton = document.getElementById('joinRedTeam');
const redTeamPlayerList = document.getElementById('redTeamPlayerList');
const redTeamCount = document.getElementById('redTeamCount');
const redTeamPlayerName = document.getElementById('playerName');
const leaveRoomButtonForTeamPreview = document.getElementById('leaveRoomButton');
let isInRedTeamPreview = false;

function renderRedTeamPreview() {
    redTeamPlayerList.replaceChildren();

    if (isInRedTeamPreview) {
        const player = document.createElement('li');
        player.className = 'team-player';
        player.textContent = redTeamPlayerName.textContent || 'Ti';
        redTeamPlayerList.append(player);
        uiEffects.slideIn(player);
    } else {
        const emptyState = document.createElement('li');
        emptyState.className = 'team-empty';
        emptyState.textContent = 'Prazno';
        redTeamPlayerList.append(emptyState);
    }

    redTeamCount.textContent = `${isInRedTeamPreview ? 1 : 0} / 4`;
    joinRedTeamButton.textContent = isInRedTeamPreview ? 'Napusti tim' : 'Pridruži se';
    joinRedTeamButton.classList.toggle('is-joined', isInRedTeamPreview);
    joinRedTeamButton.setAttribute('aria-pressed', String(isInRedTeamPreview));
}

function leaveRedTeamPreview() {
    if (!isInRedTeamPreview) return;

    isInRedTeamPreview = false;
    const player = redTeamPlayerList.querySelector('.team-player');
    redTeamCount.textContent = '0 / 4';
    joinRedTeamButton.textContent = 'Pridruži se';
    joinRedTeamButton.classList.remove('is-joined');
    joinRedTeamButton.setAttribute('aria-pressed', 'false');

    if (!player) {
        renderRedTeamPreview();
        return;
    }

    uiEffects.dropOut(player, () => {
        if (!isInRedTeamPreview) renderRedTeamPreview();
    });
}

joinRedTeamButton.addEventListener('click', () => {
    if (isInRedTeamPreview) {
        leaveRedTeamPreview();
        return;
    }

    isInRedTeamPreview = true;
    renderRedTeamPreview();
});

leaveRoomButtonForTeamPreview.addEventListener('click', () => {
    leaveRedTeamPreview();
});
