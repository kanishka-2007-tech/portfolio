import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Certification } from '../types';

export const SHOP_THEMES = [
  {
    shopName: 'Flourish & Blotts',
    trimPaint: '#1f3b3a', // deep hunter green from reference
    wallStyle: 'plaster' as const,
    trimColor: '#c9a461',
    accentColor: '#ffbe63',
    roofColor: '#394048'
  },
  {
    shopName: 'Ollivanders',
    trimPaint: '#4c2838', // dusty plum-burgundy from reference
    wallStyle: 'brick' as const,
    trimColor: '#d9b578',
    accentColor: '#ffd085',
    roofColor: '#343b42'
  },
  {
    shopName: "Potage's Cauldrons",
    trimPaint: '#1e3e4a', // muted Victorian slate teal from reference
    wallStyle: 'plaster' as const,
    trimColor: '#d2b47c',
    accentColor: '#ffc870',
    roofColor: '#3b4147'
  },
  {
    shopName: "Wiseacre's Curios",
    trimPaint: '#3d2536', // aged wine-plum
    wallStyle: 'brick' as const,
    trimColor: '#cfa86b',
    accentColor: '#ffbf69',
    roofColor: '#31373d'
  },
  {
    shopName: 'Scribbulus Ink',
    trimPaint: '#253d34', // Victorian bottle green
    wallStyle: 'plaster' as const,
    trimColor: '#d6b274',
    accentColor: '#ffd280',
    roofColor: '#363c42'
  }
];

interface DiagonAlley3DProps {
  certifications: Certification[];
  onSelectCert: (cert: Certification, shopIndex: number) => void;
  onActiveShopChange?: (shopIndex: number) => void;
  onHoverShopChange?: (shopIndex: number | null) => void;
}

/** Realistic wet Victorian cobblestone street texture */
function createWetCobbleTexture(): { map: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  const rc = document.createElement('canvas');
  rc.width = 512;
  rc.height = 512;
  const rctx = rc.getContext('2d')!;

  ctx.fillStyle = '#252423';
  ctx.fillRect(0, 0, 512, 512);
  rctx.fillStyle = '#909090';
  rctx.fillRect(0, 0, 512, 512);

  const rows = 14;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 9;
    const colW = 512 / cols;
    const off = r % 2 === 0 ? 0 : colW * 0.5;
    for (let col = -1; col <= cols; col++) {
      const base = 58 + Math.floor(Math.random() * 44);
      const warm = Math.floor(Math.random() * 16) - 4;
      const x = col * colW + off + 3;
      const y = r * rowH + 3;
      const w = colW - 6;
      const h = rowH - 6;

      ctx.fillStyle = `rgb(${base + warm}, ${base + Math.floor(warm * 0.4)}, ${base - 4})`;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 5);
      ctx.fill();

      // Damp sheen highlights on top of individual cobbles
      const g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, 'rgba(255, 240, 215, 0.16)');
      g.addColorStop(0.5, 'rgba(255, 240, 215, 0.02)');
      g.addColorStop(1, 'rgba(10, 10, 12, 0.25)');
      ctx.fillStyle = g;
      ctx.fill();

      // Varying puddle roughness for realistic damp reflections
      const puddle = Math.random() > 0.62 ? 42 : 95 + Math.floor(Math.random() * 75);
      rctx.fillStyle = `rgb(${puddle},${puddle},${puddle})`;
      rctx.beginPath();
      rctx.roundRect(x, y, w, h, 5);
      rctx.fill();
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 28);
  map.anisotropy = 4;

  const roughnessMap = new THREE.CanvasTexture(rc);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(3, 28);

  return { map, roughnessMap };
}

