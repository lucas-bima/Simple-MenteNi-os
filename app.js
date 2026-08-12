/**
 * SIMPLE-MENTE NIÑOS
 * - Persistencia estricta de la pantalla exacta donde estaba el usuario al refrescar (F5 / Reload).
 * - Iconos gráficos de medallas SVG para el top 3 del podio.
 * - Integración completa con el botón Retroceder del navegador.
 */

const firebaseConfig = {
    apiKey: "AIzaSyDrGY6coEBt2VJUCkK-jI-DbQ64qOVWV2o",
    authDomain: "simple-mente-ninos.firebaseapp.com",
    projectId: "simple-mente-ninos",
    storageBucket: "simple-mente-ninos.firebasestorage.app",
    messagingSenderId: "716496978983",
    appId: "1:716496978983:web:b66405d43c1439fd67fa02"
};

let db = null;
try {
    if (typeof firebase !== 'undefined') {
        firebase.initializeApp(firebaseConfig);
        db = firebase.firestore();
        console.log("🔥 Firebase Firestore compat inicializado con éxito.");
    }
} catch (error) {
    console.warn("⚠️ No se pudo inicializar Firebase. Modo local activo.", error);
}

document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // 1. POOL DE FOTOS REALES (INCLUYE ADRI)
    // ==========================================
    const ALL_PHOTOS_POOL = [
        { id: 'adri', name: 'Adri', img: 'assets/photos/Adri.png.jpeg' },
        { id: 'brai', name: 'Brai', img: 'assets/photos/Brai.png.jpeg' },
        { id: 'dave', name: 'Dave', img: 'assets/photos/Dave.png.jpeg' },
        { id: 'debi', name: 'Debi', img: 'assets/photos/Debi.png.jpeg' },
        { id: 'dia', name: 'Dia', img: 'assets/photos/Dia.png.jpeg' },
        { id: 'ernes', name: 'Ernes', img: 'assets/photos/Ernes.png.jpeg' },
        { id: 'gise', name: 'Gise', img: 'assets/photos/Gise.png.jpeg' },
        { id: 'joni', name: 'Joni', img: 'assets/photos/Joni.png.jpeg' },
        { id: 'julia', name: 'Julia', img: 'assets/photos/Julia.png.jpeg' },
        { id: 'manu', name: 'Manu', img: 'assets/photos/Manu.png.jpeg' },
        { id: 'martin', name: 'Martín', img: 'assets/photos/Martín.png.jpeg' },
        { id: 'maru', name: 'Maru', img: 'assets/photos/Maru.png.jpeg' },
        { id: 'meli', name: 'Meli', img: 'assets/photos/Meli.png.jpeg' },
        { id: 'nacho', name: 'Nacho', img: 'assets/photos/Nacho.png.jpeg' },
        { id: 'pauli', name: 'Pauli', img: 'assets/photos/Pauli.png.jpeg' },
        { id: 'rodri', name: 'Rodri', img: 'assets/photos/Rodri.png.jpeg' },
        { id: 'sergio', name: 'Sergio', img: 'assets/photos/Sergio.png.jpeg' },
        { id: 'diego', name: 'Diego', img: 'assets/photos/diego.png.jpeg' }
    ];

    const GAME_PAIRS_MAP = {};
    ALL_PHOTOS_POOL.forEach(p => { GAME_PAIRS_MAP[p.id] = p; });

    const SESSION_KEY = 'simple_mente_ninos_active_session';
    const SCORES_KEY = 'simple_mente_ninos_scores';
    const CURRENT_VIEW_KEY = 'simple_mente_ninos_current_view';

    // SVG DE MEDALLAS ILUSTRADAS PARA EL PODIO
    const GOLD_MEDAL_SVG = `<svg class="medal-svg" viewBox="0 0 36 36"><path d="M11 2 L18 10 L25 2" fill="none" stroke="#FF7675" stroke-width="4"/><circle cx="18" cy="22" r="12" fill="#FDCB6E" stroke="#F1C40F" stroke-width="2"/><circle cx="18" cy="22" r="9" fill="#FFEAA7"/><text x="18" y="26.5" font-family="Fredoka, sans-serif" font-size="12" font-weight="bold" fill="#8C5B00" text-anchor="middle">1</text></svg>`;
    const SILVER_MEDAL_SVG = `<svg class="medal-svg" viewBox="0 0 36 36"><path d="M11 2 L18 10 L25 2" fill="none" stroke="#74B9FF" stroke-width="4"/><circle cx="18" cy="22" r="12" fill="#DCDDE1" stroke="#B2BEC3" stroke-width="2"/><circle cx="18" cy="22" r="9" fill="#F5F6FA"/><text x="18" y="26.5" font-family="Fredoka, sans-serif" font-size="12" font-weight="bold" fill="#2F3640" text-anchor="middle">2</text></svg>`;
    const BRONZE_MEDAL_SVG = `<svg class="medal-svg" viewBox="0 0 36 36"><path d="M11 2 L18 10 L25 2" fill="none" stroke="#55E6C1" stroke-width="4"/><circle cx="18" cy="22" r="12" fill="#E07A5F" stroke="#C85A3F" stroke-width="2"/><circle cx="18" cy="22" r="9" fill="#FFE8D6"/><text x="18" y="26.5" font-family="Fredoka, sans-serif" font-size="12" font-weight="bold" fill="#5C2318" text-anchor="middle">3</text></svg>`;

    // ==========================================
    // 2. ESTADO GLOBAL DINÁMICO
    // ==========================================
    const state = {
        currentView: 'home',
        timerInterval: null,
        seconds: 0,
        currentGamePairs: [],
        shuffledImages: [],
        shuffledWords: [],
        totalPairs: ALL_PHOTOS_POOL.length,
        selectedImageCard: null,
        selectedWordCard: null,
        activePairs: [],
        soundEnabled: true,
        scoreSaved: false
    };

    // ==========================================
    // 3. REFERENCIAS DOM
    // ==========================================
    const views = {
        home: document.getElementById('view-home'),
        game: document.getElementById('view-game'),
        victory: document.getElementById('view-victory'),
        leaderboard: document.getElementById('view-leaderboard')
    };

    const elements = {
        titleBtn: document.getElementById('title-btn'),
        btnStartGame: document.getElementById('btn-start-game'),
        btnViewLeaderboard: document.getElementById('btn-view-leaderboard'),
        btnBackHome: document.getElementById('btn-back-home'),
        btnSubmitAnswers: document.getElementById('btn-submit-answers'),
        btnPlayAgain: document.getElementById('btn-play-again'),
        btnGoLeaderboard: document.getElementById('btn-go-leaderboard'),
        btnLeaderboardBack: document.getElementById('btn-leaderboard-back'),
        btnSaveScore: document.getElementById('btn-save-score'),

        btnSoundToggle: document.getElementById('btn-sound-toggle'),
        iconSoundOn: document.getElementById('icon-sound-on'),
        iconSoundOff: document.getElementById('icon-sound-off'),

        timerDisplay: document.getElementById('timer-display'),
        pairsDisplay: document.getElementById('pairs-display'),
        imagesColumn: document.getElementById('images-column'),
        wordsColumn: document.getElementById('words-column'),

        finalScoreDisplay: document.getElementById('final-score-display'),
        finalTimeDisplay: document.getElementById('final-time-display'),
        solutionsContainer: document.getElementById('solutions-container'),
        saveScoreForm: document.getElementById('save-score-form'),
        playerNameInput: document.getElementById('player-name'),
        victoryActions: document.getElementById('victory-actions'),

        leaderboardTbody: document.getElementById('leaderboard-tbody'),
        leaderboardEmpty: document.getElementById('leaderboard-empty'),

        customAlertModal: document.getElementById('custom-alert-modal'),
        alertTitle: document.getElementById('alert-title'),
        alertMessage: document.getElementById('alert-message'),
        btnCloseAlert: document.getElementById('btn-close-alert'),

        photoZoomModal: document.getElementById('photo-zoom-modal'),
        zoomPhotoImg: document.getElementById('zoom-photo-img'),
        zoomPhotoName: document.getElementById('zoom-photo-name'),
        btnCloseZoom: document.getElementById('btn-close-zoom'),
        btnCloseZoomBottom: document.getElementById('btn-close-zoom-bottom'),

        heroPhotosContainer: document.getElementById('hero-photos-container')
    };

    function renderHeroPhotos() {
        if (!elements.heroPhotosContainer) return;
        elements.heroPhotosContainer.innerHTML = '';
        ALL_PHOTOS_POOL.forEach((p, index) => {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'mosaic-item';
            const delay = (index * 0.15) % 2;
            itemDiv.style.animationDelay = `${delay}s`;
            itemDiv.title = 'Tócame para vibrar';
            itemDiv.innerHTML = `<img src="${p.img}" alt="${p.name}">`;
            elements.heroPhotosContainer.appendChild(itemDiv);
        });
    }
    renderHeroPhotos();

    // ==========================================
    // 4. PERSISTENCIA DE SESIÓN Y VISTA ACTIVA
    // ==========================================
    function saveSession() {
        if (state.currentView !== 'game' && state.currentView !== 'victory') {
            return;
        }

        const sessionData = {
            currentView: state.currentView,
            seconds: state.seconds,
            totalPairs: state.totalPairs,
            shuffledImagesIds: state.shuffledImages.map(p => p.id),
            shuffledWordsIds: state.shuffledWords.map(p => p.id),
            activePairsData: state.activePairs.map(p => ({
                imageId: p.imageId,
                wordId: p.wordId,
                pairNumber: p.pairNumber
            })),
            scoreSaved: state.scoreSaved,
            lastCorrectCount: state.lastCorrectCount || 0
        };

        try {
            localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
        } catch (e) {
            console.warn("No se pudo guardar la sesión en localStorage", e);
        }
    }

    function clearSession() {
        try {
            localStorage.removeItem(SESSION_KEY);
        } catch (e) {}
    }

    function restoreSessionIfAvailable() {
        try {
            const raw = localStorage.getItem(SESSION_KEY);
            if (!raw) return false;

            const sessionData = JSON.parse(raw);
            if (!sessionData || !sessionData.shuffledImagesIds || sessionData.shuffledImagesIds.length === 0) {
                return false;
            }

            state.seconds = sessionData.seconds || 0;
            state.scoreSaved = sessionData.scoreSaved || false;
            state.lastCorrectCount = sessionData.lastCorrectCount || 0;
            state.totalPairs = ALL_PHOTOS_POOL.length;
            state.currentGamePairs = ALL_PHOTOS_POOL;

            state.shuffledImages = sessionData.shuffledImagesIds.map(id => GAME_PAIRS_MAP[id]).filter(Boolean);
            state.shuffledWords = sessionData.shuffledWordsIds.map(id => GAME_PAIRS_MAP[id]).filter(Boolean);

            if (state.shuffledImages.length !== ALL_PHOTOS_POOL.length) {
                return false;
            }

            renderBoardFromState();

            state.activePairs = [];
            if (sessionData.activePairsData && Array.isArray(sessionData.activePairsData)) {
                sessionData.activePairsData.forEach(pairData => {
                    const imgCard = elements.imagesColumn.querySelector(`.game-card[data-id="${pairData.imageId}"]`);
                    const wordCard = elements.wordsColumn.querySelector(`.game-card[data-id="${pairData.wordId}"]`);
                    if (imgCard && wordCard) {
                        imgCard.classList.add('paired');
                        wordCard.classList.add('paired');

                        const badge1 = document.createElement('span');
                        badge1.className = 'pair-badge';
                        badge1.textContent = `Par ${pairData.pairNumber}`;
                        imgCard.appendChild(badge1);

                        const badge2 = document.createElement('span');
                        badge2.className = 'pair-badge';
                        badge2.textContent = `Par ${pairData.pairNumber}`;
                        wordCard.appendChild(badge2);

                        state.activePairs.push({
                            imageId: pairData.imageId,
                            wordId: pairData.wordId,
                            imageCard: imgCard,
                            wordCard: wordCard,
                            pairNumber: pairData.pairNumber
                        });
                    }
                });
            }

            updateTimerUI();
            updatePairsUI();

            if (sessionData.currentView === 'victory') {
                submitAnswers(true);
            } else {
                switchView('game', false, false);
                startTimer();
            }

            return true;
        } catch (e) {
            console.warn("Error restaurando sesión", e);
            clearSession();
            return false;
        }
    }

    // ==========================================
    // 5. MODALES
    // ==========================================
    function showAlert(message, title = 'Atención') {
        elements.alertTitle.textContent = title;
        elements.alertMessage.textContent = message;
        elements.customAlertModal.classList.add('active');
        elements.customAlertModal.classList.remove('hidden');
    }

    function hideAlert() {
        elements.customAlertModal.classList.remove('active');
        elements.customAlertModal.classList.add('hidden');
    }

    elements.btnCloseAlert.addEventListener('click', hideAlert);

    function openZoomModal(imgSrc) {
        elements.zoomPhotoImg.src = imgSrc;
        elements.zoomPhotoName.textContent = 'Foto Ampliada';
        elements.photoZoomModal.classList.add('active');
        elements.photoZoomModal.classList.remove('hidden');
    }

    function closeZoomModal() {
        elements.photoZoomModal.classList.remove('active');
        elements.photoZoomModal.classList.add('hidden');
    }

    elements.btnCloseZoom.addEventListener('click', closeZoomModal);
    elements.btnCloseZoomBottom.addEventListener('click', closeZoomModal);
    elements.photoZoomModal.addEventListener('click', (e) => {
        if (e.target === elements.photoZoomModal) {
            closeZoomModal();
        }
    });

    // ==========================================
    // 6. AUDIO
    // ==========================================
    let audioCtx = null;

    function initAudio() {
        if (!audioCtx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) {
                audioCtx = new AudioContext();
            }
        }
    }

    function playTone(freq, duration, type = 'sine', delay = 0) {
        if (!state.soundEnabled || !audioCtx) return;
        setTimeout(() => {
            try {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.type = type;
                osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
                gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start();
                osc.stop(audioCtx.currentTime + duration);
            } catch (e) {
                console.warn('Audio playback error', e);
            }
        }, delay);
    }

    function playSelectSound() {
        initAudio();
        playTone(523.25, 0.12, 'sine');
    }

    function playPairSound() {
        initAudio();
        playTone(587.33, 0.1, 'triangle', 0);
        playTone(659.25, 0.15, 'triangle', 80);
    }

    function playVictorySound() {
        initAudio();
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, index) => {
            playTone(freq, 0.3, 'sine', index * 120);
        });
    }

    // ==========================================
    // 7. GESTOR DE VISTAS CON PERSISTENCIA EXACTA AL REFRESCAR EL NAVEGADOR
    // ==========================================
    window.addEventListener('popstate', (e) => {
        const targetView = e.state && e.state.view ? e.state.view : 'home';
        
        if (state.currentView === 'victory' && !state.scoreSaved) {
            history.pushState({ view: 'victory' }, '', '#victory');
            showAlert('No puedes salir al menú sin antes guardar tu nombre para registrar tu puntaje.', 'Acción Requerida');
            return;
        }

        if (views[targetView]) {
            switchView(targetView, false, false);
        }
    });

    function switchView(viewName, updateSession = true, pushHistory = true) {
        if (state.currentView === 'victory' && !state.scoreSaved && viewName !== 'victory') {
            showAlert('No puedes salir al menú sin antes guardar tu nombre para registrar tu puntaje.', 'Guarda tu nombre');
            return;
        }

        state.currentView = viewName;
        try {
            localStorage.setItem(CURRENT_VIEW_KEY, viewName);
        } catch (e) {}

        Object.keys(views).forEach(key => {
            if (key === viewName) {
                views[key].classList.add('view-active');
            } else {
                views[key].classList.remove('view-active');
            }
        });

        if (pushHistory) {
            history.pushState({ view: viewName }, '', `#${viewName}`);
        }

        if (updateSession) {
            saveSession();
        }
    }

    function restoreInitialView() {
        // 1. Obtener la última vista guardada o el hash de la URL
        const hash = window.location.hash.replace('#', '');
        let savedView = 'home';
        try {
            savedView = localStorage.getItem(CURRENT_VIEW_KEY) || 'home';
        } catch (e) {}

        const targetView = views[hash] ? hash : (views[savedView] ? savedView : 'home');

        // 2. Si la vista objetivo es Inicio o Clasificación, NO forzar partida
        if (targetView === 'home') {
            switchView('home', false, false);
            return;
        }

        if (targetView === 'leaderboard') {
            renderLeaderboard();
            switchView('leaderboard', false, false);
            return;
        }

        // 3. Si la vista objetivo era Partida o Resultados, restaurar la sesión guardada
        if (targetView === 'game' || targetView === 'victory') {
            if (restoreSessionIfAvailable()) {
                return;
            }
        }

        // Si no hay datos de sesión, volver a Inicio por defecto
        switchView('home', false, false);
    }

    // ==========================================
    // 8. MOTOR DEL JUEGO
    // ==========================================
    function shuffleArray(arr) {
        const array = [...arr];
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    function renderBoardFromState() {
        elements.imagesColumn.innerHTML = '';
        state.shuffledImages.forEach(item => {
            const card = document.createElement('div');
            card.className = 'game-card';
            card.dataset.id = item.id;
            card.dataset.type = 'image';
            card.innerHTML = `
                <div class="card-photo-container">
                    <img class="card-photo-img" src="${item.img}" alt="Foto de niño/a">
                    <button class="btn-zoom-photo" title="Ampliar foto sin seleccionar">🔍</button>
                </div>
            `;

            const zoomBtn = card.querySelector('.btn-zoom-photo');
            zoomBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                openZoomModal(item.img);
            });

            card.addEventListener('click', () => handleCardClick(card, 'image'));
            elements.imagesColumn.appendChild(card);
        });

        elements.wordsColumn.innerHTML = '';
        state.shuffledWords.forEach(item => {
            const card = document.createElement('div');
            card.className = 'game-card';
            card.dataset.id = item.id;
            card.dataset.type = 'word';
            card.innerHTML = `<span class="card-word-text">${item.name}</span>`;
            card.addEventListener('click', () => handleCardClick(card, 'word'));
            elements.wordsColumn.appendChild(card);
        });
    }

    function startNewGame() {
        stopTimer();
        clearSession();
        state.seconds = 0;
        state.selectedImageCard = null;
        state.selectedWordCard = null;
        state.activePairs = [];
        state.scoreSaved = false;

        state.currentGamePairs = ALL_PHOTOS_POOL;
        state.totalPairs = ALL_PHOTOS_POOL.length;

        state.shuffledImages = shuffleArray(ALL_PHOTOS_POOL);
        state.shuffledWords = shuffleArray(ALL_PHOTOS_POOL);

        renderBoardFromState();
        updateTimerUI();
        updatePairsUI();

        switchView('game');
        startTimer();
    }

    function handleCardClick(card, type) {
        removeCardFromPairs(card);

        if (type === 'image') {
            if (state.selectedImageCard === card) {
                card.classList.remove('selected');
                state.selectedImageCard = null;
                saveSession();
                return;
            }
            if (state.selectedImageCard) {
                state.selectedImageCard.classList.remove('selected');
            }
            state.selectedImageCard = card;
            card.classList.add('selected');
            playSelectSound();
        } else {
            if (state.selectedWordCard === card) {
                card.classList.remove('selected');
                state.selectedWordCard = null;
                saveSession();
                return;
            }
            if (state.selectedWordCard) {
                state.selectedWordCard.classList.remove('selected');
            }
            state.selectedWordCard = card;
            card.classList.add('selected');
            playSelectSound();
        }

        if (state.selectedImageCard && state.selectedWordCard) {
            createPair(state.selectedImageCard, state.selectedWordCard);
        } else {
            saveSession();
        }
    }

    function removeCardFromPairs(card) {
        const index = state.activePairs.findIndex(p => p.imageCard === card || p.wordCard === card);
        if (index !== -1) {
            const pair = state.activePairs[index];
            pair.imageCard.classList.remove('paired');
            pair.wordCard.classList.remove('paired');
            
            const b1 = pair.imageCard.querySelector('.pair-badge');
            if (b1) b1.remove();
            const b2 = pair.wordCard.querySelector('.pair-badge');
            if (b2) b2.remove();

            state.activePairs.splice(index, 1);
            updatePairsUI();
            saveSession();
        }
    }

    function createPair(imageCard, wordCard) {
        playPairSound();

        const pairNumber = state.activePairs.length + 1;
        const pair = {
            imageId: imageCard.dataset.id,
            wordId: wordCard.dataset.id,
            imageCard,
            wordCard,
            pairNumber
        };

        imageCard.classList.remove('selected');
        wordCard.classList.remove('selected');
        imageCard.classList.add('paired');
        wordCard.classList.add('paired');

        const badge1 = document.createElement('span');
        badge1.className = 'pair-badge';
        badge1.textContent = `Par ${pairNumber}`;
        imageCard.appendChild(badge1);

        const badge2 = document.createElement('span');
        badge2.className = 'pair-badge';
        badge2.textContent = `Par ${pairNumber}`;
        wordCard.appendChild(badge2);

        state.activePairs.push(pair);
        state.selectedImageCard = null;
        state.selectedWordCard = null;

        updatePairsUI();
        saveSession();
    }

    function updatePairsUI() {
        const count = state.activePairs.length;
        elements.pairsDisplay.textContent = `${count} / ${state.totalPairs}`;

        const isAllConnected = (count === state.totalPairs && state.totalPairs > 0);

        if (isAllConnected) {
            elements.btnSubmitAnswers.removeAttribute('disabled');
            elements.btnSubmitAnswers.textContent = `Comprobar Respuestas (${count}/${state.totalPairs} unidos)`;
        } else {
            elements.btnSubmitAnswers.setAttribute('disabled', 'true');
            elements.btnSubmitAnswers.textContent = `Comprobar Respuestas (${count}/${state.totalPairs} unidos - Une todas las tarjetas)`;
        }
    }

    // ==========================================
    // 9. COMPROBACIÓN MASIVA Y SOLUCIONARIO
    // ==========================================
    function submitAnswers(isRestoring = false) {
        if (!isRestoring && state.activePairs.length < state.totalPairs) {
            showAlert(`Debes unir todas las ${state.totalPairs} parejas antes de enviar tus respuestas.`, 'Faltan parejas por unir');
            return;
        }

        stopTimer();
        if (!isRestoring) playVictorySound();

        let correctCount = 0;
        elements.solutionsContainer.innerHTML = '';

        state.currentGamePairs.forEach(item => {
            const userPair = state.activePairs.find(p => p.imageId === item.id);
            const isCorrect = userPair && userPair.wordId === item.id;

            if (isCorrect) correctCount++;

            const solCard = document.createElement('div');
            solCard.className = `solution-item ${isCorrect ? 'correct' : 'incorrect'}`;

            let detailsHTML = '';
            if (isCorrect) {
                detailsHTML = `
                    <span class="solution-person-title">Foto de ${item.name}</span>
                    <span class="solution-status-correct">Correcto - Elegiste: "${item.name}"</span>
                `;
            } else if (userPair) {
                const userChosenWord = GAME_PAIRS_MAP[userPair.wordId] ? GAME_PAIRS_MAP[userPair.wordId].name : 'Desconocido';
                detailsHTML = `
                    <span class="solution-person-title">Foto de ${item.name}</span>
                    <div class="solution-details-incorrect">
                        <span class="solution-user-pick">Elegiste: "${userChosenWord}"</span>
                        <span class="solution-correct-pick">Respuesta Real: "${item.name}"</span>
                    </div>
                `;
            } else {
                detailsHTML = `
                    <span class="solution-person-title">Foto de ${item.name}</span>
                    <div class="solution-details-incorrect">
                        <span class="solution-user-pick">Sin responder</span>
                        <span class="solution-correct-pick">Respuesta Real: "${item.name}"</span>
                    </div>
                `;
            }

            solCard.innerHTML = `
                <div class="solution-icon"><img src="${item.img}" alt="${item.name}"></div>
                <div class="solution-details">
                    ${detailsHTML}
                </div>
            `;

            elements.solutionsContainer.appendChild(solCard);
        });

        elements.finalScoreDisplay.textContent = `${correctCount} / ${state.totalPairs}`;
        elements.finalTimeDisplay.textContent = `${state.seconds} s`;

        state.lastCorrectCount = correctCount;

        if (state.scoreSaved) {
            elements.saveScoreForm.classList.add('hidden');
            elements.victoryActions.classList.remove('hidden');
        } else {
            elements.victoryActions.classList.add('hidden');
            elements.saveScoreForm.classList.remove('hidden');
        }

        switchView('victory');
    }

    // ==========================================
    // 10. CRONÓMETRO Y CLASIFICACIÓN CON MEDALLAS GRÁFICAS SVG
    // ==========================================
    function startTimer() {
        stopTimer();
        state.timerInterval = setInterval(() => {
            state.seconds++;
            updateTimerUI();
            saveSession();
        }, 1000);
    }

    function stopTimer() {
        if (state.timerInterval) {
            clearInterval(state.timerInterval);
            state.timerInterval = null;
        }
    }

    function updateTimerUI() {
        elements.timerDisplay.textContent = `${state.seconds} s`;
    }

    function getLocalScores() {
        try {
            const raw = localStorage.getItem(SCORES_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch (e) {
            return [];
        }
    }

    function saveLocalScore(entry) {
        const scores = getLocalScores();
        scores.push(entry);
        scores.sort((a, b) => {
            if (b.score !== a.score) return b.score - a.score;
            return a.time - b.time;
        });
        localStorage.setItem(SCORES_KEY, JSON.stringify(scores.slice(0, 20)));
    }

    async function saveScoreToFirebase(name, scoreCount, timeInSeconds) {
        const dateFormatted = new Date().toLocaleDateString('es-ES', {
            day: '2-digit',
            month: '2-digit',
            year: '2-digit'
        });

        const entry = {
            name: name.trim(),
            score: scoreCount,
            total: state.totalPairs,
            time: timeInSeconds,
            date: dateFormatted
        };

        saveLocalScore(entry);

        if (db) {
            try {
                await db.collection("scores").add({
                    ...entry,
                    createdAt: firebase.firestore.FieldValue.serverTimestamp()
                });
                console.log("🔥 Puntaje guardado con éxito en Firebase Firestore.");
            } catch (err) {
                console.error("⚠️ Error guardando en Firebase Firestore:", err);
            }
        }
    }

    async function renderLeaderboard() {
        elements.leaderboardTbody.innerHTML = '';
        elements.leaderboardEmpty.classList.remove('hidden');
        elements.leaderboardEmpty.querySelector('p').textContent = 'Cargando podio en tiempo real desde Firebase...';

        let scoresList = [];

        if (db) {
            try {
                const snapshot = await db.collection("scores").limit(100).get();
                snapshot.forEach(doc => {
                    scoresList.push(doc.data());
                });

                scoresList.sort((a, b) => {
                    const scoreA = Number(a.score) || 0;
                    const scoreB = Number(b.score) || 0;
                    if (scoreB !== scoreA) {
                        return scoreB - scoreA;
                    }
                    const timeA = Number(a.time) || 0;
                    const timeB = Number(b.time) || 0;
                    return timeA - timeB;
                });
            } catch (err) {
                console.warn("⚠️ Usando copia local de respaldo.", err);
                scoresList = getLocalScores();
            }
        } else {
            scoresList = getLocalScores();
        }

        if (scoresList.length === 0) {
            scoresList = getLocalScores();
        }

        elements.leaderboardTbody.innerHTML = '';

        if (scoresList.length === 0) {
            elements.leaderboardEmpty.classList.remove('hidden');
            elements.leaderboardEmpty.querySelector('p').textContent = 'Aún no hay puntuaciones registradas. ¡Sé el primero en jugar!';
            return;
        }

        elements.leaderboardEmpty.classList.add('hidden');

        scoresList.forEach((entry, index) => {
            const tr = document.createElement('tr');
            
            let rankContent = `<div class="rank-cell"><span>${index + 1}º</span></div>`;
            if (index === 0) {
                rankContent = `<div class="rank-cell">${GOLD_MEDAL_SVG} <span>1º</span></div>`;
            } else if (index === 1) {
                rankContent = `<div class="rank-cell">${SILVER_MEDAL_SVG} <span>2º</span></div>`;
            } else if (index === 2) {
                rankContent = `<div class="rank-cell">${BRONZE_MEDAL_SVG} <span>3º</span></div>`;
            }

            const totalDisplay = entry.total || state.totalPairs;

            tr.innerHTML = `
                <td>${rankContent}</td>
                <td>${escapeHtml(entry.name || 'Anónimo')}</td>
                <td><span class="score-badge-table">${entry.score} / ${totalDisplay}</span></td>
                <td><strong>${entry.time} s</strong></td>
                <td><small style="color:#636E72">${entry.date || 'Hoy'}</small></td>
            `;
            elements.leaderboardTbody.appendChild(tr);
        });
    }

    function escapeHtml(str) {
        return str.replace(/[&<>"']/g, match => {
            const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
            return map[match];
        });
    }

    // ==========================================
    // 11. EVENT LISTENERS
    // ==========================================
    elements.titleBtn.addEventListener('click', () => {
        if (state.currentView === 'victory' && !state.scoreSaved) {
            showAlert('No puedes volver al menú sin antes guardar tu nombre para registrar tu puntaje.', 'Acción Requerida');
            return;
        }
        stopTimer();
        switchView('home');
    });

    elements.btnStartGame.addEventListener('click', startNewGame);

    elements.btnViewLeaderboard.addEventListener('click', () => {
        renderLeaderboard();
        switchView('leaderboard');
    });

    elements.btnBackHome.addEventListener('click', () => {
        stopTimer();
        switchView('home');
    });

    elements.btnSubmitAnswers.addEventListener('click', () => submitAnswers(false));

    elements.btnPlayAgain.addEventListener('click', startNewGame);

    elements.btnGoLeaderboard.addEventListener('click', () => {
        renderLeaderboard();
        switchView('leaderboard');
    });

    elements.btnLeaderboardBack.addEventListener('click', () => {
        switchView('home');
    });

    elements.saveScoreForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const playerName = elements.playerNameInput.value.trim();
        if (playerName) {
            elements.btnSaveScore.disabled = true;
            elements.btnSaveScore.textContent = 'Guardando en Firebase...';

            await saveScoreToFirebase(playerName, state.lastCorrectCount || 0, state.seconds);
            
            state.scoreSaved = true;
            clearSession();
            elements.btnSaveScore.disabled = false;
            elements.btnSaveScore.textContent = 'Guardar Mi Nombre y Ver Podio';

            await renderLeaderboard();
            switchView('leaderboard');
        }
    });

    elements.btnSoundToggle.addEventListener('click', () => {
        state.soundEnabled = !state.soundEnabled;
        if (state.soundEnabled) {
            elements.iconSoundOn.classList.remove('hidden');
            elements.iconSoundOff.classList.add('hidden');
        } else {
            elements.iconSoundOn.classList.add('hidden');
            elements.iconSoundOff.classList.remove('hidden');
        }
    });

    // Restaurar exactamente la vista donde estaba el usuario al refrescar (F5)
    restoreInitialView();

});
