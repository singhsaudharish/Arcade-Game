/**
 * Neon Cyber Runner - Player Character
 * 3D Cyber Runner with animated limbs, glowing visor, jet thrusters, shield bubble, and lane mechanics.
 */

class Player {
    constructor(scene, soundEngine) {
        this.scene = scene;
        this.sound = soundEngine;

        // Lane setup: 3 lanes
        this.lanes = [-3.8, 0, 3.8];
        this.currentLane = 1; // Center lane
        this.targetX = 0;
        this.laneSwitchSpeed = 16;

        // Vertical movement / Jump physics
        this.groundY = 0;
        this.y = 0;
        this.velocityY = 0;
        this.gravity = -44;
        this.jumpForce = 16.5;
        this.isJumping = false;

        // Slide mechanics
        this.isSliding = false;
        this.slideTimer = 0;
        this.slideDuration = 0.75; // seconds

        // Invulnerability
        this.isInvulnerable = false;
        this.invulnerableTimer = 0;
        this.invulnerableDuration = 2.0;

        // Power-up states
        this.hasShield = false;
        this.shieldDuration = 0;
        this.hasMagnet = false;
        this.magnetDuration = 0;
        this.hasMultiplier = false;
        this.multiplierDuration = 0;

        // Animation timing
        this.runCycle = 0;

        // Bounding Box
        this.box = new THREE.Box3();
        this.boxSize = new THREE.Vector3(1.2, 2.0, 1.2);

        // Runner Skins Definition
        this.skins = {
            neon_pulse: {
                name: 'NEON PULSE',
                core: 0x00f3ff,
                accent: 0xff007f,
                shadow: 0x00f3ff
            },
            matrix_protocol: {
                name: 'MATRIX PROTOCOL',
                core: 0x00ff66,
                accent: 0x00ffaa,
                shadow: 0x00ff66
            },
            solar_flare: {
                name: 'SOLAR FLARE',
                core: 0xffe600,
                accent: 0xff3300,
                shadow: 0xffe600
            },
            phantom_void: {
                name: 'PHANTOM VOID',
                core: 0x9d00ff,
                accent: 0xe040fb,
                shadow: 0x9d00ff
            }
        };

        const savedSkin = localStorage.getItem('ncr_skin') || 'neon_pulse';
        this.currentSkinId = this.skins[savedSkin] ? savedSkin : 'neon_pulse';

        this.buildMesh();
        this.initShadow();
        this.setSkin(this.currentSkinId);
    }

    initShadow() {
        // Ground projector disc for jump depth perception
        const shadowGeo = new THREE.CircleGeometry(0.85, 20);
        shadowGeo.rotateX(-Math.PI / 2);
        this.shadowMat = new THREE.MeshBasicMaterial({
            color: 0x00f3ff,
            transparent: true,
            opacity: 0.35,
            blending: THREE.AdditiveBlending
        });
        this.shadowMesh = new THREE.Mesh(shadowGeo, this.shadowMat);
        this.shadowMesh.position.y = 0.02;
        this.scene.add(this.shadowMesh);
    }

    setSkin(skinId) {
        if (!this.skins[skinId]) return;
        this.currentSkinId = skinId;
        localStorage.setItem('ncr_skin', skinId);
        const skin = this.skins[skinId];

        this.neonCoreMat.color.setHex(skin.core);
        this.neonAccentMat.color.setHex(skin.accent);
        this.shadowMat.color.setHex(skin.shadow);
    }

