import {
  AmbientLight,
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  Fog,
  Float32BufferAttribute,
  InstancedMesh,
  LinearFilter,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Points,
  PointsMaterial,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  WebGLRenderer
} from 'three';

const DIGITS = '٠١٢٣٤٥٦٧٨٩';
const UP = new Vector3(0, 1, 0);

export async function mountGallery3D({ experience, gallery, canvas, counter }) {
  if (!experience || !gallery || !canvas || !counter) return null;
  const frames = Array.from(gallery.querySelectorAll('.gallery__frame'));
  if (frames.length !== 9 || matchMedia('(prefers-reduced-motion: reduce)').matches) return null;

  const records = frames.map((frame, index) => {
    const image = frame.querySelector('img');
    const caption = frame.querySelector('figcaption');
    const sourceWidth = Number(image.getAttribute('width')) || 1200;
    const sourceHeight = Number(image.getAttribute('height')) || 900;
    const aspect = sourceWidth / sourceHeight;
    let photoWidth = 1.72;
    let photoHeight = photoWidth / aspect;
    if (photoHeight > 2.12) {
      photoHeight = 2.12;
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

  let renderer;
  try {
    renderer = new WebGLRenderer({
      canvas,
      alpha: false,
      antialias: window.innerWidth >= 700,
      powerPreference: 'high-performance',
      failIfMajorPerformanceCaveat: true
    });
  } catch (_error) {
    return null;
  }

  const scene = new Scene();
  scene.background = new Color(0xe45d70);
  scene.fog = new Fog(0xc95472, 30, 66);
  const camera = new PerspectiveCamera(61, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 90);
  camera.position.set(0.35, 1.62, 0.2);
  camera.up.copy(UP);

  let pixelRatio = Math.min(window.devicePixelRatio || 1, 1.25);
  renderer.setPixelRatio(pixelRatio);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const wallMatRight = new MeshStandardMaterial({ color: 0xf06a68, roughness: 0.92 });
  const wallMatLeft = new MeshStandardMaterial({ color: 0xb6477e, roughness: 0.92 });
  const ceilingMat = new MeshStandardMaterial({ color: 0x792e5d, roughness: 0.95 });
  const floorMat = new MeshStandardMaterial({ color: 0xd98377, roughness: 0.9 });
  const endWallMat = new MeshStandardMaterial({ color: 0xc04c72, roughness: 0.92 });
  const trimMat = new MeshStandardMaterial({ color: 0xf2c978, metalness: 0.46, roughness: 0.38 });
  const postMat = new MeshStandardMaterial({ color: 0xf5b96c, metalness: 0.22, roughness: 0.52 });
  const goldMat = new MeshStandardMaterial({ color: 0xe7b65e, metalness: 0.58, roughness: 0.32 });
  const matMat = new MeshStandardMaterial({ color: 0xfff3df, roughness: 0.84 });
  const placeholderMat = new MeshBasicMaterial({ color: 0xefd8be });
  const photoMaterials = [];
  const photoMeshes = [];
  const labelTextures = [];
  const labelMaterials = [];
  const labelMeshes = [];
  const photoPlanes = [];

  const roomLength = 64;
  const roomCenterZ = -29.5;
  const roomWidth = 8.2;
  const roomHeight = 6;

  const rightWall = new Mesh(new PlaneGeometry(roomLength, roomHeight), wallMatRight);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(roomWidth / 2, roomHeight / 2, roomCenterZ);
  scene.add(rightWall);

  const leftWall = new Mesh(new PlaneGeometry(roomLength, roomHeight), wallMatLeft);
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
  endWall.position.set(0, roomHeight / 2, -61.5);
  scene.add(endWall);

  const railGeometry = new BoxGeometry(0.07, 0.12, roomLength);
  [-1, 1].forEach(side => {
    const lowerRail = new Mesh(railGeometry, trimMat);
    lowerRail.position.set(side * (roomWidth / 2 - 0.06), 0.15, roomCenterZ);
    scene.add(lowerRail);
    const upperRail = new Mesh(railGeometry, trimMat);
    upperRail.position.set(side * (roomWidth / 2 - 0.06), roomHeight - 0.15, roomCenterZ);
    scene.add(upperRail);
  });

  const postGeometry = new BoxGeometry(0.09, roomHeight - 0.15, 0.13);
  const wallPosts = new InstancedMesh(postGeometry, postMat, 24);
  const postObject = new Object3D();
  let postIndex = 0;
  [-1, 1].forEach(side => {
    for (let i = 0; i < 12; i += 1) {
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

  scene.add(new AmbientLight(0xffdfc6, 1.35));
  const keyLight = new DirectionalLight(0xffd3a1, 1.45);
  keyLight.position.set(-3, 7, 2);
  scene.add(keyLight);
  [-5, -24, -43].forEach(z => {
    const warmLight = new PointLight(0xffb76f, 4.2, 16, 2);
    warmLight.position.set(0, 4.25, z);
    scene.add(warmLight);
  });

  const doorOuter = new Mesh(
    new BoxGeometry(2.55, 4.28, 0.18),
    new MeshStandardMaterial({ color: 0xf0bf6a, metalness: 0.32, roughness: 0.38, emissive: 0x9e542b, emissiveIntensity: 0.3 })
  );
  doorOuter.position.set(0, 2.22, -60.65);
  scene.add(doorOuter);
  const doorLight = new Mesh(
    new PlaneGeometry(2.08, 3.78),
    new MeshBasicMaterial({ color: 0xffd38a, transparent: true, opacity: 0.62 })
  );
  doorLight.position.set(0, 2.22, -60.53);
  scene.add(doorLight);
  const portalGlow = new PointLight(0xffcb7b, 5.5, 14, 2);
  portalGlow.position.set(0, 2.7, -57.5);
  scene.add(portalGlow);

  const goldFrameGeometry = new BoxGeometry(1, 1, 0.16);
  const matFrameGeometry = new BoxGeometry(1, 1, 0.045);
  const goldFrames = new InstancedMesh(goldFrameGeometry, goldMat, records.length);
  const matFrames = new InstancedMesh(matFrameGeometry, matMat, records.length);
  const loader = new TextureLoader();
  const anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());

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
    const centerX = record.side * (roomWidth / 2 - 0.28);
    postObject.position.set(centerX, 2.68, record.z);
    postObject.rotation.set(0, yaw, 0);
    postObject.scale.set(record.photoWidth + 0.34, record.photoHeight + 0.46, 1);
    postObject.updateMatrix();
    goldFrames.setMatrixAt(index, postObject.matrix);

    postObject.position.set(centerX - record.side * 0.112, 2.68, record.z);
    postObject.scale.set(record.photoWidth + 0.16, record.photoHeight + 0.26, 1);
    postObject.updateMatrix();
    matFrames.setMatrixAt(index, postObject.matrix);

    const photoMaterial = new MeshBasicMaterial({ color: 0xffffff, side: 2 });
    const photo = new Mesh(new PlaneGeometry(record.photoWidth, record.photoHeight), photoMaterial);
    photo.position.set(centerX - record.side * 0.148, 2.68, record.z);
    photo.rotation.y = yaw;
    scene.add(photo);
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

  const motePositions = new Float32Array(18 * 3);
  const moteBase = [];
  for (let i = 0; i < 18; i += 1) {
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
    new PointsMaterial({ color: 0xffedc7, size: 0.055, transparent: true, opacity: 0.78, sizeAttenuation: true, depthWrite: false })
  );
  scene.add(moteCloud);

  const frameStops = records.map(record => {
    const side = record.side;
    return {
      position: new Vector3(side * (roomWidth / 2 - 2.15), 1.62, record.z + 1.35),
      look: new Vector3(side * (roomWidth / 2 - 0.28), 2.65, record.z)
    };
  });
  const portalStop = {
    position: new Vector3(0, 1.62, -56.2),
    look: new Vector3(0, 2.25, -60.4)
  };
  const targetPosition = frameStops[0].position.clone();
  const targetLook = frameStops[0].look.clone();
  const currentLook = targetLook.clone();
  const direction = new Vector3();
  const right = new Vector3();
  const finalLook = new Vector3();
  let targetProgress = 0;
  let currentYaw = 0;
  let currentPitch = 0;
  let targetYaw = 0;
  let targetPitch = 0;
  let pointerId = null;
  let lookDragging = false;
  let gestureMode = null;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let inView = false;
  let animationId = 0;
  let lastFrameTime = 0;
  let lastRenderTime = 0;
  let slowFrames = 0;
  let textureFocus = -1;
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

  function interpolateStops(route) {
    const lastFrame = frameStops.length - 1;
    let from;
    let to;
    let mix;
    if (route <= lastFrame) {
      const lower = Math.min(lastFrame - 1, Math.floor(route));
      from = frameStops[Math.max(0, lower)];
      to = frameStops[Math.min(lastFrame, lower + 1)];
      mix = route >= lastFrame ? 1 : route - Math.floor(route);
      if (route === 0) mix = 0;
    } else {
      from = frameStops[lastFrame];
      to = portalStop;
      mix = clamp((route - lastFrame) / 2, 0, 1);
    }
    targetPosition.lerpVectors(from.position, to.position, mix);
    targetLook.lerpVectors(from.look, to.look, mix);
  }

  function updateFromScroll() {
    const maxScroll = Math.max(1, gallery.offsetHeight - window.innerHeight);
    const rect = gallery.getBoundingClientRect();
    const progress = clamp(-rect.top / maxScroll, 0, 1);
    targetProgress = progress * (records.length + 1);
    interpolateStops(targetProgress);
    const activeIndex = Math.min(records.length - 1, Math.floor(Math.min(targetProgress, records.length - 1)));
    counter.textContent = DIGITS[activeIndex + 1] + ' / ' + DIGITS[records.length];
    updateTextureWindow(activeIndex);
    startLoop();
  }

  function onScroll() {
    updateFromScroll();
  }

  function onPointerDown(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (pointerId !== null) return;
    pointerId = event.pointerId;
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
    gestureMode = null;
    lookDragging = false;
    try { canvas.setPointerCapture(event.pointerId); } catch (_error) {}
  }

  function onPointerMove(event) {
    if (pointerId !== event.pointerId) return;
    const dx = event.clientX - lastPointerX;
    const dy = event.clientY - lastPointerY;
    if (!gestureMode && Math.abs(dx) + Math.abs(dy) > 5) {
      gestureMode = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'look' : 'walk';
      lookDragging = gestureMode === 'look';
    }
    if (gestureMode === 'look') {
      targetYaw = clamp(targetYaw - dx * 0.0042, -0.56, 0.56);
      targetPitch = clamp(targetPitch + dy * 0.0024, -0.16, 0.16);
      if (event.cancelable) event.preventDefault();
      startLoop();
    }
    lastPointerX = event.clientX;
    lastPointerY = event.clientY;
  }

  function releasePointer(event) {
    if (pointerId !== null && (!event || event.pointerId === pointerId)) {
      pointerId = null;
      lookDragging = false;
      gestureMode = null;
      targetYaw = 0;
      targetPitch = 0;
      startLoop();
    }
  }

  function onVisibility(entries) {
    const entry = entries[0];
    inView = Boolean(entry && entry.isIntersecting);
    if (inView) {
      updateFromScroll();
      startLoop();
    } else {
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
    if (now - lastRenderTime < 33) {
      animationId = requestAnimationFrame(animate);
      return;
    }
    const dt = lastFrameTime ? Math.min(0.06, (now - lastFrameTime) / 1000) : 1 / 30;
    lastFrameTime = now;
    lastRenderTime = now;
    const ease = 1 - Math.exp(-6.5 * dt);
    camera.position.lerp(targetPosition, ease);
    currentLook.lerp(targetLook, ease);
    if (!lookDragging) {
      targetYaw = MathUtils.damp(targetYaw, 0, 6.5, dt);
      targetPitch = MathUtils.damp(targetPitch, 0, 6.5, dt);
    }
    currentYaw = MathUtils.damp(currentYaw, targetYaw, 9, dt);
    currentPitch = MathUtils.damp(currentPitch, targetPitch, 9, dt);
    direction.copy(currentLook).sub(camera.position).normalize();
    direction.applyAxisAngle(UP, currentYaw);
    right.crossVectors(direction, UP).normalize();
    direction.applyAxisAngle(right, currentPitch);
    finalLook.copy(camera.position).addScaledVector(direction, 9);
    camera.lookAt(finalLook);
    updateMotes(now / 1000);
    renderer.render(scene, camera);

    const settled = camera.position.distanceToSquared(targetPosition) < 0.0004
      && currentLook.distanceToSquared(targetLook) < 0.0004
      && Math.abs(currentYaw - targetYaw) < 0.002
      && Math.abs(currentPitch - targetPitch) < 0.002;
    if (settled) {
      lastFrameTime = 0;
      return;
    }

    if (dt > 0.042) slowFrames += 1;
    else slowFrames = Math.max(0, slowFrames - 1);
    if (slowFrames >= 12 && pixelRatio > 0.8) {
      pixelRatio = Math.max(0.8, pixelRatio * 0.84);
      renderer.setPixelRatio(pixelRatio);
      resize();
      slowFrames = 0;
    }
    animationId = requestAnimationFrame(animate);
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
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', resize);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', releasePointer);
    canvas.removeEventListener('pointercancel', releasePointer);
    canvas.removeEventListener('lostpointercapture', releasePointer);
    canvas.removeEventListener('webglcontextlost', onContextLost);
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    textureCache.forEach(texture => texture.dispose());
    textureCache.clear();
    labelTextures.forEach(texture => texture.dispose());
    renderer.dispose();
    experience.classList.remove('walk-experience--3d');
  }

  function resize() {
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('pointerdown', onPointerDown, { passive: true });
  canvas.addEventListener('pointermove', onPointerMove, { passive: false });
  canvas.addEventListener('pointerup', releasePointer, { passive: true });
  canvas.addEventListener('pointercancel', releasePointer, { passive: true });
  canvas.addEventListener('lostpointercapture', releasePointer, { passive: true });
  canvas.addEventListener('webglcontextlost', onContextLost, false);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange);
  resizeObserver.observe(experience);
  intersectionObserver.observe(gallery);

  experience.classList.add('walk-experience--3d');
  updateFromScroll();
  return dispose;
}
