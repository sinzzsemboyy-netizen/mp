/* =========================================================
   AUDIO SYSTEM
========================================================= */

let audioCtx = null;

let isMusicOn = true;
let isSfxOn = true;

/*
 * SESUAI DENGAN HTML:
 * <audio id="bgmusik" src="aset/musik game.mp3" loop></audio>
 */
const bgmAudio = document.getElementById("bgmusik");

if (bgmAudio) {
    bgmAudio.loop = true;
    bgmAudio.volume = 0.5;
}


/* =========================================================
   INIT AUDIO
========================================================= */

function initAudio() {

    if (!audioCtx) {

        const AudioContext =
            window.AudioContext ||
            window.webkitAudioContext;

        if (AudioContext) {
            audioCtx = new AudioContext();
        }

    }

    if (audioCtx && audioCtx.state === "suspended") {

        audioCtx.resume().catch(() => {});

    }

}


/* =========================================================
   PLAY SFX
========================================================= */

function playTone(
    frequency,
    duration,
    type = "sine",
    volume = 0.15
) {

    if (!isSfxOn || !audioCtx) return;

    try {

        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = type;

        osc.frequency.setValueAtTime(
            frequency,
            audioCtx.currentTime
        );

        gain.gain.setValueAtTime(
            volume,
            audioCtx.currentTime
        );

        gain.gain.exponentialRampToValueAtTime(
            0.0001,
            audioCtx.currentTime + duration
        );

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start();

        osc.stop(
            audioCtx.currentTime + duration
        );

    } catch (error) {

        console.log("Audio tidak tersedia.");

    }

}


function playClickSound() {

    playTone(
        480,
        0.07,
        "triangle",
        0.12
    );

}


function playTileSound() {

    playTone(
        520,
        0.08,
        "sine",
        0.16
    );

}


function playMatchSound() {

    if (!isSfxOn) return;

    playTone(
        523,
        0.1,
        "triangle",
        0.25
    );

    setTimeout(() => {

        playTone(
            659,
            0.1,
            "triangle",
            0.25
        );

    }, 80);

    setTimeout(() => {

        playTone(
            784,
            0.18,
            "triangle",
            0.28
        );

    }, 160);

}


function playPowerSound() {

    if (!isSfxOn) return;

    playTone(
        400,
        0.08,
        "square",
        0.15
    );

    setTimeout(() => {

        playTone(
            600,
            0.08,
            "square",
            0.15
        );

    }, 90);

    setTimeout(() => {

        playTone(
            800,
            0.15,
            "square",
            0.18
        );

    }, 180);

}


function playWinSound() {

    if (!isSfxOn) return;

    stopBGM();

    const notes = [
        523,
        659,
        784,
        880,
        1047,
        1319
    ];

    notes.forEach((frequency, index) => {

        setTimeout(() => {

            playTone(
                frequency,
                0.25,
                "triangle",
                0.28
            );

        }, index * 110);

    });

}


function playLoseSound() {

    if (!isSfxOn) return;

    stopBGM();

    playTone(
        330,
        0.2,
        "sawtooth",
        0.25
    );

    setTimeout(() => {

        playTone(
            220,
            0.35,
            "sawtooth",
            0.25
        );

    }, 200);

}


/* =========================================================
   MUSIC
========================================================= */

function startBGM() {

    if (!bgmAudio) {

        console.log(
            "Audio tidak ditemukan. Pastikan id audio adalah bgmusik."
        );

        return;

    }

    if (!isMusicOn) return;

    bgmAudio.loop = true;
    bgmAudio.volume = 0.5;

    const playPromise =
        bgmAudio.play();

    if (playPromise !== undefined) {

        playPromise
            .then(() => {

                console.log(
                    "Musik berhasil diputar."
                );

            })
            .catch(error => {

                console.log(
                    "Musik belum dapat diputar:",
                    error
                );

            });

    }

}


function stopBGM() {

    if (!bgmAudio) return;

    bgmAudio.pause();

    bgmAudio.currentTime = 0;

}


function toggleMusic() {

    const musicToggle =
        document.getElementById("musicToggle");

    if (!musicToggle) return;

    isMusicOn =
        musicToggle.checked;

    initAudio();

    if (isMusicOn) {

        startBGM();

    } else {

        stopBGM();

    }

}


function toggleSFX() {

    const sfxToggle =
        document.getElementById("sfxToggle");

    if (!sfxToggle) return;

    isSfxOn =
        sfxToggle.checked;

    initAudio();

    if (isSfxOn) {

        playTone(
            600,
            0.1,
            "triangle",
            0.15
        );

    }

}


