import * as THREE from 'three';

/**
 * Full-screen Three.js background scene:
 * - Renders a flowing shader gradient + drifting particle field in the site's palette.
 * - Responds subtly to scroll progress and cursor movement.
 * - Caps pixel ratio at 1.5, pauses when the tab is hidden, and falls back to a
 *   static CSS gradient when VFX is OFF, prefers-reduced-motion is set, or WebGL is unavailable.
 */

const canvas = document.getElementById('bg-three');
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

function isEffectsAllowed() {
  return !document.body.classList.contains('vfx-off') && !reducedMotionQuery.matches;
}

function showStaticFallback(useStatic) {
  document.body.classList.toggle('bg-static', useStatic);
}

// Check if WebGL is supported before creating the renderer
function hasWebGL(targetCanvas) {
  try {
    return !!(
      targetCanvas &&
      (targetCanvas.getContext('webgl2') || targetCanvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

if (!canvas || !hasWebGL(canvas)) {
  showStaticFallback(true);
} else {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: false,
      antialias: false,
      powerPreference: 'low-power'
    });
  } catch {
    showStaticFallback(true);
    renderer = null;
  }

  if (renderer) {
    // Cap pixel ratio at 1.5 so high-DPI screens stay fast and cool
    const updateSize = () => {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(window.innerWidth, window.innerHeight, false);
    };
    updateSize();

    const scene = new THREE.Scene();

    // Orthographic camera for the full-screen flowing shader backdrop
    const bgCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const bgScene = new THREE.Scene();

    // Perspective camera for the 3D drifting particle field
    const camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      50
    );
    camera.position.z = 8;

    // 1. Flowing Shader Gradient (uses exact portfolio palette)
    const gradientUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      uBg: { value: new THREE.Color('#080808') },
      uSurface: { value: new THREE.Color('#111111') },
      uAccent: { value: new THREE.Color('#c8f542') },
      uAccent2: { value: new THREE.Color('#f5c842') },
      uPink: { value: new THREE.Color('#ff5fa8') }
    };

    const gradientMaterial = new THREE.ShaderMaterial({
      uniforms: gradientUniforms,
      depthWrite: false,
      depthTest: false,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uScroll;
        uniform vec2 uMouse;
        uniform vec2 uResolution;
        uniform vec3 uBg;
        uniform vec3 uSurface;
        uniform vec3 uAccent;
        uniform vec3 uAccent2;
        uniform vec3 uPink;
        varying vec2 vUv;

        // Smooth 2D wave pattern for organic flowing gradient bands
        float wave(vec2 p, float t) {
          float w = sin(p.x * 2.1 + t * 0.45) * cos(p.y * 1.8 - t * 0.35);
          w += 0.5 * sin((p.x + p.y) * 3.2 - t * 0.6);
          return w * 0.5 + 0.5;
        }

        void main() {
          vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
          vec2 p = (vUv - 0.5) * aspect;

          // Subtle parallax shift from cursor and page scroll
          p += uMouse * 0.08;
          p.y -= uScroll * 0.28;

          float t = uTime * 0.45;
          float n1 = wave(p * 1.15, t);
          float n2 = wave(p * 1.65 + vec2(1.7, -1.2), t * 0.8 + 1.4);

          vec3 col = mix(uBg, uSurface, smoothstep(0.2, 0.85, n1));

          // Softly blend accent highlights at low intensity so foreground stays readable
          float limeGlow = smoothstep(0.55, 0.98, n1) * 0.085;
          float pinkGlow = smoothstep(0.60, 0.98, n2) * 0.065;
          float goldGlow = smoothstep(0.68, 1.0, (n1 + n2) * 0.5) * 0.055;

          col += uAccent * limeGlow;
          col += uPink * pinkGlow;
          col += uAccent2 * goldGlow;

          // Gentle vignette toward the edges
          float dist = length((vUv - 0.5) * aspect);
          col = mix(col, uBg, smoothstep(0.55, 1.15, dist) * 0.65);

          gl_FragColor = vec4(col, 1.0);
        }
      `
    });

    const bgQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), gradientMaterial);
    bgScene.add(bgQuad);

    // 2. Subtle Particle Field in the existing palette
    const particleCount = 85;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const scales = new Float32Array(particleCount);
    const seeds = new Float32Array(particleCount);

    const palette = [
      new THREE.Color('#c8f542'),
      new THREE.Color('#f5c842'),
      new THREE.Color('#ff5fa8'),
      new THREE.Color('#f0ede6')
    ];

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 12;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6;

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      scales[i] = 0.6 + Math.random() * 1.4;
      seeds[i] = Math.random() * Math.PI * 2;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    particleGeo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    particleGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

    const particleMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 1.5) }
      },
      vertexShader: /* glsl */ `
        attribute vec3 aColor;
        attribute float aScale;
        attribute float aSeed;
        uniform float uTime;
        uniform float uPixelRatio;
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          vColor = aColor;
          vec3 pos = position;

          // Gentle floating drift for each particle
          pos.y += sin(uTime * 0.35 + aSeed) * 0.35;
          pos.x += cos(uTime * 0.25 + aSeed * 1.3) * 0.28;

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = aScale * 18.0 * uPixelRatio * (1.0 / max(-mvPosition.z, 1.0));
          vAlpha = 0.22 + 0.14 * sin(uTime * 0.8 + aSeed);
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          // Soft circular glow with smooth falloff
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float strength = pow(1.0 - d * 2.0, 2.0);
          gl_FragColor = vec4(vColor, strength * vAlpha);
        }
      `
    });

    const particles = new THREE.Points(particleGeo, particleMaterial);
    scene.add(particles);

    // Track cursor and scroll smoothly (lerped each frame for gentle motion)
    const targetMouse = new THREE.Vector2(0, 0);
    const currentMouse = new THREE.Vector2(0, 0);
    let targetScroll = 0;
    let currentScroll = 0;

    function updateScrollTarget() {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      targetScroll = window.scrollY / maxScroll;
    }
    updateScrollTarget();

    window.addEventListener(
      'mousemove',
      (e) => {
        targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        targetMouse.y = -((e.clientY / window.innerHeight) * 2 - 1);
      },
      { passive: true }
    );
    window.addEventListener('scroll', updateScrollTarget, { passive: true });
    window.addEventListener('resize', () => {
      updateSize();
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      gradientUniforms.uResolution.value.set(window.innerWidth, window.innerHeight);
      particleMaterial.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 1.5);
      updateScrollTarget();
    });

    // Animation loop state (pauses when tab is hidden or VFX/reduced motion is off)
    let rafId = null;
    let elapsed = 0;
    let lastTimestamp = 0;

    renderer.autoClear = false;

    function renderFrame(timestamp) {
      if (document.hidden || !isEffectsAllowed()) {
        rafId = null;
        return;
      }

      if (!lastTimestamp) lastTimestamp = timestamp;
      const delta = Math.min((timestamp - lastTimestamp) / 1000, 0.1);
      lastTimestamp = timestamp;
      elapsed += delta;

      // Smoothly ease cursor and scroll values
      currentMouse.lerp(targetMouse, 0.05);
      currentScroll += (targetScroll - currentScroll) * 0.06;

      gradientUniforms.uTime.value = elapsed;
      gradientUniforms.uMouse.value.copy(currentMouse);
      gradientUniforms.uScroll.value = currentScroll;

      particleMaterial.uniforms.uTime.value = elapsed;
      particles.position.x = -currentMouse.x * 0.45;
      particles.position.y = currentScroll * 1.4 - currentMouse.y * 0.35;
      particles.rotation.y = currentMouse.x * 0.06;
      particles.rotation.x = -currentMouse.y * 0.04;

      renderer.clear();
      renderer.render(bgScene, bgCamera);
      renderer.render(scene, camera);

      rafId = requestAnimationFrame(renderFrame);
    }

    function syncBackgroundState() {
      const allowed = isEffectsAllowed();
      showStaticFallback(!allowed);

      if (allowed && !document.hidden) {
        if (!rafId) {
          lastTimestamp = 0;
          rafId = requestAnimationFrame(renderFrame);
        }
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else {
        syncBackgroundState();
      }
    });

    window.addEventListener('vfxchange', syncBackgroundState);
    reducedMotionQuery.addEventListener('change', syncBackgroundState);

    // Start either the WebGL scene or the static fallback depending on initial state
    syncBackgroundState();
  }
}
