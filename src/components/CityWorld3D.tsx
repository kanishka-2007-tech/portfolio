import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { CITY_DISTRICTS } from '../data/rooms';

interface CityWorld3DProps {
  onActiveDistrictChange?: (districtId: string) => void;
}

/** Generate a procedural glowing skyscraper window texture (zero external requests). */
function createWindowTexture(litColor: string, dimColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#07090f';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const cols = 8;
    const rows = 28;
    const padX = 4;
    const padY = 4;
    const winW = (canvas.width - padX * (cols + 1)) / cols;
    const winH = (canvas.height - padY * (rows + 1)) / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const rand = Math.random();
        if (rand > 0.56) {
          ctx.fillStyle = rand > 0.86 ? litColor : dimColor;
          ctx.globalAlpha = rand > 0.86 ? 0.92 : 0.35 + Math.random() * 0.4;
          ctx.fillRect(padX + c * (winW + padX), padY + r * (winH + padY), winW, winH);
        }
      }
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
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
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initialSky = new THREE.Color(CITY_DISTRICTS[0].skyHex);
    scene.background = initialSky.clone();
    scene.fog = new THREE.FogExp2(initialSky.getHex(), 0.012);

    const camera = new THREE.PerspectiveCamera(56, width / height, 0.8, 340);
    camera.position.set(0, 14, 42);

    // Smooth camera flight spline passing through all 6 cities
    const cameraPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 13, 44),    // 01 Skyline Gate
      new THREE.Vector3(10, 18, -56),  // Approaching 02 Forge District
      new THREE.Vector3(-6, 14, -92),  // 02 Forge District
      new THREE.Vector3(-12, 20, -155), // Entering 03 Neo Gallery
      new THREE.Vector3(7, 15, -192),  // 03 Neo Gallery
      new THREE.Vector3(11, 22, -255), // Entering 04 Chronicle Spire
      new THREE.Vector3(-5, 16, -292), // 04 Chronicle Spire
      new THREE.Vector3(-9, 19, -355), // Entering 05 Arena Citadel
      new THREE.Vector3(5, 14, -392),  // 05 Arena Citadel
      new THREE.Vector3(0, 17, -455),  // Entering 06 Dawn Observatory
      new THREE.Vector3(0, 12, -492)   // 06 Dawn Observatory
    ]);

    const lookAtPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 11, -18),
      new THREE.Vector3(4, 15, -110),
      new THREE.Vector3(-2, 13, -150),
      new THREE.Vector3(-4, 16, -210),
      new THREE.Vector3(3, 14, -255),
      new THREE.Vector3(4, 17, -310),
      new THREE.Vector3(-2, 14, -355),
      new THREE.Vector3(-3, 15, -410),
      new THREE.Vector3(2, 13, -455),
      new THREE.Vector3(0, 14, -520),
      new THREE.Vector3(0, 12, -560)
    ]);

    // Lighting
    const ambientLight = new THREE.AmbientLight('#8ca0d0', 0.55);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight('#c9dbff', '#101018', 0.7);
    scene.add(hemiLight);

    const accentLight = new THREE.PointLight(CITY_DISTRICTS[0].accentHex, 2.8, 120, 1.3);
    accentLight.position.set(0, 22, 10);
    scene.add(accentLight);

    const rimLight = new THREE.DirectionalLight('#ffffff', 0.85);
    rimLight.position.set(28, 45, 22);
    scene.add(rimLight);

    // Infinite glossy boulevard floor grid
    const gridHelper = new THREE.GridHelper(680, 110, '#2a3b5c', '#131d30');
    gridHelper.position.set(0, 0, -250);
    (gridHelper.material as THREE.Material).transparent = true;
    (gridHelper.material as THREE.Material).opacity = 0.45;
    scene.add(gridHelper);

    const groundPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(520, 740),
      new THREE.MeshStandardMaterial({
        color: '#05070d',
        metalness: 0.72,
        roughness: 0.34
      })
    );
    groundPlane.rotation.x = -Math.PI / 2;
    groundPlane.position.set(0, -0.1, -250);
    scene.add(groundPlane);

    // Glowing central skyway lanes running across every city
    const laneGeo = new THREE.BoxGeometry(0.28, 0.08, 620);
    [-6.5, 0, 6.5].forEach((laneX, idx) => {
      const laneMat = new THREE.MeshBasicMaterial({
        color: idx === 1 ? '#ffffff' : '#6cc8ff',
        transparent: true,
        opacity: idx === 1 ? 0.25 : 0.4
      });
      const lane = new THREE.Mesh(laneGeo, laneMat);
      lane.position.set(laneX, 0.05, -250);
      scene.add(lane);
    });

    // Animated rotating landmarks & portal gates
    const animatedSculptures: Array<{
      obj: THREE.Object3D;
      rotY: number;
      rotX: number;
      bobAmp: number;
      bobSpeed: number;
      baseY: number;
      phase: number;
    }> = [];

    const portalGates: THREE.Mesh[] = [];
    const lanternSpheres: Array<{ mesh: THREE.Mesh; speed: number; baseY: number; phase: number }> = [];
    const disposables: Array<{ dispose: () => void }> = [];

    const sharedBoxGeo = new THREE.BoxGeometry(1, 1, 1);
    disposables.push(sharedBoxGeo);
    const dummy = new THREE.Object3D();

    // Build all 6 unique City Districts using InstancedMesh for silky 60fps scrolling
    CITY_DISTRICTS.forEach((district, dIdx) => {
      const group = new THREE.Group();
      group.position.set(0, 0, district.z);

      const accentColor = new THREE.Color(district.accentHex);
      const secondaryColor = new THREE.Color(district.secondaryHex);

      // Procedural window texture customized for this city's mood
      const winTex = createWindowTexture(district.accentHex, district.secondaryHex);
      winTex.repeat.set(1, 2);
      disposables.push(winTex);

      const bldgMat = new THREE.MeshStandardMaterial({
        color: '#0e1320',
        map: winTex,
        emissive: accentColor,
        emissiveMap: winTex,
        emissiveIntensity: 0.65,
        metalness: 0.55,
        roughness: 0.38
      });
      const edgeMat = new THREE.MeshBasicMaterial({
        color: accentColor,
        transparent: true,
        opacity: 0.58
      });
      disposables.push(bldgMat, edgeMat);

      // Batch all flanking skyscrapers into 1 InstancedMesh draw call per city
      const buildingCount = 28;
      const bldgInst = new THREE.InstancedMesh(sharedBoxGeo, bldgMat, buildingCount);
      const capTransforms: Array<{ x: number; y: number; z: number; sx: number; sz: number }> = [];

      for (let i = 0; i < buildingCount; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const spreadX = 16 + Math.random() * 54;
        const zOffset = (Math.random() - 0.5) * 90;
        const h = 14 + Math.random() * (dIdx === 3 ? 62 : 44);
        const w = 4.5 + Math.random() * 8.5;
        const d = 4.5 + Math.random() * 8.5;

        dummy.position.set(side * spreadX, h / 2, zOffset);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(w, h, d);
        dummy.updateMatrix();
        bldgInst.setMatrixAt(i, dummy.matrix);

        if (h > 28 && Math.random() > 0.35) {
          capTransforms.push({ x: side * spreadX, y: h + 0.16, z: zOffset, sx: w + 0.15, sz: d + 0.15 });
        }
      }
      bldgInst.instanceMatrix.needsUpdate = true;
      group.add(bldgInst);

      // Batch glowing rooftop crowns into 1 InstancedMesh draw call per city
      if (capTransforms.length > 0) {
        const capInst = new THREE.InstancedMesh(sharedBoxGeo, edgeMat, capTransforms.length);
        capTransforms.forEach((c, idx) => {
          dummy.position.set(c.x, c.y, c.z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(c.sx, 0.32, c.sz);
          dummy.updateMatrix();
          capInst.setMatrixAt(idx, dummy.matrix);
        });
        capInst.instanceMatrix.needsUpdate = true;
        group.add(capInst);
      }

      // Unique centerpiece 3D sculpture per district
      const sculptureMat = new THREE.MeshStandardMaterial({
        color: accentColor,
        emissive: accentColor,
        emissiveIntensity: 0.45,
        metalness: 0.85,
        roughness: 0.16,
        wireframe: dIdx === 1
      });
      const wireMat = new THREE.MeshBasicMaterial({
        color: secondaryColor,
        wireframe: true,
        transparent: true,
        opacity: 0.4
      });
      disposables.push(sculptureMat, wireMat);

      if (dIdx === 0) {
        // 01 Skyline Gate: Grand twin floating halo rings
        const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(18, 0.25, 16, 80), edgeMat);
        ringOuter.position.set(0, 18, -14);
        group.add(ringOuter);
        animatedSculptures.push({ obj: ringOuter, rotY: 0.08, rotX: 0.03, bobAmp: 0.9, bobSpeed: 0.8, baseY: 18, phase: 0 });
        const ringInner = new THREE.Mesh(new THREE.TorusGeometry(13.5, 0.16, 12, 64), wireMat);
        ringInner.position.set(0, 18, -14);
        group.add(ringInner);
        animatedSculptures.push({ obj: ringInner, rotY: -0.14, rotX: 0.11, bobAmp: 0.6, bobSpeed: 1.0, baseY: 18, phase: 1.2 });
        disposables.push(ringOuter.geometry, ringInner.geometry);
      } else if (dIdx === 1) {
        // 02 Forge District: Orbiting crystalline polyhedron
        const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(8.5, 1), sculptureMat);
        crystal.position.set(16, 18, -8);
        group.add(crystal);
        animatedSculptures.push({ obj: crystal, rotY: 0.32, rotX: 0.18, bobAmp: 1.4, bobSpeed: 1.1, baseY: 18, phase: 0.5 });

        const orbit = new THREE.Mesh(new THREE.TorusGeometry(13, 0.15, 12, 64), edgeMat);
        orbit.rotation.x = Math.PI / 2.4;
        orbit.position.set(16, 18, -8);
        group.add(orbit);
        animatedSculptures.push({ obj: orbit, rotY: -0.45, rotX: 0.2, bobAmp: 1.4, bobSpeed: 1.1, baseY: 18, phase: 0.5 });
        disposables.push(crystal.geometry, orbit.geometry);
      } else if (dIdx === 2) {
        // 03 Neo Gallery: Floating glass prism slabs + skybridge
        [-14, 14].forEach((px, pIdx) => {
          const slab = new THREE.Mesh(new THREE.BoxGeometry(5.5, 13, 0.9), sculptureMat);
          slab.position.set(px, 16, pIdx === 0 ? -12 : 4);
          group.add(slab);
          animatedSculptures.push({
            obj: slab,
            rotY: pIdx === 0 ? 0.22 : -0.22,
            rotX: 0.05,
            bobAmp: 1.2,
            bobSpeed: 0.9,
            baseY: 16,
            phase: pIdx * 2
          });
          disposables.push(slab.geometry);
        });
        const bridge = new THREE.Mesh(new THREE.BoxGeometry(46, 0.8, 3.2), edgeMat);
        bridge.position.set(0, 26, -24);
        group.add(bridge);
        disposables.push(bridge.geometry);
      } else if (dIdx === 3) {
        // 04 Chronicle Spire: Golden megaspire with ascending rings
        const spire = new THREE.Mesh(new THREE.ConeGeometry(4.2, 46, 6), sculptureMat);
        spire.position.set(-16, 23, -10);
        group.add(spire);
        disposables.push(spire.geometry);
        [12, 22, 32].forEach((ry, rIdx) => {
          const halo = new THREE.Mesh(new THREE.TorusGeometry(6 + rIdx * 2.2, 0.18, 12, 48), edgeMat);
          halo.rotation.x = Math.PI / 2;
          halo.position.set(-16, ry, -10);
          group.add(halo);
          animatedSculptures.push({
            obj: halo,
            rotY: 0.2 * (rIdx % 2 === 0 ? 1 : -1),
            rotX: 0.04,
            bobAmp: 0.8,
            bobSpeed: 1.2,
            baseY: ry,
            phase: rIdx
          });
          disposables.push(halo.geometry);
        });
      } else if (dIdx === 4) {
        // 05 Arena Citadel: Twin obelisks & pulsing torus core
        [-17, 17].forEach((ox) => {
          const obelisk = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 3.4, 34, 4), bldgMat);
          obelisk.position.set(ox, 17, -6);
          group.add(obelisk);
          disposables.push(obelisk.geometry);
        });
        const core = new THREE.Mesh(new THREE.IcosahedronGeometry(6.5, 0), wireMat);
        core.position.set(0, 20, -24);
        group.add(core);
        animatedSculptures.push({ obj: core, rotY: 0.35, rotX: 0.25, bobAmp: 1.5, bobSpeed: 1.3, baseY: 20, phase: 0.2 });
        disposables.push(core.geometry);
      } else {
        // 06 Dawn Observatory: Radiant floating lanterns + sunrise halo
        const sunHalo = new THREE.Mesh(
          new THREE.RingGeometry(18, 28, 64),
          new THREE.MeshBasicMaterial({
            color: district.accentHex,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.22
          })
        );
        sunHalo.position.set(0, 16, -48);
        group.add(sunHalo);
        disposables.push(sunHalo.geometry, sunHalo.material as THREE.Material);

        const lanternGeo = new THREE.SphereGeometry(0.9, 14, 14);
        const lanternMat = new THREE.MeshBasicMaterial({
          color: district.secondaryHex,
          transparent: true,
          opacity: 0.85
        });
        disposables.push(lanternGeo, lanternMat);

        for (let l = 0; l < 18; l++) {
          const lantern = new THREE.Mesh(lanternGeo, lanternMat);
          const lx = (Math.random() - 0.5) * 60;
          const ly = 6 + Math.random() * 26;
          const lz = (Math.random() - 0.5) * 60 - 10;
          lantern.position.set(lx, ly, lz);
          group.add(lantern);
          lanternSpheres.push({
            mesh: lantern,
            speed: 0.4 + Math.random() * 0.7,
            baseY: ly,
            phase: Math.random() * Math.PI * 2
          });
        }
      }

      // City-border portal gate between districts (fly THROUGH as you scroll!)
      if (dIdx < CITY_DISTRICTS.length - 1) {
        const nextDistrict = CITY_DISTRICTS[dIdx + 1];
        const gateGeo = new THREE.TorusGeometry(20, 0.34, 8, 8);
        const gateMat = new THREE.MeshBasicMaterial({
          color: nextDistrict.accentHex,
          transparent: true,
          opacity: 0.52
        });
        const gate = new THREE.Mesh(gateGeo, gateMat);
        gate.position.set(0, 17, -50);
        group.add(gate);
        portalGates.push(gate);
        disposables.push(gateGeo, gateMat);
      }

      scene.add(group);
    });

    // Global atmospheric particle field (stars + floating data motes)
    const particleCount = 520;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 180;
      positions[i * 3 + 1] = Math.random() * 68 + 1;
      positions[i * 3 + 2] = 55 - Math.random() * 620;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: '#e8f1ff',
      size: 0.62,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);
    disposables.push(particleGeo, particleMat);

    // Moving light traffic streaks along central boulevard
    const trafficCount = 22;
    const trafficGeo = new THREE.BoxGeometry(0.18, 0.14, 7.5);
    const trafficMeshes: Array<{ mesh: THREE.Mesh; speed: number; dir: number }> = [];
    for (let i = 0; i < trafficCount; i++) {
      const dir = i % 2 === 0 ? -1 : 1;
      const laneX = (dir === -1 ? -3.2 : 3.2) + (Math.random() - 0.5) * 1.4;
      const tMat = new THREE.MeshBasicMaterial({
        color: dir === -1 ? '#7ee8ff' : '#ffb87a',
        transparent: true,
        opacity: 0.78
      });
      const mesh = new THREE.Mesh(trafficGeo, tMat);
      mesh.position.set(laneX, 0.35 + (i % 3) * 0.12, 40 - Math.random() * 600);
      scene.add(mesh);
      trafficMeshes.push({ mesh, speed: 32 + Math.random() * 26, dir });
      disposables.push(tMat);
    }
    disposables.push(trafficGeo);

    // Interactive state
    let scrollTarget = 0;
    let scrollCurrent = 0;
    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };
    let warpBoost = 0;
    let dimensionWarp = 0;
    let lastDistrictIdx = -1;

    const tempSky = new THREE.Color();
    const tempAccent = new THREE.Color();
    const whiteColor = new THREE.Color('#ffffff');
    const currentSky = new THREE.Color(CITY_DISTRICTS[0].skyHex);
    const currentAccent = new THREE.Color(CITY_DISTRICTS[0].accentHex);

    // Cache maxScroll so scroll events never force synchronous layout thrashing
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
      // Trigger subtle interactive warp pulse when clicking open space
      if ((e.target as HTMLElement)?.closest('button, a, input, select, [role="button"]')) return;
      warpBoost = 1;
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

    // Precompute district colors
    const districtSkyColors = CITY_DISTRICTS.map((d) => new THREE.Color(d.skyHex));
    const districtAccentColors = CITY_DISTRICTS.map((d) => new THREE.Color(d.accentHex));

    let animFrame = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animFrame = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      // Smooth damped interpolation (snaps rapidly during a dimensional warp jump)
      const scrollLerp = dimensionWarp > 0.15 ? 9.5 : 4.5;
      scrollCurrent += (scrollTarget - scrollCurrent) * Math.min(1, dt * scrollLerp);
      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * Math.min(1, dt * 4.0);
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * Math.min(1, dt * 4.0);
      warpBoost *= Math.pow(0.08, dt);
      dimensionWarp *= Math.pow(0.045, dt);

      // Move camera along 3D city spline + interactive mouse look offsets
      const camPos = cameraPath.getPointAt(scrollCurrent);
      const lookPos = lookAtPath.getPointAt(scrollCurrent);

      // Subtle barrel roll tilt during dimensional portal jump
      const warpRoll = Math.sin(elapsed * 8) * dimensionWarp * 0.045;

      camera.position.set(
        camPos.x + pointerCurrent.x * 4.2,
        camPos.y - pointerCurrent.y * 2.2,
        camPos.z
      );
      camera.lookAt(
        lookPos.x + pointerCurrent.x * 6.5,
        lookPos.y - pointerCurrent.y * 3.0,
        lookPos.z
      );
      if (Math.abs(warpRoll) > 0.0005) {
        camera.rotation.z += warpRoll;
      }

      // Dramatic dynamic FOV rush on dimensional jump & click pulse
      const targetFov = 56 + warpBoost * 7.5 + dimensionWarp * 24;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov += (targetFov - camera.fov) * 0.16;
        camera.updateProjectionMatrix();
      }

      // Blend sky, fog, and accent lighting smoothly between cities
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

      accentLight.color.copy(currentAccent);
      accentLight.position.set(camera.position.x, camera.position.y + 8, camera.position.z - 22);
      accentLight.intensity = 2.6 + warpBoost * 2.4 + dimensionWarp * 3.8;

      particleMat.color.copy(currentAccent).lerp(whiteColor, 0.45);

      // Notify app & sync CSS variables when crossing into a new city
      const nearestIdx = Math.round(scaled);
      if (nearestIdx !== lastDistrictIdx) {
        lastDistrictIdx = nearestIdx;
        const active = CITY_DISTRICTS[nearestIdx];
        document.documentElement.style.setProperty('--city-accent', active.accentHex);
        document.documentElement.style.setProperty('--city-secondary', active.secondaryHex);
        document.documentElement.style.setProperty('--city-sky', active.skyHex);
        onActiveDistrictChange?.(active.id);
      }

      // Animate sculptures
      for (const s of animatedSculptures) {
        s.obj.rotation.y += s.rotY * dt * (1 + warpBoost * 2.5);
        s.obj.rotation.x += s.rotX * dt * (1 + warpBoost * 2.0);
        s.obj.position.y = s.baseY + Math.sin(elapsed * s.bobSpeed + s.phase) * s.bobAmp;
      }

      // Gently rotate city border portal rings
      for (let i = 0; i < portalGates.length; i++) {
        portalGates[i].rotation.z = elapsed * (i % 2 === 0 ? 0.14 : -0.14);
      }

      // Floating warm lanterns in Dawn Observatory
      for (const l of lanternSpheres) {
        l.mesh.position.y = l.baseY + Math.sin(elapsed * l.speed + l.phase) * 2.2;
      }

      // Flowing traffic light streaks
      for (const t of trafficMeshes) {
        t.mesh.position.z += t.dir * t.speed * dt * (1 + warpBoost * 1.8 + dimensionWarp * 4.2);
        if (t.dir === -1 && t.mesh.position.z < -560) t.mesh.position.z = 55;
        if (t.dir === 1 && t.mesh.position.z > 55) t.mesh.position.z = -560;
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
            'radial-gradient(ellipse at 50% 25%, rgba(126,232,255,0.12), transparent 55%), linear-gradient(180deg, #070b16 0%, #05151a 40%, #130921 75%, #1a0f1f 100%)'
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
      {/* Soft vignette to keep frosted glass UI razor legible */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, rgba(5, 8, 16, 0.08) 0%, rgba(5, 8, 16, 0.56) 100%)'
        }}
      />
    </div>
  );
};