    buildMesh() {
        this.group = new THREE.Group();

        // Cyber materials
        const darkMetalMat = new THREE.MeshStandardMaterial({
            color: 0x120c22,
            metalness: 0.8,
            roughness: 0.3
        });

        this.neonCoreMat = new THREE.MeshBasicMaterial({
            color: 0x00f3ff
        });

        this.neonAccentMat = new THREE.MeshBasicMaterial({
            color: 0xff007f
        });

        // 1. Torso & Cyber Armor
        const torsoGeo = new THREE.BoxGeometry(0.8, 1.0, 0.5);
        this.torso = new THREE.Mesh(torsoGeo, darkMetalMat);
        this.torso.position.y = 1.3;
        this.group.add(this.torso);

        // Neon chest reactor plate
        const chestCoreGeo = new THREE.BoxGeometry(0.35, 0.45, 0.08);
        const chestCore = new THREE.Mesh(chestCoreGeo, this.neonCoreMat);
        chestCore.position.set(0, 0.1, 0.25);
        this.torso.add(chestCore);

        // 2. Head & Glowing Visor
        const headGeo = new THREE.BoxGeometry(0.48, 0.48, 0.48);
        this.head = new THREE.Mesh(headGeo, darkMetalMat);
        this.head.position.y = 0.82;
        this.torso.add(this.head);

        // Visor
        const visorGeo = new THREE.BoxGeometry(0.44, 0.16, 0.12);
        const visor = new THREE.Mesh(visorGeo, this.neonAccentMat);
        visor.position.set(0, 0.02, 0.22);
        this.head.add(visor);

        // 3. Jetpack on back
        const jetGeo = new THREE.BoxGeometry(0.45, 0.65, 0.22);
        const jetpack = new THREE.Mesh(jetGeo, darkMetalMat);
        jetpack.position.set(0, 0.05, -0.32);
        this.torso.add(jetpack);

        // Jetpack thruster nozzles
        const nozzleGeo = new THREE.CylinderGeometry(0.08, 0.11, 0.2, 8);
        const nozzleLeft = new THREE.Mesh(nozzleGeo, this.neonCoreMat);
        nozzleLeft.rotation.x = Math.PI;
        nozzleLeft.position.set(-0.14, -0.35, 0);
        jetpack.add(nozzleLeft);

        const nozzleRight = nozzleLeft.clone();
        nozzleRight.position.x = 0.14;
        jetpack.add(nozzleRight);

        // 4. Arms
        const armGeo = new THREE.BoxGeometry(0.2, 0.7, 0.2);
        
        // Left Arm
        this.armLeft = new THREE.Group();
        this.armLeft.position.set(-0.52, 0.35, 0);
        const armLeftMesh = new THREE.Mesh(armGeo, darkMetalMat);
        armLeftMesh.position.y = -0.35;
        this.armLeft.add(armLeftMesh);
        // Wrist band
        const wristGeo = new THREE.BoxGeometry(0.22, 0.1, 0.22);
        const wristLeft = new THREE.Mesh(wristGeo, this.neonCoreMat);
        wristLeft.position.y = -0.55;
        this.armLeft.add(wristLeft);
        this.torso.add(this.armLeft);

        // Right Arm
        this.armRight = new THREE.Group();
        this.armRight.position.set(0.52, 0.35, 0);
        const armRightMesh = new THREE.Mesh(armGeo, darkMetalMat);
        armRightMesh.position.y = -0.35;
        this.armRight.add(armRightMesh);
        const wristRight = wristLeft.clone();
        this.armRight.add(wristRight);
        this.torso.add(this.armRight);

        // 5. Legs
        const legGeo = new THREE.BoxGeometry(0.26, 0.85, 0.26);

        // Left Leg
        this.legLeft = new THREE.Group();
        this.legLeft.position.set(-0.25, -0.5, 0);
        const legLeftMesh = new THREE.Mesh(legGeo, darkMetalMat);
        legLeftMesh.position.y = -0.42;
        this.legLeft.add(legLeftMesh);
        // Shin neon stripe
        const shinGeo = new THREE.BoxGeometry(0.28, 0.4, 0.08);
        const shinLeft = new THREE.Mesh(shinGeo, this.neonAccentMat);
        shinLeft.position.set(0, -0.42, 0.12);
        this.legLeft.add(shinLeft);
        this.torso.add(this.legLeft);

        // Right Leg
        this.legRight = new THREE.Group();
        this.legRight.position.set(0.25, -0.5, 0);
        const legRightMesh = new THREE.Mesh(legGeo, darkMetalMat);
        legRightMesh.position.y = -0.42;
        this.legRight.add(legRightMesh);
        const shinRight = shinLeft.clone();
        this.legRight.add(shinRight);
        this.torso.add(this.legRight);

        // Right Leg
        this.legRight = new THREE.Group();
        this.legRight.position.set(0.25, -0.5, 0);
        const legRightMesh = new THREE.Mesh(legGeo, darkMetalMat);
        legRightMesh.position.y = -0.42;
        this.legRight.add(legRightMesh);
        const shinRight = shinLeft.clone();
        this.legRight.add(shinRight);
        this.torso.add(this.legRight);

        // 6. Shield Hologram Bubble
        const shieldGeo = new THREE.SphereGeometry(1.65, 24, 24);
        const shieldMat = new THREE.MeshBasicMaterial({
            color: 0x00f3ff,
            transparent: true,
            opacity: 0.35,
            wireframe: true
        });
        this.shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
        this.shieldMesh.position.y = 1.3;
        this.shieldMesh.visible = false;
        this.group.add(this.shieldMesh);

        // 7. Magnet Aura Ring
        const magnetGeo = new THREE.TorusGeometry(1.4, 0.06, 8, 32);
        const magnetMat = new THREE.MeshBasicMaterial({
            color: 0x9d00ff,
            transparent: true,
            opacity: 0.6
        });
        this.magnetMesh = new THREE.Mesh(magnetGeo, magnetMat);
        this.magnetMesh.rotation.x = Math.PI / 2;
        this.magnetMesh.position.y = 0.5;
        this.magnetMesh.visible = false;
        this.group.add(this.magnetMesh);

        // Position runner in scene
        this.group.position.set(0, 0, 0);
        this.scene.add(this.group);
    }

