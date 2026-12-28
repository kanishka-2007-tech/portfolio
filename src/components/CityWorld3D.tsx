import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { CITY_DISTRICTS } from '../data/rooms';

interface CityWorld3DProps {
  onActiveDistrictChange?: (districtId: string) => void;
}

/** Procedural aged gothic castle stone masonry texture. */
function createStoneWallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#25201c';
    ctx.fillRect(0, 0, 256, 256);

    const rows = 8;
    const rowH = 256 / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 4;
      const colW = 256 / cols;
      const offset = r % 2 === 0 ? 0 : colW / 2;
      for (let c = -1; c <= cols; c++) {
        const shade = 38 + Math.floor(Math.random() * 26);
        const warm = Math.floor(Math.random() * 10);
        ctx.fillStyle = `rgb(${shade + warm}, ${shade + 4}, ${shade})`;
        ctx.fillRect(c * colW + offset + 2, r * rowH + 2, colW - 4, rowH - 4);

        // Subtle highlight bevel on top edge of each block
        ctx.fillStyle = 'rgba(255, 232, 195, 0.06)';
        ctx.fillRect(c * colW + offset + 2, r * rowH + 2, colW - 4, 3);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(28, 3);
  tex.needsUpdate = true;
  return tex;
}

/** Procedural aged marble checkered Hogwarts corridor floor texture. */
function createFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const tiles = 4;
    const size = 256 / tiles;
    for (let r = 0; r < tiles; r++) {
      for (let c = 0; c < tiles; c++) {
        const isLight = (r + c) % 2 === 0;
        ctx.fillStyle = isLight ? '#2c2824' : '#121011';
        ctx.fillRect(c * size, r * size, size, size);
        ctx.strokeStyle = 'rgba(18, 14, 10, 0.65)';
        ctx.lineWidth = 2;
        ctx.strokeRect(c * size + 1, r * size + 1, size - 2, size - 2);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 52);
  tex.needsUpdate = true;
  return tex;
}