/* =========================================================
   GAME DATA
========================================================= */

const itemIcons = [
    "🍕", "🍔", "🍟", "🍎", "🍉",
    "🍇", "🍓", "🍒", "🍩", "🍰",
    "🍦", "🍪", "🥕", "🌽", "🍭"
];

const MAX_SLOT = 7;

let currentLevel = 1;

let tilesData = [];
let slotData = [];

let timeLeft = 90;
let maxTime = 90;

let timerInterval = null;

let shufflesLeft = 3;
let timeBoostsLeft = 3;
let hintsLeft = 3;


/* =========================================================
   LEVEL UNLOCK
========================================================= */

let unlockedLevels = 1;


/* =========================================================
   LEVEL CONFIG
========================================================= */

const levelConfig = {

    1: {
        tiles: 39,
        time: 90
    },

    2: {
        tiles: 78,
        time: 105
    },

    3: {
        tiles: 120,
        time: 120
    },

    4: {
        tiles: 138,
        time: 135
    },

    5: {
        tiles: 159,
        time: 150
    }

};


/* =========================================================
   MODAL
========================================================= */

function openModal(id) {

    initAudio();

    playClickSound();

    const modal =
        document.getElementById(id);

    if (modal) {

        modal.classList.remove("hidden");

        if (id === "levelModal") {

            updateLevelButtons();

        }

    }

}


function closeModal(id) {

    playClickSound();

    const modal =
        document.getElementById(id);

    if (modal) {

        modal.classList.add("hidden");

    }

}


/* =========================================================
   LEVEL SELECT
========================================================= */

function selectLevel(level) {

    if (level > unlockedLevels) {

        playClickSound();

        return;

    }

    closeModal("levelModal");

    startGame(level);

}


/* =========================================================
   UPDATE LEVEL BUTTONS
========================================================= */

function updateLevelButtons() {

    const levelButtons =
        document.querySelectorAll(
            "#levelModal .btn-2d"
        );

    levelButtons.forEach((button, index) => {

        if (index >= 5) return;

        const level =
            index + 1;

        const levelNumber =
            button.querySelector(
                ".level-number"
            );

        if (level > unlockedLevels) {

            button.disabled = true;

            button.classList.add(
                "locked"
            );

            if (levelNumber) {

                levelNumber.innerText =
                    "🔒 TERKUNCI";

            }

        } else {

            button.disabled = false;

            button.classList.remove(
                "locked"
            );

            if (levelNumber) {

                levelNumber.innerText =
                    `${levelConfig[level].tiles} TILE`;

            }

        }

    });

}


/* =========================================================
   RESTART PROGRESS
========================================================= */

function restartProgress() {

    initAudio();

    playPowerSound();

    unlockedLevels = 1;

    currentLevel = 1;

    clearInterval(timerInterval);

    tilesData = [];

    slotData = [];

    hideAllModals();

    updateLevelButtons();

    startGame(1);

}


/* =========================================================
   MAIN MENU
========================================================= */

function showMainMenu() {

    initAudio();

    stopBGM();

    playClickSound();

    clearInterval(timerInterval);

    hideAllModals();

    const menuScreen =
        document.getElementById(
            "menuScreen"
        );

    const gameScreen =
        document.getElementById(
            "gameScreen"
        );

    if (menuScreen) {

        menuScreen.classList.remove(
            "hidden"
        );

    }

    if (gameScreen) {

        gameScreen.classList.add(
            "hidden"
        );

    }

}


/* =========================================================
   START GAME
========================================================= */

function startGame(level) {

    /*
     * Aktifkan audio setelah tombol
     * ditekan oleh pemain.
     */
    initAudio();

    currentLevel = level;

    const config =
        levelConfig[currentLevel];

    if (!config) return;

    maxTime = config.time;

    timeLeft = maxTime;

    /*
     * Hentikan musik lama
     * kemudian mulai lagi.
     */
    stopBGM();

    if (isMusicOn) {

        startBGM();

    }

    playTone(
        500,
        0.12,
        "triangle",
        0.18
    );

    hideAllModals();

    const menuScreen =
        document.getElementById(
            "menuScreen"
        );

    const gameScreen =
        document.getElementById(
            "gameScreen"
        );

    if (menuScreen) {

        menuScreen.classList.add(
            "hidden"
        );

    }

    if (gameScreen) {

        gameScreen.classList.remove(
            "hidden"
        );

    }

    const levelTitle =
        document.getElementById(
            "levelTitle"
        );

    if (levelTitle) {

        levelTitle.innerText =
            `LEVEL ${currentLevel}`;

    }

    resetPowerUps();

    generateTiles();

    updateTileStates();

    renderBoard();

    renderSlot();

    updateTimerUI();

    startTimer();

}


