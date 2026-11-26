/**
 * Neon Cyber Runner - Obstacle & Collectible Manager
 * Handles Low Barriers (jump over), High Laser Gates (slide under), Tall Blockades (dodge),
 * Glowing Coins, and Power-ups (Shield, Magnet, 2x Multiplier).
 */

class ObstacleManager {
    constructor(scene, soundEngine) {
        this.scene = scene;
        this.sound = soundEngine;

        this.lanes = [-3.8, 0, 3.8];

        this.activeObstacles = [];
        this.activeCoins = [];
        this.activePowerups = [];

        this.spawnDistance = 120; // Spawn ahead of player
        this.nextSpawnZ = -40;
        this.minSpawnGap = 20;

        this.initMaterials();
        this.initGeometries();
    }

    initMaterials() {
        this.matNeonPink = new THREE.MeshBasicMaterial({ color: 0xff007f });
        this.matNeonCyan = new THREE.MeshBasicMaterial({ color: 0x00f3ff });
        this.matNeonYellow = new THREE.MeshBasicMaterial({ color: 0xffe600 });
        this.matNeonPurple = new THREE.MeshBasicMaterial({ color: 0x9d00ff });

        this.matDark = new THREE.MeshStandardMaterial({
            color: 0x110b24,
            metalness: 0.8,
            roughness: 0.2
        });

        // Pulsing laser material
        this.matLaser = new THREE.MeshBasicMaterial({
            color: 0xff0055,
            transparent: true,
            opacity: 0.85
        });
    }

    initGeometries() {
        // Low Barrier (Jump over)
        this.geoLowBarrier = new THREE.BoxGeometry(2.6, 0.9, 0.5);
        this.geoBarrierPost = new THREE.CylinderGeometry(0.12, 0.12, 1.0, 8);

        // High Laser Gate (Slide under)
        this.geoLaserPost = new THREE.BoxGeometry(0.3, 3.2, 0.3);
        this.geoLaserBeam = new THREE.CylinderGeometry(0.12, 0.12, 2.7, 8);
        this.geoLaserBeam.rotateZ(Math.PI / 2);

        // Tall Blockade (Dodge / Switch Lane)
        this.geoTallBlockade = new THREE.BoxGeometry(2.4, 4.2, 1.2);

        // Coin
        this.geoCoin = new THREE.CylinderGeometry(0.55, 0.55, 0.12, 16);
        this.geoCoin.rotateX(Math.PI / 2);

        // Power-up
        this.geoPowerup = new THREE.OctahedronGeometry(0.65, 0);
    }

