/**
 * Neon Cyber Runner - 3D Environment & World Manager
 * Generates endless cyberpunk city track, neon skyscrapers, flying traffic, and overhead neon arches.
 */

class World {
    constructor(scene) {
        this.scene = scene;

        // Track configuration
        this.trackWidth = 14;
        this.segmentLength = 60;
        this.numSegments = 6;
        this.totalTrackLength = this.segmentLength * this.numSegments;

        this.segments = [];
        this.buildings = [];
        this.flyingCars = [];
        this.overheadArches = [];

        this.initLights();
        this.initMaterials();
        this.initRoadSegments();
        this.initSkyscrapers();
        this.initOverheadArches();
        this.initFlyingTraffic();
    }

    initLights() {
        // Cyber Ambient Light
        this.ambientLight = new THREE.AmbientLight(0x1a1236, 1.2);
        this.scene.add(this.ambientLight);

        // Directional Sun / Cyber Moon
        this.dirLight = new THREE.DirectionalLight(0x00f3ff, 0.8);
        this.dirLight.position.set(15, 30, 20);
        this.scene.add(this.dirLight);

        // Point light following runner
        this.runnerLight = new THREE.PointLight(0xff007f, 1.5, 20);
        this.runnerLight.position.set(0, 3, 2);
        this.scene.add(this.runnerLight);
    }

    initMaterials() {
        // Road tarmac material
        this.roadMat = new THREE.MeshStandardMaterial({
            color: 0x090517,
            roughness: 0.8,
            metalness: 0.2
        });

        // Glowing neon materials
        this.neonCyanMat = new THREE.MeshBasicMaterial({ color: 0x00f3ff });
        this.neonPinkMat = new THREE.MeshBasicMaterial({ color: 0xff007f });
        this.neonPurpleMat = new THREE.MeshBasicMaterial({ color: 0x9d00ff });
        this.neonYellowMat = new THREE.MeshBasicMaterial({ color: 0xffe600 });

        // Building wall material
        this.buildingMat = new THREE.MeshStandardMaterial({
            color: 0x0c071d,
            roughness: 0.6,
            metalness: 0.4
        });

        // Building window material (glow)
        this.windowCyanMat = new THREE.MeshBasicMaterial({ color: 0x00e1ff });
        this.windowPinkMat = new THREE.MeshBasicMaterial({ color: 0xff1493 });
        this.windowYellowMat = new THREE.MeshBasicMaterial({ color: 0xffc400 });
    }

    initRoadSegments() {
        const roadGeo = new THREE.PlaneGeometry(this.trackWidth, this.segmentLength);
        roadGeo.rotateX(-Math.PI / 2);

        // Lane divider dashed lines geometry
        const lineGeo = new THREE.PlaneGeometry(0.12, 4);
        lineGeo.rotateX(-Math.PI / 2);

        // Guardrail edge barriers geometry
        const railGeo = new THREE.BoxGeometry(0.3, 0.6, this.segmentLength);

        for (let i = 0; i < this.numSegments; i++) {
            const segGroup = new THREE.Group();
            const zPos = -i * this.segmentLength;

            // Road floor
            const roadMesh = new THREE.Mesh(roadGeo, this.roadMat);
            segGroup.add(roadMesh);

            // Left & Right neon guardrails
            const leftRail = new THREE.Mesh(railGeo, this.neonCyanMat);
            leftRail.position.set(-this.trackWidth / 2, 0.3, 0);
            segGroup.add(leftRail);

            const rightRail = new THREE.Mesh(railGeo, this.neonPinkMat);
            rightRail.position.set(this.trackWidth / 2, 0.3, 0);
            segGroup.add(rightRail);

            // 2 Inner Lane Dividers (3 lanes)
            const laneOffsets = [-1.9, 1.9];
            for (let j = -this.segmentLength / 2 + 3; j < this.segmentLength / 2; j += 7) {
                laneOffsets.forEach(x => {
                    const lineMesh = new THREE.Mesh(lineGeo, this.neonCyanMat);
                    lineMesh.position.set(x, 0.02, j);
                    segGroup.add(lineMesh);
                });
            }

            segGroup.position.set(0, 0, zPos);
            this.scene.add(segGroup);
            this.segments.push(segGroup);
        }
    }

    initSkyscrapers() {
        // Create buildings along both sides of track
        const buildingCount = 40;
        const depths = [8, 12, 16];

        for (let i = 0; i < buildingCount; i++) {
            const side = i % 2 === 0 ? -1 : 1;
            const width = 8 + Math.random() * 8;
            const height = 24 + Math.random() * 45;
            const depth = depths[Math.floor(Math.random() * depths.length)];

            const bGeo = new THREE.BoxGeometry(width, height, depth);
            const bMesh = new THREE.Mesh(bGeo, this.buildingMat);

            const xDist = (this.trackWidth / 2 + width / 2 + 1.5 + Math.random() * 4) * side;
            const zDist = -(i * 7.5);

            bMesh.position.set(xDist, height / 2, zDist);

            // Add luminous window grids to front facing side
            const winCols = Math.floor(width / 2.2);
            const winRows = Math.floor(height / 4);
            const winGeo = new THREE.PlaneGeometry(0.8, 1.4);
            const winMat = Math.random() > 0.5 ? this.windowCyanMat : this.windowPinkMat;

            // Instanced or grouped windows
            const winGroup = new THREE.Group();
            for (let r = 0; r < winRows; r++) {
                for (let c = 0; c < winCols; c++) {
                    if (Math.random() > 0.4) {
                        const win = new THREE.Mesh(winGeo, winMat);
                        const wx = (c - winCols / 2 + 0.5) * 1.8;
                        const wy = (r - winRows / 2 + 0.5) * 3.5;
                        const wz = (depth / 2 + 0.05) * -side; // face track
                        win.position.set(wx, wy, wz);
                        if (side > 0) win.rotation.y = Math.PI;
                        winGroup.add(win);
                    }
                }
            }
            bMesh.add(winGroup);

            // Add rooftop glowing antenna
            if (Math.random() > 0.4) {
                const antGeo = new THREE.CylinderGeometry(0.08, 0.1, 8);
                const ant = new THREE.Mesh(antGeo, this.neonPinkMat);
                ant.position.set(0, height / 2 + 4, 0);
                bMesh.add(ant);
            }

            this.scene.add(bMesh);
            this.buildings.push({
                mesh: bMesh,
                height: height,
                width: width,
                initialZ: zDist
            });
        }
    }