/* =========================================================
   GENERATE TILE
========================================================= */

function generateTiles() {

    const total =
        levelConfig[currentLevel].tiles;

    let pool = [];

    const triplets =
        Math.floor(total / 3);

    for (
        let i = 0;
        i < triplets;
        i++
    ) {

        const icon =
            itemIcons[
                i % itemIcons.length
            ];

        pool.push(
            icon,
            icon,
            icon
        );

    }

    pool.sort(
        () => Math.random() - 0.5
    );

    tilesData = [];

    const tileWidth = 48;
    const tileHeight = 48;

    const gapX = 4;
    const gapY = 4;

    const columns = 6;
    const rowsPerLayer = 5;

    const tilesPerLayer =
        columns * rowsPerLayer;

    for (
        let i = 0;
        i < total;
        i++
    ) {

        const layer =
            Math.floor(
                i / tilesPerLayer
            );

        const indexInLayer =
            i % tilesPerLayer;

        const row =
            Math.floor(
                indexInLayer / columns
            );

        const col =
            indexInLayer % columns;

        const layerOffset =
            layer * 4;

        const x =
            col *
                (tileWidth + gapX) +
            layerOffset;

        const y =
            row *
                (tileHeight + gapY) +
            layerOffset;

        tilesData.push({

            id: i,

            layer: layer,

            x: x,

            y: y,

            icon: pool[i],

            removed: false,

            blocked: false

        });

    }

}


/* =========================================================
   OVERLAP
========================================================= */

function isOverlapping(a, b) {

    const tileSize = 48;

    return !(
        a.x + tileSize <= b.x ||
        a.x >= b.x + tileSize ||
        a.y + tileSize <= b.y ||
        a.y >= b.y + tileSize
    );

}


/* =========================================================
   TILE STATE
========================================================= */

function updateTileStates() {

    tilesData.forEach(tile => {

        if (tile.removed) return;

        const covered =
            tilesData.some(other => {

                return (
                    !other.removed &&
                    other.layer > tile.layer &&
                    isOverlapping(
                        tile,
                        other
                    )
                );

            });

        tile.blocked = covered;

    });

}


/* =========================================================
   RENDER BOARD
========================================================= */

function renderBoard() {

    const container =
        document.getElementById(
            "boardContainer"
        );

    if (!container) return;

    container.innerHTML = "";

    const activeTiles =
        tilesData.filter(
            tile => !tile.removed
        );

    if (activeTiles.length === 0) return;

    const maxLayer =
        Math.max(
            ...tilesData.map(
                tile => tile.layer
            )
        );

    const columns = 6;
    const rowsPerLayer = 5;

    const tileSize = 48;
    const gap = 4;
    const layerOffset = 4;

    const boardWidth =
        columns *
            (tileSize + gap) +
        maxLayer *
            layerOffset +
        8;

    const boardHeight =
        rowsPerLayer *
            (tileSize + gap) +
        maxLayer *
            layerOffset +
        8;

    container.style.width = "100%";

    container.style.maxWidth = "100%";

    container.style.height = "560px";

    container.style.overflow = "auto";

    container.style.position = "relative";

    container.style.padding = "5px";

    const board =
        document.createElement("div");

    board.style.position =
        "relative";

    board.style.width =
        boardWidth + "px";

    board.style.height =
        boardHeight + "px";

    board.style.margin =
        "0 auto";

    container.appendChild(board);

    activeTiles.forEach(tile => {

        const el =
            document.createElement("div");

        el.classList.add(
            "layered-tile"
        );

        el.style.position =
            "absolute";

        el.style.left =
            tile.x + "px";

        el.style.top =
            tile.y + "px";

        el.style.width =
            tileSize + "px";

        el.style.height =
            tileSize + "px";

        el.style.zIndex =
            tile.layer * 1000 +
            tile.id;

        el.innerText =
            tile.icon;

        if (tile.blocked) {

            el.classList.add(
                "blocked"
            );

        } else {

            el.addEventListener(
                "click",
                () => {

                    handleTileClick(
                        tile.id
                    );

                }
            );

        }

        board.appendChild(el);

    });

}


/* =========================================================
   SLOT
========================================================= */

function renderSlot() {

    const slotBar =
        document.getElementById(
            "slotBar"
        );

    if (!slotBar) return;

    slotBar.innerHTML = "";

    slotData.forEach(item => {

        const slotItem =
            document.createElement(
                "div"
            );

        slotItem.classList.add(
            "slot-item"
        );

        slotItem.innerText =
            item;

        slotBar.appendChild(
            slotItem
        );

    });

    for (
        let i = slotData.length;
        i < MAX_SLOT;
        i++
    ) {

        const empty =
            document.createElement(
                "div"
            );

        empty.classList.add(
            "slot-empty"
        );

        slotBar.appendChild(
            empty
        );

    }

}