    /**
     * Creates a Low Barrier (Jumpable)
     */
    createLowBarrier(lane, z) {
        const group = new THREE.Group();
        group.position.set(this.lanes[lane], 0, z);

        // Barrier body
        const body = new THREE.Mesh(this.geoLowBarrier, this.matNeonPink);
        body.position.y = 0.45;
        group.add(body);

        // Base stands
        const postL = new THREE.Mesh(this.geoBarrierPost, this.matDark);
        postL.position.set(-1.1, 0.5, 0);
        const postR = postL.clone();
        postR.position.x = 1.1;
        group.add(postL, postR);

        // Glowing caution top strip
        const topStrip = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 0.55), this.matNeonYellow);
        topStrip.position.y = 0.9;
        group.add(topStrip);

        this.scene.add(group);

        return {
            type: 'low_barrier',
            group: group,
            lane: lane,
            z: z,
            box: new THREE.Box3(),
            // Threshold: If player's feet (y) are above this, player cleared the barrier!
            jumpClearanceY: 0.75,
            width: 2.6,
            height: 0.95,
            depth: 0.6
        };
    }

    /**
     * Creates a High Laser Gate (Slidable)
     */
    createLaserGate(lane, z) {
        const group = new THREE.Group();
        group.position.set(this.lanes[lane], 0, z);

        // Side posts
        const postL = new THREE.Mesh(this.geoLaserPost, this.matDark);
        postL.position.set(-1.3, 1.6, 0);
        const postR = postL.clone();
        postR.position.x = 1.3;
        group.add(postL, postR);

        // Emitter caps
        const emitterL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), this.matNeonCyan);
        emitterL.position.set(-1.3, 1.6, 0);
        const emitterR = emitterL.clone();
        emitterR.position.x = 1.3;
        group.add(emitterL, emitterR);

        // Laser beam suspended at head height (1.2 to 2.0)
        const beam = new THREE.Mesh(this.geoLaserBeam, this.matLaser);
        beam.position.y = 1.6;
        group.add(beam);

        this.scene.add(group);

        return {
            type: 'laser_gate',
            group: group,
            beam: beam,
            lane: lane,
            z: z,
            box: new THREE.Box3(),
            // Threshold: Beam is from y = 1.2 to 2.1; sliding player height is < 0.85
            beamMinY: 1.2,
            beamMaxY: 2.1,
            width: 2.6,
            depth: 0.6
        };
    }

    /**
     * Creates a Tall Monolith Blockade (Must switch lane)
     */
    createTallBlockade(lane, z) {
        const group = new THREE.Group();
        group.position.set(this.lanes[lane], 0, z);

        const body = new THREE.Mesh(this.geoTallBlockade, this.matDark);
        body.position.y = 2.1;
        group.add(body);

        // Pulsing neon warning core
        const core = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.8, 1.25), this.matNeonPink);
        core.position.y = 2.1;
        group.add(core);

        this.scene.add(group);

        return {
            type: 'tall_blockade',
            group: group,
            lane: lane,
            z: z,
            box: new THREE.Box3(),
            width: 2.4,
            height: 4.2,
            depth: 1.2
        };
    }

    /**
     * Creates a single glowing coin
     */
    createCoin(lane, y, z) {
        const mesh = new THREE.Mesh(this.geoCoin, this.matNeonYellow);
        mesh.position.set(this.lanes[lane], y, z);
        this.scene.add(mesh);

        return {
            mesh: mesh,
            lane: lane,
            baseY: y,
            z: z,
            collected: false
        };
    }

    /**
     * Creates a Power-up pickup item
     */
    createPowerup(lane, z, powerType) {
        let mat = this.matNeonCyan;
        if (powerType === 'magnet') mat = this.matNeonPurple;
        if (powerType === 'multiplier') mat = this.matNeonYellow;

        const mesh = new THREE.Mesh(this.geoPowerup, mat);
        mesh.position.set(this.lanes[lane], 1.2, z);

        // Pulsing outer ring
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.05, 8, 24), mat);
        mesh.add(ring);

        this.scene.add(mesh);

        return {
            type: powerType,
            mesh: mesh,
            ring: ring,
            lane: lane,
            z: z,
            collected: false
        };
    }

    /**
     * Procedural pattern spawner
     */
    spawnPattern(playerZ, gameSpeed) {
        const z = this.nextSpawnZ;
        const randPattern = Math.random();

        // Lane setup: 0 = Left, 1 = Center, 2 = Right
        const availableLanes = [0, 1, 2];

        // 1. Determine Obstacles
        if (randPattern < 0.35) {
            // Pattern A: Low Barrier in 1 or 2 lanes, with coin arc over one barrier
            const blockedLane = Math.floor(Math.random() * 3);
            this.activeObstacles.push(this.createLowBarrier(blockedLane, z));

            // Spawn coin arc over the barrier!
            for (let i = -1; i <= 1; i++) {
                const coinY = (i === 0) ? 2.3 : 1.3;
                this.activeCoins.push(this.createCoin(blockedLane, coinY, z + i * 2.5));
            }

            // Maybe a second obstacle in another lane
            if (Math.random() > 0.45) {
                const secondLane = (blockedLane + 1 + Math.floor(Math.random() * 2)) % 3;
                if (Math.random() > 0.5) {
                    this.activeObstacles.push(this.createLaserGate(secondLane, z));
                } else {
                    this.activeObstacles.push(this.createLowBarrier(secondLane, z));
                }
            }
        } else if (randPattern < 0.7) {
            // Pattern B: High Laser Gate in 1 or 2 lanes, with sliding coins underneath
            const laserLane = Math.floor(Math.random() * 3);
            this.activeObstacles.push(this.createLaserGate(laserLane, z));

            // Low coins under laser
            this.activeCoins.push(this.createCoin(laserLane, 0.5, z - 2));
            this.activeCoins.push(this.createCoin(laserLane, 0.5, z));
            this.activeCoins.push(this.createCoin(laserLane, 0.5, z + 2));

            // Maybe tall blockade in another lane (leaving at least 1 open lane or slidable path)
            const remaining = availableLanes.filter(l => l !== laserLane);
            const otherLane = remaining[Math.floor(Math.random() * remaining.length)];
            this.activeObstacles.push(this.createTallBlockade(otherLane, z));
        } else {
            // Pattern C: Tall Blockade in 1 lane, and coins in open lanes
            const blockLane = Math.floor(Math.random() * 3);
            this.activeObstacles.push(this.createTallBlockade(blockLane, z));

            const openLanes = availableLanes.filter(l => l !== blockLane);
            const coinLane = openLanes[Math.floor(Math.random() * openLanes.length)];

            for (let i = -2; i <= 2; i++) {
                this.activeCoins.push(this.createCoin(coinLane, 1.1, z + i * 2.5));
            }
        }

        // 2. Occasionally spawn power-up in open lane
        if (Math.random() < 0.18) {
            const types = ['shield', 'magnet', 'multiplier'];
            const chosenType = types[Math.floor(Math.random() * types.length)];
            const powerLane = Math.floor(Math.random() * 3);
            this.activePowerups.push(this.createPowerup(powerLane, z - 12, chosenType));
        }

        // Dynamic gap based on game speed (faster speed = longer distance gap, maintaining reaction time)
        const speedFactor = Math.min(2.5, gameSpeed / 20);
        this.nextSpawnZ -= (this.minSpawnGap + speedFactor * 10 + Math.random() * 10);
    }

    update(delta, playerZ, gameSpeed, player, particles, onScoreEvent) {
        // 1. Spawning new obstacles ahead
        while (this.nextSpawnZ > playerZ - this.spawnDistance) {
            this.spawnPattern(playerZ, gameSpeed);
        }

        // 2. Animate Laser Gates
        const now = performance.now() * 0.005;
        this.matLaser.opacity = 0.65 + Math.sin(now * 3) * 0.3;

        // 3. Update & Check Obstacles
        for (let i = this.activeObstacles.length - 1; i >= 0; i--) {
            const obs = this.activeObstacles[i];

            // Update bounding box
            const pos = obs.group.position;
            obs.box.setFromCenterAndSize(
                new THREE.Vector3(pos.x, (obs.height ? obs.height / 2 : 1.2), pos.z),
                new THREE.Vector3(obs.width || 2.4, obs.height || 2.4, obs.depth || 0.8)
            );

            // Collision Check with Player
            if (!player.isInvulnerable && Math.abs(pos.z - player.group.position.z) < 1.4) {
                // Check X lane alignment
                if (Math.abs(pos.x - player.group.position.x) < 1.5) {
                    let collision = false;

                    if (obs.type === 'low_barrier') {
                        // Jumpable: If player is jumping and elevated above barrier clearance -> Safe!
                        if (!player.isJumping || player.y < obs.jumpClearanceY) {
                            collision = true;
                        }
                    } else if (obs.type === 'laser_gate') {
                        // Slidable: If player is sliding -> Safe!
                        // If jumping or standing -> Hit by laser!
                        if (!player.isSliding || player.y > 0.6) {
                            collision = true;
                        }
                    } else if (obs.type === 'tall_blockade') {
                        // Full height: Always collides if in same lane
                        collision = true;
                    }

                    if (collision) {
                        const hitResult = player.hit();
                        if (hitResult) {
                            particles.spawnHitSparks(player.group.position);
                            if (onScoreEvent) onScoreEvent('hit', hitResult);
                        }
                    }
                }
            }

            // Recycle past player
            if (obs.group.position.z > playerZ + 20) {
                this.scene.remove(obs.group);
                this.activeObstacles.splice(i, 1);
            }
        }

        // 4. Update & Check Coins
        for (let i = this.activeCoins.length - 1; i >= 0; i--) {
            const coin = this.activeCoins[i];

            // Spin & Bob
            coin.mesh.rotation.z += delta * 4;
            coin.mesh.position.y = coin.baseY + Math.sin(now * 2 + coin.z) * 0.15;

            // Magnet Effect (Coins fly towards player)
            if (player.hasMagnet) {
                const distToPlayer = coin.mesh.position.distanceTo(player.group.position);
                if (distToPlayer < 18) {
                    coin.mesh.position.lerp(player.group.position, delta * 12);
                }
            }

            // Collect Check
            const dist = coin.mesh.position.distanceTo(player.group.position);
            if (dist < 1.6 && !coin.collected) {
                coin.collected = true;
                this.sound.playCoin();
                particles.spawnCoinCollect(coin.mesh.position);
                if (onScoreEvent) onScoreEvent('coin');

                this.scene.remove(coin.mesh);
                this.activeCoins.splice(i, 1);
                continue;
            }

            // Recycle past player
            if (coin.mesh.position.z > playerZ + 15) {
                this.scene.remove(coin.mesh);
                this.activeCoins.splice(i, 1);
            }
        }

        // 5. Update & Check Power-ups
        for (let i = this.activePowerups.length - 1; i >= 0; i--) {
            const p = this.activePowerups[i];

            // Rotation animation
            p.mesh.rotation.y += delta * 3;
            p.ring.rotation.x += delta * 2;

            // Collect Check
            const dist = p.mesh.position.distanceTo(player.group.position);
            if (dist < 1.8 && !p.collected) {
                p.collected = true;
                this.sound.playPowerUp();
                particles.spawnBurst(p.mesh.position.x, p.mesh.position.y, p.mesh.position.z, 0x00f3ff, 35, 10);

                if (p.type === 'shield') player.activateShield(12);
                else if (p.type === 'magnet') player.activateMagnet(10);
                else if (p.type === 'multiplier') player.activateMultiplier(10);

                if (onScoreEvent) onScoreEvent('powerup', p.type);

                this.scene.remove(p.mesh);
                this.activePowerups.splice(i, 1);
                continue;
            }

            // Recycle past player
            if (p.mesh.position.z > playerZ + 15) {
                this.scene.remove(p.mesh);
                this.activePowerups.splice(i, 1);
            }
        }
    }

    reset() {
        this.activeObstacles.forEach(obs => this.scene.remove(obs.group));
        this.activeObstacles = [];

        this.activeCoins.forEach(coin => this.scene.remove(coin.mesh));
        this.activeCoins = [];

        this.activePowerups.forEach(p => this.scene.remove(p.mesh));
        this.activePowerups = [];

        this.nextSpawnZ = -40;
    }
}

window.ObstacleManager = ObstacleManager;

