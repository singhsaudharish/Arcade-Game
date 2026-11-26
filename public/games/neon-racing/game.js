/**
 * NEON STREET RACING - Complete 3D Arcade Racing Game Engine
 * Built with HTML5, Three.js, and Web Audio API
 */

// ==========================================================================
// 1. SOUND SYNTHESIZER ENGINE (Web Audio API)
// ==========================================================================
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.isMuted = localStorage.getItem('nsr_muted') === 'true';
    this.engineOsc = null;
    this.engineGain = null;
    this.bgmPlaying = false;
    this.bgmTimer = null;
    this.bgmStep = 0;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    } else if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.init();
    this.isMuted = !this.isMuted;
    localStorage.setItem('nsr_muted', this.isMuted);
    if (this.isMuted && this.engineGain) {
      this.engineGain.gain.setValueAtTime(0, this.ctx.currentTime);
    }
    return this.isMuted;
  }

  startEngineSound() {
    this.init();
    if (this.engineOsc || this.isMuted || !this.ctx) return;

    this.engineOsc = this.ctx.createOscillator();
    this.engineGain = this.ctx.createGain();

    this.engineOsc.type = 'sawtooth';
    this.engineOsc.frequency.setValueAtTime(70, this.ctx.currentTime);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, this.ctx.currentTime);

    this.engineGain.gain.setValueAtTime(this.isMuted ? 0 : 0.08, this.ctx.currentTime);

    this.engineOsc.connect(filter);
    filter.connect(this.engineGain);
    this.engineGain.connect(this.ctx.destination);

    this.engineOsc.start();
  }

  updateEnginePitch(speedRatio) {
    if (!this.engineOsc || !this.ctx || this.isMuted) return;
    const baseFreq = 70 + speedRatio * 180;
    this.engineOsc.frequency.setTargetAtTime(baseFreq, this.ctx.currentTime, 0.05);
    if (this.engineGain) {
      this.engineGain.gain.setValueAtTime(this.isMuted ? 0 : 0.06 + speedRatio * 0.06, this.ctx.currentTime);
    }
  }

  stopEngineSound() {
    if (this.engineOsc) {
      try { this.engineOsc.stop(); } catch(e) {}
      this.engineOsc = null;
    }
  }

  playNitroSound() {
    this.init();
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.3);

    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc.connect(gain); gain.connect(this.ctx.destination);
    osc.start(now); osc.stop(now + 0.35);
  }

  playDriftSound() {
    this.init();
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.15;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * 0.5;

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1800, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    noise.connect(filter); filter.connect(gain); gain.connect(this.ctx.destination);
    noise.start(now); noise.stop(now + 0.15);
  }

  playCoinSound() {
    this.init();
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [1320, 1980].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.05);
      gain.gain.setValueAtTime(0.2, now + idx * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.15);
      osc.connect(gain); gain.connect(this.ctx.destination);
      osc.start(now + idx * 0.05); osc.stop(now + idx * 0.05 + 0.15);
    });
  }

  playCrashSound() {
    this.init();
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(35, now + 0.3);
    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain); gain.connect(this.ctx.destination);
    osc.start(now); osc.stop(now + 0.35);
  }

  playBeep(isFinal = false) {
    this.init();
    if (this.isMuted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isFinal ? 880 : 440, now);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (isFinal ? 0.4 : 0.18));
    osc.connect(gain); gain.connect(this.ctx.destination);
    osc.start(now); osc.stop(now + (isFinal ? 0.4 : 0.18));
  }
}

// ==========================================================================
// 2. CARS & GARAGE CATALOG CONFIGURATION
// ==========================================================================
const CAR_CATALOG = [
  {
    id: 'cyber_dart',
    name: 'CYBER DART V1',
    cost: 0,
    topSpeedKmh: 210,
    accelRate: 35,
    handling: 7.5,
    colorHex: 0x00f3ff,
    accentHex: 0xff007f,
    underglowHex: 0x00f3ff,
    desc: 'Lightweight aerodynamic street racer. Balanced steering with dual rear stabilizer fins.'
  },
  {
    id: 'phantom_gtr',
    name: 'PHANTOM GT-R',
    cost: 500,
    topSpeedKmh: 245,
    accelRate: 38,
    handling: 8.0,
    colorHex: 0xff007f,
    accentHex: 0x00f3ff,
    underglowHex: 0xff007f,
    desc: 'Muscular widebody tuner with extended rear wing and high-velocity drift recovery.'
  },
  {
    id: 'apex_interceptor',
    name: 'APEX INTERCEPTOR',
    cost: 1200,
    topSpeedKmh: 280,
    accelRate: 44,
    handling: 8.5,
    colorHex: 0xffe600,
    accentHex: 0xff0055,
    underglowHex: 0xffe600,
    desc: 'Pursuit-grade carbon wedge supercar. Extreme acceleration curve and reinforced crash cage.'
  },
  {
    id: 'vortex_hyperion',
    name: 'VORTEX HYPERION',
    cost: 2500,
    topSpeedKmh: 315,
    accelRate: 48,
    handling: 9.0,
    colorHex: 0x9d00ff,
    accentHex: 0x00f3ff,
    underglowHex: 0x9d00ff,
    desc: 'Quad-exhaust hypercar featuring active aero flippers and high-octane nitro compression.'
  },
  {
    id: 'solaris_2099',
    name: 'SOLARIS PROTOTYPE',
    cost: 5000,
    topSpeedKmh: 350,
    accelRate: 55,
    handling: 9.5,
    colorHex: 0x00ff66,
    accentHex: 0xffe600,
    underglowHex: 0x00ff66,
    desc: 'Classified experimental prototype equipped with dual plasma jet thrusters.'
  }
];