/* =========================================================
   TILE CLICK
========================================================= */

function handleTileClick(id) {

    if (
        slotData.length >=
        MAX_SLOT
    ) return;

    const tile =
        tilesData.find(
            t => t.id === id
        );

    if (
        !tile ||
        tile.blocked ||
        tile.removed
    ) {

        return;

    }

    initAudio();

    playTileSound();

    clearHints();

    tile.removed = true;

    slotData.push(
        tile.icon
    );

    updateTileStates();

    renderBoard();

    renderSlot();

    checkTripleMatch(
        tile.icon
    );

}


/* =========================================================
   TRIPLE MATCH
========================================================= */

function checkTripleMatch(target) {

    const count =
        slotData.filter(
            value => value === target
        ).length;

    if (count === 3) {

        setTimeout(() => {

            playMatchSound();

            slotData =
                slotData.filter(
                    value =>
                        value !== target
                );

            renderSlot();

            checkWinCondition();

        }, 150);

    } else {

        checkGameOverCondition();

    }

}


/* =========================================================
   GAME OVER SLOT
========================================================= */

function checkGameOverCondition() {

    if (
        slotData.length >=
        MAX_SLOT
    ) {

        clearInterval(
            timerInterval
        );

        playLoseSound();

        showLoseModal(
            "Slot penuh! Tidak ada ruang tersisa."
        );

    }

}


/* =========================================================
   WIN
========================================================= */

function checkWinCondition() {

    const boardEmpty =
        tilesData.every(
            tile => tile.removed
        );

    if (
        boardEmpty &&
        slotData.length === 0
    ) {

        clearInterval(
            timerInterval
        );

        playWinSound();

        showWinModal();

    }

}


/* =========================================================
   WIN MODAL
========================================================= */

function showWinModal() {

    const message =
        document.getElementById(
            "winMessage"
        );

    const nextBtn =
        document.getElementById(
            "nextLevelBtn"
        );

    const restartBtn =
        document.getElementById(
            "restartLevelBtn"
        );

    if (
        !message ||
        !nextBtn ||
        !restartBtn
    ) return;

    message.innerText =
        `Kamu berhasil menyelesaikan Level ${currentLevel}!`;

    if (currentLevel < 5) {

        unlockedLevels =
            Math.max(
                unlockedLevels,
                currentLevel + 1
            );

        nextBtn.innerText =
            `LEVEL ${currentLevel + 1} ▶️`;

        nextBtn.style.display =
            "flex";

        restartBtn.classList.add(
            "hidden"
        );

    } else {

        nextBtn.style.display =
            "none";

        restartBtn.classList.remove(
            "hidden"
        );

    }

    openModal("winModal");

}


/* =========================================================
   NEXT LEVEL
========================================================= */

function nextLevelAction() {

    closeModal("winModal");

    if (currentLevel < 5) {

        startGame(
            currentLevel + 1
        );

    }

}


/* =========================================================
   LOSE
========================================================= */

function showLoseModal(reason) {

    const loseReason =
        document.getElementById(
            "loseReason"
        );

    if (loseReason) {

        loseReason.innerText =
            reason;

    }

    openModal("loseModal");

}


/* =========================================================
   TIMER
========================================================= */

function startTimer() {

    clearInterval(
        timerInterval
    );

    timerInterval =
        setInterval(() => {

            timeLeft--;

            updateTimerUI();

            if (timeLeft <= 0) {

                clearInterval(
                    timerInterval
                );

                playLoseSound();

                showLoseModal(
                    "Waktu habis!"
                );

            }

        }, 1000);

}


/* =========================================================
   TIMER UI
========================================================= */

function updateTimerUI() {

    const timerNumber =
        document.getElementById(
            "timerNumber"
        );

    const bar =
        document.getElementById(
            "timerBar"
        );

    if (timerNumber) {

        timerNumber.innerText =
            timeLeft;

    }

    if (bar) {

        const percentage =
            (timeLeft / maxTime) *
            100;

        bar.style.width =
            Math.max(
                0,
                percentage
            ) + "%";

    }

}


/* =========================================================
   SHUFFLE
========================================================= */

