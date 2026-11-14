/**
 * Interactive 3D Model Viewer for Greenhouse Project
 * Built with Three.js, OrbitControls, and GLTFLoader
 */

(function () {
  let scene, camera, renderer, controls;
  let modelGroup = null;
  let initialCameraPos = { x: 0, y: 3, z: 8 };
  let initialTarget = { x: 0, y: 1, z: 0 };
  let dirLight, ambientLight, growLight;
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
    scene.background = null; // Transparent or CSS gradient background

    // 2. Camera setup
    const aspect = container.clientWidth / container.clientHeight;
    camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 1000);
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
    renderer.toneMappingExposure = 1.2;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // 4. Orbit Controls
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 + 0.1; // Don't go below ground too much
    controls.minDistance = 2;
    controls.maxDistance = 25;
    controls.target.set(initialTarget.x, initialTarget.y, initialTarget.z);

    // 5. Lighting Setup
    setupLighting();

    // 6. Ground Shadow Receiver
    createShadowPlane();

    // 7. Load GLB Model
    loadModel();

    // 8. Event Listeners
    window.addEventListener('resize', onWindowResize);
    setupToolbar();

    // 9. Animation Loop
    animate();
  }

  function setupLighting() {
    // Ambient light
    ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    // Main Directional Sun
    dirLight = new THREE.DirectionalLight(0xfffaed, 1.8);
    dirLight.position.set(10, 15, 8);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 40;
    const d = 10;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    dirLight.shadow.bias = -0.0005;
    scene.add(dirLight);

    // Fill Light (Soft emerald tint from greenhouse ambient)
    const fillLight = new THREE.DirectionalLight(0x78e08f, 0.6);
    fillLight.position.set(-10, 8, -8);
    scene.add(fillLight);

    // Phytolight (Greenhouse grow-light spectrum for specialized mode)
    growLight = new THREE.PointLight(0xff1493, 0, 20);
    growLight.position.set(0, 5, 0);
    scene.add(growLight);
  }

  function createShadowPlane() {
    const shadowGeo = new THREE.PlaneGeometry(30, 30);
    const shadowMat = new THREE.ShadowMaterial({
      opacity: 0.35
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.01;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);
  }

  function loadModel() {
    const gltfLoader = new THREE.GLTFLoader();
    const modelPath = '3D модель/Мой первый 3D.glb';

    gltfLoader.load(
      modelPath,
      function (gltf) {
        modelGroup = gltf.scene;

        // Traverse meshes to enable shadows and optimize materials
        modelGroup.traverse(function (child) {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            if (child.material) {
              child.material.roughness = Math.min(child.material.roughness, 0.85);
              child.material.metalness = Math.max(child.material.metalness, 0.1);
              child.material.needsUpdate = true;
            }
          }
        });

        // Compute Bounding Box & Center Model
        const box = new THREE.Box3().setFromObject(modelGroup);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        // Center on X and Z, put bottom on ground Y = 0
        modelGroup.position.x = -center.x;
        modelGroup.position.y = -box.min.y;
        modelGroup.position.z = -center.z;

        scene.add(modelGroup);

        // Adjust camera to fit the model gracefully
        const maxDim = Math.max(size.x, size.y, size.z);
        const fov = camera.fov * (Math.PI / 180);
        let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2)) * 1.6;
        cameraZ = Math.max(cameraZ, 4);

        initialCameraPos = { x: cameraZ * 0.7, y: maxDim * 0.75, z: cameraZ * 0.9 };
        initialTarget = { x: 0, y: size.y * 0.4, z: 0 };

        camera.position.set(initialCameraPos.x, initialCameraPos.y, initialCameraPos.z);
        camera.lookAt(initialTarget.x, initialTarget.y, initialTarget.z);
        controls.target.set(initialTarget.x, initialTarget.y, initialTarget.z);
        controls.update();

        // Hide Loader
        if (loaderEl) {
          loaderEl.classList.add('loaded');
          setTimeout(() => {
            loaderEl.style.display = 'none';
          }, 500);
        }
      },
      function (xhr) {
        if (xhr.lengthComputable) {
          const percent = Math.round((xhr.loaded / xhr.total) * 100);
          if (progressFill) progressFill.style.width = percent + '%';
          if (loaderText) loaderText.textContent = `Загрузка 3D модели... ${percent}%`;
        }
      },
      function (error) {
        console.error('Error loading 3D model:', error);
        if (loaderText) {
          loaderText.innerHTML = '<span style="color:#e74c3c">Ошибка загрузки 3D модели. Нажмите для повтора</span>';
          loaderText.style.cursor = 'pointer';
          loaderText.onclick = () => location.reload();
        }
      }
    );
  }

  function setLightingMode(mode) {
    currentLightingMode = mode;
    switch (mode) {
      case 'day':
        ambientLight.color.setHex(0xffffff);
        ambientLight.intensity = 0.85;
        dirLight.color.setHex(0xfffaed);
        dirLight.intensity = 1.8;
        growLight.intensity = 0;
        renderer.toneMappingExposure = 1.2;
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
          child.material.wireframe = isWireframe;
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
      fullscreenBtn.addEventListener('click', function () {
        if (!document.fullscreenElement) {
          container.requestFullscreen().catch((err) => console.log(err));
        } else {
          document.exitFullscreen();
        }
      });
    }

    // Zoom Buttons
    const zoomInBtn = document.getElementById('btn-zoom-in');
    const zoomOutBtn = document.getElementById('btn-zoom-out');
    if (zoomInBtn) {
      zoomInBtn.addEventListener('click', () => {
        camera.position.addScaledVector(camera.getWorldDirection(new THREE.Vector3()), 1.2);
        controls.update();
      });
    }
    if (zoomOutBtn) {
      zoomOutBtn.addEventListener('click', () => {
        camera.position.addScaledVector(camera.getWorldDirection(new THREE.Vector3()), -1.2);
        controls.update();
      });
    }
  }

  function onWindowResize() {
    if (!container || !camera || !renderer) return;
    const width = container.clientWidth;
    const height = container.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }

  function animate() {
    requestAnimationFrame(animate);
    if (controls) controls.update();
    if (renderer && scene && camera) {
      renderer.render(scene, camera);
    }
  }

  // Initialize on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