// ==========================================================================
// 3. 3D CAR PROCEDURAL MESH GENERATOR
// ==========================================================================
function buildCarMesh(carConfig) {
  const carGroup = new THREE.Group();

  // Materials
  const bodyMat = new THREE.MeshStandardMaterial({
    color: carConfig.colorHex,
    metalness: 0.85,
    roughness: 0.2
  });

  const blackMetalMat = new THREE.MeshStandardMaterial({
    color: 0x0b0717,
    metalness: 0.8,
    roughness: 0.3
  });

  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x05030f,
    metalness: 0.9,
    roughness: 0.1,
    transparent: true,
    opacity: 0.75
  });

  const neonUnderglowMat = new THREE.MeshBasicMaterial({
    color: carConfig.underglowHex,
    transparent: true,
    opacity: 0.55
  });

  const headlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const taillightMat = new THREE.MeshBasicMaterial({ color: 0xff0055 });
  const accentMat = new THREE.MeshBasicMaterial({ color: carConfig.accentHex });

  // 1. Lower Chassis
  const chassisGeo = new THREE.BoxGeometry(1.85, 0.45, 4.4);
  const chassis = new THREE.Mesh(chassisGeo, bodyMat);
  chassis.position.y = 0.35;
  carGroup.add(chassis);

  // 2. Hood Scoop / Front Splitter
  const splitterGeo = new THREE.BoxGeometry(1.9, 0.08, 0.8);
  const splitter = new THREE.Mesh(splitterGeo, blackMetalMat);
  splitter.position.set(0, 0.15, -2.1);
  carGroup.add(splitter);

  // 3. Cabin / Cockpit Roof
  const cabinGeo = new THREE.BoxGeometry(1.35, 0.48, 2.1);
  const cabin = new THREE.Mesh(cabinGeo, glassMat);
  cabin.position.set(0, 0.72, 0.1);
  carGroup.add(cabin);

  // Roof plate
  const roofGeo = new THREE.BoxGeometry(1.3, 0.06, 1.8);
  const roof = new THREE.Mesh(roofGeo, bodyMat);
  roof.position.set(0, 0.97, 0.1);
  carGroup.add(roof);

  // 4. Rear Spoiler Wing
  const wingGeo = new THREE.BoxGeometry(1.95, 0.08, 0.45);
  const wing = new THREE.Mesh(wingGeo, accentMat);
  wing.position.set(0, 0.98, 2.0);

  const strutGeo = new THREE.BoxGeometry(0.08, 0.4, 0.12);
  const strutL = new THREE.Mesh(strutGeo, blackMetalMat);
  strutL.position.set(-0.6, 0.75, 2.0);
  const strutR = strutL.clone();
  strutR.position.x = 0.6;
  carGroup.add(wing, strutL, strutR);

  // 5. Headlights
  const headGeo = new THREE.BoxGeometry(0.35, 0.1, 0.05);
  const headL = new THREE.Mesh(headGeo, headlightMat);
  headL.position.set(-0.65, 0.38, -2.2);
  const headR = headL.clone();
  headR.position.x = 0.65;
  carGroup.add(headL, headR);

  // 6. Taillight Bar
  const tailGeo = new THREE.BoxGeometry(1.65, 0.1, 0.05);
  const taillight = new THREE.Mesh(tailGeo, taillightMat);
  taillight.position.set(0, 0.42, 2.2);
  carGroup.add(taillight);

  // 7. Dual Chrome Exhaust Tips
  const exhaustGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.25, 8);
  exhaustGeo.rotateX(Math.PI / 2);
  const exhL = new THREE.Mesh(exhaustGeo, blackMetalMat);
  exhL.position.set(-0.4, 0.25, 2.22);
  const exhR = exhL.clone();
  exhR.position.x = 0.4;
  carGroup.add(exhL, exhR);

  // 8. Rotating Wheels with Neon Rims
  const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.28, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x181524, roughness: 0.8 });
  const rimGeo = new THREE.TorusGeometry(0.24, 0.04, 8, 16);
  const rimMat = new THREE.MeshBasicMaterial({ color: carConfig.underglowHex });

  const wheels = [];
  const wheelPositions = [
    [-0.98, 0.36, -1.35], // Front Left
    [0.98, 0.36, -1.35],  // Front Right
    [-0.98, 0.36, 1.35],  // Rear Left
    [0.98, 0.36, 1.35],   // Rear Right
  ];

  wheelPositions.forEach((pos, idx) => {
    const wheelHub = new THREE.Group();
    const tire = new THREE.Mesh(wheelGeo, wheelMat);
    const rim = new THREE.Mesh(rimGeo, rimMat);
    wheelHub.add(tire, rim);
    wheelHub.position.set(pos[0], pos[1], pos[2]);
    carGroup.add(wheelHub);
    wheels.push({ group: wheelHub, isFront: idx < 2 });
  });

  // 9. Neon Underglow Plane
  const underglowGeo = new THREE.PlaneGeometry(2.4, 4.6);
  underglowGeo.rotateX(-Math.PI / 2);
  const underglow = new THREE.Mesh(underglowGeo, neonUnderglowMat);
  underglow.position.y = 0.05;
  carGroup.add(underglow);

  return {
    group: carGroup,
    wheels: wheels,
    taillight: taillight,
    underglow: underglow
  };
}

