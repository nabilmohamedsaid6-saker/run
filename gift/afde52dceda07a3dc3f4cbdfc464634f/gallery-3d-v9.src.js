import {
  AdditiveBlending,
  AmbientLight,
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  FogExp2,
  Float32BufferAttribute,
  InstancedMesh,
  LinearFilter,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Points,
  PointsMaterial,
  RepeatWrapping,
  Scene,
  SpotLight,
  Sprite,
  SpriteMaterial,
  SphereGeometry,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
  Vector3,
  WebGLRenderer
} from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

const DIGITS = '٠١٢٣٤٥٦٧٨٩';
const UP = new Vector3(0, 1, 0);

export async function mountGallery3D({ experience, gallery, canvas, counter, walkButton, hints }) {
  if (!experience || !gallery || !canvas || !counter || !walkButton || !hints) return null;
  const frames = Array.from(gallery.querySelectorAll('.gallery__frame'));
  if (frames.length !== 5 || matchMedia('(prefers-reduced-motion: reduce)').matches) return null;

  const records = frames.map((frame, index) => {
    const image = frame.querySelector('img');
    const caption = frame.querySelector('figcaption');
    const sourceWidth = Number(image.getAttribute('width')) || 1200;
    const sourceHeight = Number(image.getAttribute('height')) || 900;
    const aspect = sourceWidth / sourceHeight;
    let photoWidth = 2.12;
    let photoHeight = photoWidth / aspect;
    if (photoHeight > 2.5) {
      photoHeight = 2.5;
      photoWidth = photoHeight * aspect;
    }
    return {
      index,
      src: image.getAttribute('src'),
      alt: image.alt,
      caption: caption ? caption.textContent.trim() : '',
      side: index % 2 === 0 ? 1 : -1,
      z: -3.2 - index * 5.4,
      photoWidth,
      photoHeight
    };
  });

  const deviceMemory = Number(navigator.deviceMemory || 0);
  const cpuCores = Number(navigator.hardwareConcurrency || 0);
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  const highEnd = deviceMemory >= 6 && cpuCores >= 6 && !saveData;
  let renderer;
  try {
    renderer = new WebGLRenderer({
      canvas,
      alpha: false,
      antialias: window.innerWidth >= 700 || highEnd,
      powerPreference: 'high-performance',
      failIfMajorPerformanceCaveat: true
    });
  } catch (_error) {
    return null;
  }

  const scene = new Scene();
  scene.background = new Color(0x74324e);
  scene.fog = new FogExp2(0xb95868, 0.028);
  const camera = new PerspectiveCamera(61, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 90);
  camera.position.set(0.35, 1.62, 0.2);
  camera.up.copy(UP);

  let pixelRatio = Math.min(window.devicePixelRatio || 1, highEnd ? 1.65 : 1.25);
  renderer.setPixelRatio(pixelRatio);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  function gradientWallGeometry(topHex, middleHex, bottomHex) {
    const geometry = new PlaneGeometry(roomLength, roomHeight, 1, 12);
    const positions = geometry.getAttribute('position');
    const colors = new Float32Array(positions.count * 3);
    const top = new Color(topHex);
    const middle = new Color(middleHex);
    const bottom = new Color(bottomHex);
    const color = new Color();
    for (let i = 0; i < positions.count; i += 1) {
      const height = (positions.getY(i) + roomHeight / 2) / roomHeight;
      if (height < 0.52) color.copy(bottom).lerp(middle, height / 0.52);
      else color.copy(middle).lerp(top, (height - 0.52) / 0.48);
      color.toArray(colors, i * 3);
    }
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
    return geometry;
  }

  const wallBumpCanvas = document.createElement('canvas');
  wallBumpCanvas.width = 64;
  wallBumpCanvas.height = 64;
  const wallBumpContext = wallBumpCanvas.getContext('2d');
  const wallBumpData = wallBumpContext.createImageData(64, 64);
  for (let y = 0; y < 64; y += 1) {
    for (let x = 0; x < 64; x += 1) {
      const value = 125 + ((x * 17 + y * 29 + x * y * 3) % 8);
      const offset = (y * 64 + x) * 4;
      wallBumpData.data[offset] = value;
      wallBumpData.data[offset + 1] = value;
      wallBumpData.data[offset + 2] = value;
      wallBumpData.data[offset + 3] = 255;
    }
  }
  wallBumpContext.putImageData(wallBumpData, 0, 0);
  const wallBumpTexture = new CanvasTexture(wallBumpCanvas);
  wallBumpTexture.wrapS = RepeatWrapping;
  wallBumpTexture.wrapT = RepeatWrapping;
  wallBumpTexture.repeat.set(24, 4);
  const wallMatRight = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, vertexColors: true, bumpMap: wallBumpTexture, bumpScale: 0.025 });
  const wallMatLeft = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, vertexColors: true, bumpMap: wallBumpTexture, bumpScale: 0.025 });
  const ceilingMat = new MeshStandardMaterial({ color: 0x874257, roughness: 0.78, emissive: 0x351225, emissiveIntensity: 0.24 });
  const floorMat = new MeshPhysicalMaterial({ color: 0xd47b6a, roughness: 0.36, metalness: 0.11, clearcoat: 0.24, clearcoatRoughness: 0.34, emissive: 0x251016, emissiveIntensity: 0.06 });
  const endWallMat = new MeshStandardMaterial({ color: 0x9e475f, roughness: 0.88 });
  const trimMat = new MeshStandardMaterial({ color: 0xf0c779, metalness: 0.7, roughness: 0.22 });
  const postMat = new MeshStandardMaterial({ color: 0xe7a966, metalness: 0.38, roughness: 0.34 });
  const goldMat = new MeshStandardMaterial({ color: 0xe5b763, metalness: 0.86, roughness: 0.2, emissive: 0x4b2c11, emissiveIntensity: 0.16 });
  const matMat = new MeshStandardMaterial({ color: 0xf4ddb6, roughness: 0.6, metalness: 0.06 });
  const placeholderMat = new MeshBasicMaterial({ color: 0xefd8be });
  const photoMaterials = [];
  const photoMeshes = [];
  const labelTextures = [];
  const labelMaterials = [];
  const labelMeshes = [];
  const photoPlanes = [];

  const roomLength = 34;
  const roomCenterZ = -14.5;
  const roomWidth = 8.2;
  const roomHeight = 6;
  const endWallZ = roomCenterZ - roomLength / 2;
  const endpointZ = endWallZ + 3.1;
  const cameraLimitZ = endWallZ + 2.3;

  const rightWall = new Mesh(gradientWallGeometry(0x672c50, 0xb95066, 0xc06d69), wallMatRight);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(roomWidth / 2, roomHeight / 2, roomCenterZ);
  scene.add(rightWall);

  const leftWall = new Mesh(gradientWallGeometry(0x552646, 0xa84473, 0xbd5e68), wallMatLeft);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-roomWidth / 2, roomHeight / 2, roomCenterZ);
  scene.add(leftWall);

  const floor = new Mesh(new PlaneGeometry(roomWidth, roomLength), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, roomCenterZ);
  scene.add(floor);

  const ceiling = new Mesh(new PlaneGeometry(roomWidth, roomLength), ceilingMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, roomHeight, roomCenterZ);
  scene.add(ceiling);

  const endWall = new Mesh(new PlaneGeometry(roomWidth, roomHeight), endWallMat);
  endWall.position.set(0, roomHeight / 2, endWallZ);
  scene.add(endWall);

  const railGeometry = new BoxGeometry(0.1, 0.14, roomLength);
  [-1, 1].forEach(side => {
    const lowerRail = new Mesh(railGeometry, trimMat);
    lowerRail.position.set(side * (roomWidth / 2 - 0.06), 0.15, roomCenterZ);
    scene.add(lowerRail);
    const upperRail = new Mesh(railGeometry, trimMat);
    upperRail.position.set(side * (roomWidth / 2 - 0.06), roomHeight - 0.15, roomCenterZ);
    scene.add(upperRail);
  });

  const postGeometry = new BoxGeometry(0.09, roomHeight - 0.15, 0.13);
  const postCountPerSide = Math.floor(roomLength / 5.35) + 1;
  const wallPosts = new InstancedMesh(postGeometry, postMat, postCountPerSide * 2);
  const postObject = new Object3D();
  let postIndex = 0;
  [-1, 1].forEach(side => {
    for (let i = 0; i < postCountPerSide; i += 1) {
      postObject.position.set(side * (roomWidth / 2 - 0.13), roomHeight / 2, 0.8 - i * 5.35);
      postObject.rotation.set(0, 0, 0);
      postObject.scale.set(1, 1, 1);
      postObject.updateMatrix();
      wallPosts.setMatrixAt(postIndex, postObject.matrix);
      postIndex += 1;
    }
  });
  wallPosts.instanceMatrix.needsUpdate = true;
  scene.add(wallPosts);

  const floorLineGeometry = new BoxGeometry(0.018, 0.016, roomLength - 1);
  const floorLines = new InstancedMesh(floorLineGeometry, trimMat, 5);
  for (let i = 0; i < 5; i += 1) {
    postObject.position.set((i - 2) * 1.48, 0.022, roomCenterZ);
    postObject.rotation.set(0, 0, 0);
    postObject.scale.set(1, 1, 1);
    postObject.updateMatrix();
    floorLines.setMatrixAt(i, postObject.matrix);
  }
  floorLines.instanceMatrix.needsUpdate = true;
  scene.add(floorLines);

  const sconceMat = new MeshStandardMaterial({
    color: 0xffd391,
    emissive: 0xffaa50,
    emissiveIntensity: 1.8,
    roughness: 0.44
  });
  const sconceGeometry = new BoxGeometry(0.15, 0.94, 0.16);
  const sconces = new InstancedMesh(sconceGeometry, sconceMat, records.length);
  records.forEach((record, i) => {
    postObject.position.set(record.side * (roomWidth / 2 - 0.2), 4.72, record.z + 0.85);
    postObject.rotation.set(0, record.side > 0 ? -Math.PI / 2 : Math.PI / 2, 0);
    postObject.scale.set(1, 1, 1);
    postObject.updateMatrix();
    sconces.setMatrixAt(i, postObject.matrix);
  });
  sconces.instanceMatrix.needsUpdate = true;
  scene.add(sconces);

  const haloCanvas = document.createElement('canvas');
  haloCanvas.width = 128;
  haloCanvas.height = 128;
  const haloContext = haloCanvas.getContext('2d');
  const haloGradient = haloContext.createRadialGradient(64, 64, 4, 64, 64, 64);
  haloGradient.addColorStop(0, 'rgba(255,220,164,0)');
  haloGradient.addColorStop(0.48, 'rgba(255,194,116,0.06)');
  haloGradient.addColorStop(0.76, 'rgba(255,156,75,0.22)');
  haloGradient.addColorStop(1, 'rgba(255,133,69,0)');
  haloContext.fillStyle = haloGradient;
  haloContext.fillRect(0, 0, 128, 128);
  const haloTexture = new CanvasTexture(haloCanvas);
  haloTexture.colorSpace = SRGBColorSpace;
  haloTexture.minFilter = LinearFilter;
  const haloMaterial = new SpriteMaterial({ map: haloTexture, color: 0xffc886, transparent: true, opacity: 0.9, depthWrite: false, blending: AdditiveBlending, toneMapped: false });
  const sconceHaloMaterial = haloMaterial.clone();
  sconceHaloMaterial.opacity = 0.34;

  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 64;
  const shadowContext = shadowCanvas.getContext('2d');
  const shadowGradient = shadowContext.createRadialGradient(64, 32, 3, 64, 32, 64);
  shadowGradient.addColorStop(0, 'rgba(28,8,23,0.3)');
  shadowGradient.addColorStop(0.58, 'rgba(28,8,23,0.17)');
  shadowGradient.addColorStop(1, 'rgba(28,8,23,0)');
  shadowContext.fillStyle = shadowGradient;
  shadowContext.fillRect(0, 0, 128, 64);
  const shadowTexture = new CanvasTexture(shadowCanvas);
  shadowTexture.colorSpace = SRGBColorSpace;
  shadowTexture.minFilter = LinearFilter;
  const shadowMaterial = new MeshBasicMaterial({ map: shadowTexture, transparent: true, opacity: 0.78, depthWrite: false, side: 2, toneMapped: false });

  const stripMaterial = new MeshBasicMaterial({ color: 0xffc77c, toneMapped: false });
  const stripGeometry = new BoxGeometry(0.045, 0.075, roomLength - 3);
  const wallStrips = new InstancedMesh(stripGeometry, stripMaterial, 2);
  [-1, 1].forEach((side, index) => {
    postObject.position.set(side * (roomWidth / 2 - 0.12), 5.36, roomCenterZ);
    postObject.rotation.set(0, 0, 0);
    postObject.scale.set(1, 1, 1);
    postObject.updateMatrix();
    wallStrips.setMatrixAt(index, postObject.matrix);
  });
  wallStrips.instanceMatrix.needsUpdate = true;
  scene.add(wallStrips);
  records.forEach(record => {
    const halo = new Sprite(sconceHaloMaterial);
    halo.position.set(record.side * (roomWidth / 2 - 0.23), 4.72, record.z + 0.85);
    halo.scale.set(0.78, 1.45, 1);
    scene.add(halo);
  });

  scene.add(new AmbientLight(0xffdfc6, 0.5));
  const keyLight = new DirectionalLight(0xffd3a1, 0.26);
  keyLight.position.set(-3, 7, 2);
  scene.add(keyLight);
  [[-4, 9.5, 15], [-12, 7.8, 16], [-20, 6.8, 15], [-28, 5.8, 14]].forEach(([z, intensity, distance]) => {
    const warmLight = new PointLight(0xffa85c, intensity, distance, 2);
    warmLight.position.set(0, 4.35, z);
    scene.add(warmLight);
  });

  const doorOuter = new Mesh(
    new BoxGeometry(2.55, 4.28, 0.18),
    new MeshStandardMaterial({ color: 0xf0bf6a, metalness: 0.42, roughness: 0.3, emissive: 0x9e542b, emissiveIntensity: 0.42 })
  );
  doorOuter.position.set(0, 2.22, endWallZ + 0.85);
  scene.add(doorOuter);
  const doorLight = new Mesh(
    new PlaneGeometry(2.08, 3.78),
    new MeshBasicMaterial({ color: 0xffd38a, transparent: true, opacity: 0.62 })
  );
  doorLight.position.set(0, 2.22, endWallZ + 0.97);
  scene.add(doorLight);
  const portalGlow = new PointLight(0xffcb7b, highEnd ? 14 : 10, 13, 2);
  portalGlow.position.set(0, 2.7, endWallZ + 4);
  scene.add(portalGlow);

  const goldFrameGeometry = new BoxGeometry(1, 1, 0.22);
  const matFrameGeometry = new BoxGeometry(1, 1, 0.06);
  const goldFrames = new InstancedMesh(goldFrameGeometry, goldMat, records.length);
  const matFrames = new InstancedMesh(matFrameGeometry, matMat, records.length);
  const loader = new TextureLoader();
  const anisotropy = Math.min(highEnd ? 8 : 4, renderer.capabilities.getMaxAnisotropy());

  function createCaptionTexture(text) {
    const label = document.createElement('canvas');
    label.width = 512;
    label.height = 96;
    const context = label.getContext('2d');
    const gradient = context.createLinearGradient(0, 0, 512, 96);
    gradient.addColorStop(0, '#fff6e7');
    gradient.addColorStop(1, '#f2d6ac');
    context.fillStyle = gradient;
    context.fillRect(0, 0, label.width, label.height);
    context.strokeStyle = 'rgba(152,99,35,.72)';
    context.lineWidth = 3;
    context.strokeRect(2, 2, label.width - 4, label.height - 4);
    context.direction = 'rtl';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillStyle = '#3b2340';
    context.font = '500 38px IBMPlexArabicLocal, sans-serif';
    context.fillText(text, label.width / 2, label.height / 2, label.width - 28);
    const texture = new CanvasTexture(label);
    texture.colorSpace = SRGBColorSpace;
    texture.minFilter = LinearFilter;
    return texture;
  }

  records.forEach((record, index) => {
    const yaw = record.side > 0 ? -Math.PI / 2 : Math.PI / 2;
    const centerX = record.side * (roomWidth / 2 - 0.48);
    postObject.position.set(centerX, 2.68, record.z);
    postObject.rotation.set(0, yaw, 0);
    postObject.scale.set(record.photoWidth + 0.46, record.photoHeight + 0.58, 1);
    postObject.updateMatrix();
    goldFrames.setMatrixAt(index, postObject.matrix);

    postObject.position.set(centerX - record.side * 0.112, 2.68, record.z);
    postObject.scale.set(record.photoWidth + 0.23, record.photoHeight + 0.36, 1);
    postObject.updateMatrix();
    matFrames.setMatrixAt(index, postObject.matrix);

    const photoMaterial = new MeshStandardMaterial({ color: 0xffffff, side: 2, roughness: 0.86, emissive: 0xffd39a, emissiveIntensity: 0.11 });
    const photo = new Mesh(new PlaneGeometry(record.photoWidth, record.photoHeight), photoMaterial);
    photo.position.set(centerX - record.side * 0.148, 2.68, record.z);
    photo.rotation.y = yaw;
    scene.add(photo);

    const frameSpot = new SpotLight(0xffd09a, highEnd ? 24 : 19, 9, Math.PI / 4.8, 0.84, 2);
    frameSpot.position.set(centerX - record.side * 0.9, 3.95, record.z + 0.55);
    frameSpot.target.position.set(centerX - record.side * 0.16, 2.68, record.z);
    scene.add(frameSpot, frameSpot.target);

    const frameHalo = new Sprite(haloMaterial);
    frameHalo.position.set(centerX - record.side * 0.26, 2.68, record.z + 0.05);
    frameHalo.scale.set(record.photoWidth + 1.25, record.photoHeight + 1.1, 1);
    scene.add(frameHalo);

    const groundShadow = new Mesh(new PlaneGeometry(record.photoWidth + 1.2, 1.5), shadowMaterial);
    groundShadow.rotation.x = -Math.PI / 2;
    groundShadow.position.set(centerX - record.side * 0.35, 0.035, record.z + 0.85);
    scene.add(groundShadow);
    photoMaterials.push(photoMaterial);
    photoMeshes.push(photo);

    const captionTexture = createCaptionTexture(record.caption);
    const captionMaterial = new MeshBasicMaterial({ map: captionTexture, side: 2, transparent: false });
    const caption = new Mesh(new PlaneGeometry(record.photoWidth + 0.08, 0.34), captionMaterial);
    caption.position.set(centerX - record.side * 0.152, 2.68 - record.photoHeight / 2 - 0.24, record.z);
    caption.rotation.y = yaw;
    scene.add(caption);
    labelTextures.push(captionTexture);
    labelMaterials.push(captionMaterial);
    labelMeshes.push(caption);
  });
  goldFrames.instanceMatrix.needsUpdate = true;
  matFrames.instanceMatrix.needsUpdate = true;
  scene.add(goldFrames, matFrames);

  const moteCount = highEnd ? Math.min(24, Math.ceil(roomLength / 1.6)) : Math.min(16, Math.ceil(roomLength / 2.5));
  const motePositions = new Float32Array(moteCount * 3);
  const moteBase = [];
  for (let i = 0; i < moteCount; i += 1) {
    const base = {
      x: Math.sin(i * 2.27) * 2.9,
      y: 1.1 + ((i * 37) % 36) / 10,
      z: -2 - i * 3.05
    };
    moteBase.push(base);
    motePositions[i * 3] = base.x;
    motePositions[i * 3 + 1] = base.y;
    motePositions[i * 3 + 2] = base.z;
  }
  const moteGeometry = new Float32BufferAttribute(motePositions, 3);
  const moteCloud = new Points(
    new BufferGeometry().setAttribute('position', moteGeometry),
    new PointsMaterial({ color: 0xffedc7, size: highEnd ? 0.068 : 0.055, transparent: true, opacity: highEnd ? 0.84 : 0.76, sizeAttenuation: true, depthWrite: false })
  );
  scene.add(moteCloud);

  let composer = null;
  let bloomPass = null;
  if (highEnd) {
    try {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(new Vector2(window.innerWidth * 0.55, window.innerHeight * 0.55), 0.85, 0.52, 0.68);
      composer.addPass(bloomPass);
      composer.setPixelRatio(pixelRatio);
      composer.setSize(window.innerWidth, window.innerHeight);
      bloomPass.setSize(Math.max(220, window.innerWidth * 0.55), Math.max(320, window.innerHeight * 0.55));
    } catch (_error) {
      if (composer) composer.dispose();
      composer = null;
      bloomPass = null;
    }
  }

  const direction = new Vector3();
  const viewTarget = new Vector3();
  const forward = new Vector3();
  let cameraYaw = 0;
  let cameraPitch = 0;
  let pointerId = null;
  let walkPointerId = null;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let walkHeld = false;
  let inView = false;
  let animationId = 0;
  let lastFrameTime = 0;
  let lastRenderTime = 0;
  let slowFrames = 0;
  let textureFocus = -1;
  let endpointReached = false;
  const visited = new Set();
  const textureCache = new Map();
  const resizeObserver = new ResizeObserver(resize);
  const intersectionObserver = new IntersectionObserver(onVisibility, { threshold: 0.01 });

  function clamp(value, low, high) {
    return Math.min(high, Math.max(low, value));
  }

  function resize() {
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    renderer.setSize(width, height, false);
    if (composer) {
      composer.setPixelRatio(pixelRatio);
      composer.setSize(width, height);
      if (bloomPass) bloomPass.setSize(Math.max(220, width * 0.55), Math.max(320, height * 0.55));
    }
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function loadTexture(index) {
    if (index < 0 || index >= records.length || textureCache.has(index)) return;
    const material = photoMaterials[index];
    const texture = loader.load(records[index].src, function (loadedTexture) {
      loadedTexture.colorSpace = SRGBColorSpace;
      loadedTexture.anisotropy = anisotropy;
      material.map = loadedTexture;
      material.color.set(0xffffff);
      material.needsUpdate = true;
      startLoop();
    }, undefined, function () {
      material.color.set(0xe8c9a8);
      material.needsUpdate = true;
      startLoop();
    });
    textureCache.set(index, texture);
  }

  function updateTextureWindow(index) {
    if (textureFocus === index) return;
    textureFocus = index;
    const needed = new Set([index - 1, index, index + 1].filter(i => i >= 0 && i < records.length));
    textureCache.forEach(function (texture, oldIndex) {
      if (!needed.has(oldIndex)) {
        texture.dispose();
        photoMaterials[oldIndex].map = null;
        photoMaterials[oldIndex].color.set(0xead6bd);
        photoMaterials[oldIndex].needsUpdate = true;
        textureCache.delete(oldIndex);
      }
    });
    needed.forEach(loadTexture);
  }

  function wrapAngle(value) {
    return Math.atan2(Math.sin(value), Math.cos(value));
  }

  function hideHints() {
    if (hints.hidden || hints.classList.contains('is-hiding')) return;
    hints.classList.add('is-hiding');
    window.setTimeout(function () {
      hints.hidden = true;
      hints.classList.remove('is-hiding');
    }, 500);
    try { localStorage.setItem('mana-free-roam-used', '1'); } catch (_error) {}
  }

  function applyCameraLook() {
    const cosPitch = Math.cos(cameraPitch);
    direction.set(Math.sin(cameraYaw) * cosPitch, Math.sin(cameraPitch), -Math.cos(cameraYaw) * cosPitch).normalize();
    viewTarget.copy(camera.position).addScaledVector(direction, 9);
    camera.lookAt(viewTarget);
  }

  function updateVisited() {
    let nearestIndex = 0;
    let nearestDistance = Infinity;
    const viewX = Math.sin(cameraYaw);
    const viewZ = -Math.cos(cameraYaw);
    records.forEach(function (record) {
      const photoX = record.side * (roomWidth / 2 - 0.55);
      const dx = photoX - camera.position.x;
      const dz = record.z - camera.position.z;
      const horizontalDistance = Math.hypot(dx, dz);
      const fullDistance = Math.hypot(horizontalDistance, 2.68 - camera.position.y);
      if (fullDistance < nearestDistance) {
        nearestDistance = fullDistance;
        nearestIndex = record.index;
      }
      if (fullDistance < 7.2 && horizontalDistance > 0 && (dx * viewX + dz * viewZ) / horizontalDistance > 0.92) {
        visited.add(record.index);
      }
    });
    counter.textContent = DIGITS[visited.size] + ' / ' + DIGITS[records.length];
    counter.hidden = visited.size === records.length;
    updateTextureWindow(nearestIndex);
  }

  function finishRoam() {
    if (endpointReached) return;
    endpointReached = true;
    walkHeld = false;
    walkButton.classList.remove('is-walking');
    walkButton.disabled = true;
    window.setTimeout(function () {
      const letter = document.getElementById('letter');
      if (letter) letter.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 300);
  }

  function advanceWalk(dt) {
    if (!walkHeld || endpointReached) return;
    const step = Math.min(dt, 0.06) * 2.15;
    forward.set(Math.sin(cameraYaw), 0, -Math.cos(cameraYaw));
    camera.position.x = clamp(camera.position.x + forward.x * step, -3.2, 3.2);
    camera.position.z = clamp(camera.position.z + forward.z * step, cameraLimitZ, 0.75);
    camera.position.y = 1.62;
    updateVisited();
    if (camera.position.z < endpointZ && Math.abs(camera.position.x) < 1.35 && visited.size === records.length) {
      finishRoam();
    }
  }

  function onPointerDown(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (pointerId !== null || endpointReached) return;
    pointerId = event.pointerId;
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
    hideHints();
    if (event.cancelable) event.preventDefault();
    try { canvas.setPointerCapture(event.pointerId); } catch (_error) {}
  }

  function onPointerMove(event) {
    if (pointerId !== event.pointerId) return;
    const dx = event.clientX - lastPointerX;
    const dy = event.clientY - lastPointerY;
    if (dx === 0 && dy === 0) return;
    cameraYaw = wrapAngle(cameraYaw - dx * (Math.PI * 2 / Math.max(1, canvas.clientWidth)));
    cameraPitch = clamp(cameraPitch - dy * ((Math.PI * 2 / 3) / Math.max(1, canvas.clientHeight)), -Math.PI / 3, Math.PI / 3);
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
    hideHints();
    updateVisited();
    if (event.cancelable) event.preventDefault();
    startLoop();
  }

  function releaseLook(event) {
    if (pointerId !== null && (!event || event.pointerId === pointerId)) {
      pointerId = null;
      startLoop();
    }
  }

  function onWalkDown(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (endpointReached) return;
    if (event.cancelable) event.preventDefault();
    walkPointerId = event.pointerId;
    walkHeld = true;
    walkButton.classList.add('is-walking');
    hideHints();
    try { walkButton.setPointerCapture(event.pointerId); } catch (_error) {}
    startLoop();
  }

  function stopWalk(event) {
    if (event && walkPointerId !== null && event.pointerId !== walkPointerId) return;
    walkPointerId = null;
    walkHeld = false;
    walkButton.classList.remove('is-walking');
    startLoop();
  }

  function onWalkKeyDown(event) {
    if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) {
      event.preventDefault();
      onWalkDown({ pointerType: 'keyboard', button: 0, pointerId: -1, cancelable: false });
    }
  }

  function onWalkKeyUp(event) {
    if (event.key === ' ' || event.key === 'Enter') stopWalk({ pointerId: -1 });
  }

  function onVisibility(entries) {
    const entry = entries[0];
    inView = Boolean(entry && entry.isIntersecting);
    if (inView) {
      updateVisited();
      startLoop();
    } else {
      stopWalk();
      stopLoop();
    }
  }

  function updateMotes(seconds) {
    const position = moteGeometry.array;
    for (let i = 0; i < moteBase.length; i += 1) {
      const base = moteBase[i];
      position[i * 3] = base.x + Math.sin(seconds * 0.32 + i) * 0.08;
      position[i * 3 + 1] = base.y + Math.sin(seconds * 0.48 + i * 1.7) * 0.12;
      position[i * 3 + 2] = base.z;
    }
    moteGeometry.needsUpdate = true;
  }

  function animate(now) {
    animationId = 0;
    if (!inView || document.visibilityState === 'hidden') return;
    if (walkHeld && now - lastRenderTime < 33) {
      animationId = requestAnimationFrame(animate);
      return;
    }
    const dt = lastFrameTime ? Math.min(0.06, (now - lastFrameTime) / 1000) : 1 / 30;
    lastFrameTime = now;
    lastRenderTime = now;
    advanceWalk(dt);
    applyCameraLook();
    updateMotes(now / 1000);
    if (composer) {
      try { composer.render(); }
      catch (_error) { composer.dispose(); composer = null; bloomPass = null; renderer.render(scene, camera); }
    } else {
      renderer.render(scene, camera);
    }
    if (walkHeld && !endpointReached) {
      if (dt > 0.042) slowFrames += 1;
      else slowFrames = Math.max(0, slowFrames - 1);
      if (slowFrames >= 12 && pixelRatio > 0.8) {
        pixelRatio = Math.max(0.8, pixelRatio * 0.84);
        if (bloomPass && bloomPass.strength > 0.4) bloomPass.strength = Math.max(0.4, bloomPass.strength * 0.84);
        renderer.setPixelRatio(pixelRatio);
        resize();
        slowFrames = 0;
      }
      animationId = requestAnimationFrame(animate);
    } else {
      lastFrameTime = 0;
    }
  }

  function startLoop() {
    if (!animationId && inView && document.visibilityState !== 'hidden') {
      animationId = requestAnimationFrame(animate);
    }
  }

  function stopLoop() {
    if (animationId) cancelAnimationFrame(animationId);
    animationId = 0;
  }

  function onVisibilityChange() {
    if (document.visibilityState === 'hidden') stopLoop();
    else if (inView) startLoop();
  }

  function onContextLost(event) {
    event.preventDefault();
    dispose();
  }

  function dispose() {
    stopLoop();
    walkHeld = false;
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', releaseLook);
    canvas.removeEventListener('pointercancel', releaseLook);
    canvas.removeEventListener('lostpointercapture', releaseLook);
    walkButton.removeEventListener('pointerdown', onWalkDown);
    walkButton.removeEventListener('pointerup', stopWalk);
    walkButton.removeEventListener('pointercancel', stopWalk);
    walkButton.removeEventListener('lostpointercapture', stopWalk);
    walkButton.removeEventListener('keydown', onWalkKeyDown);
    walkButton.removeEventListener('keyup', onWalkKeyUp);
    canvas.removeEventListener('webglcontextlost', onContextLost);
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    textureCache.forEach(texture => texture.dispose());
    textureCache.clear();
    labelTextures.forEach(texture => texture.dispose());
    composer?.dispose();
    wallBumpTexture.dispose();
    shadowTexture.dispose();
    haloTexture.dispose();
    renderer.dispose();
    experience.classList.remove('walk-experience--3d');
  }

  canvas.style.touchAction = 'none';
  canvas.addEventListener('pointerdown', onPointerDown, { passive: false });
  canvas.addEventListener('pointermove', onPointerMove, { passive: false });
  canvas.addEventListener('pointerup', releaseLook, { passive: true });
  canvas.addEventListener('pointercancel', releaseLook, { passive: true });
  canvas.addEventListener('lostpointercapture', releaseLook, { passive: true });
  walkButton.addEventListener('pointerdown', onWalkDown, { passive: false });
  walkButton.addEventListener('pointerup', stopWalk, { passive: true });
  walkButton.addEventListener('pointercancel', stopWalk, { passive: true });
  walkButton.addEventListener('lostpointercapture', stopWalk, { passive: true });
  walkButton.addEventListener('keydown', onWalkKeyDown);
  walkButton.addEventListener('keyup', onWalkKeyUp);
  canvas.addEventListener('webglcontextlost', onContextLost, false);
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange);
  resizeObserver.observe(experience);
  intersectionObserver.observe(experience);

  let hintSeen = false;
  try { hintSeen = localStorage.getItem('mana-free-roam-used') === '1'; } catch (_error) {}
  hints.hidden = hintSeen;
  counter.hidden = false;
  experience.classList.add('walk-experience--3d');
  applyCameraLook();
  updateVisited();
  return dispose;
}
