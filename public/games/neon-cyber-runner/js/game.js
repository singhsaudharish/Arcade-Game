/**
 * Neon Cyber Runner - Main Game Engine
 * State Machine, Three.js Renderer, Camera Management, Game Loop, Score & Health.
 */

const STATE = {
    START: 'START',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED',
    GAMEOVER: 'GAMEOVER'
};

class Game {
    constructor() {
        this.state = STATE.START;

        // Core systems
        this.sound = window.soundEngine;
        this.input = new window.InputController();

        // Game progression & stats
        this.baseSpeed = 24.0;
        this.currentSpeed = this.baseSpeed;
        this.maxSpeed = 58.0;
        this.speedIncreaseRate = 0.45; // Speed increase per second

        this.score = 0;
        this.coins = 0;
        this.distance = 0;
        this.lives = 3;
        this.maxLives = 3;

        // High score persistence
        this.highScore = parseInt(localStorage.getItem('ncr_highscore') || '0', 10);

        // Camera control
        this.cameraShakeIntensity = 0;
        this.cameraBaseFov = 65;

        // Timing
        this.clock = new THREE.Clock();

        this.initThree();
        this.initEntities();
        this.initInputBindings();
        this.initUI();

        // Update high score UI on launch
        this.updateHighScoreDisplay();

        // Start render loop
        this.animate = this.animate.bind(this);
        requestAnimationFrame(this.animate);
    }

    initThree() {
        const container = document.getElementById('canvas-container');

        // Scene & Fog
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x070415);
        this.scene.fog = new THREE.FogExp2(0x070415, 0.016);

        // Camera
        this.camera = new THREE.PerspectiveCamera(
            this.cameraBaseFov,
            window.innerWidth / window.innerHeight,
            0.1,
            280
        );
        this.camera.position.set(0, 4.2, 8.5);

        // Renderer
        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            powerPreference: 'high-performance'
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        container.appendChild(this.renderer.domElement);

        // Resize listener
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    initEntities() {
        this.particles = new window.ParticleSystem(this.scene);
        this.world = new window.World(this.scene);
        this.player = new window.Player(this.scene, this.sound);
        this.obstacles = new window.ObstacleManager(this.scene, this.sound);
    }

    initInputBindings() {
        this.input.on('moveLeft', () => {
            if (this.state === STATE.PLAYING) this.player.moveLeft();
        });

        this.input.on('moveRight', () => {
            if (this.state === STATE.PLAYING) this.player.moveRight();
        });

        this.input.on('jump', () => {
            if (this.state === STATE.PLAYING) this.player.jump();
        });

        this.input.on('slide', () => {
            if (this.state === STATE.PLAYING) this.player.slide();
        });

        this.input.on('togglePause', () => {
            if (this.state === STATE.PLAYING) {
                this.pauseGame();
            } else if (this.state === STATE.PAUSED) {
                this.resumeGame();
            }
        });
    }