// ==========================================================================
// 4. MAIN RACING GAME ENGINE CLASS
// ==========================================================================
class NeonRacingGame {
  constructor() {
    this.sound = new SoundEngine();

    // Game States: 'MENU', 'COUNTDOWN', 'RACING', 'PAUSED', 'RESULTS'
    this.state = 'MENU';
    this.selectedMode = 'quick_race'; // 'quick_race' | 'time_trial' | 'endless'

    // Garage & LocalStorage State
    this.coins = parseInt(localStorage.getItem('nsr_coins') || '250', 10);
    this.highScore = parseInt(localStorage.getItem('nsr_highscore') || '0', 10);
    this.unlockedCars = JSON.parse(localStorage.getItem('nsr_unlocked') || '["cyber_dart"]');
    this.selectedCarIndex = parseInt(localStorage.getItem('nsr_selected_car') || '0', 10);
    if (!CAR_CATALOG[this.selectedCarIndex]) this.selectedCarIndex = 0;

    // Upgrades
    this.upgrades = JSON.parse(localStorage.getItem('nsr_upgrades') || '{"engine":0,"tires":0,"nitro":0}');

    // Driving physics
    this.speed = 0; // units/sec (1 unit = ~3.6 km/h)
    this.maxSpeed = 65;
    this.nitroMaxSpeed = 95;
    this.accel = 35;
    this.handling = 8.0;
    this.posX = 0;
    this.posZ = 0;
    this.posY = 0;
    this.velY = 0;
    this.steerAngle = 0;
    this.driftFactor = 0;
    this.isDrifting = false;
    this.isNitro = false;
    this.nitroFuel = 100;

    // Race Tracking
    this.raceDistance = 0;
    this.targetRaceDistance = 2200; // For Quick race finish
    this.raceTime = 0;
    this.checkpointTime = 40;
    this.score = 0;
    this.racePosition = 4;

    // World tracking
    this.trackWidth = 24; // 4 lanes
    this.roadSegments = [];
    this.buildings = [];
    this.overheadArches = [];
    this.trafficCars = [];
    this.aiRacers = [];
    this.collectibles = [];
    this.particles = [];

    // Inputs
    this.keys = {
      up: false,
      down: false,
      left: false,
      right: false,
      nitro: false,
      handbrake: false
    };

    this.initThree();
    this.initWorld();
    this.initPlayerCar();
    this.initAIRacers();
    this.initControls();
    this.initUI();

    // Start render loop
    this.clock = new THREE.Clock();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  // ------------------------------------------------------------------------
  // Three.js Scene, Camera, Renderer
  // ------------------------------------------------------------------------
  initThree() {
    const container = document.getElementById('canvas-container');

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x050212);
    this.scene.fog = new THREE.FogExp2(0x050212, 0.012);

    this.baseFov = 62;
    this.camera = new THREE.PerspectiveCamera(
      this.baseFov,
      window.innerWidth / window.innerHeight,
      0.1,
      400
    );
    this.camera.position.set(0, 4.8, 8.5);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputEncoding = THREE.sRGBEncoding;
    container.appendChild(this.renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0x1a1236, 1.4);
    this.scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0x00f3ff, 0.9);
    dirLight.position.set(20, 40, 20);
    this.scene.add(dirLight);

    this.playerLight = new THREE.PointLight(0x00f3ff, 1.5, 25);
    this.scene.add(this.playerLight);

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  // ------------------------------------------------------------------------
  // World: Highway, Skyscrapers, Arches, Traffic
  // ------------------------------------------------------------------------
  initWorld() {
    // 1. Road Segments
    const segLength = 80;
    const numSegs = 6;
    const roadGeo = new THREE.PlaneGeometry(this.trackWidth, segLength);
    roadGeo.rotateX(-Math.PI / 2);

    const roadMat = new THREE.MeshStandardMaterial({ color: 0x090518, roughness: 0.8, metalness: 0.2 });
    const neonCyan = new THREE.MeshBasicMaterial({ color: 0x00f3ff });
    const neonPink = new THREE.MeshBasicMaterial({ color: 0xff007f });
    const dashLineMat = new THREE.MeshBasicMaterial({ color: 0x00f3ff });

    this.segmentLength = segLength;

    for (let i = 0; i < numSegs; i++) {
      const group = new THREE.Group();
      const zPos = -i * segLength;

      // Asphalt
      const road = new THREE.Mesh(roadGeo, roadMat);
      group.add(road);

      // Guardrails
      const railGeo = new THREE.BoxGeometry(0.4, 0.7, segLength);
      const railL = new THREE.Mesh(railGeo, neonCyan);
      railL.position.set(-this.trackWidth / 2, 0.35, 0);
      const railR = new THREE.Mesh(railGeo, neonPink);
      railR.position.set(this.trackWidth / 2, 0.35, 0);
      group.add(railL, railR);

      // 3 dashed lane dividers
      const laneOffsets = [-6, 0, 6];
      const dashGeo = new THREE.PlaneGeometry(0.18, 5);
      dashGeo.rotateX(-Math.PI / 2);

      for (let z = -segLength / 2 + 4; z < segLength / 2; z += 9) {
        laneOffsets.forEach(x => {
          const dash = new THREE.Mesh(dashGeo, dashLineMat);
          dash.position.set(x, 0.02, z);
          group.add(dash);
        });
      }

      group.position.set(0, 0, zPos);
      this.scene.add(group);
      this.roadSegments.push(group);
    }

    // 2. Skyscrapers flanking highway
    const bMat = new THREE.MeshStandardMaterial({ color: 0x0c071d, roughness: 0.5, metalness: 0.4 });
    const winCyan = new THREE.MeshBasicMaterial({ color: 0x00e1ff });
    const winPink = new THREE.MeshBasicMaterial({ color: 0xff1493 });

    for (let i = 0; i < 36; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const width = 10 + Math.random() * 8;
      const height = 30 + Math.random() * 55;
      const depth = 12 + Math.random() * 8;

      const bGeo = new THREE.BoxGeometry(width, height, depth);
      const building = new THREE.Mesh(bGeo, bMat);

      const xDist = (this.trackWidth / 2 + width / 2 + 3 + Math.random() * 6) * side;
      const zDist = -(i * 12);
      building.position.set(xDist, height / 2, zDist);

      // Window grid
      const winCols = Math.floor(width / 2.5);
      const winRows = Math.floor(height / 4.5);
      const winGeo = new THREE.PlaneGeometry(0.9, 1.4);
      const winGroup = new THREE.Group();

      for (let r = 0; r < winRows; r++) {
        for (let c = 0; c < winCols; c++) {
          if (Math.random() > 0.4) {
            const win = new THREE.Mesh(winGeo, Math.random() > 0.5 ? winCyan : winPink);
            win.position.set((c - winCols / 2 + 0.5) * 2.2, (r - winRows / 2 + 0.5) * 4.2, (depth / 2 + 0.05) * -side);
            if (side > 0) win.rotation.y = Math.PI;
            winGroup.add(win);
          }
        }
      }
      building.add(winGroup);
      this.scene.add(building);
      this.buildings.push(building);
    }

    // 3. Overhead Portal Arches
    for (let i = 0; i < 6; i++) {
      const arch = new THREE.Group();
      const topGeo = new THREE.BoxGeometry(this.trackWidth + 2, 0.6, 0.8);
      const topBar = new THREE.Mesh(topGeo, i % 2 === 0 ? neonCyan : neonPink);
      topBar.position.y = 8.2;

      const postGeo = new THREE.BoxGeometry(0.6, 8.5, 0.8);
      const postL = new THREE.Mesh(postGeo, neonCyan);
      postL.position.set(-this.trackWidth / 2 - 0.4, 4.25, 0);
      const postR = postL.clone();
      postR.position.x = this.trackWidth / 2 + 0.4;

      arch.add(topBar, postL, postR);
      arch.position.set(0, 0, -i * 75 - 30);
      this.scene.add(arch);
      this.overheadArches.push(arch);
    }
  }