function useShuffle() {

    if (shufflesLeft <= 0) return;

    initAudio();

    playPowerSound();

    const active =
        tilesData.filter(
            tile => !tile.removed
        );

    let icons =
        active.map(
            tile => tile.icon
        );

    icons.sort(
        () => Math.random() - 0.5
    );

    active.forEach(
        (tile, index) => {

            tile.icon =
                icons[index];

        }
    );

    shufflesLeft--;

    const shuffleCount =
        document.getElementById(
            "shuffleCount"
        );

    if (shuffleCount) {

        shuffleCount.innerText =
            shufflesLeft;

    }

    clearHints();

    updateTileStates();

    renderBoard();

}


/* =========================================================
   MORE TIME +30 DETIK
========================================================= */

function useMoreTime() {

    if (timeBoostsLeft <= 0) return;

    initAudio();

    playPowerSound();

    timeLeft += 30;

    maxTime =
        Math.max(
            maxTime,
            timeLeft
        );

    timeBoostsLeft--;

    const timeCount =
        document.getElementById(
            "timeCount"
        );

    if (timeCount) {

        timeCount.innerText =
            timeBoostsLeft;

    }

    updateTimerUI();

}


/* =========================================================
   HINT
========================================================= */

function useHint() {

    if (hintsLeft <= 0) return;

    initAudio();

    playPowerSound();

    clearHints();

    const available =
        tilesData.filter(
            tile =>
                !tile.removed &&
                !tile.blocked
        );

    if (
        available.length === 0
    ) return;

    const targetIcon =
        slotData.length > 0
            ? slotData[0]
            : available[0].icon;

    let count = 0;

    const elements =
        document.querySelectorAll(
            ".layered-tile"
        );

    tilesData.forEach(tile => {

        if (
            !tile.removed &&
            !tile.blocked &&
            tile.icon === targetIcon &&
            count < 3
        ) {

            const target =
                Array.from(
                    elements
                ).find(el => {

                    return (
                        parseInt(
                            el.style.left
                        ) === tile.x &&
                        parseInt(
                            el.style.top
                        ) === tile.y
                    );

                });

            if (target) {

                target.classList.add(
                    "hinted"
                );

            }

            count++;

        }

    });

    hintsLeft--;

    const hintCount =
        document.getElementById(
            "hintCount"
        );

    if (hintCount) {

        hintCount.innerText =
            hintsLeft;

    }

}


/* =========================================================
   CLEAR HINT
========================================================= */

function clearHints() {

    document
        .querySelectorAll(
            ".layered-tile.hinted"
        )
        .forEach(element => {

            element.classList.remove(
                "hinted"
            );

        });

}


/* =========================================================
   RESET POWERUPS
========================================================= */

function resetPowerUps() {

    shufflesLeft = 3;

    timeBoostsLeft = 3;

    hintsLeft = 3;

    slotData = [];

    const shuffleCount =
        document.getElementById(
            "shuffleCount"
        );

    const timeCount =
        document.getElementById(
            "timeCount"
        );

    const hintCount =
        document.getElementById(
            "hintCount"
        );

    if (shuffleCount) {

        shuffleCount.innerText =
            shufflesLeft;

    }

    if (timeCount) {

        timeCount.innerText =
            timeBoostsLeft;

    }

    if (hintCount) {

        hintCount.innerText =
            hintsLeft;

    }

}


/* =========================================================
   HIDE ALL MODALS
========================================================= */

function hideAllModals() {

    const modals =
        document.querySelectorAll(
            ".modal"
        );

    modals.forEach(modal => {

        modal.classList.add(
            "hidden"
        );

    });

}


/* =========================================================
   CLOSE MODAL ESCAPE
========================================================= */

document.addEventListener(
    "keydown",
    function(event) {

        if (event.key === "Escape") {

            hideAllModals();

        }

    }
);


/* =========================================================
   CLOSE MODAL OUTSIDE
========================================================= */

document
    .querySelectorAll(".modal")
    .forEach(modal => {

        modal.addEventListener(
            "click",
            function(event) {

                if (
                    event.target === modal
                ) {

                    modal.classList.add(
                        "hidden"
                    );

                }

            }
        );

    });


/* =========================================================
   INITIAL STATE
========================================================= */

const musicToggle =
    document.getElementById(
        "musicToggle"
    );

const sfxToggle =
    document.getElementById(
        "sfxToggle"
    );

if (musicToggle) {

    musicToggle.checked = true;

}

if (sfxToggle) {

    sfxToggle.checked = true;

}


const menuScreen =
    document.getElementById(
        "menuScreen"
    );

const gameScreen =
    document.getElementById(
        "gameScreen"
    );

if (menuScreen) {

    menuScreen.classList.remove(
        "hidden"
    );

}

if (gameScreen) {

    gameScreen.classList.add(
        "hidden"
    );

}