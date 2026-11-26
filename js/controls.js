/**
 * Neon Cyber Runner - Controls & Input Manager
 * Handles Keyboard (WASD/Arrows/Space), Touch Swipes, and Virtual On-Screen Buttons.
 */

class InputController {
    constructor() {
        this.callbacks = {
            moveLeft: [],
            moveRight: [],
            jump: [],
            slide: [],
            togglePause: []
        };

        // Touch swipe tracking
        this.touchStartX = 0;
        this.touchStartY = 0;
        this.touchEndX = 0;
        this.touchEndY = 0;
        this.minSwipeDistance = 30; // pixels

        this.isEnabled = true;

        this.initKeyboard();
        this.initTouch();
        this.initVirtualButtons();
    }

    on(action, callback) {
        if (this.callbacks[action]) {
            this.callbacks[action].push(callback);
        }
    }

    trigger(action) {
        if (!this.isEnabled && action !== 'togglePause') return;
        if (this.callbacks[action]) {
            for (let i = 0; i < this.callbacks[action].length; i++) {
                this.callbacks[action][i]();
            }
        }
    }

    initKeyboard() {
        window.addEventListener('keydown', (e) => {
            // Check for pause toggle
            if (e.code === 'Escape' || e.code === 'KeyP') {
                e.preventDefault();
                this.trigger('togglePause');
                return;
            }

            // Game controls (prevent scroll)
            switch (e.code) {
                case 'ArrowLeft':
                case 'KeyA':
                    e.preventDefault();
                    this.trigger('moveLeft');
                    break;
                case 'ArrowRight':
                case 'KeyD':
                    e.preventDefault();
                    this.trigger('moveRight');
                    break;
                case 'ArrowUp':
                case 'KeyW':
                case 'Space':
                    e.preventDefault();
                    this.trigger('jump');
                    break;
                case 'ArrowDown':
                case 'KeyS':
                    e.preventDefault();
                    this.trigger('slide');
                    break;
            }
        });
    }

    initTouch() {
        const target = window;

        target.addEventListener('touchstart', (e) => {
            if (e.touches.length > 0) {
                this.touchStartX = e.touches[0].clientX;
                this.touchStartY = e.touches[0].clientY;
                this.touchEndX = this.touchStartX;
                this.touchEndY = this.touchStartY;
            }
        }, { passive: true });

        target.addEventListener('touchmove', (e) => {
            if (e.touches.length > 0) {
                this.touchEndX = e.touches[0].clientX;
                this.touchEndY = e.touches[0].clientY;
            }
        }, { passive: true });

        target.addEventListener('touchend', (e) => {
            // Ignore if tapped on an interactive button
            if (e.target.closest('button') || e.target.closest('.icon-btn') || e.target.closest('.touch-btn')) {
                return;
            }

            const dx = this.touchEndX - this.touchStartX;
            const dy = this.touchEndY - this.touchStartY;
            const absDx = Math.abs(dx);
            const absDy = Math.abs(dy);

            if (Math.max(absDx, absDy) < this.minSwipeDistance) {
                return; // Tap, not swipe
            }

            if (absDx > absDy) {
                // Horizontal Swipe
                if (dx > 0) {
                    this.trigger('moveRight');
                } else {
                    this.trigger('moveLeft');
                }
            } else {
                // Vertical Swipe
                if (dy < 0) {
                    this.trigger('jump');
                } else {
                    this.trigger('slide');
                }
            }
        }, { passive: true });
    }

    initVirtualButtons() {
        const btnLeft = document.getElementById('touch-left');
        const btnRight = document.getElementById('touch-right');
        const btnJump = document.getElementById('touch-jump');
        const btnSlide = document.getElementById('touch-slide');

        const attachTouch = (el, action) => {
            if (!el) return;
            const handler = (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.trigger(action);
            };
            el.addEventListener('pointerdown', handler);
        };

        attachTouch(btnLeft, 'moveLeft');
        attachTouch(btnRight, 'moveRight');
        attachTouch(btnJump, 'jump');
        attachTouch(btnSlide, 'slide');
    }

    setEnabled(enabled) {
        this.isEnabled = enabled;
    }
}

window.InputController = InputController;