/** Procedural gothic stained-glass mullion window texture. */
function createWindowTexture(accent: string, secondary: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#070910';
    ctx.fillRect(0, 0, 128, 256);

    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, secondary);
    grad.addColorStop(0.55, accent);
    grad.addColorStop(1, '#261e18');
    ctx.fillStyle = grad;

    // Pointed gothic arch window silhouette
    ctx.beginPath();
    ctx.moveTo(14, 248);
    ctx.lineTo(14, 96);
    ctx.quadraticCurveTo(14, 22, 64, 8);
    ctx.quadraticCurveTo(114, 22, 114, 96);
    ctx.lineTo(114, 248);
    ctx.closePath();
    ctx.fill();

    // Stone mullions & diamond leadwork
    ctx.strokeStyle = '#120f0d';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(64, 8);
    ctx.lineTo(64, 248);
    ctx.moveTo(14, 115);
    ctx.lineTo(114, 115);
    ctx.moveTo(14, 182);
    ctx.lineTo(114, 182);
    ctx.stroke();

    // Rose rosette at apex
    ctx.beginPath();
    ctx.arc(64, 64, 17, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export const CityWorld3D: React.FC<CityWorld3DProps> = ({ onActiveDistrictChange }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: window.devicePixelRatio <= 1.25,
        powerPreference: 'high-performance',
        alpha: false,
        stencil: false
      });
    } catch {
      setFallback(true);
      return;
    }

    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initialSky = new THREE.Color(CITY_DISTRICTS[0].skyHex);
    scene.background = initialSky.clone();
    scene.fog = new THREE.FogExp2(initialSky.getHex(), 0.0115);

    const camera = new THREE.PerspectiveCamera(58, width / height, 0.5, 290);
    camera.position.set(0, 7.5, 34);

    // Smooth corridor flight path running straight down & back up the grand Hogwarts hallway
    const corridorStartZ = 34;
    const corridorEndZ = -515;
    const hallHalfW = 14.5;
    const hallHeight = 20.5;
    const corridorLen = 650;
    const corridorCenterZ = -245;

    const cameraPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 7.8, corridorStartZ),
      new THREE.Vector3(1.1, 8.2, -55),
      new THREE.Vector3(-0.9, 7.6, -120),
      new THREE.Vector3(0.8, 8.4, -205),
      new THREE.Vector3(-1.0, 7.7, -305),
      new THREE.Vector3(0.9, 8.3, -405),
      new THREE.Vector3(0, 8.0, corridorEndZ)
    ]);

    const lookAtPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 8.2, -20),
      new THREE.Vector3(0.4, 8.5, -108),
      new THREE.Vector3(-0.4, 8.1, -180),
      new THREE.Vector3(0.3, 8.7, -265),
      new THREE.Vector3(-0.3, 8.2, -365),
      new THREE.Vector3(0.3, 8.5, -460),
      new THREE.Vector3(0, 8.4, -565)
    ]);

    // Atmospheric candlelight & moonlight illumination
    const ambientLight = new THREE.AmbientLight('#7a6c5a', 0.65);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight('#c8d4f0', '#2b1c12', 0.62);
    scene.add(hemiLight);

    // Mobile warm lantern light carried alongside the visitor
    const lanternLight = new THREE.PointLight(CITY_DISTRICTS[0].accentHex, 4.2, 85, 1.35);
    lanternLight.position.set(0, 9.5, 20);
    scene.add(lanternLight);

    // Soft warm golden fill light just behind the camera for crisp pillar stone relief
    const rearCandleLight = new THREE.PointLight('#ffbd6b', 2.4, 58, 1.5);
    rearCandleLight.position.set(0, 10, 32);
    scene.add(rearCandleLight);

    const disposables: Array<{ dispose: () => void }> = [];

    // Textures
    const stoneTex = createStoneWallTexture();
    const floorTex = createFloorTexture();
    disposables.push(stoneTex, floorTex);

    const stoneMat = new THREE.MeshStandardMaterial({
      color: '#5a4e43',
      map: stoneTex,
      roughness: 0.88,
      metalness: 0.12
    });
    const pillarMat = new THREE.MeshStandardMaterial({
      color: '#6b5c4d',
      roughness: 0.8,
      metalness: 0.18
    });
    const floorMat = new THREE.MeshStandardMaterial({
      color: '#6e6256',
      map: floorTex,
      roughness: 0.36,
      metalness: 0.38
    });
    const goldTrimMat = new THREE.MeshStandardMaterial({
      color: '#d9b162',
      emissive: '#8f6524',
      emissiveIntensity: 0.35,
      metalness: 0.82,
      roughness: 0.25
    });
    disposables.push(stoneMat, pillarMat, floorMat, goldTrimMat);

    // Checkered stone corridor floor
    const floorGeo = new THREE.PlaneGeometry(hallHalfW * 2 + 2, corridorLen);
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, corridorCenterZ);
    scene.add(floor);
    disposables.push(floorGeo);

    // Crimson velvet runner carpet down the middle of the Hogwarts corridor
    const carpetGeo = new THREE.PlaneGeometry(6.8, corridorLen);
    const carpetMat = new THREE.MeshStandardMaterial({
      color: '#4f1419',
      roughness: 0.92,
      metalness: 0.05
    });
    const carpet = new THREE.Mesh(carpetGeo, carpetMat);
    carpet.rotation.x = -Math.PI / 2;
    carpet.position.set(0, 0.04, corridorCenterZ);
    scene.add(carpet);
    disposables.push(carpetGeo, carpetMat);

    // Gold border trim strips flanking the velvet carpet
    const trimGeo = new THREE.BoxGeometry(0.18, 0.05, corridorLen);
    [-3.5, 3.5].forEach((tx) => {
      const strip = new THREE.Mesh(trimGeo, goldTrimMat);
      strip.position.set(tx, 0.05, corridorCenterZ);
      scene.add(strip);
    });
    disposables.push(trimGeo);

    // Continuous Left & Right Stone Corridor Walls
    const wallGeo = new THREE.PlaneGeometry(corridorLen, hallHeight + 4);
    const leftWall = new THREE.Mesh(wallGeo, stoneMat);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-hallHalfW, hallHeight / 2, corridorCenterZ);
    scene.add(leftWall);

    const rightWall = new THREE.Mesh(wallGeo, stoneMat);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(hallHalfW, hallHeight / 2, corridorCenterZ);
    scene.add(rightWall);
    disposables.push(wallGeo);

    // Enchanted star-speckled vaulted ceiling
    const ceilingGeo = new THREE.PlaneGeometry(hallHalfW * 2 + 2, corridorLen);
    const ceilingMat = new THREE.MeshBasicMaterial({
      color: '#0e1322'
    });
    const ceiling = new THREE.Mesh(ceilingGeo, ceilingMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, hallHeight + 1.5, corridorCenterZ);
    scene.add(ceiling);
    disposables.push(ceilingGeo, ceilingMat);

    // --- Instanced Gothic Pillars, Arches, Banners & Wall Torches ---
    const baySpacing = 18;
    const bayCount = 34; // spans from z=44 to z=-550
    const startBayZ = 42;
    const dummy = new THREE.Object3D();

    // 1. Stone Side Pillars (left & right per bay = bayCount * 2)
    const pillarGeo = new THREE.BoxGeometry(1.85, hallHeight + 1, 1.85);
    const pillarInst = new THREE.InstancedMesh(pillarGeo, pillarMat, bayCount * 2);

    // 2. Overhead Gothic Vaulted Arch Ribs (left & right angled ribs forming pointed arches)
    const archRibGeo = new THREE.BoxGeometry(1.2, 16.5, 1.15);
    const archInst = new THREE.InstancedMesh(archRibGeo, pillarMat, bayCount * 2);

    // 3. Overhead Transverse Keystone Beams
    const beamGeo = new THREE.BoxGeometry(hallHalfW * 2, 0.9, 1.0);
    const beamInst = new THREE.InstancedMesh(beamGeo, goldTrimMat, bayCount);

    // 4. Wall Torch Sconces + Flickering Flame Glows
    const sconceGeo = new THREE.CylinderGeometry(0.18, 0.12, 1.4, 6);
    const sconceInst = new THREE.InstancedMesh(sconceGeo, goldTrimMat, bayCount * 2);

    const torchFlameGeo = new THREE.SphereGeometry(0.46, 8, 8);
    const torchFlameMat = new THREE.MeshBasicMaterial({
      color: '#ffbe61',
      transparent: true,
      opacity: 0.92
    });
    const torchFlameInst = new THREE.InstancedMesh(torchFlameGeo, torchFlameMat, bayCount * 2);

    // 5. House Banners hanging from side arches
    const bannerGeo = new THREE.PlaneGeometry(1.9, 5.2);
    const bannerMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.7,
      metalness: 0.15,
      side: THREE.DoubleSide
    });
    const bannerInst = new THREE.InstancedMesh(bannerGeo, bannerMat, bayCount * 2);

    disposables.push(
      pillarGeo,
      archRibGeo,
      beamGeo,
      sconceGeo,
      torchFlameGeo,
      torchFlameMat,
      bannerGeo,
      bannerMat
    );

    const tempColor = new THREE.Color();
    const torchBasePositions: Array<{ x: number; y: number; z: number; phase: number }> = [];

    for (let i = 0; i < bayCount; i++) {
      const z = startBayZ - i * baySpacing;
      // Pick closest Hogwarts Hall color for banners hanging in this section
      const approxDistrictIdx = Math.min(
        CITY_DISTRICTS.length - 1,
        Math.max(0, Math.round(-z / 100))
      );
      tempColor.set(CITY_DISTRICTS[approxDistrictIdx].accentHex).multiplyScalar(0.72);

      // Transverse gilded ceiling rib
      dummy.position.set(0, hallHeight + 0.6, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      beamInst.setMatrixAt(i, dummy.matrix);

      for (let sideIdx = 0; sideIdx < 2; sideIdx++) {
        const side = sideIdx === 0 ? -1 : 1;
        const idx = i * 2 + sideIdx;

        // Pillar
        dummy.position.set(side * (hallHalfW - 0.8), (hallHeight + 1) / 2, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        pillarInst.setMatrixAt(idx, dummy.matrix);

        // Pointed gothic ceiling arch rib leaning inward toward apex
        dummy.position.set(side * 6.8, hallHeight - 1.2, z);
        dummy.rotation.set(0, 0, side * 0.92);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        archInst.setMatrixAt(idx, dummy.matrix);

        // Wall torch sconce facing inward
        const tx = side * (hallHalfW - 2.15);
        dummy.position.set(tx, 9.2, z);
        dummy.rotation.set(0, 0, side * -0.28);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        sconceInst.setMatrixAt(idx, dummy.matrix);

        // Torch flame
        const fx = side * (hallHalfW - 2.4);
        const fy = 10.15;
        dummy.position.set(fx, fy, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1.35, 1);
        dummy.updateMatrix();
        torchFlameInst.setMatrixAt(idx, dummy.matrix);
        torchBasePositions.push({ x: fx, y: fy, z, phase: i * 1.1 + sideIdx * 2.4 });

        // Hanging house banner suspended beneath the arch
        dummy.position.set(side * (hallHalfW - 3.6), 14.3, z - baySpacing * 0.5);
        dummy.rotation.set(0, side * 0.12, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        bannerInst.setMatrixAt(idx, dummy.matrix);
        bannerInst.setColorAt(idx, tempColor);
      }
    }

    pillarInst.instanceMatrix.needsUpdate = true;
    archInst.instanceMatrix.needsUpdate = true;
    beamInst.instanceMatrix.needsUpdate = true;
    sconceInst.instanceMatrix.needsUpdate = true;
    torchFlameInst.instanceMatrix.needsUpdate = true;
    bannerInst.instanceMatrix.needsUpdate = true;
    if (bannerInst.instanceColor) bannerInst.instanceColor.needsUpdate = true;

    scene.add(pillarInst, archInst, beamInst, sconceInst, torchFlameInst, bannerInst);

    // --- Enchanted Stained-Glass Windows along each Hogwarts Hall ---
    const winGeo = new THREE.PlaneGeometry(5.6, 11.4);
    disposables.push(winGeo);
    const portalArchGeo = new THREE.TorusGeometry(11.6, 0.28, 8, 24, Math.PI);
    const portalGates: THREE.Mesh[] = [];
    disposables.push(portalArchGeo);

    CITY_DISTRICTS.forEach((district, dIdx) => {
      const winTex = createWindowTexture(district.accentHex, district.secondaryHex);
      const winMat = new THREE.MeshBasicMaterial({
        map: winTex,
        transparent: true,
        opacity: 0.85
      });
      disposables.push(winTex, winMat);

      // Place 3 paired stained-glass windows along both walls of each hall
      [-27, 0, 27].forEach((offsetZ) => {
        const wz = district.z + offsetZ;
        if (wz > 40 || wz < -550) return;

        const wLeft = new THREE.Mesh(winGeo, winMat);
        wLeft.rotation.y = Math.PI / 2;
        wLeft.position.set(-hallHalfW + 0.18, 10.6, wz);
        scene.add(wLeft);

        const wRight = new THREE.Mesh(winGeo, winMat);
        wRight.rotation.y = -Math.PI / 2;
        wRight.position.set(hallHalfW - 0.18, 10.6, wz);
        scene.add(wRight);
      });

      // Glowing house-tinted Gothic Archway separating each chapter along the corridor
      if (dIdx < CITY_DISTRICTS.length - 1) {
        const nextDistrict = CITY_DISTRICTS[dIdx + 1];
        const gateMat = new THREE.MeshBasicMaterial({
          color: nextDistrict.accentHex,
          transparent: true,
          opacity: 0.52
        });
        const gate = new THREE.Mesh(portalArchGeo, gateMat);
        gate.position.set(0, 8.6, district.z - 50);
        scene.add(gate);
        portalGates.push(gate);
        disposables.push(gateMat);
      }
    });

    // --- Enchanted Floating Great-Hall Candles (InstancedMesh!) ---
    const candleCount = 90;
    const candleGeo = new THREE.CylinderGeometry(0.11, 0.11, 1.55, 6);
    const candleMat = new THREE.MeshBasicMaterial({ color: '#f5ecd8' });
    const candleFlameGeo = new THREE.SphereGeometry(0.19, 6, 6);
    const candleFlameMat = new THREE.MeshBasicMaterial({ color: '#ffd982' });

    const candleInst = new THREE.InstancedMesh(candleGeo, candleMat, candleCount);
    const candleFlameInst = new THREE.InstancedMesh(candleFlameGeo, candleFlameMat, candleCount);
    disposables.push(candleGeo, candleMat, candleFlameGeo, candleFlameMat);

    const candleData = Array.from({ length: candleCount }, () => ({
      x: (Math.random() - 0.5) * (hallHalfW * 1.6),
      baseY: 11.8 + Math.random() * 5.8,
      z: 36 - Math.random() * 570,
      speed: 0.55 + Math.random() * 0.75,
      amp: 0.35 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      scaleY: 0.75 + Math.random() * 0.6
    }));

    // Floating golden candle dust / enchanted ceiling stars
    const particleCount = 460;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * (hallHalfW * 1.85);
      positions[i * 3 + 1] = 2 + Math.random() * (hallHeight - 1);
      positions[i * 3 + 2] = 45 - Math.random() * 600;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: '#ffe29c',
      size: 0.38,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles, candleInst, candleFlameInst);
    disposables.push(particleGeo, particleMat);

    // State & smooth damped navigation (bidirectional: gliding down & back UP the corridor!)
    let scrollTarget = 0;
    let scrollCurrent = 0;
    let scrollVelocity = 0;
    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };
    let warpBoost = 0;
    let dimensionWarp = 0;
    let lastDistrictIdx = -1;

    const tempSky = new THREE.Color();
    const tempAccent = new THREE.Color();
    const goldColor = new THREE.Color('#ffe29c');
    const currentSky = new THREE.Color(CITY_DISTRICTS[0].skyHex);
    const currentAccent = new THREE.Color(CITY_DISTRICTS[0].accentHex);

    let maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const recomputeMaxScroll = () => {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };

    const updateScrollTarget = () => {
      scrollTarget = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
    };
    updateScrollTarget();

    const resizeObserver = new ResizeObserver(() => {
      recomputeMaxScroll();
      updateScrollTarget();
    });
    resizeObserver.observe(document.documentElement);

    const onPointerMove = (e: PointerEvent) => {
      pointerTarget.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerTarget.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement)?.closest('button, a, input, select, [role="button"]')) return;
      warpBoost = 0.85;
    };

    const onDimensionWarp = () => {
      dimensionWarp = 1;
      warpBoost = 1;
      recomputeMaxScroll();
      updateScrollTarget();
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      recomputeMaxScroll();
      updateScrollTarget();
    };

    window.addEventListener('scroll', updateScrollTarget, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('dimension-warp', onDimensionWarp);
    window.addEventListener('resize', onResize);

    const districtSkyColors = CITY_DISTRICTS.map((d) => new THREE.Color(d.skyHex));
    const districtAccentColors = CITY_DISTRICTS.map((d) => new THREE.Color(d.accentHex));

    let animFrame = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animFrame = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      const prevScroll = scrollCurrent;
      const scrollLerp = dimensionWarp > 0.15 ? 9.5 : 5.0;
      scrollCurrent += (scrollTarget - scrollCurrent) * Math.min(1, dt * scrollLerp);
      scrollVelocity = (scrollCurrent - prevScroll) / Math.max(dt, 0.001);

      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * Math.min(1, dt * 4.2);
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * Math.min(1, dt * 4.2);
      warpBoost *= Math.pow(0.08, dt);
      dimensionWarp *= Math.pow(0.045, dt);

      // Gentle walking head-bob along the Hogwarts corridor when scrolling up or down
      const walkBob = Math.min(1, Math.abs(scrollVelocity) * 6.5) * Math.sin(elapsed * 8.5) * 0.24;

      const camPos = cameraPath.getPointAt(scrollCurrent);
      const lookPos = lookAtPath.getPointAt(scrollCurrent);

      // When scrolling UP quickly, tilt gaze subtly upward toward the vaulted arches & floating candles
      const upwardLift = scrollVelocity < -0.02 ? Math.min(2.6, Math.abs(scrollVelocity) * 18) : 0;

      camera.position.set(
        camPos.x + pointerCurrent.x * 2.6,
        camPos.y + walkBob - pointerCurrent.y * 1.4,
        camPos.z
      );
      camera.lookAt(
        lookPos.x + pointerCurrent.x * 4.2,
        lookPos.y + upwardLift - pointerCurrent.y * 2.2,
        lookPos.z
      );

      // Smooth dynamic FOV rush on scroll warp / spell click
      const targetFov = 58 + warpBoost * 7 + dimensionWarp * 20;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov += (targetFov - camera.fov) * 0.15;
        camera.updateProjectionMatrix();
      }

      // Crossfade sky, fog, and lantern light color smoothly between Hogwarts Halls
      const scaled = scrollCurrent * (CITY_DISTRICTS.length - 1);
      const idxA = Math.min(CITY_DISTRICTS.length - 1, Math.floor(scaled));
      const idxB = Math.min(CITY_DISTRICTS.length - 1, idxA + 1);
      const mix = scaled - idxA;

      tempSky.lerpColors(districtSkyColors[idxA], districtSkyColors[idxB], mix);
      tempAccent.lerpColors(districtAccentColors[idxA], districtAccentColors[idxB], mix);

      currentSky.lerp(tempSky, 0.08);
      currentAccent.lerp(tempAccent, 0.08);

      (scene.background as THREE.Color).copy(currentSky);
      if (scene.fog) (scene.fog as THREE.FogExp2).color.copy(currentSky);

      lanternLight.color.copy(currentAccent);
      lanternLight.position.set(
        camera.position.x + pointerCurrent.x * 2.4,
        camera.position.y + 1.8,
        camera.position.z - 14
      );
      lanternLight.intensity = 4.0 + Math.sin(elapsed * 4.5) * 0.3 + warpBoost * 2.6 + dimensionWarp * 3.5;

      rearCandleLight.position.set(camera.position.x, camera.position.y + 2.2, camera.position.z + 2);
      particleMat.color.copy(currentAccent).lerp(goldColor, 0.6);

      // Update active hall CSS variables for frosted glass panels & wand cursor
      const nearestIdx = Math.round(scaled);
      if (nearestIdx !== lastDistrictIdx) {
        lastDistrictIdx = nearestIdx;
        const active = CITY_DISTRICTS[nearestIdx];
        document.documentElement.style.setProperty('--city-accent', active.accentHex);
        document.documentElement.style.setProperty('--city-secondary', active.secondaryHex);
        document.documentElement.style.setProperty('--city-sky', active.skyHex);
        onActiveDistrictChange?.(active.id);
      }

      // Gently float enchanted Great-Hall candles
      for (let i = 0; i < candleCount; i++) {
        const c = candleData[i];
        const y = c.baseY + Math.sin(elapsed * c.speed + c.phase) * c.amp;

        dummy.position.set(c.x, y, c.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, c.scaleY, 1);
        dummy.updateMatrix();
        candleInst.setMatrixAt(i, dummy.matrix);

        const flicker = 0.85 + Math.sin(elapsed * 9 + c.phase) * 0.22;
        dummy.position.set(c.x, y + 0.92 * c.scaleY, c.z);
        dummy.scale.set(flicker, flicker * 1.4, flicker);
        dummy.updateMatrix();
        candleFlameInst.setMatrixAt(i, dummy.matrix);
      }
      candleInst.instanceMatrix.needsUpdate = true;
      candleFlameInst.instanceMatrix.needsUpdate = true;

      // Subtle flicker on corridor wall torches
      for (let i = 0; i < torchBasePositions.length; i++) {
        const t = torchBasePositions[i];
        const f = 0.86 + Math.sin(elapsed * 8.2 + t.phase) * 0.24;
        dummy.position.set(t.x, t.y + f * 0.08, t.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(f, f * 1.45, f);
        dummy.updateMatrix();
        torchFlameInst.setMatrixAt(i, dummy.matrix);
      }
      torchFlameInst.instanceMatrix.needsUpdate = true;

      // Pulse chapter archway portals softly
      for (let i = 0; i < portalGates.length; i++) {
        (portalGates[i].material as THREE.MeshBasicMaterial).opacity =
          0.36 + 0.18 * Math.sin(elapsed * 1.8 + i);
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animFrame);
      resizeObserver.disconnect();
      window.removeEventListener('scroll', updateScrollTarget);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('dimension-warp', onDimensionWarp);
      window.removeEventListener('resize', onResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onActiveDistrictChange]);

  if (fallback) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 25%, rgba(240,201,117,0.14), transparent 58%), linear-gradient(180deg, #0b0e18 0%, #120d16 55%, #1a120d 100%)'
        }}
      />
    );
  }

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden"
      style={{ contain: 'strict', transform: 'translateZ(0)' }}
      aria-hidden="true"
    >
      <div ref={containerRef} className="w-full h-full" />
      {/* Warm candlelit corridor vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, rgba(12, 9, 6, 0.08) 0%, rgba(5, 4, 6, 0.58) 100%)'
        }}
      />
    </div>
  );
};