    initUI() {
        // Buttons
        document.getElementById('btn-play').addEventListener('click', () => {
            this.sound.playClick();
            this.startGame();
        });

        document.getElementById('btn-how-to-play').addEventListener('click', () => {
            this.sound.playClick();
            this.showModal('instructions-modal');
        });

        document.getElementById('btn-close-instructions').addEventListener('click', () => {
            this.sound.playClick();
            this.hideModal('instructions-modal');
        });

        document.getElementById('btn-pause').addEventListener('click', () => {
            this.sound.playClick();
            this.pauseGame();
        });

        document.getElementById('btn-resume').addEventListener('click', () => {
            this.sound.playClick();
            this.resumeGame();
        });

        document.getElementById('btn-restart-pause').addEventListener('click', () => {
            this.sound.playClick();
            this.restartGame();
        });

        document.getElementById('btn-restart-gameover').addEventListener('click', () => {
            this.sound.playClick();
            this.restartGame();
        });

        document.getElementById('btn-menu-gameover').addEventListener('click', () => {
            this.sound.playClick();
            this.returnToMenu();
        });

        // Audio Mute Buttons
        const muteButtons = document.querySelectorAll('.btn-mute-toggle');
        muteButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const muted = this.sound.toggleMute();
                this.updateMuteIcons(muted);
            });
        });

        this.updateMuteIcons(this.sound.isMuted);
    }

    updateMuteIcons(isMuted) {
        const soundOnIcons = document.querySelectorAll('.icon-sound-on');
        const soundOffIcons = document.querySelectorAll('.icon-sound-off');

        soundOnIcons.forEach(icon => icon.style.display = isMuted ? 'none' : 'block');
        soundOffIcons.forEach(icon => icon.style.display = isMuted ? 'block' : 'none');
    }

    updateHighScoreDisplay() {
        const hsElements = document.querySelectorAll('.high-score-val');
        hsElements.forEach(el => el.textContent = this.highScore.toLocaleString());
    }

    showToast(message) {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 1800);
    }

    showDamageFlash() {
        const overlay = document.getElementById('damage-overlay');
        overlay.classList.add('flash');
        setTimeout(() => overlay.classList.remove('flash'), 220);
    }

    setSpeedLines(active) {
        const lines = document.getElementById('speed-lines');
        if (active) lines.classList.add('active');
        else lines.classList.remove('active');
    }

    showModal(id) {
        document.getElementById(id).classList.remove('hidden');
    }

    hideModal(id) {
        document.getElementById(id).classList.add('hidden');
    }

    startGame() {
        this.resetGame();
        this.state = STATE.PLAYING;
        this.hideModal('start-modal');
        this.hideModal('pause-modal');
        this.hideModal('gameover-modal');
        document.getElementById('hud').classList.remove('hidden');
        this.sound.startBGM();
        this.showToast('SYSTEM READY // RUN!');
    }

    pauseGame() {
        if (this.state !== STATE.PLAYING) return;
        this.state = STATE.PAUSED;
        this.showModal('pause-modal');
    }

    resumeGame() {
        if (this.state !== STATE.PAUSED) return;
        this.hideModal('pause-modal');
        this.state = STATE.PLAYING;
        this.clock.getDelta(); // flush delta
    }

    restartGame() {
        this.hideModal('pause-modal');
        this.hideModal('gameover-modal');
        this.startGame();
    }

    returnToMenu() {
        this.resetGame();
        this.state = STATE.START;
        this.hideModal('pause-modal');
        this.hideModal('gameover-modal');
        this.showModal('start-modal');
        document.getElementById('hud').classList.add('hidden');
        this.sound.stopBGM();
    }

    triggerGameOver() {
        this.state = STATE.GAMEOVER;
        this.sound.stopBGM();
        this.sound.playGameOver();
        this.setSpeedLines(false);

        // Check high score
        const isNewRecord = this.score > this.highScore;
        if (isNewRecord) {
            this.highScore = Math.floor(this.score);
            localStorage.setItem('ncr_highscore', this.highScore);
            this.updateHighScoreDisplay();
        }

        // Populate Game Over Stats
        document.getElementById('go-final-score').textContent = Math.floor(this.score).toLocaleString();
        document.getElementById('go-coins').textContent = this.coins.toLocaleString();
        document.getElementById('go-distance').textContent = `${Math.floor(this.distance)} M`;
        document.getElementById('go-high-score').textContent = this.highScore.toLocaleString();

        const badge = document.getElementById('go-record-badge');
        badge.style.display = isNewRecord ? 'block' : 'none';

        this.showModal('gameover-modal');
    }

    resetGame() {
        this.score = 0;
        this.coins = 0;
        this.distance = 0;
        this.lives = this.maxLives;
        this.currentSpeed = this.baseSpeed;
        this.cameraShakeIntensity = 0;

        this.player.reset();
        this.world.reset();
        this.obstacles.reset();
        this.particles.reset();

        this.updateHUD();
        this.setSpeedLines(false);
    }

    handleScoreEvent(type, detail) {
        if (type === 'coin') {
            const mult = this.player.hasMultiplier ? 2 : 1;
            this.coins++;
            this.score += 50 * mult;
            this.showToast(mult > 1 ? '+100 COIN (2X)!' : '+50 COIN!');
        } else if (type === 'hit') {
            if (detail === 'shield') {
                this.showToast('SHIELD BROKEN!');
                this.cameraShakeIntensity = 0.5;
            } else if (detail === 'damage') {
                this.lives--;
                this.showDamageFlash();
                this.cameraShakeIntensity = 0.9;
                this.showToast('DAMAGE DETECTED!');

                if (this.lives <= 0) {
                    this.triggerGameOver();
                }
            }
        } else if (type === 'powerup') {
            if (detail === 'shield') this.showToast('ENERGY SHIELD ONLINE!');
            else if (detail === 'magnet') this.showToast('COIN MAGNET ACTIVE!');
            else if (detail === 'multiplier') this.showToast('2X SCORE MATRIX ACTIVE!');
        }
        this.updateHUD();
    }

    updateHUD() {
        // Score
        document.getElementById('hud-score').textContent = Math.floor(this.score).toLocaleString();
        document.getElementById('hud-coins').textContent = this.coins;

        // Speed in simulated km/h
        const speedKmh = Math.floor(this.currentSpeed * 4.5);
        document.getElementById('hud-speed').textContent = `${speedKmh} KM/H`;

        // Multiplier badge
        const multEl = document.getElementById('hud-multiplier');
        if (this.player.hasMultiplier) {
            multEl.style.display = 'inline-block';
            multEl.textContent = `2X (${Math.ceil(this.player.multiplierDuration)}s)`;
        } else {
            multEl.style.display = 'none';
        }

        // Lives hearts
        for (let i = 1; i <= this.maxLives; i++) {
            const heart = document.getElementById(`heart-${i}`);
            if (heart) {
                if (i <= this.lives) heart.classList.remove('lost');
                else heart.classList.add('lost');
            }
        }

        // Power-up pills
        const pillShield = document.getElementById('pill-shield');
        if (this.player.hasShield) {
            pillShield.style.display = 'flex';
            pillShield.querySelector('.timer').textContent = `${Math.ceil(this.player.shieldDuration)}s`;
        } else {
            pillShield.style.display = 'none';
        }

        const pillMagnet = document.getElementById('pill-magnet');
        if (this.player.hasMagnet) {
            pillMagnet.style.display = 'flex';
            pillMagnet.querySelector('.timer').textContent = `${Math.ceil(this.player.magnetDuration)}s`;
        } else {
            pillMagnet.style.display = 'none';
        }

        const pillMult = document.getElementById('pill-multiplier');
        if (this.player.hasMultiplier) {
            pillMult.style.display = 'flex';
            pillMult.querySelector('.timer').textContent = `${Math.ceil(this.player.multiplierDuration)}s`;
        } else {
            pillMult.style.display = 'none';
        }
    }

    updateCamera(delta) {
        const playerPos = this.player.group.position;

        // Camera follow target
        const targetCamX = playerPos.x * 0.45;
        const targetCamY = 4.2 + (this.player.isJumping ? this.player.y * 0.25 : 0);
        const targetCamZ = playerPos.z + 8.2;

        this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, targetCamX, delta * 12);
        this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, targetCamY, delta * 8);
        this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, targetCamZ, delta * 15);

        // Camera shake
        if (this.cameraShakeIntensity > 0) {
            this.camera.position.x += (Math.random() - 0.5) * this.cameraShakeIntensity;
            this.camera.position.y += (Math.random() - 0.5) * this.cameraShakeIntensity;
            this.cameraShakeIntensity = Math.max(0, this.cameraShakeIntensity - delta * 2.5);
        }

        // Camera look target
        const lookTarget = new THREE.Vector3(
            playerPos.x * 0.2,
            playerPos.y + 1.2,
            playerPos.z - 15
        );
        this.camera.lookAt(lookTarget);

        // Speed-dependent FOV
        const speedRatio = (this.currentSpeed - this.baseSpeed) / (this.maxSpeed - this.baseSpeed);
        const targetFov = this.cameraBaseFov + speedRatio * 15;
        this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, delta * 4);
        this.camera.updateProjectionMatrix();

        // Speed lines effect at high speeds
        if (this.currentSpeed > this.baseSpeed + 14) {
            this.setSpeedLines(true);
        } else {
            this.setSpeedLines(false);
        }
    }

    animate() {
        requestAnimationFrame(this.animate);

        const delta = Math.min(this.clock.getDelta(), 0.1); // Prevent huge delta on tab blur

        if (this.state === STATE.PLAYING) {
            // Speed increase over time
            if (this.currentSpeed < this.maxSpeed) {
                this.currentSpeed += this.speedIncreaseRate * delta;
            }

            // Runner advances continuously in Z
            const travel = this.currentSpeed * delta;
            this.player.group.position.z -= travel;
            this.distance += travel;

            // Score increases with distance & multiplier
            const mult = this.player.hasMultiplier ? 2 : 1;
            this.score += travel * 1.5 * mult;

            // Update entities
            this.player.update(delta, this.currentSpeed, this.particles);
            this.world.update(delta, this.player.group.position.z, this.currentSpeed);
            this.obstacles.update(
                delta,
                this.player.group.position.z,
                this.currentSpeed,
                this.player,
                this.particles,
                (type, detail) => this.handleScoreEvent(type, detail)
            );
            this.particles.update(delta, this.player.group.position.z, this.currentSpeed);

            // Camera follow
            this.updateCamera(delta);

            // Update UI meters
            this.updateHUD();
        } else if (this.state === STATE.START) {
            // Idle camera sweep in start menu
            const time = performance.now() * 0.0006;
            this.camera.position.x = Math.sin(time) * 3;
            this.camera.position.y = 4.2 + Math.cos(time * 0.8) * 0.5;
            this.camera.position.z = 8.5;
            this.camera.lookAt(0, 1.2, -15);

            this.player.update(delta, 10, this.particles);
            this.world.update(delta, 0, 10);
            this.particles.update(delta, 0, 10);
        }

        this.renderer.render(this.scene, this.camera);
    }
}

// Bootstrap Game on DOM load
window.addEventListener('DOMContentLoaded', () => {
    window.game = new Game();
});