  // ------------------------------------------------------------------------
  // Player Car
  // ------------------------------------------------------------------------
  initPlayerCar() {
    if (this.playerCar) {
      this.scene.remove(this.playerCar.group);
    }
    const config = CAR_CATALOG[this.selectedCarIndex];
    this.playerCar = buildCarMesh(config);
    this.scene.add(this.playerCar.group);
    this.resetPlayerPhysics();
  }

  resetPlayerPhysics() {
    const config = CAR_CATALOG[this.selectedCarIndex];
    // Apply garage upgrades
    const speedBonus = this.upgrades.engine * 4;
    const handlingBonus = this.upgrades.tires * 0.4;
    this.maxSpeed = (config.topSpeedKmh / 3.6) + speedBonus;
    this.nitroMaxSpeed = this.maxSpeed * 1.38;
    this.accel = config.accelRate;
    this.handling = config.handling + handlingBonus;

    this.speed = 0;
    this.posX = 0;
    this.posZ = 0;
    this.posY = 0;
    this.velY = 0;
    this.steerAngle = 0;
    this.driftFactor = 0;
    this.isDrifting = false;
    this.isNitro = false;
    this.nitroFuel = 100;
    this.playerCar.group.position.set(0, 0, 0);
    this.playerCar.group.rotation.set(0, 0, 0);
  }

  // ------------------------------------------------------------------------
  // AI Rival Racers (Quick Race mode)
  // ------------------------------------------------------------------------
  initAIRacers() {
    this.aiRacers.forEach(r => this.scene.remove(r.car.group));
    this.aiRacers = [];

    const rivals = [
      { name: 'Kira "Viper"', carIdx: 1, laneX: -5.5, speedFactor: 0.98 },
      { name: 'Jax "Ghost"', carIdx: 3, laneX: 3.5, speedFactor: 0.96 },
      { name: 'Zen "Neon"', carIdx: 2, laneX: 7.5, speedFactor: 0.94 }
    ];

    rivals.forEach((r, idx) => {
      const config = CAR_CATALOG[r.carIdx];
      const car = buildCarMesh(config);
      car.group.position.set(r.laneX, 0, -15 - idx * 10);
      this.scene.add(car.group);

      this.aiRacers.push({
        name: r.name,
        car: car,
        laneX: r.laneX,
        speed: 35,
        targetSpeed: (config.topSpeedKmh / 3.6) * r.speedFactor,
        z: -15 - idx * 10
      });
    });
  }

  // ------------------------------------------------------------------------
  // Traffic Spawning
  // ------------------------------------------------------------------------
  spawnTrafficCar(zPos) {
    const lanes = [-9, -3, 3, 9];
    const lane = lanes[Math.floor(Math.random() * lanes.length)];

    const config = CAR_CATALOG[Math.floor(Math.random() * 3)];
    const car = buildCarMesh(config);
    car.group.position.set(lane, 0, zPos);
    this.scene.add(car.group);

    this.trafficCars.push({
      group: car.group,
      speed: 25 + Math.random() * 15,
      lane: lane,
      active: true
    });
  }

  // ------------------------------------------------------------------------
  // Collectibles: Coins, Nitro Tanks, Ramps
  // ------------------------------------------------------------------------
  spawnCollectible(zPos) {
    const lanes = [-9, -3, 3, 9];
    const lane = lanes[Math.floor(Math.random() * lanes.length)];
    const rand = Math.random();

    if (rand < 0.6) {
      // Gold Coin
      const coinGeo = new THREE.CylinderGeometry(0.65, 0.65, 0.15, 16);
      coinGeo.rotateX(Math.PI / 2);
      const coinMat = new THREE.MeshBasicMaterial({ color: 0xffe600 });
      const coin = new THREE.Mesh(coinGeo, coinMat);
      coin.position.set(lane, 0.7, zPos);
      this.scene.add(coin);
      this.collectibles.push({ mesh: coin, type: 'coin', z: zPos, active: true });
    } else if (rand < 0.85) {
      // Nitro Tank
      const nitroGeo = new THREE.CylinderGeometry(0.35, 0.35, 1.1, 12);
      const nitroMat = new THREE.MeshBasicMaterial({ color: 0x00f3ff });
      const nitro = new THREE.Mesh(nitroGeo, nitroMat);
      nitro.position.set(lane, 0.8, zPos);
      this.scene.add(nitro);
      this.collectibles.push({ mesh: nitro, type: 'nitro', z: zPos, active: true });
    } else {
      // Jump Ramp!
      const rampGeo = new THREE.BoxGeometry(4.2, 0.8, 4.5);
      rampGeo.rotateX(-Math.PI / 12);
      const rampMat = new THREE.MeshBasicMaterial({ color: 0xff007f });
      const ramp = new THREE.Mesh(rampGeo, rampMat);
      ramp.position.set(lane, 0.3, zPos);
      this.scene.add(ramp);
      this.collectibles.push({ mesh: ramp, type: 'ramp', z: zPos, active: true });
    }
  }

