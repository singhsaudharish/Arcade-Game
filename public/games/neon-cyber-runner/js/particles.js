/**
 * Neon Cyber Runner - Particle System
 * Manages speed lines, coin burst sparks, collision hit sparks, and jetpack thruster trail.
 */

class ParticleSystem {
    constructor(scene) {
        this.scene = scene;
        this.sparkParticles = [];
        this.maxSparks = 200;

        // Speed Lines (Points geometry that moves with the player)
        this.speedLineCount = 120;
        this.speedLinesGeo = new THREE.BufferGeometry();
        this.speedLinePos = new Float32Array(this.speedLineCount * 3);
        this.speedLineVels = new Float32Array(this.speedLineCount);

        for (let i = 0; i < this.speedLineCount; i++) {
            this.speedLinePos[i * 3 + 0] = (Math.random() - 0.5) * 35; // X
            this.speedLinePos[i * 3 + 1] = Math.random() * 18 + 0.5;   // Y
            this.speedLinePos[i * 3 + 2] = (Math.random() - 0.5) * 120; // Z
            this.speedLineVels[i] = Math.random() * 20 + 40;
        }

        this.speedLinesGeo.setAttribute('position', new THREE.BufferAttribute(this.speedLinePos, 3));
        const speedMat = new THREE.PointsMaterial({
            color: 0x00f3ff,
            size: 0.35,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending
        });

        this.speedLinesMesh = new THREE.Points(this.speedLinesGeo, speedMat);
        this.scene.add(this.speedLinesMesh);

        // Sparks Pool
        this.initSparkPool();
    }

    initSparkPool() {
        const sparkGeo = new THREE.BoxGeometry(0.12, 0.12, 0.12);
        this.sparkPool = [];

        for (let i = 0; i < this.maxSparks; i++) {
            const mat = new THREE.MeshBasicMaterial({
                color: 0x00f3ff,
                transparent: true,
                opacity: 0
            });
            const mesh = new THREE.Mesh(sparkGeo, mat);
            mesh.visible = false;
            this.scene.add(mesh);

            this.sparkPool.push({
                mesh: mesh,
                velocity: new THREE.Vector3(),
                life: 0,
                maxLife: 1,
                active: false
            });
        }
    }

    spawnBurst(x, y, z, color = 0x00f3ff, count = 25, speed = 8) {
        let spawned = 0;
        for (let i = 0; i < this.sparkPool.length && spawned < count; i++) {
            const p = this.sparkPool[i];
            if (!p.active) {
                p.active = true;
                p.mesh.visible = true;
                p.mesh.position.set(x, y, z);
                p.mesh.material.color.setHex(color);
                p.mesh.material.opacity = 1.0;
                
                const theta = Math.random() * Math.PI * 2;
                const phi = (Math.random() - 0.5) * Math.PI;
                const s = speed * (0.4 + Math.random() * 0.8);

                p.velocity.set(
                    Math.cos(phi) * Math.sin(theta) * s,
                    Math.sin(phi) * s + 2,
                    Math.cos(phi) * Math.cos(theta) * s
                );

                p.life = 0;
                p.maxLife = 0.4 + Math.random() * 0.4;
                spawned++;
            }
        }
    }

    spawnCoinCollect(pos) {
        this.spawnBurst(pos.x, pos.y, pos.z, 0xffe600, 30, 9);
        this.spawnBurst(pos.x, pos.y, pos.z, 0x00f3ff, 15, 6);
    }

    spawnHitSparks(pos) {
        this.spawnBurst(pos.x, pos.y, pos.z, 0xff0055, 45, 12);
        this.spawnBurst(pos.x, pos.y, pos.z, 0xff8800, 25, 9);
    }

    spawnJetTrail(pos) {
        for (let i = 0; i < this.sparkPool.length; i++) {
            const p = this.sparkPool[i];
            if (!p.active) {
                p.active = true;
                p.mesh.visible = true;
                p.mesh.position.set(
                    pos.x + (Math.random() - 0.5) * 0.4,
                    pos.y + 0.3 + (Math.random() - 0.5) * 0.2,
                    pos.z + 0.5
                );
                p.mesh.material.color.setHex(Math.random() > 0.5 ? 0x00f3ff : 0xff007f);
                p.mesh.material.opacity = 0.9;
                p.velocity.set((Math.random() - 0.5) * 1.5, Math.random() * 1.5 - 0.5, 8 + Math.random() * 4);
                p.life = 0;
                p.maxLife = 0.25;
                break;
            }
        }
    }

    update(delta, playerZ, gameSpeed) {
        // 1. Update speed lines
        const posAttr = this.speedLinesGeo.attributes.position;
        const positions = posAttr.array;

        for (let i = 0; i < this.speedLineCount; i++) {
            positions[i * 3 + 2] += (gameSpeed + this.speedLineVels[i]) * delta;

            // Loop behind player camera
            if (positions[i * 3 + 2] > playerZ + 20) {
                positions[i * 3 + 2] = playerZ - 90 - Math.random() * 30;
                positions[i * 3 + 0] = (Math.random() - 0.5) * 35;
                positions[i * 3 + 1] = Math.random() * 18 + 0.5;
            }
        }
        posAttr.needsUpdate = true;

        // 2. Update active sparks
        for (let i = 0; i < this.sparkPool.length; i++) {
            const p = this.sparkPool[i];
            if (p.active) {
                p.life += delta;
                if (p.life >= p.maxLife) {
                    p.active = false;
                    p.mesh.visible = false;
                } else {
                    const progress = p.life / p.maxLife;
                    p.mesh.position.x += p.velocity.x * delta;
                    p.mesh.position.y += p.velocity.y * delta;
                    p.mesh.position.z += p.velocity.z * delta;
                    p.velocity.y -= 14 * delta; // Gravity
                    p.mesh.material.opacity = 1.0 - progress;
                    p.mesh.scale.setScalar(Math.max(0.01, 1.0 - progress * 0.8));
                }
            }
        }
    }

    reset() {
        for (let i = 0; i < this.sparkPool.length; i++) {
            this.sparkPool[i].active = false;
            this.sparkPool[i].mesh.visible = false;
        }
    }
}

window.ParticleSystem = ParticleSystem;