    moveLeft() {
        if (this.currentLane > 0) {
            this.currentLane--;
            this.targetX = this.lanes[this.currentLane];
            this.sound.playLaneChange();
        }
    }

    moveRight() {
        if (this.currentLane < this.lanes.length - 1) {
            this.currentLane++;
            this.targetX = this.lanes[this.currentLane];
            this.sound.playLaneChange();
        }
    }

    jump() {
        // Can only jump if grounded or near grounded
        if (!this.isJumping) {
            this.isJumping = true;
            this.velocityY = this.jumpForce;
            // End slide if active
            if (this.isSliding) {
                this.isSliding = false;
                this.slideTimer = 0;
            }
            this.sound.playJump();
        }
    }

    slide() {
        // Fast drop if jumping
        if (this.isJumping) {
            this.velocityY = -22;
        }
        if (!this.isSliding) {
            this.isSliding = true;
            this.slideTimer = this.slideDuration;
            this.sound.playSlide();
        }
    }

    activateShield(duration = 10) {
        this.hasShield = true;
        this.shieldDuration = duration;
        this.shieldMesh.visible = true;
    }

    activateMagnet(duration = 10) {
        this.hasMagnet = true;
        this.magnetDuration = duration;
        this.magnetMesh.visible = true;
    }

    activateMultiplier(duration = 10) {
        this.hasMultiplier = true;
        this.multiplierDuration = duration;
    }

    hit() {
        if (this.isInvulnerable) return false;

        if (this.hasShield) {
            // Shield absorbs the blow!
            this.hasShield = false;
            this.shieldDuration = 0;
            this.shieldMesh.visible = false;
            this.sound.playHit();
            this.isInvulnerable = true;
            this.invulnerableTimer = 1.0;
            return 'shield';
        }

        // Damage received
        this.isInvulnerable = true;
        this.invulnerableTimer = this.invulnerableDuration;
        this.sound.playHit();
        return 'damage';
    }