  // ------------------------------------------------------------------------
  // Particles (Nitro flames, drift smoke, crash sparks)
  // ------------------------------------------------------------------------
  spawnNitroParticles() {
    const carPos = this.playerCar.group.position;
    for (let i = 0; i < 3; i++) {
      const geo = new THREE.BoxGeometry(0.15, 0.15, 0.15);
      const mat = new THREE.MeshBasicMaterial({
        color: Math.random() > 0.5 ? 0x00f3ff : 0xff007f,
        transparent: true,
        opacity: 0.9
      });
      const p = new THREE.Mesh(geo, mat);
      p.position.set(
        carPos.x + (Math.random() - 0.5) * 0.8,
        0.3,
        carPos.z + 2.3
      );
      this.scene.add(p);
      this.particles.push({
        mesh: p,
        vx: (Math.random() - 0.5) * 2,
        vy: Math.random() * 2,
        vz: 10 + Math.random() * 5,
        life: 0.25
      });
    }
  }

  spawnSparks(pos, count = 20, color = 0xff0055) {
    for (let i = 0; i < count; i++) {
      const geo = new THREE.BoxGeometry(0.12, 0.12, 0.12);
      const mat = new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 1 });
      const p = new THREE.Mesh(geo, mat);
      p.position.copy(pos);
      this.scene.add(p);
      this.particles.push({
        mesh: p,
        vx: (Math.random() - 0.5) * 12,
        vy: Math.random() * 8 + 2,
        vz: (Math.random() - 0.5) * 12,
        life: 0.4
      });
    }
  }

  // ------------------------------------------------------------------------
  // Controls & Event Listeners
  // ------------------------------------------------------------------------
  initControls() {
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyW' || e.code === 'ArrowUp') this.keys.up = true;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') this.keys.down = true;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.keys.left = true;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') this.keys.right = true;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.keys.nitro = true;
      if (e.code === 'Space') { e.preventDefault(); this.keys.handbrake = true; }
      if (e.code === 'KeyP' || e.code === 'Escape') this.togglePause();
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'KeyW' || e.code === 'ArrowUp') this.keys.up = false;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') this.keys.down = false;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.keys.left = false;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') this.keys.right = false;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.keys.nitro = false;
      if (e.code === 'Space') this.keys.handbrake = false;
    });

    // Touch controls
    const bindTouch = (id, keyName) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); this.keys[keyName] = true; });
      el.addEventListener('pointerup', () => { this.keys[keyName] = false; });
      el.addEventListener('pointerleave', () => { this.keys[keyName] = false; });
    };

    bindTouch('touch-left', 'left');
    bindTouch('touch-right', 'right');
    bindTouch('touch-gas', 'up');
    bindTouch('touch-brake', 'down');
    bindTouch('touch-nitro', 'nitro');
    bindTouch('touch-drift', 'handbrake');
  }

  // ------------------------------------------------------------------------
  // UI & Menu Management
  // ------------------------------------------------------------------------
  initUI() {
    // Mode selector cards
    const modeCards = document.querySelectorAll('.mode-card');
    modeCards.forEach(card => {
      card.addEventListener('click', () => {
        modeCards.forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        this.selectedMode = card.dataset.mode;
      });
    });

    // Buttons
    document.getElementById('btn-start-race').addEventListener('click', () => {
      this.sound.init();
      this.startCountdown();
    });

    document.getElementById('btn-garage').addEventListener('click', () => {
      this.sound.init();
      this.openGarage();
    });

    document.getElementById('btn-close-garage').addEventListener('click', () => {
      this.closeGarage();
    });

    document.getElementById('btn-pause').addEventListener('click', () => {
      this.togglePause();
    });

    document.getElementById('btn-resume').addEventListener('click', () => {
      this.togglePause();
    });

    document.getElementById('btn-restart-pause').addEventListener('click', () => {
      this.restartRace();
    });

    document.getElementById('btn-restart-results').addEventListener('click', () => {
      this.restartRace();
    });

    document.getElementById('btn-menu-results').addEventListener('click', () => {
      this.returnToMenu();
    });

    // Audio mute
    const muteBtns = document.querySelectorAll('.btn-mute');
    muteBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const muted = this.sound.toggleMute();
        btn.textContent = muted ? '🔇' : '🔊';
      });
    });

    // Garage Car Navigation
    document.getElementById('car-prev').addEventListener('click', () => this.cycleCar(-1));
    document.getElementById('car-next').addEventListener('click', () => this.cycleCar(1));
    document.getElementById('btn-car-action').addEventListener('click', () => this.handleCarAction());

    this.updateCoinsDisplay();
  }

  updateCoinsDisplay() {
    const els = document.querySelectorAll('.coins-val');
    els.forEach(el => el.textContent = this.coins.toLocaleString());
  }

  showToast(msg) {
    const toast = document.getElementById('notification-toast');
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 1600);
  }

  // ------------------------------------------------------------------------
  // Garage & Upgrades
  // ------------------------------------------------------------------------
  openGarage() {
    document.getElementById('start-modal').classList.add('hidden');
    document.getElementById('garage-modal').classList.remove('hidden');
    this.renderGarageCar();
  }

  closeGarage() {
    document.getElementById('garage-modal').classList.add('hidden');
    document.getElementById('start-modal').classList.remove('hidden');
    this.initPlayerCar(); // Rebuild car with selected model
  }

  cycleCar(dir) {
    this.selectedCarIndex = (this.selectedCarIndex + dir + CAR_CATALOG.length) % CAR_CATALOG.length;
    this.renderGarageCar();
  }

  renderGarageCar() {
    const car = CAR_CATALOG[this.selectedCarIndex];
    document.getElementById('garage-car-name').textContent = car.name;
    document.getElementById('garage-car-desc').textContent = car.desc;

    // Stat bars
    document.getElementById('bar-speed').style.width = `${(car.topSpeedKmh / 350) * 100}%`;
    document.getElementById('bar-accel').style.width = `${(car.accelRate / 55) * 100}%`;
    document.getElementById('bar-handling').style.width = `${(car.handling / 10) * 100}%`;

    const isUnlocked = this.unlockedCars.includes(car.id);
    const actionBtn = document.getElementById('btn-car-action');

    if (isUnlocked) {
      actionBtn.textContent = 'SELECT CAR';
      actionBtn.classList.remove('secondary');
    } else {
      actionBtn.textContent = `UNLOCK FOR ${car.cost} COINS`;
      actionBtn.classList.add('secondary');
    }

    // Update showroom 3D model
    this.initPlayerCar();
  }

  handleCarAction() {
    const car = CAR_CATALOG[this.selectedCarIndex];
    const isUnlocked = this.unlockedCars.includes(car.id);

    if (isUnlocked) {
      localStorage.setItem('nsr_selected_car', this.selectedCarIndex);
      this.showToast(`SELECTED: ${car.name}`);
      this.closeGarage();
    } else {
      if (this.coins >= car.cost) {
        this.coins -= car.cost;
        this.unlockedCars.push(car.id);
        localStorage.setItem('nsr_coins', this.coins);
        localStorage.setItem('nsr_unlocked', JSON.stringify(this.unlockedCars));
        localStorage.setItem('nsr_selected_car', this.selectedCarIndex);
        this.updateCoinsDisplay();
        this.showToast(`UNLOCKED: ${car.name}!`);
        this.renderGarageCar();
      } else {
        this.showToast(`INSUFFICIENT COINS! Need ${car.cost - this.coins} more.`);
      }
    }
  }

  // ------------------------------------------------------------------------
  // Race Lifecycle
  // ------------------------------------------------------------------------
  startCountdown() {
    this.state = 'COUNTDOWN';
    document.getElementById('start-modal').classList.add('hidden');
    document.getElementById('results-modal').classList.add('hidden');
    document.getElementById('pause-modal').classList.add('hidden');
    document.getElementById('race-hud').classList.remove('hidden');

    this.resetPlayerPhysics();
    this.initAIRacers();

    // Clear old traffic & collectibles
    this.trafficCars.forEach(t => this.scene.remove(t.group));
    this.trafficCars = [];
    this.collectibles.forEach(c => this.scene.remove(c.mesh));
    this.collectibles = [];

    // Pre-spawn highway ahead
    for (let z = -60; z > -600; z -= 45) {
      this.spawnTrafficCar(z);
      this.spawnCollectible(z + 18);
    }

    const countdownScreen = document.getElementById('countdown-screen');
    const numEl = document.getElementById('countdown-num');
    countdownScreen.classList.remove('hidden');

    let count = 3;
    numEl.textContent = count;
    this.sound.playBeep(false);

    const timer = setInterval(() => {
      count--;
      if (count > 0) {
        numEl.textContent = count;
        this.sound.playBeep(false);
      } else if (count === 0) {
        numEl.textContent = 'GO!';
        numEl.style.color = '#00ff66';
        this.sound.playBeep(true);
        this.state = 'RACING';
        this.sound.startEngineSound();
      } else {
        clearInterval(timer);
        countdownScreen.classList.add('hidden');
      }
    }, 850);
  }

  togglePause() {
    if (this.state === 'RACING') {
      this.state = 'PAUSED';
      this.sound.stopEngineSound();
      document.getElementById('pause-modal').classList.remove('hidden');
    } else if (this.state === 'PAUSED') {
      this.state = 'RACING';
      this.sound.startEngineSound();
      document.getElementById('pause-modal').classList.add('hidden');
      this.clock.getDelta(); // flush delta
    }
  }

  restartRace() {
    document.getElementById('pause-modal').classList.add('hidden');
    document.getElementById('results-modal').classList.add('hidden');
    this.startCountdown();
  }

  returnToMenu() {
    this.state = 'MENU';
    this.sound.stopEngineSound();
    document.getElementById('race-hud').classList.add('hidden');
    document.getElementById('results-modal').classList.add('hidden');
    document.getElementById('pause-modal').classList.add('hidden');
    document.getElementById('start-modal').classList.remove('hidden');
    this.resetPlayerPhysics();
  }

  finishRace(won = true) {
    this.state = 'RESULTS';
    this.sound.stopEngineSound();

    const isNewHigh = this.score > this.highScore;
    if (isNewHigh) {
      this.highScore = Math.floor(this.score);
      localStorage.setItem('nsr_highscore', this.highScore);
    }

    // Award race reward coins
    const rewardCoins = won ? 150 : 50;
    this.coins += rewardCoins;
    localStorage.setItem('nsr_coins', this.coins);
    this.updateCoinsDisplay();

    // Populate Results Modal
    document.getElementById('results-title').textContent = won ? 'RACE FINISHED!' : 'TIME EXPIRED';
    document.getElementById('res-pos').textContent = `${this.racePosition}${['ST','ND','RD','TH'][this.racePosition - 1] || 'TH'}`;
    document.getElementById('res-score').textContent = Math.floor(this.score).toLocaleString();
    document.getElementById('res-coins').textContent = `+${rewardCoins}`;
    document.getElementById('res-time').textContent = `${this.raceTime.toFixed(1)}s`;

    document.getElementById('results-modal').classList.remove('hidden');
  }

  // ------------------------------------------------------------------------
  // Physics & Game Loop
  // ------------------------------------------------------------------------
  update(delta) {
    if (this.state === 'RACING') {
      this.raceTime += delta;

      // 1. Acceleration / Braking
      const targetMax = this.isNitro ? this.nitroMaxSpeed : this.maxSpeed;

      if (this.keys.up) {
        this.speed = Math.min(targetMax, this.speed + this.accel * delta);
      } else if (this.keys.down) {
        this.speed = Math.max(-15, this.speed - this.accel * 1.6 * delta);
      } else {
        // Coasting friction
        if (this.speed > 0) this.speed = Math.max(0, this.speed - 12 * delta);
        else if (this.speed < 0) this.speed = Math.min(0, this.speed + 12 * delta);
      }

      // 2. Nitro Boost (Shift)
      if (this.keys.nitro && this.nitroFuel > 0 && this.speed > 10) {
        this.isNitro = true;
        this.nitroFuel = Math.max(0, this.nitroFuel - 30 * delta);
        this.spawnNitroParticles();
        this.sound.playNitroSound();
        document.getElementById('nitro-fill').classList.add('boosting');
      } else {
        this.isNitro = false;
        // Slow recharge
        this.nitroFuel = Math.min(100, this.nitroFuel + 8 * delta);
        document.getElementById('nitro-fill').classList.remove('boosting');
      }

      // 3. Steering & Drifting
      let steerInput = 0;
      if (this.keys.left) steerInput -= 1;
      if (this.keys.right) steerInput += 1;

      this.isDrifting = this.keys.handbrake && Math.abs(steerInput) > 0 && this.speed > 20;

      if (this.isDrifting) {
        this.driftFactor = THREE.MathUtils.lerp(this.driftFactor, steerInput * 0.45, delta * 8);
        this.nitroFuel = Math.min(100, this.nitroFuel + 18 * delta); // Drifting recharges nitro!
        this.sound.playDriftSound();
        this.spawnSparks(this.playerCar.group.position, 2, 0x00f3ff);
      } else {
        this.driftFactor = THREE.MathUtils.lerp(this.driftFactor, 0, delta * 10);
      }

      const lateralSpeed = this.speed * 0.35 * steerInput;
      this.posX += lateralSpeed * delta;
      // Clamp to road bounds
      this.posX = Math.max(-this.trackWidth / 2 + 1.2, Math.min(this.trackWidth / 2 - 1.2, this.posX));

      // 4. Vertical Airtime (Ramps)
      if (this.posY > 0 || this.velY !== 0) {
        this.posY += this.velY * delta;
        this.velY -= 32 * delta; // Gravity
        if (this.posY <= 0) {
          this.posY = 0;
          this.velY = 0;
          this.spawnSparks(this.playerCar.group.position, 8, 0xff007f);
        }
      }

      // 5. Car Transform Update
      this.posZ -= this.speed * delta;
      this.raceDistance += this.speed * delta;
      this.score += this.speed * delta * 2;

      this.playerCar.group.position.set(this.posX, this.posY, this.posZ);
      this.playerCar.group.rotation.y = -steerInput * 0.12 - this.driftFactor;
      this.playerCar.group.rotation.z = -steerInput * 0.08;

      // Wheel rotation
      const wheelSpin = (this.speed * delta) / 0.36;
      this.playerCar.wheels.forEach(w => {
        w.group.rotation.x += wheelSpin;
        if (w.isFront) w.group.rotation.y = steerInput * 0.35;
      });

      // Point light follow
      this.playerLight.position.set(this.posX, 2, this.posZ - 2);

      // Sound engine pitch
      const speedRatio = Math.abs(this.speed) / this.maxSpeed;
      this.sound.updateEnginePitch(speedRatio);

      // 6. AI Rivals Updates
      this.updateAIRacers(delta);

      // 7. Traffic & Collisions
      this.updateTraffic(delta);

      // 8. Collectibles Check
      this.updateCollectibles();

      // 9. Camera Dynamic Follow
      this.updateCamera(delta);

      // 10. Update HUD Meters
      this.updateHUD();

      // Check Mode End Conditions
      if (this.selectedMode === 'quick_race' && this.raceDistance >= this.targetRaceDistance) {
        this.finishRace(this.racePosition <= 2);
      } else if (this.selectedMode === 'time_trial') {
        this.checkpointTime -= delta;
        if (this.checkpointTime <= 0) {
          this.finishRace(false);
        }
      }
    } else if (this.state === 'MENU') {
      // Showroom turntable camera rotation
      const time = performance.now() * 0.0008;
      this.camera.position.set(Math.sin(time) * 7.5, 3.2, Math.cos(time) * 7.5);
      this.camera.lookAt(0, 0.8, 0);
      if (this.playerCar) {
        this.playerCar.group.rotation.y += delta * 0.5;
      }
    }

    // Recycle Road & Buildings ahead
    this.recycleWorld();

    // Update particle lifetime
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= delta;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        this.particles.splice(i, 1);
      } else {
        p.mesh.position.x += p.vx * delta;
        p.mesh.position.y += p.vy * delta;
        p.mesh.position.z += p.vz * delta;
      }
    }
  }

  // ------------------------------------------------------------------------
  // AI Rivals Movement & Position Rank
  // ------------------------------------------------------------------------
  updateAIRacers(delta) {
    let playersAhead = 0;

    this.aiRacers.forEach(rival => {
      // AI accelerates towards target
      if (rival.speed < rival.targetSpeed) rival.speed += 25 * delta;
      rival.z -= rival.speed * delta;
      rival.car.group.position.set(rival.laneX, 0, rival.z);

      // Wheels
      rival.car.wheels.forEach(w => w.group.rotation.x += (rival.speed * delta) / 0.36);

      // Check position relative to player
      if (rival.z < this.posZ) {
        playersAhead++;
      }
    });

    this.racePosition = 1 + playersAhead;
  }

  // ------------------------------------------------------------------------
  // Traffic & Collisions
  // ------------------------------------------------------------------------
  updateTraffic(delta) {
    for (let i = this.trafficCars.length - 1; i >= 0; i--) {
      const t = this.trafficCars[i];
      t.group.position.z -= t.speed * delta;

      // Collision check with player
      const dx = Math.abs(t.group.position.x - this.posX);
      const dz = Math.abs(t.group.position.z - this.posZ);

      if (dx < 2.0 && dz < 4.0 && this.posY < 1.2) {
        // Crash impact!
        this.speed = Math.max(0, this.speed * 0.35);
        this.spawnSparks(this.playerCar.group.position, 25, 0xff0055);
        this.sound.playCrashSound();
        this.flashCrashOverlay();
        this.showToast('CRASH PENALTY!');

        // Push traffic car forward
        t.group.position.z -= 15;
      }

      // Recycle past player
      if (t.group.position.z > this.posZ + 30) {
        t.group.position.z = this.posZ - 280 - Math.random() * 50;
      }
    }
  }

  // ------------------------------------------------------------------------
  // Collectibles Pickups
  // ------------------------------------------------------------------------
  updateCollectibles() {
    for (let i = this.collectibles.length - 1; i >= 0; i--) {
      const c = this.collectibles[i];
      if (!c.active) continue;

      // Spin
      c.mesh.rotation.y += 0.04;

      const dist = c.mesh.position.distanceTo(this.playerCar.group.position);
      if (dist < 2.2) {
        if (c.type === 'coin') {
          this.coins += 5;
          this.score += 50;
          this.sound.playCoinSound();
          this.spawnSparks(c.mesh.position, 12, 0xffe600);
          this.showToast('+5 COINS!');
          this.updateCoinsDisplay();
        } else if (c.type === 'nitro') {
          this.nitroFuel = Math.min(100, this.nitroFuel + 45);
          this.sound.playNitroSound();
          this.spawnSparks(c.mesh.position, 15, 0x00f3ff);
          this.showToast('NITRO OVERCHARGED!');
        } else if (c.type === 'ramp') {
          // Launch car into air!
          this.velY = 16;
          this.showToast('AIRTIME BOOST!');
        }

        this.scene.remove(c.mesh);
        this.collectibles.splice(i, 1);
        continue;
      }

      // Recycle past player
      if (c.mesh.position.z > this.posZ + 25) {
        this.scene.remove(c.mesh);
        this.collectibles.splice(i, 1);
      }
    }

    // Spawn more ahead if needed
    if (this.collectibles.length < 8) {
      this.spawnCollectible(this.posZ - 180 - Math.random() * 60);
    }
  }

  // ------------------------------------------------------------------------
  // Camera & Visual FX
  // ------------------------------------------------------------------------
  updateCamera(delta) {
    const targetCamX = this.posX * 0.45;
    const targetCamY = 3.6 + (this.posY * 0.3);
    const targetCamZ = this.posZ + 7.8;

    this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, targetCamX, delta * 12);
    this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, targetCamY, delta * 8);
    this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, targetCamZ, delta * 15);

    // Look at point ahead of car
    this.camera.lookAt(this.posX * 0.2, this.posY + 1.2, this.posZ - 20);

    // Dynamic FOV kick on nitro / high speeds
    const targetFov = this.isNitro ? 76 : (this.baseFov + (this.speed / this.maxSpeed) * 8);
    this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, delta * 5);
    this.camera.updateProjectionMatrix();

    // Speed lines
    const speedLines = document.getElementById('speed-lines');
    if (this.isNitro || this.speed > this.maxSpeed * 0.8) {
      speedLines.classList.add('active');
    } else {
      speedLines.classList.remove('active');
    }
  }

  flashCrashOverlay() {
    const el = document.getElementById('crash-overlay');
    el.classList.add('flash');
    setTimeout(() => el.classList.remove('flash'), 180);
  }

  // ------------------------------------------------------------------------
  // HUD Update
  // ------------------------------------------------------------------------
  updateHUD() {
    // Speedometer
    const speedKmh = Math.max(0, Math.round(this.speed * 3.6));
    document.getElementById('speed-val').textContent = speedKmh;

    // Nitro Bar
    const nitroFill = document.getElementById('nitro-fill');
    nitroFill.style.width = `${this.nitroFuel}%`;

    // Position (Quick Race)
    const posBadge = document.getElementById('pos-val');
    if (this.selectedMode === 'quick_race') {
      posBadge.textContent = `${this.racePosition}${['ST','ND','RD','TH'][this.racePosition - 1] || 'TH'}`;
    } else if (this.selectedMode === 'time_trial') {
      posBadge.textContent = `${Math.ceil(this.checkpointTime)}s`;
    } else {
      posBadge.textContent = `${Math.floor(this.raceDistance)} M`;
    }

    // Distance / Time
    document.getElementById('dist-val').textContent = `${Math.floor(this.raceDistance)} M`;
    document.getElementById('score-val').textContent = Math.floor(this.score);
  }

  // ------------------------------------------------------------------------
  // World Recycling Ahead
  // ------------------------------------------------------------------------
  recycleWorld() {
    // Road segments
    this.roadSegments.forEach(seg => {
      if (seg.position.z > this.posZ + this.segmentLength) {
        let minZ = this.posZ;
        this.roadSegments.forEach(s => {
          if (s.position.z < minZ) minZ = s.position.z;
        });
        seg.position.z = minZ - this.segmentLength;
      }
    });

    // Buildings
    this.buildings.forEach(b => {
      if (b.position.z > this.posZ + 30) {
        let minZ = this.posZ;
        this.buildings.forEach(other => {
          if (other.position.z < minZ) minZ = other.position.z;
        });
        b.position.z = minZ - (10 + Math.random() * 5);
      }
    });

    // Overhead Arches
    this.overheadArches.forEach(arch => {
      if (arch.position.z > this.posZ + 20) {
        let minZ = this.posZ;
        this.overheadArches.forEach(a => {
          if (a.position.z < minZ) minZ = a.position.z;
        });
        arch.position.z = minZ - 75;
      }
    });
  }

  // ------------------------------------------------------------------------
  // Main Render Loop
  // ------------------------------------------------------------------------
  animate() {
    requestAnimationFrame(this.animate);
    const delta = Math.min(this.clock.getDelta(), 0.1);
    this.update(delta);
    this.renderer.render(this.scene, this.camera);
  }
}

// Bootstrap
window.addEventListener('DOMContentLoaded', () => {
  window.game = new NeonRacingGame();
});

