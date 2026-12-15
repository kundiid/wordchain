window.uiEffects = {
    slideIn(element) {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        element.classList.add('team-player-slide-in');
        element.addEventListener('animationend', () => {
            element.classList.remove('team-player-slide-in');
        }, {once: true});
    },

    dropOut(element, onComplete) {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            onComplete();
            return;
        }

        element.classList.add('team-player-drop-out');
        element.addEventListener('animationend', () => {
            element.classList.remove('team-player-drop-out');
            onComplete();
        }, {once: true});
    },

    transitionScreens(currentScreen, nextScreen, delay = 0) {
        const startTransition = () => {
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                currentScreen.hidden = true;
                nextScreen.hidden = false;
                return;
            }

            currentScreen.classList.add('screen-transition-hidden');

            const finishTransition = (event) => {
                if (event.target !== currentScreen || event.propertyName !== 'opacity') return;

                currentScreen.removeEventListener('transitionend', finishTransition);
                currentScreen.hidden = true;
                currentScreen.classList.remove('screen-transition-hidden');

                nextScreen.hidden = false;
                nextScreen.classList.add('screen-transition-hidden');
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        nextScreen.classList.remove('screen-transition-hidden');
                    });
                });
            };

            currentScreen.addEventListener('transitionend', finishTransition);
        };

        if (delay > 0) {
            window.setTimeout(startTransition, delay);
        } else {
            startTransition();
        }
    }
};