    update(delta, gameSpeed, particles) {
        // 1. Lane Smooth Interpolation & Banking
        const dx = this.targetX - this.group.position.x;
        this.group.position.x += dx * Math.min(1.0, this.laneSwitchSpeed * delta);
        
        // Banking body tilt while moving across lanes
        const tilt = -dx * 0.12;
        this.group.rotation.z = THREE.MathUtils.lerp(this.group.rotation.z, tilt, delta * 15);

        // 2. Jump Physics
        if (this.isJumping) {
            this.y += this.velocityY * delta;
            this.velocityY += this.gravity * delta;

            if (this.y <= this.groundY) {
                this.y = this.groundY;
                this.velocityY = 0;
                this.isJumping = false;
            }
        }
        this.group.position.y = this.y;

        // 3. Slide Timer
        if (this.isSliding) {
            this.slideTimer -= delta;
            if (this.slideTimer <= 0) {
                this.isSliding = false;
            }
        }

        // 4. Power-up Timers & Auras
        if (this.hasShield) {
            this.shieldDuration -= delta;
            this.shieldMesh.rotation.y += delta * 2.5;
            this.shieldMesh.rotation.x += delta * 1.5;
            if (this.shieldDuration <= 0) {
                this.hasShield = false;
                this.shieldMesh.visible = false;
            }
        }

        if (this.hasMagnet) {
            this.magnetDuration -= delta;
            this.magnetMesh.rotation.z += delta * 4;
            if (this.magnetDuration <= 0) {
                this.hasMagnet = false;
                this.magnetMesh.visible = false;
            }
        }

        if (this.hasMultiplier) {
            this.multiplierDuration -= delta;
            if (this.multiplierDuration <= 0) {
                this.hasMultiplier = false;
            }
        }

        // 5. Invulnerability Blink
        if (this.isInvulnerable) {
            this.invulnerableTimer -= delta;
            const blink = Math.floor(this.invulnerableTimer * 15) % 2 === 0;
            this.group.visible = blink;
            if (this.invulnerableTimer <= 0) {
                this.isInvulnerable = false;
                this.group.visible = true;
            }
        } else {
            this.group.visible = true;
        }

        // 6. Running / Action Animations
        if (this.isSliding) {
            // Crouch / Slide pose: body tilts back and lowers
            this.torso.position.y = 0.55;
            this.torso.rotation.x = -1.1; // lean back
            this.armLeft.rotation.x = -1.2;
            this.armRight.rotation.x = -1.2;
            this.legLeft.rotation.x = 1.3;
            this.legRight.rotation.x = 1.0;

            // Spawn ground slide sparks
            if (Math.random() > 0.4) {
                particles.spawnBurst(
                    this.group.position.x + (Math.random() - 0.5) * 0.4,
                    0.1,
                    this.group.position.z + 0.3,
                    0x00f3ff,
                    3,
                    4
                );
            }
        } else if (this.isJumping) {
            // Jump pose: legs pulled up, arms out for balance
            this.torso.position.y = 1.3;
            this.torso.rotation.x = 0.2;
            this.armLeft.rotation.x = -0.8;
            this.armRight.rotation.x = -0.8;
            this.legLeft.rotation.x = -0.7;
            this.legRight.rotation.x = 0.5;
        } else {
            // Normal Run cycle
            const animSpeed = gameSpeed * 0.65;
            this.runCycle += delta * animSpeed;

            this.torso.position.y = 1.3 + Math.sin(this.runCycle * 2) * 0.08; // Bobbing
            this.torso.rotation.x = 0.15; // slight forward run lean

            this.armLeft.rotation.x = Math.sin(this.runCycle) * 0.9;
            this.armRight.rotation.x = -Math.sin(this.runCycle) * 0.9;

            this.legLeft.rotation.x = -Math.sin(this.runCycle) * 1.1;
            this.legRight.rotation.x = Math.sin(this.runCycle) * 1.1;

            // Thruster particle trail
            if (Math.random() > 0.3) {
                particles.spawnJetTrail(this.group.position);
            }
        }

        // 7. Update Bounding Box according to pose
        this.updateBoundingBox();
    }

    updateBoundingBox() {
        const posX = this.group.position.x;
        const posZ = this.group.position.z;

        if (this.isSliding) {
            // Low height box for sliding under laser gates
            this.box.min.set(posX - 0.55, this.y, posZ - 0.7);
            this.box.max.set(posX + 0.55, this.y + 0.85, posZ + 0.7);
        } else {
            // Full height box
            this.box.min.set(posX - 0.55, this.y, posZ - 0.6);
            this.box.max.set(posX + 0.55, this.y + 2.1, posZ + 0.6);
        }
    }

    reset() {
        this.currentLane = 1;
        this.targetX = 0;
        this.group.position.set(0, 0, 0);
        this.group.rotation.set(0, 0, 0);
        this.y = 0;
        this.velocityY = 0;
        this.isJumping = false;
        this.isSliding = false;
        this.slideTimer = 0;
        this.isInvulnerable = false;
        this.invulnerableTimer = 0;
        this.group.visible = true;

        this.hasShield = false;
        this.shieldDuration = 0;
        this.shieldMesh.visible = false;

        this.hasMagnet = false;
        this.magnetDuration = 0;
        this.magnetMesh.visible = false;

        this.hasMultiplier = false;
        this.multiplierDuration = 0;
    }
}

window.Player = Player;