    initOverheadArches() {
        const archCount = 8;
        const archGeo = new THREE.BoxGeometry(this.trackWidth + 1.0, 0.4, 0.6);
        const postGeo = new THREE.BoxGeometry(0.4, 7.0, 0.6);

        for (let i = 0; i < archCount; i++) {
            const archGroup = new THREE.Group();
            const topBar = new THREE.Mesh(archGeo, i % 2 === 0 ? this.neonCyanMat : this.neonPinkMat);
            topBar.position.y = 6.8;

            const postL = new THREE.Mesh(postGeo, this.neonPurpleMat);
            postL.position.set(-this.trackWidth / 2 - 0.2, 3.5, 0);

            const postR = new THREE.Mesh(postGeo, this.neonPurpleMat);
            postR.position.set(this.trackWidth / 2 + 0.2, 3.5, 0);

            archGroup.add(topBar, postL, postR);
            archGroup.position.set(0, 0, -i * 38 - 15);
            this.scene.add(archGroup);
            this.overheadArches.push(archGroup);
        }
    }

    initFlyingTraffic() {
        const carCount = 12;
        const carBodyGeo = new THREE.BoxGeometry(1.6, 0.5, 3.2);

        for (let i = 0; i < carCount; i++) {
            const carGroup = new THREE.Group();
            const carBody = new THREE.Mesh(carBodyGeo, this.buildingMat);
            carGroup.add(carBody);

            // Headlights
            const headLightGeo = new THREE.BoxGeometry(0.3, 0.15, 0.1);
            const headL = new THREE.Mesh(headLightGeo, this.neonCyanMat);
            headL.position.set(-0.5, 0, -1.6);
            const headR = headL.clone();
            headR.position.x = 0.5;
            carGroup.add(headL, headR);

            // Taillights
            const tailL = new THREE.Mesh(headLightGeo, this.neonPinkMat);
            tailL.position.set(-0.5, 0, 1.6);
            const tailR = tailL.clone();
            tailR.position.x = 0.5;
            carGroup.add(tailL, tailR);

            const side = Math.random() > 0.5 ? 1 : -1;
            const x = side * (16 + Math.random() * 20);
            const y = 10 + Math.random() * 24;
            const z = -(Math.random() * 250);
            const speed = 25 + Math.random() * 35;

            carGroup.position.set(x, y, z);
            if (side > 0) carGroup.rotation.y = Math.PI;

            this.scene.add(carGroup);
            this.flyingCars.push({
                group: carGroup,
                speed: speed,
                direction: side > 0 ? 1 : -1
            });
        }
    }

    update(delta, playerZ, gameSpeed) {
        // 1. Recycle road segments
        this.segments.forEach(seg => {
            if (seg.position.z > playerZ + this.segmentLength) {
                // Find furthest segment
                let minZ = playerZ;
                this.segments.forEach(s => {
                    if (s.position.z < minZ) minZ = s.position.z;
                });
                seg.position.z = minZ - this.segmentLength;
            }
        });

        // 2. Recycle skyscrapers
        this.buildings.forEach(b => {
            if (b.mesh.position.z > playerZ + 25) {
                let minZ = playerZ;
                this.buildings.forEach(other => {
                    if (other.mesh.position.z < minZ) minZ = other.mesh.position.z;
                });
                b.mesh.position.z = minZ - (7 + Math.random() * 3);
            }
        });

        // 3. Recycle overhead arches
        this.overheadArches.forEach(arch => {
            if (arch.position.z > playerZ + 15) {
                let minZ = playerZ;
                this.overheadArches.forEach(a => {
                    if (a.position.z < minZ) minZ = a.position.z;
                });
                arch.position.z = minZ - 38;
            }
        });

        // 4. Update flying traffic
        this.flyingCars.forEach(car => {
            car.group.position.z += car.speed * car.direction * delta;
            // Wrap traffic
            if (car.group.position.z > playerZ + 60) {
                car.group.position.z = playerZ - 200;
            } else if (car.group.position.z < playerZ - 220) {
                car.group.position.z = playerZ + 40;
            }
        });

        // 5. Update runner light position
        this.runnerLight.position.z = playerZ + 2;
    }

    reset() {
        for (let i = 0; i < this.segments.length; i++) {
            this.segments[i].position.z = -i * this.segmentLength;
        }
        for (let i = 0; i < this.buildings.length; i++) {
            this.buildings[i].mesh.position.z = this.buildings[i].initialZ;
        }
        for (let i = 0; i < this.overheadArches.length; i++) {
            this.overheadArches[i].position.z = -i * 38 - 15;
        }
    }
}

window.World = World;