/** Aged Tudor cream-plaster with dark oak half-timber beams */
function createTimberPlasterTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Weathered warm taupe-cream plaster
  ctx.fillStyle = '#9c907f';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle grime & mottling patches
  for (let i = 0; i < 420; i++) {
    const shade = 120 + Math.floor(Math.random() * 62);
    ctx.fillStyle = `rgba(${shade}, ${shade - 10}, ${shade - 24}, 0.14)`;
    ctx.beginPath();
    ctx.arc(Math.random() * 512, Math.random() * 512, 8 + Math.random() * 34, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dark weathered oak half-timbering beams
  ctx.fillStyle = '#2d241e';
  const beam = 20;
  // Borders & studs
  ctx.fillRect(0, 0, 512, beam);
  ctx.fillRect(0, 246, 512, beam);
  ctx.fillRect(0, 512 - beam, 512, beam);
  [0, 124, 248, 372, 492].forEach((bx) => ctx.fillRect(bx, 0, beam, 512));

  // Diagonal Tudor bracing
  ctx.strokeStyle = '#2d241e';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(10, 246);
  ctx.lineTo(132, 10);
  ctx.moveTo(382, 10);
  ctx.lineTo(500, 246);
  ctx.moveTo(10, 266);
  ctx.lineTo(132, 502);
  ctx.moveTo(382, 502);
  ctx.lineTo(500, 266);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

/** Weathered Victorian dusty brown-red brick masonry */
function createBrickTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#5d554c'; // mortar
  ctx.fillRect(0, 0, 512, 512);

  const rows = 20;
  const rowH = 512 / rows;
  const cols = 8;
  const colW = 512 / cols;

  for (let r = 0; r < rows; r++) {
    const off = r % 2 === 0 ? 0 : colW * 0.5;
    for (let col = -1; col <= cols; col++) {
      const rr = 96 + Math.floor(Math.random() * 44);
      const gg = 72 + Math.floor(Math.random() * 30);
      const bb = 62 + Math.floor(Math.random() * 24);
      ctx.fillStyle = `rgb(${rr},${gg},${bb})`;
      ctx.fillRect(col * colW + off + 2, r * rowH + 2, colW - 4, rowH - 4);
    }
  }

  // Subtle vertical soot weathering near top
  const grime = ctx.createLinearGradient(0, 0, 0, 512);
  grime.addColorStop(0, 'rgba(20, 18, 16, 0.34)');
  grime.addColorStop(0.4, 'rgba(20, 18, 16, 0.04)');
  grime.addColorStop(1, 'rgba(20, 18, 16, 0.25)');
  ctx.fillStyle = grime;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

/** Cozy glowing multi-pane Victorian shop window with owls, cauldrons & books inside */
function createShopWindowTexture(accentHex: string, variant: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Warm interior candlelight backdrop
  const bg = ctx.createRadialGradient(256, 200, 18, 256, 260, 310);
  bg.addColorStop(0, '#fff2c9');
  bg.addColorStop(0.38, accentHex);
  bg.addColorStop(0.76, '#593618');
  bg.addColorStop(1, '#1d130b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  // Hanging brass lamp inside shop window
  ctx.strokeStyle = '#1f1710';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 115);
  ctx.stroke();
  const lampGlow = ctx.createRadialGradient(256, 128, 6, 256, 128, 68);
  lampGlow.addColorStop(0, '#ffffff');
  lampGlow.addColorStop(0.35, 'rgba(255, 224, 140, 0.9)');
  lampGlow.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = lampGlow;
  ctx.beginPath();
  ctx.arc(256, 128, 68, 0, Math.PI * 2);
  ctx.fill();

  // Display shelves with silhouettes (books, cauldrons, jars, birdcages)
  ctx.fillStyle = 'rgba(28, 17, 10, 0.72)';
  [280, 410].forEach((sy, sIdx) => {
    ctx.fillRect(0, sy, 512, 12);
    for (let x = 22; x < 480; x += 48) {
      if ((variant + sIdx + x) % 3 === 0) {
        // Cauldron / round potion bottle
        ctx.beginPath();
        ctx.arc(x + 18, sy - 24, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(x + 10, sy - 50, 16, 18);
      } else {
        // Stacked leather books
        const h = 44 + ((x * 5 + sy) % 42);
        ctx.fillRect(x, sy - h, 26, h);
      }
    }
  });

  // Curved owl cage silhouette in top-right pane
  if (variant % 2 === 1) {
    ctx.strokeStyle = 'rgba(38, 25, 14, 0.78)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(352, 148, 72, 122, [36, 36, 6, 6]);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(372, 152);
    ctx.lineTo(372, 270);
    ctx.moveTo(388, 148);
    ctx.lineTo(388, 270);
    ctx.moveTo(404, 152);
    ctx.lineTo(404, 270);
    ctx.stroke();
    // Little owl silhouette perched inside
    ctx.fillStyle = 'rgba(235, 224, 200, 0.7)';
    ctx.beginPath();
    ctx.ellipse(388, 226, 14, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(388, 198, 11, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ornate dark Victorian multi-pane mullions
  ctx.strokeStyle = '#1b1411';
  ctx.lineWidth = 14;
  ctx.strokeRect(4, 4, 504, 504);
  [128, 256, 384].forEach((gx) => {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, 512);
    ctx.stroke();
  });
  [136, 272, 408].forEach((gy) => {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(512, gy);
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

/** Crisp dark Victorian signboard with gold lettering for each certificate shop */
function createShopSignTexture(
  index: number,
  shopName: string,
  certTitle: string,
  issuer: string,
  goldHex: string
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 224;
  const ctx = c.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 0, 224);
  bg.addColorStop(0, '#2a2018');
  bg.addColorStop(1, '#17110c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 224);

  ctx.strokeStyle = goldHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 204);
  ctx.lineWidth = 2;
  ctx.strokeRect(22, 22, 468, 180);

  ctx.fillStyle = goldHex;
  ctx.font = 'bold 19px "Cinzel", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`SHOP 0${index + 1}  ·  ${shopName.toUpperCase()}`, 256, 56);
  ctx.fillRect(92, 70, 328, 2);

  ctx.fillStyle = '#fbf1d8';
  ctx.font = 'bold 26px Georgia, serif';
  const words = certTitle.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 420 && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  const shown = lines.slice(0, 2);
  if (lines.length > 2) shown[1] = `${shown[1].slice(0, Math.max(0, shown[1].length - 2))}…`;
  shown.forEach((l, li) => {
    ctx.fillText(l, 256, (shown.length === 1 ? 128 : 114) + li * 34);
  });

  ctx.fillStyle = '#d7c39d';
  ctx.font = 'italic 18px Georgia, serif';
  const shortIssuer = issuer.length > 42 ? `${issuer.slice(0, 40)}…` : issuer;
  ctx.fillText(shortIssuer, 256, 184);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

/** Moody overcast slate-blue sky dome texture matching the reference photo */
function createOvercastSkyTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, '#293746');
  grad.addColorStop(0.45, '#465869');
  grad.addColorStop(0.75, '#63717d');
  grad.addColorStop(1, '#3b3733');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 4, 128);
  return new THREE.CanvasTexture(c);
}

/** Soft translucent puff texture for animated chimney smoke */
function createSmokeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  g.addColorStop(0, 'rgba(215, 224, 232, 0.52)');
  g.addColorStop(0.5, 'rgba(175, 188, 198, 0.24)');
  g.addColorStop(1, 'rgba(150, 165, 175, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export const DiagonAlley3D: React.FC<DiagonAlley3DProps> = ({
  certifications,
  onSelectCert,
  onActiveShopChange,
  onHoverShopChange
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [fallback, setFallback] = useState(false);

  const onSelectRef = useRef(onSelectCert);
  onSelectRef.current = onSelectCert;
  const onActiveRef = useRef(onActiveShopChange);
  onActiveRef.current = onActiveShopChange;
  const onHoverRef = useRef(onHoverShopChange);
  onHoverRef.current = onHoverShopChange;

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
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const disposables: Array<{ dispose: () => void }> = [];

    const skyTex = createOvercastSkyTexture();
    scene.background = skyTex;
    scene.fog = new THREE.FogExp2('#4b5864', 0.0085);
    disposables.push(skyTex);

    const camera = new THREE.PerspectiveCamera(54, width / height, 0.5, 290);

    // Street geometry parameters
    const shopSpacing = 30;
    const firstShopZ = -18;
    const lastShopZ = firstShopZ - (certifications.length - 1) * shopSpacing;
    const alleyLength = Math.abs(lastShopZ) + 125;
    const alleyCenterZ = lastShopZ / 2 - 14;
    const roadCurveX = (z: number) => Math.sin(z * 0.02) * 2.8;

    // Smooth cinematic walk straight down the wet cobbled street, turning toward each shop
    const camPoints: THREE.Vector3[] = [new THREE.Vector3(roadCurveX(24), 5.6, 24)];
    const lookPoints: THREE.Vector3[] = [new THREE.Vector3(roadCurveX(-12), 6.2, -16)];

    certifications.forEach((_, idx) => {
      const side: -1 | 1 = idx % 2 === 0 ? -1 : 1;
      const sz = firstShopZ - idx * shopSpacing;
      const cx = roadCurveX(sz);
      camPoints.push(new THREE.Vector3(cx - side * 2.8, 5.5, sz + 18));
      lookPoints.push(new THREE.Vector3(cx + side * 6.2, 6.8, sz - 1));
    });

    const cameraPath = new THREE.CatmullRomCurve3(camPoints);
    const lookAtPath = new THREE.CatmullRomCurve3(lookPoints);

    // Cool overcast daylight from above contrasted with warm amber shopfront lanterns
    const ambient = new THREE.AmbientLight('#8f9dab', 0.72);
    const hemi = new THREE.HemisphereLight('#b6c8d8', '#3d3024', 0.95);
    const skyDir = new THREE.DirectionalLight('#d8e4f0', 0.85);
    skyDir.position.set(16, 48, 20);
    const lanternFollow = new THREE.PointLight('#ffc875', 3.0, 48, 1.45);
    scene.add(ambient, hemi, skyDir, lanternFollow);

    // Wet reflective Victorian cobblestone street
    const cobble = createWetCobbleTexture();
    disposables.push(cobble.map, cobble.roughnessMap);

    const roadGeo = new THREE.PlaneGeometry(36, alleyLength);
    const roadMat = new THREE.MeshStandardMaterial({
      color: '#a39d94',
      map: cobble.map,
      roughnessMap: cobble.roughnessMap,
      roughness: 0.72,
      metalness: 0.24
    });
    const road = new THREE.Mesh(roadGeo, roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0, alleyCenterZ);
    scene.add(road);
    disposables.push(roadGeo, roadMat);

    // Raised damp flagstone sidewalks hugging both shopfront curbs
    const curbGeo = new THREE.BoxGeometry(3.6, 0.32, alleyLength);
    const curbMat = new THREE.MeshStandardMaterial({ color: '#615c55', roughness: 0.76, metalness: 0.14 });
    [-8.6, 8.6].forEach((sx) => {
      const curb = new THREE.Mesh(curbGeo, curbMat);
      curb.position.set(sx, 0.16, alleyCenterZ);
      scene.add(curb);
    });
    disposables.push(curbGeo, curbMat);

    // Shared authentic Victorian textures
    const plasterTex = createTimberPlasterTexture();
    const brickTex = createBrickTexture();
    const smokeTex = createSmokeTexture();
    disposables.push(plasterTex, brickTex, smokeTex);

    const plasterWallMat = new THREE.MeshStandardMaterial({
      map: plasterTex,
      roughness: 0.88,
      metalness: 0.05
    });
    const brickWallMat = new THREE.MeshStandardMaterial({
      map: brickTex,
      roughness: 0.9,
      metalness: 0.04
    });
    const slateRoofMat = new THREE.MeshStandardMaterial({
      color: '#3c434a',
      roughness: 0.76,
      metalness: 0.16
    });
    const ironMat = new THREE.MeshStandardMaterial({
      color: '#1b1d20',
      metalness: 0.82,
      roughness: 0.35
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#b8944a',
      metalness: 0.78,
      roughness: 0.28
    });
    const broomWoodMat = new THREE.MeshStandardMaterial({ color: '#5b3b22', roughness: 0.8 });
    const broomBristleMat = new THREE.MeshStandardMaterial({ color: '#7d5b34', roughness: 0.94 });
    disposables.push(plasterWallMat, brickWallMat, slateRoofMat, ironMat, brassMat, broomWoodMat, broomBristleMat);

    // Distant timber-framed closing gable building framing the end of the alley (like the photo!)
    const endGroup = new THREE.Group();
    endGroup.position.set(roadCurveX(lastShopZ - 36), 0, lastShopZ - 36);
    const endBody = new THREE.Mesh(new THREE.BoxGeometry(22, 26, 12), plasterWallMat);
    endBody.position.y = 13;
    const endRoof = new THREE.Mesh(new THREE.ConeGeometry(16, 12, 4), slateRoofMat);
    endRoof.position.y = 32;
    endRoof.rotation.y = Math.PI / 4;
    const endWin = new THREE.Mesh(
      new THREE.PlaneGeometry(6.5, 7.5),
      new THREE.MeshBasicMaterial({ color: '#ffd385' })
    );
    endWin.position.set(0, 10.5, 6.2);
    endGroup.add(endBody, endRoof, endWin);
    scene.add(endGroup);
    disposables.push(endBody.geometry, endRoof.geometry, endWin.geometry, endWin.material as THREE.Material);

    // Shared building primitives
    const sharedBox = new THREE.BoxGeometry(1, 1, 1);
    const sharedRoof = new THREE.ConeGeometry(8.2, 9.2, 4);
    const sharedChimney = new THREE.BoxGeometry(1.6, 5.2, 1.6);
    const sharedBay = new THREE.CylinderGeometry(3.4, 3.4, 5.8, 12, 1, false, -Math.PI * 0.5, Math.PI);
    const sharedLanternGlass = new THREE.CylinderGeometry(0.68, 0.42, 1.15, 4);
    const sharedBracket = new THREE.BoxGeometry(3.2, 0.16, 0.16);
    disposables.push(sharedBox, sharedRoof, sharedChimney, sharedBay, sharedLanternGlass, sharedBracket);

    interface ShopObj {
      index: number;
      cert: Certification;
      signPivot: THREE.Group;
      lanternPivot: THREE.Group;
      glowLight: THREE.PointLight;
    }

    const shops: ShopObj[] = [];
    const hitTargets: THREE.Object3D[] = [];
    const smokePuffs: Array<{ sprite: THREE.Sprite; baseX: number; baseY: number; baseZ: number; phase: number; speed: number }> = [];

    const smokeMat = new THREE.SpriteMaterial({
      map: smokeTex,
      transparent: true,
      opacity: 0.42,
      depthWrite: false
    });
    disposables.push(smokeMat);

    certifications.forEach((cert, idx) => {
      const theme = SHOP_THEMES[idx % SHOP_THEMES.length];
      const side: -1 | 1 = idx % 2 === 0 ? -1 : 1;
      const z = firstShopZ - idx * shopSpacing;
      const cx = roadCurveX(z);
      const shopX = cx + side * 12.2;

      const shopGroup = new THREE.Group();
      shopGroup.position.set(shopX, 0, z);
      shopGroup.rotation.y = side === -1 ? Math.PI / 2 - 0.12 : -Math.PI / 2 + 0.12;
      // Gentle historic tilt
      shopGroup.rotation.z = side * 0.018;

      const paintMat = new THREE.MeshStandardMaterial({
        color: theme.trimPaint,
        roughness: 0.72,
        metalness: 0.12
      });
      const winTex = createShopWindowTexture(theme.accentColor, idx);
      const winMat = new THREE.MeshBasicMaterial({ map: winTex });
      const signTex = createShopSignTexture(idx, theme.shopName, cert.title, cert.issuer, theme.trimColor);
      const signMat = new THREE.MeshBasicMaterial({ map: signTex });
      const lanternGlassMat = new THREE.MeshBasicMaterial({ color: '#ffdf9e' });
      disposables.push(paintMat, winTex, winMat, signTex, signMat, lanternGlassMat);

      // Lower painted Victorian storefront base
      const lower = new THREE.Mesh(sharedBox, paintMat);
      lower.scale.set(12.2, 8.6, 8.6);
      lower.position.set(0, 4.3, 0);
      shopGroup.add(lower);

      // Overhanging half-timber plaster OR weathered brick upper stories
      const upper = new THREE.Mesh(sharedBox, theme.wallStyle === 'plaster' ? plasterWallMat : brickWallMat);
      upper.scale.set(13.0, 12.8, 9.5);
      upper.position.set(0, 14.8, 0.45);
      shopGroup.add(upper);

      // Ornate carved wooden cornice fascia above ground shopfront
      const cornice = new THREE.Mesh(sharedBox, paintMat);
      cornice.scale.set(13.2, 1.05, 10.1);
      cornice.position.set(0, 8.85, 0.65);
      shopGroup.add(cornice);

      const goldLip = new THREE.Mesh(sharedBox, brassMat);
      goldLip.scale.set(13.3, 0.16, 10.2);
      goldLip.position.set(0, 9.36, 0.72);
      shopGroup.add(goldLip);

      // Slate pitched gable roof + tall weathered brick chimney
      const roof = new THREE.Mesh(sharedRoof, slateRoofMat);
      roof.position.set(0, 25.4, 0.4);
      roof.rotation.y = Math.PI / 4;
      roof.scale.set(1.24, 1, 1.05);
      shopGroup.add(roof);

      const chimney = new THREE.Mesh(sharedChimney, brickWallMat);
      chimney.position.set(3.4, 27.6, -1.1);
      shopGroup.add(chimney);

      // Animated soft smoke plumes drifting up from each chimney!
      for (let p = 0; p < 3; p++) {
        const sp = new THREE.Sprite(smokeMat);
        sp.scale.set(4.5, 4.5, 1);
        const sx = shopX + (side === -1 ? -1 : 1) * 0.5;
        const sy = 30.8 + p * 3.4;
        const sz = z - 1.2;
        sp.position.set(sx, sy, sz);
        scene.add(sp);
        smokePuffs.push({ sprite: sp, baseX: sx, baseY: 30.5, baseZ: sz, phase: idx * 1.3 + p * 2.1, speed: 0.45 + p * 0.12 });
      }

      // Authentic curved Victorian bowed bay shopfront window glowing warm golden!
      const bayGlass = new THREE.Mesh(sharedBay, winMat);
      bayGlass.position.set(-2.1, 4.2, 4.0);
      shopGroup.add(bayGlass);

      // Dark wood base plinth beneath curved bay window
      const bayBase = new THREE.Mesh(sharedBay, paintMat);
      bayBase.scale.set(1.04, 0.28, 1.04);
      bayBase.position.set(-2.1, 0.9, 4.0);
      shopGroup.add(bayBase);

      // Recessed upper mullion windows
      [-2.8, 2.8].forEach((ux) => {
        const uwGeo = new THREE.BoxGeometry(3.2, 4.1, 0.45);
        const uw = new THREE.Mesh(uwGeo, winMat);
        uw.position.set(ux, 14.5, 5.22);
        shopGroup.add(uw);
        disposables.push(uwGeo);
      });

      // Victorian paneled shop door
      const doorGeo = new THREE.BoxGeometry(2.7, 5.8, 0.45);
      const door = new THREE.Mesh(doorGeo, paintMat);
      door.position.set(3.5, 2.9, 4.35);
      shopGroup.add(door);
      disposables.push(doorGeo);

      // Decorative broomstick rack or stacked brass cauldron neatly tucked beside the doorway
      if (idx % 2 === 0) {
        const rackBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 0.2, 10), brassMat);
        rackBase.position.set(1.75, 0.18, 5.1);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.8, 6), brassMat);
        pole.position.set(1.75, 2.1, 5.1);
        const broomStick = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.3, 5), broomWoodMat);
        broomStick.position.set(1.5, 1.85, 5.25);
        broomStick.rotation.z = 0.18;
        const bristles = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.95, 7), broomBristleMat);
        bristles.position.set(1.22, 0.65, 5.25);
        bristles.rotation.z = 0.18;
        shopGroup.add(rackBase, pole, broomStick, bristles);
        disposables.push(rackBase.geometry, pole.geometry, broomStick.geometry, bristles.geometry);
      } else {
        const cauldron = new THREE.Mesh(new THREE.SphereGeometry(0.75, 10, 8), ironMat);
        cauldron.position.set(1.6, 0.72, 5.2);
        cauldron.scale.set(1, 0.85, 1);
        const cage = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.6, 8, 1, true), brassMat);
        cage.position.set(4.9, 5.6, 5.1);
        shopGroup.add(cauldron, cage);
        disposables.push(cauldron.geometry, cage.geometry);
      }

      // Ornate wrought-iron scroll bracket suspending warm trapezoidal street lantern
      const lanternBracket = new THREE.Mesh(sharedBracket, ironMat);
      lanternBracket.position.set(3.2, 9.8, 6.1);
      lanternBracket.rotation.y = Math.PI / 2;
      shopGroup.add(lanternBracket);

      const lanternPivot = new THREE.Group();
      lanternPivot.position.set(3.2, 9.7, 7.45);
      const lanternGlass = new THREE.Mesh(sharedLanternGlass, lanternGlassMat);
      lanternGlass.position.y = -0.95;
      const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.82, 0.45, 4), ironMat);
      lanternCap.position.y = -0.25;
      lanternCap.rotation.y = Math.PI / 4;
      lanternPivot.add(lanternGlass, lanternCap);
      shopGroup.add(lanternPivot);
      disposables.push(lanternCap.geometry);

      // Clear, crisp projecting hanging certificate signboard (positioned above awning/door, facing visitor!)
      const signBracket = new THREE.Mesh(sharedBracket, ironMat);
      signBracket.position.set(-0.6, 12.2, 6.3);
      signBracket.rotation.y = Math.PI / 2;
      shopGroup.add(signBracket);

      const signPivot = new THREE.Group();
      signPivot.position.set(-0.6, 12.05, 7.75);
      const signBoardGeo = new THREE.BoxGeometry(7.6, 3.3, 0.28);
      const signBoard = new THREE.Mesh(signBoardGeo, [
        ironMat,
        ironMat,
        ironMat,
        ironMat,
        signMat,
        signMat
      ]);
      signBoard.rotation.y = side === -1 ? -Math.PI / 2 + 0.14 : Math.PI / 2 - 0.14;
      signBoard.position.y = -1.9;
      signPivot.add(signBoard);
      shopGroup.add(signPivot);
      disposables.push(signBoardGeo);

      // Warm cozy amber light spilling from lantern & curved bay window onto damp cobblestones
      const glowLight = new THREE.PointLight(theme.accentColor, 4.6, 30, 1.45);
      glowLight.position.set(0, 6.2, 7.8);
      shopGroup.add(glowLight);

      // Make entire shopfront + window + hanging sign clickable for that certificate!
      const hitMeshes = [lower, upper, bayGlass, door, signBoard, lanternGlass];
      hitMeshes.forEach((m) => {
        m.userData.shopIndex = idx;
        hitTargets.push(m);
      });

      scene.add(shopGroup);
      shops.push({ index: idx, cert, signPivot, lanternPivot, glowLight });

      // Neighboring authentic Victorian filler building opposite each shop so the street feels dense
      const fillerX = cx - side * 13.8;
      const fillerGroup = new THREE.Group();
      fillerGroup.position.set(fillerX, 0, z - 12);
      fillerGroup.rotation.z = -side * 0.022;
      const fillerLower = new THREE.Mesh(sharedBox, paintMat);
      fillerLower.scale.set(9.8, 7.8, 12.8);
      fillerLower.position.y = 3.9;
      const fillerUpper = new THREE.Mesh(sharedBox, idx % 2 === 0 ? brickWallMat : plasterWallMat);
      fillerUpper.scale.set(10.6, 13.2, 13.6);
      fillerUpper.position.y = 14.2;
      const fillerRoof = new THREE.Mesh(sharedRoof, slateRoofMat);
      fillerRoof.position.y = 25.0;
      fillerRoof.rotation.y = Math.PI / 4;
      fillerRoof.scale.set(0.95, 0.9, 1.25);
      const fillerWin = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 4.4), winMat);
      fillerWin.position.set(side * 4.95, 4.2, 0);
      fillerWin.rotation.y = side === -1 ? -Math.PI / 2 : Math.PI / 2;
      fillerGroup.add(fillerLower, fillerUpper, fillerRoof, fillerWin);
      scene.add(fillerGroup);
      disposables.push(fillerWin.geometry);
    });

    // Subtle atmospheric drizzle mist & soft warm golden dust motes drifting under the lanterns
    const moteCount = 240;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      const z = 26 - Math.random() * (alleyLength - 10);
      motePos[i * 3] = roadCurveX(z) + (Math.random() - 0.5) * 20;
      motePos[i * 3 + 1] = 1.2 + Math.random() * 19;
      motePos[i * 3 + 2] = z;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      color: '#ffdf9c',
      size: 0.28,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);
    disposables.push(moteGeo, moteMat);

    // Raycasting & smooth bidirectional scroll camera
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(-2, -2);
    const pointerTarget = { x: 0, y: 0 };
    const pointerSmooth = { x: 0, y: 0 };
    let hoveredShopIdx: number | null = null;
    let activeShopIdx = -1;

    let scrollTarget = 0;
    let scrollCurrent = 0;
    let maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

    const recomputeMaxScroll = () => {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };
    const updateScroll = () => {
      scrollTarget = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
    };
    updateScroll();

    const resizeObserver = new ResizeObserver(() => {
      recomputeMaxScroll();
      updateScroll();
    });
    resizeObserver.observe(document.documentElement);

    const onPointerMove = (e: PointerEvent) => {
      pointerNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
      pointerTarget.x = pointerNdc.x;
      pointerTarget.y = -pointerNdc.y;

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitTargets, false);
      const newHover = hits.length > 0 ? (hits[0].object.userData.shopIndex as number) : null;
      if (newHover !== hoveredShopIdx) {
        hoveredShopIdx = newHover;
        onHoverRef.current?.(newHover);
      }
    };

    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement)?.closest('button, a, [data-ui-overlay]')) return;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitTargets, false);
      if (hits.length > 0) {
        const shopIdx = hits[0].object.userData.shopIndex as number;
        const shop = shops[shopIdx];
        if (shop) onSelectRef.current(shop.cert, shopIdx);
      }
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      recomputeMaxScroll();
      updateScroll();
    };

    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('click', onClick);
    window.addEventListener('resize', onResize);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      scrollCurrent += (scrollTarget - scrollCurrent) * Math.min(1, dt * 4.8);
      pointerSmooth.x += (pointerTarget.x - pointerSmooth.x) * Math.min(1, dt * 4.0);
      pointerSmooth.y += (pointerTarget.y - pointerSmooth.y) * Math.min(1, dt * 4.0);

      const camPos = cameraPath.getPointAt(scrollCurrent);
      const lookPos = lookAtPath.getPointAt(scrollCurrent);

      camera.position.set(
        camPos.x + pointerSmooth.x * 2.1,
        camPos.y - pointerSmooth.y * 0.9,
        camPos.z
      );
      camera.lookAt(
        lookPos.x + pointerSmooth.x * 3.4,
        lookPos.y - pointerSmooth.y * 1.4,
        lookPos.z
      );

      lanternFollow.position.set(camera.position.x, camera.position.y + 1.2, camera.position.z - 8);

      const nearestShop = Math.min(
        shops.length - 1,
        Math.max(0, Math.round(scrollCurrent * (shops.length - 1)))
      );
      if (nearestShop !== activeShopIdx) {
        activeShopIdx = nearestShop;
        onActiveRef.current?.(nearestShop);
        const activeTheme = SHOP_THEMES[nearestShop % SHOP_THEMES.length];
        document.documentElement.style.setProperty('--city-accent', activeTheme.accentColor);
      }

      // Gently sway iron hanging lanterns, signboards & flicker warm amber candlelight
      for (let i = 0; i < shops.length; i++) {
        const s = shops[i];
        const isHovered = hoveredShopIdx === i;
        const isCurrent = activeShopIdx === i;
        s.signPivot.rotation.z = Math.sin(elapsed * (isHovered ? 3.8 : 1.5) + i) * (isHovered ? 0.1 : 0.032);
        s.lanternPivot.rotation.z = Math.sin(elapsed * 1.9 + i * 1.4) * 0.06;
        const flicker = Math.sin(elapsed * 7.5 + i * 2.1) * 0.25;
        const targetInt = (isHovered ? 7.8 : isCurrent ? 5.6 : 3.8) + flicker;
        s.glowLight.intensity += (targetInt - s.glowLight.intensity) * 0.12;
      }

      // Softly curl chimney smoke upward into the overcast slate sky
      for (let i = 0; i < smokePuffs.length; i++) {
        const sp = smokePuffs[i];
        const cycle = ((elapsed * sp.speed + sp.phase) % 6) / 6;
        sp.sprite.position.set(
          sp.baseX + Math.sin(cycle * 5 + sp.phase) * 1.4 + cycle * 2.6,
          sp.baseY + cycle * 14,
          sp.baseZ
        );
        const scale = 3.2 + cycle * 5.8;
        sp.sprite.scale.set(scale, scale, 1);
      }

      motes.position.y = Math.sin(elapsed * 0.4) * 0.45;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [certifications]);

  if (fallback) {
    return (
      <div className="fixed inset-0 z-0">
        <img src="/diagon-alley-bg.jpg" alt="" className="w-full h-full object-cover" />
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden"
      style={{ contain: 'strict', transform: 'translateZ(0)' }}
      aria-hidden="true"
    >
      <div ref={containerRef} className="w-full h-full" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(12, 14, 18, 0.48) 100%)'
        }}
      />
    </div>
  );
};
