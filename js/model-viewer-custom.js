/**
 * Interactive 3D Model Viewer for Greenhouse Project
 * Built with Three.js, OrbitControls, and GLTFLoader
 */

(function () {
  let scene, camera, renderer, controls;
  let modelGroup = null;
  let initialCameraPos = { x: 15.0, y: 9.0, z: 15.0 };
  let initialTarget = { x: 0, y: 2.0, z: 0 };
  let dirLight, ambientLight, growLight, fillLight;
  let isWireframe = false;
  let currentLightingMode = 'day';

  const container = document.getElementById('model-container');
  const canvas = document.getElementById('three-canvas');
  const loaderEl = document.getElementById('model-loader');
  const progressFill = document.getElementById('loader-progress-fill');
  const loaderText = document.getElementById('loader-text');

  if (!container || !canvas) return;

  function init() {
    // 1. Scene setup
    scene = new THREE.Scene();
    scene.background = null;

    // 2. Camera setup with ultra-close near plane to prevent clipping
    const aspect = container.clientWidth / container.clientHeight;
    camera = new THREE.PerspectiveCamera(45, aspect, 0.02, 500);
    camera.position.set(initialCameraPos.x, initialCameraPos.y, initialCameraPos.z);

    // 3. Renderer setup
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95; // Balanced exposure to prevent white blowout
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // 4. Orbit Controls (Configured to match Figma graphic guide)
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 + 0.05; // Ground collision limit
    controls.minDistance = 4;
    controls.maxDistance = 50;
    controls.target.set(initialTarget.x, initialTarget.y, initialTarget.z);

    // Left Mouse: Rotate, Middle: Zoom, Right: Pan (matches user guide icons)
    controls.mouseButtons = {
      LEFT: THREE.MOUSE.ROTATE,
      MIDDLE: THREE.MOUSE.DOLLY,
      RIGHT: THREE.MOUSE.PAN
    };
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN
    };

    // 5. Lighting Setup
    setupLighting();

    // 6. Ground Shadow Receiver
    createShadowPlane();

    // 7. Load 3D Model with normalization
    loadModel();

    // 8. Event Listeners & Fullscreen
    window.addEventListener('resize', onWindowResize);
    setupFullscreenHandling();
    setupToolbar();

    // 9. Animation Loop
    startAnimation();
  }

  function setupLighting() {
    // Ambient light - softly balanced to make interior equipment clearly visible
    ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(ambientLight);

    // Main Directional Sun - natural warm sunlight with rich contrast
    dirLight = new THREE.DirectionalLight(0xfff6eb, 1.15);
    dirLight.position.set(16, 26, 18);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 70;
    const d = 18;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    dirLight.shadow.bias = -0.0005;
    scene.add(dirLight);

    // Fill Light (Soft emerald ambient bounce light)
    fillLight = new THREE.DirectionalLight(0x78e08f, 0.35);
    fillLight.position.set(-15, 12, -15);
    scene.add(fillLight);

    // Phytolight (Greenhouse grow-light spectrum for specialized mode)
    growLight = new THREE.PointLight(0xff1493, 0, 30);
    growLight.position.set(0, 5, 0);
    scene.add(growLight);
  }

  function createShadowPlane() {
    // Ground shadow receiver with depthWrite=false so it NEVER clips or obscures the greenhouse base
    const shadowGeo = new THREE.PlaneGeometry(80, 80);
    const shadowMat = new THREE.ShadowMaterial({
      opacity: 0.22,
      depthWrite: false
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.05;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);
  }

  function loadModel() {
    const candidateSources = [
      {
        basePath: 'assets/model/',
        mtl: 'greenhouse.mtl',
        obj: 'greenhouse.obj'
      },
      {
        basePath: encodeURI('3D модель/'),
        mtl: encodeURI('Мой первый1 3D.mtl'),
        obj: encodeURI('Мой первый1 3D.obj')
      }
    ];
    let sourceIdx = 0;

    function onModelLoaded(loadedObject) {
      modelGroup = loadedObject;

      const maxAnisotropy = renderer && renderer.capabilities ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 4;

      // Traverse and safely process materials without NaN corruption
      modelGroup.traverse(function (child) {
        if (child.isMesh) {
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          let isTransparentMesh = false;

          mats.forEach((mat) => {
            if (mat) {
              const matName = (mat.name || '').toLowerCase();

              if (mat.map) {
                mat.map.encoding = THREE.sRGBEncoding;
                mat.map.anisotropy = maxAnisotropy;
                mat.map.needsUpdate = true;
              }

              // Tone down blown-out whites (racks, robotic arms, beds, frames)
              // so details and edges inside the greenhouse are clearly visible
              if (matName.includes('soft_cloud') || matName.includes('frontcolor') || matName.includes('m00_')) {
                if (mat.color) mat.color.setRGB(0.72, 0.74, 0.76);
                if (mat.specular) mat.specular.setScalar(0.06);
                mat.shininess = 12;
              } else if (matName.includes('ash_whisper') || matName.includes('m02_')) {
                if (mat.color) mat.color.setRGB(0.62, 0.65, 0.68);
                if (mat.specular) mat.specular.setScalar(0.06);
              }

              if (typeof mat.roughness === 'number') {
                mat.roughness = Math.min(Math.max(mat.roughness, 0.3), 0.85);
              }
              if (typeof mat.metalness === 'number') {
                mat.metalness = Math.min(Math.max(mat.metalness, 0.05), 0.7);
              }

              // Crystal clear glass walls & roof
              if (matName.includes('glass') || mat.transparent || mat.opacity < 1) {
                isTransparentMesh = true;
                mat.transparent = true;
                mat.opacity = 0.22;
                mat.depthWrite = false;
              }

              // Ensure thin surfaces render properly from both sides
              mat.side = THREE.DoubleSide;
              mat.needsUpdate = true;
            }
          });

          // Glass panels stay translucent to light so interior details stay bright
          child.castShadow = !isTransparentMesh;
          child.receiveShadow = !isTransparentMesh;
        }
      });

      // Update world matrices and normalize Model Scale
      modelGroup.updateMatrixWorld(true);
      const rawBox = new THREE.Box3().setFromObject(modelGroup);
      const rawSize = rawBox.getSize(new THREE.Vector3());
      const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z);

      // Normalize greenhouse so max dimension is a clean 12 units
      const targetScale = maxDim > 0 ? (12 / maxDim) : 1;
      modelGroup.scale.set(targetScale, targetScale, targetScale);
      modelGroup.updateMatrixWorld(true);

      // Recompute Bounding Box after scaling
      const box = new THREE.Box3().setFromObject(modelGroup);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());

      // Center horizontally on X & Z, place base on ground Y = 0
      modelGroup.position.x = -center.x;
      modelGroup.position.y = -box.min.y;
      modelGroup.position.z = -center.z;
      modelGroup.updateMatrixWorld(true);

      scene.add(modelGroup);

      // Optimal camera angle to view the greenhouse from a dynamic 3/4 perspective without clipping
      const targetY = size.y * 0.42;
      initialTarget = { x: 0, y: targetY, z: 0 };
      initialCameraPos = { x: 15.0, y: 9.0, z: 15.0 };

      camera.position.set(initialCameraPos.x, initialCameraPos.y, initialCameraPos.z);
      camera.lookAt(initialTarget.x, initialTarget.y, initialTarget.z);

      controls.target.set(initialTarget.x, initialTarget.y, initialTarget.z);
      controls.minDistance = 4;
      controls.maxDistance = 50;
      controls.update();

      // Position phytolight inside the greenhouse upper frame
      if (growLight) {
        growLight.position.set(0, Math.max(size.y * 0.8, 2.5), 0);
      }

      // Smoothly hide loader
      if (loaderEl) {
        loaderEl.classList.add('loaded');
        setTimeout(() => {
          loaderEl.style.display = 'none';
        }, 500);
      }
    }

    function onProgress(xhr) {
      if (xhr.lengthComputable && xhr.total > 0) {
        const percent = Math.min(100, Math.round((xhr.loaded / xhr.total) * 100));
        if (progressFill) progressFill.style.width = percent + '%';
        if (loaderText) loaderText.textContent = `Загрузка 3D модели... ${percent}%`;
      } else if (xhr.loaded > 0) {
        const kb = Math.round(xhr.loaded / 1024);
        if (progressFill) progressFill.style.width = '65%';
        if (loaderText) loaderText.textContent = `Загрузка 3D модели... ${kb} КБ`;
      }
    }

    function handleLoadFailure(source, error) {
      console.warn('3D model load failed for: ' + source.basePath + source.obj, error);
      sourceIdx++;
      if (sourceIdx < candidateSources.length) {
        attemptLoad(candidateSources[sourceIdx]);
      } else {
        console.error('All 3D model paths failed to load.');
        if (loaderText) {
          loaderText.innerHTML = '<span style="color:#e74c3c">Ошибка загрузки 3D модели. Нажмите для повтора</span>';
          loaderText.style.cursor = 'pointer';
          loaderText.onclick = () => location.reload();
        }
      }
    }

    function attemptLoad(source) {
      const mtlLoader = new THREE.MTLLoader();
      mtlLoader.setPath(source.basePath);
      mtlLoader.setResourcePath(source.basePath);

      mtlLoader.load(
        source.mtl,
        function (materials) {
          materials.preload();
          const objLoader = new THREE.OBJLoader();
          objLoader.setMaterials(materials);
          objLoader.setPath(source.basePath);
          objLoader.load(
            source.obj,
            onModelLoaded,
            onProgress,
            function (err) {
              handleLoadFailure(source, err);
            }
          );
        },
        undefined,
        function (err) {
          handleLoadFailure(source, err);
        }
      );
    }

    attemptLoad(candidateSources[0]);
  }

  function setLightingMode(mode) {
    currentLightingMode = mode;
    switch (mode) {
      case 'day':
        ambientLight.color.setHex(0xffffff);
        ambientLight.intensity = 0.45;
        dirLight.color.setHex(0xfff6eb);
        dirLight.intensity = 1.15;
        growLight.intensity = 0;
        renderer.toneMappingExposure = 0.95;
        break;
      case 'studio':
        ambientLight.color.setHex(0xf5f6fa);
        ambientLight.intensity = 1.2;
        dirLight.color.setHex(0xffffff);
        dirLight.intensity = 1.4;
        growLight.intensity = 0;
        renderer.toneMappingExposure = 1.1;
        break;
      case 'grow':
        // Phytolight Greenhouse Spectrum
        ambientLight.color.setHex(0x9b59b6);
        ambientLight.intensity = 0.7;
        dirLight.color.setHex(0xe056fd);
        dirLight.intensity = 1.6;
        growLight.color.setHex(0xff007f);
        growLight.intensity = 3.5;
        renderer.toneMappingExposure = 1.35;
        break;
      case 'night':
        ambientLight.color.setHex(0x192a56);
        ambientLight.intensity = 0.4;
        dirLight.color.setHex(0x487eb0);
        dirLight.intensity = 0.9;
        growLight.intensity = 0.5;
        growLight.color.setHex(0x2ed573);
        renderer.toneMappingExposure = 0.95;
        break;
    }
  }

  function toggleWireframe() {
    isWireframe = !isWireframe;
    if (modelGroup) {
      modelGroup.traverse(function (child) {
        if (child.isMesh && child.material) {
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach((m) => {
            if (m) m.wireframe = isWireframe;
          });
        }
      });
    }
  }

  function resetCamera() {
    if (!controls) return;
    const startPos = camera.position.clone();
    const targetPos = new THREE.Vector3(initialCameraPos.x, initialCameraPos.y, initialCameraPos.z);
    const startTarget = controls.target.clone();
    const endTarget = new THREE.Vector3(initialTarget.x, initialTarget.y, initialTarget.z);

    let progress = 0;
    const duration = 30; // frames

    function step() {
      progress++;
      const t = progress / duration;
      const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;

      camera.position.lerpVectors(startPos, targetPos, ease);
      controls.target.lerpVectors(startTarget, endTarget, ease);
      controls.update();

      if (progress < duration) {
        requestAnimationFrame(step);
      }
    }
    step();
  }

  // =========================================================================
  // Fullscreen Feature: Native + CSS Fullscreen Fallback
  // =========================================================================
  function isFullscreen() {
    return !!(
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement ||
      container.classList.contains('is-fullscreen')
    );
  }

  function toggleFullscreen() {
    if (!isFullscreen()) {
      if (container.requestFullscreen) {
        container.requestFullscreen().catch(() => enterCssFullscreen());
      } else if (container.webkitRequestFullscreen) {
        container.webkitRequestFullscreen();
      } else if (container.mozRequestFullScreen) {
        container.mozRequestFullScreen();
      } else if (container.msRequestFullscreen) {
        container.msRequestFullscreen();
      } else {
        enterCssFullscreen();
      }
    } else {
      if (document.exitFullscreen && document.fullscreenElement) {
        document.exitFullscreen().catch(() => exitCssFullscreen());
      } else if (document.webkitExitFullscreen && document.webkitFullscreenElement) {
        document.webkitExitFullscreen();
      } else if (document.mozCancelFullScreen && document.mozFullScreenElement) {
        document.mozCancelFullScreen();
      } else if (document.msExitFullscreen && document.msFullscreenElement) {
        document.msExitFullscreen();
      } else {
        exitCssFullscreen();
      }
    }
  }

  function enterCssFullscreen() {
    container.classList.add('is-fullscreen');
    document.body.style.overflow = 'hidden';
    updateFullscreenUi(true);
    onWindowResize();
  }

  function exitCssFullscreen() {
    container.classList.remove('is-fullscreen');
    document.body.style.overflow = '';
    updateFullscreenUi(false);
    onWindowResize();
  }

  function updateFullscreenUi(fsActive) {
    const fsBtn = document.getElementById('btn-fullscreen-3d');
    if (!fsBtn) return;
    const openIcon = fsBtn.querySelector('.fs-icon-open');
    const closeIcon = fsBtn.querySelector('.fs-icon-close');
    const btnText = fsBtn.querySelector('.fs-btn-text');

    if (fsActive) {
      fsBtn.title = 'Выйти из полноэкранного режима (Esc)';
      if (openIcon) openIcon.style.display = 'none';
      if (closeIcon) closeIcon.style.display = 'inline-block';
      if (btnText) btnText.textContent = 'Свернуть';
      fsBtn.classList.add('active');
    } else {
      fsBtn.title = 'На весь экран';
      if (openIcon) openIcon.style.display = 'inline-block';
      if (closeIcon) closeIcon.style.display = 'none';
      if (btnText) btnText.textContent = 'На весь экран';
      fsBtn.classList.remove('active');
    }
  }

  function setupFullscreenHandling() {
    ['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange', 'MSFullscreenChange'].forEach((evt) => {
      document.addEventListener(evt, () => {
        const active = isFullscreen();
        updateFullscreenUi(active);
        setTimeout(onWindowResize, 50);
        setTimeout(onWindowResize, 200);
      });
    });

    // ESC key listener for CSS fallback
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && container.classList.contains('is-fullscreen')) {
        exitCssFullscreen();
      }
      if ((e.key === 'f' || e.key === 'F' || e.key === 'а' || e.key === 'А') && !e.target.matches('input, textarea, select')) {
        if (container.matches(':hover') || isFullscreen()) {
          toggleFullscreen();
        }
      }
    });

    // Double-click on 3D canvas to toggle fullscreen
    canvas.addEventListener('dblclick', toggleFullscreen);
  }

  function setupToolbar() {
    // Auto-rotate Button
    const autoRotateBtn = document.getElementById('btn-auto-rotate');
    if (autoRotateBtn) {
      autoRotateBtn.addEventListener('click', function () {
        controls.autoRotate = !controls.autoRotate;
        controls.autoRotateSpeed = 2.0;
        this.classList.toggle('active', controls.autoRotate);
      });
    }

    // Lighting Mode buttons
    const lightBtns = document.querySelectorAll('[data-light-mode]');
    lightBtns.forEach((btn) => {
      btn.addEventListener('click', function () {
        lightBtns.forEach((b) => b.classList.remove('active'));
        this.classList.add('active');
        const mode = this.getAttribute('data-light-mode');
        setLightingMode(mode);
      });
    });

    // Wireframe Button
    const wireframeBtn = document.getElementById('btn-wireframe');
    if (wireframeBtn) {
      wireframeBtn.addEventListener('click', function () {
        toggleWireframe();
        this.classList.toggle('active', isWireframe);
      });
    }

    // Reset Camera Button
    const resetBtn = document.getElementById('btn-reset-cam');
    if (resetBtn) {
      resetBtn.addEventListener('click', resetCamera);
    }

    // Fullscreen 3D Button
    const fullscreenBtn = document.getElementById('btn-fullscreen-3d');
    if (fullscreenBtn) {
      fullscreenBtn.addEventListener('click', toggleFullscreen);
    }

    // Close 3D Button in Toolbar
    const closeBtn = document.getElementById('btn-close-3d');
    if (closeBtn) {
      closeBtn.addEventListener('click', close3DModel);
    }

    // Zoom Buttons
    const zoomInBtn = document.getElementById('btn-zoom-in');
    const zoomOutBtn = document.getElementById('btn-zoom-out');
    if (zoomInBtn) {
      zoomInBtn.addEventListener('click', () => {
        camera.position.addScaledVector(camera.getWorldDirection(new THREE.Vector3()), 1.8);
        controls.update();
      });
    }
    if (zoomOutBtn) {
      zoomOutBtn.addEventListener('click', () => {
        camera.position.addScaledVector(camera.getWorldDirection(new THREE.Vector3()), -1.8);
        controls.update();
      });
    }
  }

  function onWindowResize() {
    if (!container || !camera || !renderer) return;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 720;
    if (width === 0 || height === 0) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  let isAnimating = false;
  let animFrameId = null;

  function startAnimation() {
    if (!isAnimating) {
      isAnimating = true;
      animateLoop();
    }
  }

  function stopAnimation() {
    isAnimating = false;
    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
  }

  function animateLoop() {
    if (!isAnimating) return;
    animFrameId = requestAnimationFrame(animateLoop);
    if (controls) controls.update();
    if (renderer && scene && camera) {
      renderer.render(scene, camera);
    }
  }

  // =========================================================================
  // Open & Close 3D Model Control
  // =========================================================================
  let isModelInitialized = false;

  function open3DModel() {
    const closedCard = document.getElementById('model-closed-card');
    const closeBar = document.getElementById('model-close-bar');

    if (closedCard) {
      closedCard.classList.add('is-hidden');
      closedCard.style.display = 'none';
    }
    if (container) {
      container.classList.add('is-open');
      container.style.display = 'block';
    }
    if (closeBar) {
      closeBar.style.display = 'flex';
    }

    if (!isModelInitialized) {
      isModelInitialized = true;
      init();
    } else {
      onWindowResize();
      startAnimation();
    }

    setTimeout(() => {
      onWindowResize();
      if (window.scrollToFocalElement) {
        window.scrollToFocalElement('model-section');
      }
    }, 80);
  }

  function close3DModel() {
    const closedCard = document.getElementById('model-closed-card');
    const closeBar = document.getElementById('model-close-bar');

    // Exit fullscreen if active
    if (typeof isFullscreen === 'function' && isFullscreen()) {
      toggleFullscreen();
    }

    if (container) {
      container.classList.remove('is-open');
      container.style.display = 'none';
    }
    if (closeBar) {
      closeBar.style.display = 'none';
    }
    if (closedCard) {
      closedCard.classList.remove('is-hidden');
      closedCard.style.display = 'flex';
    }

    stopAnimation();

    setTimeout(() => {
      if (window.scrollToFocalElement) {
        window.scrollToFocalElement('model-section');
      }
    }, 50);
  }

  window.openGreenhouse3D = open3DModel;
  window.closeGreenhouse3D = close3DModel;

  function setupOpenCloseControls() {
    const openBtn = document.getElementById('btn-open-3d');
    if (openBtn) {
      openBtn.onclick = open3DModel;
      openBtn.addEventListener('click', open3DModel);
    }

    const closeBtnToolbar = document.getElementById('btn-close-3d');
    if (closeBtnToolbar) {
      closeBtnToolbar.onclick = close3DModel;
      closeBtnToolbar.addEventListener('click', close3DModel);
    }

    const closeBtnBottom = document.getElementById('btn-close-3d-bottom');
    if (closeBtnBottom) {
      closeBtnBottom.onclick = close3DModel;
      closeBtnBottom.addEventListener('click', close3DModel);
    }
  }

  // Bind Open/Close button triggers on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupOpenCloseControls);
  } else {
    setupOpenCloseControls();
  }
})();
