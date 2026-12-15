import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CUBE_THEMES,
  CameraPresetId,
  CubeAppearance,
  CubeMove,
  CubeSize,
  CubeThemeId,
  ParticleTheme,
  SerializedCubeState,
} from '../types/game';

interface CubieRecord {
  homeKey: string;
  group: THREE.Group;
  gridPos: THREE.Vector3;
  stickerMeshes: { mesh: THREE.Mesh; colorKey: string }[];
}

export interface RubikCallbacks {
  onMoveExecuted: (
    moveCount: number,
    isSolved: boolean,
    isUserMove: boolean,
    lastNotation?: string
  ) => void;
  onFirstUserMove: () => void;
  onScrambleComplete: () => void;
  onAutoSolveComplete: () => void;
  onMoveHistoryChanged: (canUndo: boolean, moveCount: number) => void;
}

// Reusable math temporaries (Zero GC in render loop)
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _q1 = new THREE.Quaternion();
const _camTargetPos = new THREE.Vector3();
const _raycaster = new THREE.Raycaster();
const _pointerNdc = new THREE.Vector2();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createRoundedSquareShape(size: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const h = size / 2;
  const r = Math.min(radius, h * 0.45);
  s.moveTo(-h + r, -h);
  s.lineTo(h - r, -h);
  s.quadraticCurveTo(h, -h, h, -h + r);
  s.lineTo(h, h - r);
  s.quadraticCurveTo(h, h, h - r, h);
  s.lineTo(-h + r, h);
  s.quadraticCurveTo(-h, h, -h, h - r);
  s.lineTo(-h, -h + r);
  s.quadraticCurveTo(-h, -h, -h + r, -h);
  return s;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.54)');
  grad.addColorStop(0.45, 'rgba(0, 0, 0, 0.22)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createParticleTexture(theme: Exclude<ParticleTheme, 'none'>): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  if (theme === 'rain') {
    canvas.width = 32;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createLinearGradient(16, 0, 16, 128);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.3, 'rgba(220,238,255,0.45)');
    grad.addColorStop(0.75, 'rgba(220,238,255,0.85)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(13, 8, 6, 112, 3);
    ctx.fill();
  } else if (theme === 'stars') {
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    const cx = 64;
    const cy = 64;

    // Soft outer halo
    const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, 60);
    halo.addColorStop(0, 'rgba(255,255,255,1)');
    halo.addColorStop(0.16, 'rgba(255,252,240,0.72)');
    halo.addColorStop(0.45, 'rgba(220,232,255,0.16)');
    halo.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 128, 128);

    // Subtle 4-point star flare rays
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 48);
    ctx.quadraticCurveTo(cx + 3, cy - 3, cx + 48, cy);
    ctx.quadraticCurveTo(cx + 3, cy + 3, cx, cy + 48);
    ctx.quadraticCurveTo(cx - 3, cy + 3, cx - 48, cy);
    ctx.quadraticCurveTo(cx - 3, cy - 3, cx, cy - 48);
    ctx.closePath();
    ctx.fill();
  } else {
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.55)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class RubikSceneController {
  private container: HTMLElement;
  private callbacks: RubikCallbacks;
  private isSoftwareGl: boolean;

  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private controls: OrbitControls;
  private envTexture: THREE.Texture;

  // Lighting
  private keyLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private rimLight: THREE.DirectionalLight;

  // Cube state
  private cubeRoot = new THREE.Group();
  private slicePivot = new THREE.Group();
  private coreMesh: THREE.Mesh;
  private shadowPlane: THREE.Mesh;
  private hoverHighlight: THREE.Mesh;
  private hoverShaderMat: THREE.ShaderMaterial;
  private hoverAlpha = 0;
  private hoverSweepPhase = 0;
  private hoverBaseScale = 0.84;
  private hoverLocalZOffset = 0.025;
  private hoverScaleFactor = 1.0;
  private lastHighlightSticker: THREE.Mesh | null = null;
  private animatedHoverStickers = new Set<THREE.Mesh>();
  private cubies: CubieRecord[] = [];
  private clickableStickers: THREE.Mesh[] = [];
  private size: CubeSize = 3;
  private themeId: CubeThemeId = 'nocturne';
  private activeAppearance: CubeAppearance = CUBE_THEMES.nocturne;
  private spacing = 1.04;

  // Materials cache for cleanup
  private bodyMaterial: THREE.MeshStandardMaterial;
  private stickerMaterials: Record<string, THREE.MeshPhysicalMaterial> = {};
  private astralUniforms = {
    uStarTime: { value: 0 },
    uStarIntensity: { value: 0.58 },
  };
  private sharedGeometries: THREE.BufferGeometry[] = [];
  private disposableTextures: THREE.Texture[] = [];

  // 360-degree atmospheric particles
  private particlePoints: THREE.Points | null = null;
  private particleGeo: THREE.BufferGeometry | null = null;
  private particleMat: THREE.PointsMaterial | null = null;
  private particleTex: THREE.Texture | null = null;
  private particleTheme: ParticleTheme = 'stars';
  private particleCount = 160;
  private particleVelocities: Float32Array = new Float32Array(0);
  private particleBaseColors: Float32Array = new Float32Array(0);
  private particlePhases: Float32Array = new Float32Array(0);

  // Move & animation queue
  private moveQueue: {
    move: CubeMove;
    duration: number;
    recordHistory: boolean;
    isUserMove: boolean;
    fromAngle?: number;
    targetAngleOverride?: number;
    quarterTurns?: number;
  }[] = [];

  private activeTurn: {
    move: CubeMove;
    cubies: CubieRecord[];
    elapsed: number;
    duration: number;
    recordHistory: boolean;
    isUserMove: boolean;
    axisVec: THREE.Vector3;
    startAngle: number;
    targetAngle: number;
    quarterTurns: number;
  } | null = null;

  private moveHistory: CubeMove[] = [];
  private userMoveCount = 0;
  private isScrambling = false;
  private isAutoSolving = false;
  private isTitleIdle = true;
  private solvedBounceTime = 0;

  // Camera smooth transition & keyboard orbit
  private camTransitionActive = false;
  private camPresetDest = new THREE.Vector3(6.4, 4.6, 5.6);
  private autoRotateEnabled = false;
  private cameraOrbitOnly = false;
  private heldKeys = new Set<string>();

  // Interactive real-time face dragging
  private pendingDrag: {
    pointerId: number;
    cubie: CubieRecord;
    faceNormal: THREE.Vector3;
    startX: number;
    startY: number;
  } | null = null;

  private liveDrag: {
    pointerId: number;
    axis: 'x' | 'y' | 'z';
    layer: number;
    axisVec: THREE.Vector3;
    cubies: CubieRecord[];
    screenDir: THREE.Vector2;
    rotSign: number;
    startX: number;
    startY: number;
    currentAngle: number;
    targetAngle: number;
    lastProjectedPx: number;
    velocityPx: number;
  } | null = null;

  // Hover raycasting throttle
  private lastHoverRaycast = 0;
  private hoveredSticker: THREE.Mesh | null = null;

  // Loop management
  private frameId = 0;
  private isDisposed = false;
  private lastTime = performance.now();
  private elapsedClock = 0;

  private onTurnSound: () => void;

  constructor(
    container: HTMLElement,
    callbacks: RubikCallbacks,
    onTurnSound: () => void
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.onTurnSound = onTurnSound;
    this.isSoftwareGl = detectSoftwareWebGL();

    this.scene = new THREE.Scene();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
    this.camera.position.set(6.4, 4.6, 5.6);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    container.appendChild(this.renderer.domElement);

    // Studio reflection environment
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envTexture;
    pmrem.dispose();

    // 3-point warm/cool studio lighting
    this.hemiLight = new THREE.HemisphereLight(0xdfe8f5, 0x3b2f28, 0.85);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff1de, 1.85);
    this.keyLight.position.set(6, 9, 7);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.width = 1024;
    this.keyLight.shadow.mapSize.height = 1024;
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 25;
    const d = 4.5;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0xa7c5eb, 0.9);
    this.rimLight.position.set(-6, -3, -6);
    this.scene.add(this.rimLight);

    // OrbitControls for full 360 perspective control
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.075;
    this.controls.enablePan = false;
    this.controls.minDistance = 4.4;
    this.controls.maxDistance = 14.5;
    this.controls.rotateSpeed = 0.85;
    this.controls.zoomSpeed = 0.8;
    this.controls.minPolarAngle = 0.04;
    this.controls.maxPolarAngle = Math.PI - 0.04;
    this.controls.addEventListener('start', () => {
      this.camTransitionActive = false;
    });
    this.applyViewportFraming(width, height, true);

    // Luminous inner astral core & contact shadow (glimpsed softly through translucent resin)
    const coreGeo = new THREE.SphereGeometry(0.85, 24, 24);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x222838,
      emissive: 0xf5c98c,
      emissiveIntensity: 0.28,
      metalness: 0.58,
      roughness: 0.24,
    });
    this.coreMesh = new THREE.Mesh(coreGeo, coreMat);
    this.coreMesh.renderOrder = 0;
    this.cubeRoot.add(this.coreMesh);
    this.cubeRoot.add(this.slicePivot);
    this.scene.add(this.cubeRoot);

    // Multi-contrast optical hover reticle (crisp across pure white, pastel & dark tiles)
    const hoverGeo = new THREE.PlaneGeometry(1, 1);
    this.hoverShaderMat = new THREE.ShaderMaterial({
      uniforms: {
        uAlpha: { value: 0 },
        uTime: { value: 0 },
        uSweep: { value: 0 },
        uTileLuma: { value: 0.5 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uAlpha;
        uniform float uTime;
        uniform float uSweep;
        uniform float uTileLuma;

        float sdRoundBox(vec2 p, vec2 b, float r) {
          vec2 q = abs(p) - b + r;
          return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
        }

        void main() {
          if (uAlpha < 0.01) discard;
          vec2 p = vUv - 0.5;
          float d = sdRoundBox(p, vec2(0.415), 0.088);

          // Dual-contrast optical bezel: dark ink halo outside + luminous rim inside
          float outerDarkHalo = smoothstep(0.044, 0.016, d) * smoothstep(-0.002, 0.018, d);
          float innerGlowRing = smoothstep(0.016, 0.002, d) * smoothstep(-0.032, -0.005, d);

          // Precision corner reticle accents
          float cornerMask = smoothstep(0.18, 0.30, max(abs(p.x), abs(p.y)));
          float cornerBeat = 0.86 + 0.14 * sin(uTime * 4.2);
          float cornerBoost = innerGlowRing * cornerMask * 0.55 * cornerBeat;

          // Interior optical prism & sweeping diagonal glint
          float insideMask = smoothstep(0.008, -0.012, d);
          float diagCoord = (vUv.x * 0.72 + vUv.y * 0.68) - 0.18;
          float sweepPos = mix(-0.45, 1.45, uSweep);
          float glintBand = exp(-pow((diagCoord - sweepPos) * 5.8, 2.0));
          float softRimWash = smoothstep(-0.22, -0.005, d) * insideMask;

          // Adapt palette to underlying sticker luminance so white/pastel tiles pop cleanly!
          float isLightTile = smoothstep(0.42, 0.76, uTileLuma);
          vec3 darkHaloCol = mix(vec3(0.03, 0.04, 0.07), vec3(0.07, 0.09, 0.14), isLightTile);
          vec3 ringCol = mix(vec3(1.0, 0.96, 0.88), vec3(0.96, 0.72, 0.36), isLightTile * 0.78);
          vec3 sweepCol = mix(vec3(1.0, 0.97, 0.92), vec3(0.28, 0.52, 0.82), isLightTile * 0.55);

          float darkAlpha = outerDarkHalo * mix(0.62, 0.82, isLightTile);
          float ringAlpha = clamp(innerGlowRing * mix(0.88, 0.98, isLightTile) + cornerBoost, 0.0, 1.0);
          float interiorAlpha = insideMask * (
            softRimWash * mix(0.16, 0.11, isLightTile) +
            glintBand * mix(0.42, 0.30, isLightTile)
          );

          vec3 finalCol = darkHaloCol * darkAlpha + ringCol * ringAlpha + sweepCol * interiorAlpha;
          float totalAlpha = clamp(max(darkAlpha, max(ringAlpha, interiorAlpha)), 0.0, 1.0) * uAlpha;
          if (totalAlpha < 0.008) discard;

          gl_FragColor = vec4(finalCol / max(totalAlpha, 0.001), totalAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    });
    this.hoverHighlight = new THREE.Mesh(hoverGeo, this.hoverShaderMat);
    this.hoverHighlight.visible = false;
    this.hoverHighlight.renderOrder = 6;
    this.scene.add(this.hoverHighlight);

    const shadowTex = createContactShadowTexture();
    this.disposableTextures.push(shadowTex);
    const shadowGeo = new THREE.PlaneGeometry(5.8, 5.8);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.52,
    });
    this.shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    this.shadowPlane.rotation.x = -Math.PI / 2;
    this.shadowPlane.position.y = -2.35;
    this.scene.add(this.shadowPlane);

    const theme = this.activeAppearance;
    const initTranslucency = theme.translucency ?? 0.34;
    this.astralUniforms.uStarIntensity.value = theme.starIntensity ?? 0.55;
    this.bodyMaterial = new THREE.MeshStandardMaterial({
      color: theme.bodyColor,
      roughness: theme.bodyRoughness,
      metalness: 0.12,
      transparent: true,
      opacity: THREE.MathUtils.clamp(1.0 - initTranslucency * 0.42, 0.62, 1.0),
      depthWrite: true,
    });
    this.initStickerMaterials();
    this.buildCube(this.size);
    this.initParticles('stars');

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.startLoop();
  }

  private initStickerMaterials() {
    const theme = this.activeAppearance;
    const translucency = theme.translucency ?? 0.34;
    const stickerOpacity = THREE.MathUtils.clamp(1.0 - translucency * 0.56, 0.56, 1.0);
    const entries = Object.entries(theme.colors) as [string, string][];

    entries.forEach(([key, hex]) => {
      const mat = new THREE.MeshPhysicalMaterial({
        color: hex,
        roughness: theme.stickerRoughness,
        metalness: 0.04,
        clearcoat: theme.stickerClearcoat,
        clearcoatRoughness: 0.11,
        ior: 1.52,
        reflectivity: 0.88,
        transparent: true,
        opacity: stickerOpacity,
        depthWrite: true,
      });

      mat.customProgramCacheKey = () => 'tesser-astral-sticker-v1';
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.uStarTime = this.astralUniforms.uStarTime;
        shader.uniforms.uStarIntensity = this.astralUniforms.uStarIntensity;

        shader.vertexShader = shader.vertexShader
          .replace(
            '#include <common>',
            `#include <common>
            attribute vec2 aStarUv;
            varying vec2 vStarUv;`
          )
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
            vStarUv = aStarUv;`
          );

        shader.fragmentShader = shader.fragmentShader
          .replace(
            '#include <common>',
            `#include <common>
            varying vec2 vStarUv;
            uniform float uStarTime;
            uniform float uStarIntensity;

            float tesserHash(vec2 p) {
              p = fract(p * vec2(123.34, 456.21));
              p += dot(p, p + 45.32);
              return fract(p.x * p.y);
            }

            float tesserNoise(vec2 p) {
              vec2 i = floor(p);
              vec2 f = fract(p);
              vec2 u = f * f * (3.0 - 2.0 * f);
              float a = tesserHash(i);
              float b = tesserHash(i + vec2(1.0, 0.0));
              float c = tesserHash(i + vec2(0.0, 1.0));
              float d = tesserHash(i + vec2(1.0, 1.0));
              return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
            }

            float tesserStarLayer(vec2 uv, float scale, float density, float flareMix, float time) {
              vec2 gv = fract(uv * scale) - 0.5;
              vec2 id = floor(uv * scale);
              float rnd = tesserHash(id);
              if (rnd < density) return 0.0;

              vec2 offset = vec2(fract(rnd * 37.1) - 0.5, fract(rnd * 91.7) - 0.5) * 0.58;
              vec2 dVec = gv - offset;
              float d = length(dVec);
              float radius = mix(0.055, 0.135, fract(rnd * 19.3));
              float core = smoothstep(radius, 0.0, d);
              float halo = exp(-d * 18.0) * 0.36;

              float rays = 0.0;
              if (flareMix > 0.01 && rnd > 0.90) {
                float rx = exp(-abs(dVec.y) * 44.0) * exp(-abs(dVec.x) * 10.0);
                float ry = exp(-abs(dVec.x) * 44.0) * exp(-abs(dVec.y) * 10.0);
                rays = (rx + ry) * flareMix;
              }

              float twinkle = 0.68 + 0.32 * sin(time * (1.1 + fract(rnd * 13.7) * 1.7) + rnd * 42.0);
              return clamp((core + halo + rays) * twinkle, 0.0, 1.25);
            }`
          )
          .replace(
            '#include <color_fragment>',
            `#include <color_fragment>
            float tesserGlowAmount = 0.0;
            vec3 tesserGlowCol = vec3(1.0);
            if (uStarIntensity > 0.01) {
              vec2 starParallax = normalize(vViewPosition + vec3(0.0001)).xy * 0.014;
              vec2 suv = vStarUv + starParallax;

              float neb = 0.65 * tesserNoise(suv * 2.9) + 0.35 * tesserNoise(suv * 6.1 + vec2(3.1, 1.7));
              float sFine = tesserStarLayer(suv, 14.5, 0.78, 0.0, uStarTime);
              float sHero = tesserStarLayer(suv + vec2(0.41, 0.73), 6.2, 0.84, 0.42, uStarTime * 0.88);
              float starField = clamp(sFine * 0.62 + sHero * 0.95, 0.0, 1.25);

              float tileLuma = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
              float isLight = smoothstep(0.50, 0.80, tileLuma);

              // Subtle cosmic nebula shading inside the tile while preserving face hue
              float nebMod = mix(mix(0.86, 1.07, neb), mix(0.91, 1.02, neb), isLight);
              diffuseColor.rgb *= mix(1.0, nebMod, uStarIntensity * 0.85);

              // Adaptive starlight tint: warm ivory on rich colors, champagne/indigo pearl on white faces
              vec3 starTint = mix(
                vec3(1.0, 0.97, 0.90),
                mix(vec3(0.86, 0.64, 0.28), vec3(0.48, 0.56, 0.78), step(0.5, fract(suv.x * 9.0))),
                isLight * 0.82
              );
              diffuseColor.rgb = mix(diffuseColor.rgb, starTint, clamp(starField * mix(0.75, 0.46, isLight) * uStarIntensity, 0.0, 0.85));

              tesserGlowAmount = starField * mix(0.48, 0.18, isLight) * uStarIntensity;
              tesserGlowCol = starTint;
            }`
          )
          .replace(
            '#include <emissivemap_fragment>',
            `#include <emissivemap_fragment>
            totalEmissiveRadiance += tesserGlowCol * tesserGlowAmount;`
          );
      };

      this.stickerMaterials[key] = mat;
    });
  }

  public setTheme(themeId: CubeThemeId) {
    this.themeId = themeId;
    if (themeId !== 'custom') {
      this.setAppearance(CUBE_THEMES[themeId]);
    }
  }

  public setAppearance(appearance: CubeAppearance) {
    this.activeAppearance = appearance;
    const starIntensity = appearance.starIntensity ?? 0.55;
    const translucency = appearance.translucency ?? 0.34;
    this.astralUniforms.uStarIntensity.value = starIntensity;

    this.bodyMaterial.color.set(appearance.bodyColor);
    this.bodyMaterial.roughness = appearance.bodyRoughness;
    this.bodyMaterial.opacity = THREE.MathUtils.clamp(1.0 - translucency * 0.42, 0.62, 1.0);

    const stickerOpacity = THREE.MathUtils.clamp(1.0 - translucency * 0.56, 0.56, 1.0);
    const entries = Object.entries(appearance.colors) as [string, string][];
    entries.forEach(([key, hex]) => {
      const mat = this.stickerMaterials[key];
      if (mat) {
        mat.color.set(hex);
        mat.roughness = appearance.stickerRoughness;
        mat.clearcoat = appearance.stickerClearcoat;
        mat.opacity = stickerOpacity;
      }
    });
  }

  public setLightingTone(tone: 'warm' | 'cool' | 'neutral') {
    if (tone === 'warm') {
      this.keyLight.color.setHex(0xffe8cc);
      this.hemiLight.color.setHex(0xf3e4d3);
      this.hemiLight.groundColor.setHex(0x3a281d);
      this.rimLight.color.setHex(0xd4a373);
    } else if (tone === 'cool') {
      this.keyLight.color.setHex(0xe8f0ff);
      this.hemiLight.color.setHex(0xcfe0f5);
      this.hemiLight.groundColor.setHex(0x1b2432);
      this.rimLight.color.setHex(0x88b4e6);
    } else {
      this.keyLight.color.setHex(0xffffff);
      this.hemiLight.color.setHex(0xf5f2ed);
      this.hemiLight.groundColor.setHex(0x6e665c);
      this.rimLight.color.setHex(0xd8d2c8);
    }
  }

  private getSafeMarginsPx(w: number): { top: number; bottom: number; side: number } {
    if (w < 640) {
      return this.isTitleIdle
        ? { top: 108, bottom: 252, side: 44 }
        : { top: 104, bottom: 120, side: 42 };
    }
    if (w < 768) {
      return this.isTitleIdle
        ? { top: 128, bottom: 204, side: 64 }
        : { top: 80, bottom: 118, side: 56 };
    }
    if (w < 1024) {
      return this.isTitleIdle
        ? { top: 144, bottom: 192, side: 88 }
        : { top: 76, bottom: 72, side: 92 };
    }
    return this.isTitleIdle
      ? { top: 158, bottom: 186, side: 140 }
      : { top: 74, bottom: 74, side: 230 };
  }

  private getIdealOrbitDistance(w: number, h: number): number {
    const aspect = Math.max(0.4, w / Math.max(1, h));
    const fov = aspect < 0.85 ? 46 : 42;
    const tanHalfV = Math.tan(THREE.MathUtils.degToRad(fov / 2));

    const scaleFactor = this.size === 2 ? 1.26 : this.size === 3 ? 1.0 : 0.78;
    const edgeLen = ((this.size - 1) * 1.03 + 0.96) * scaleFactor;
    const isoSpan = edgeLen * 1.42;

    const { top, bottom, side } = this.getSafeMarginsPx(w);
    const availW = Math.max(180, w - side * 2);
    const availH = Math.max(160, h - top - bottom);

    const hFill = this.isTitleIdle ? (w >= 1024 ? 0.66 : 0.72) : (w >= 1024 ? 0.62 : 0.72);
    const wFill = w >= 1024 ? 0.72 : 0.80;

    // Ensure the rotating 3D cube fits comfortably inside both clear width & clear height
    const distForH = (isoSpan * h) / (2 * tanHalfV * availH * hFill);
    const distForW = (isoSpan * h) / (2 * tanHalfV * availW * wFill);

    return THREE.MathUtils.clamp(Math.max(8.8, distForH, distForW), 8.8, 18.5);
  }

  private applyViewportFraming(w: number, h: number, adjustDistance = false) {
    const aspect = Math.max(0.4, w / Math.max(1, h));
    // Widen FOV slightly on narrow portrait screens for comfortable perspective
    this.camera.fov = aspect < 0.85 ? 46 : 42;
    this.camera.aspect = w / Math.max(1, h);

    // Center cube vertically inside the open canvas gap between top & bottom UI on every screen
    const { top, bottom } = this.getSafeMarginsPx(w);
    const yShiftPx = Math.round((bottom - top) / 2);
    if (Math.abs(yShiftPx) > 2) {
      this.camera.setViewOffset(w, h, 0, yShiftPx, w, h);
    } else {
      this.camera.clearViewOffset();
    }
    this.camera.updateProjectionMatrix();

    const idealDist = this.getIdealOrbitDistance(w, h);
    this.controls.minDistance = Math.max(4.4, idealDist * 0.55);
    this.controls.maxDistance = Math.max(15.0, idealDist * 1.45);

    if (adjustDistance) {
      const currentLen = this.camera.position.length() || idealDist;
      if (Math.abs(currentLen - idealDist) > 0.2) {
        this.camera.position.normalize().multiplyScalar(idealDist);
      }
      if (this.camTransitionActive) {
        this.camPresetDest.normalize().multiplyScalar(idealDist);
      }
    }
  }

  public setTitleIdle(idle: boolean) {
    this.isTitleIdle = idle;
    if (!this.isSoftwareGl) {
      this.controls.autoRotate = idle || this.autoRotateEnabled;
      this.controls.autoRotateSpeed = idle ? 0.42 : 1.0;
    }
    if (idle) {
      this.hoveredSticker = null;
    }
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.applyViewportFraming(w, h, true);
  }

  public setAutoRotate(enabled: boolean) {
    this.autoRotateEnabled = enabled;
    if (!this.isSoftwareGl) {
      this.controls.autoRotate = this.isTitleIdle || enabled;
      this.controls.autoRotateSpeed = this.isTitleIdle ? 0.42 : 1.0;
    }
  }

  public setCameraOrbitOnly(enabled: boolean) {
    this.cameraOrbitOnly = enabled;
    if (enabled) {
      this.hoverHighlight.visible = false;
      this.hoveredSticker = null;
    }
  }

  public setParticleTheme(theme: ParticleTheme) {
    if (this.particleTheme === theme) return;
    this.particleTheme = theme;
    this.initParticles(theme);
  }

  private initParticles(theme: ParticleTheme) {
    if (this.particlePoints) {
      this.scene.remove(this.particlePoints);
      this.particleGeo?.dispose();
      this.particleMat?.dispose();
      this.particleTex?.dispose();
      this.particlePoints = null;
      this.particleGeo = null;
      this.particleMat = null;
      this.particleTex = null;
    }
    if (theme === 'none') return;

    this.particleCount = theme === 'stars' ? 360 : theme === 'rain' ? 220 : 150;
    const positions = new Float32Array(this.particleCount * 3);
    const colors = new Float32Array(this.particleCount * 3);
    this.particleVelocities = new Float32Array(this.particleCount * 3);
    this.particleBaseColors = new Float32Array(this.particleCount * 3);
    this.particlePhases = new Float32Array(this.particleCount);

    const starPalette = [
      new THREE.Color('#fff9ee'),
      new THREE.Color('#ffe5b8'),
      new THREE.Color('#cfe4ff'),
      new THREE.Color('#f7d8cc'),
    ];
    const tmpColor = new THREE.Color();

    for (let i = 0; i < this.particleCount; i++) {
      this.particlePhases[i] = Math.random() * Math.PI * 2;

      if (theme === 'stars') {
        // Full 360-degree spherical sky shell so stars surround every orbit angle
        const u = Math.random() * 2 - 1;
        const theta = Math.random() * Math.PI * 2;
        const sqrtOneMinusU2 = Math.sqrt(Math.max(0, 1 - u * u));
        const radius = 14 + Math.random() * 22;
        positions[i * 3] = radius * sqrtOneMinusU2 * Math.cos(theta);
        positions[i * 3 + 1] = radius * u;
        positions[i * 3 + 2] = radius * sqrtOneMinusU2 * Math.sin(theta);

        this.particleVelocities[i * 3] = 0;
        this.particleVelocities[i * 3 + 1] = 0;
        this.particleVelocities[i * 3 + 2] = 0;

        const chosen = starPalette[i % starPalette.length];
        const brightness = 0.55 + Math.random() * 0.45;
        this.particleBaseColors[i * 3] = chosen.r * brightness;
        this.particleBaseColors[i * 3 + 1] = chosen.g * brightness;
        this.particleBaseColors[i * 3 + 2] = chosen.b * brightness;
      } else if (theme === 'rain') {
        // Full 360-degree cylinder around the cube
        const angle = Math.random() * Math.PI * 2;
        const radius = 3.2 + Math.random() * 11.5;
        positions[i * 3] = Math.cos(angle) * radius;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 18;
        positions[i * 3 + 2] = Math.sin(angle) * radius;

        this.particleVelocities[i * 3] = -0.45;
        this.particleVelocities[i * 3 + 1] = -6.2 - Math.random() * 3.2;
        this.particleVelocities[i * 3 + 2] = 0;

        tmpColor.set('#c4dcf2');
        this.particleBaseColors[i * 3] = tmpColor.r;
        this.particleBaseColors[i * 3 + 1] = tmpColor.g;
        this.particleBaseColors[i * 3 + 2] = tmpColor.b;
      } else {
        // 360-degree spherical distribution for dust / fireflies
        const u = Math.random() * 2 - 1;
        const theta = Math.random() * Math.PI * 2;
        const sqrtOneMinusU2 = Math.sqrt(Math.max(0, 1 - u * u));
        const radius = 3.2 + Math.random() * 9.5;
        positions[i * 3] = radius * sqrtOneMinusU2 * Math.cos(theta);
        positions[i * 3 + 1] = radius * u * 0.85;
        positions[i * 3 + 2] = radius * sqrtOneMinusU2 * Math.sin(theta);

        if (theme === 'fireflies') {
          this.particleVelocities[i * 3] = (Math.random() - 0.5) * 0.35;
          this.particleVelocities[i * 3 + 1] = (Math.random() - 0.25) * 0.28;
          this.particleVelocities[i * 3 + 2] = (Math.random() - 0.5) * 0.35;
          tmpColor.set(i % 2 === 0 ? '#e4f79b' : '#f7d98b');
        } else {
          this.particleVelocities[i * 3] = (Math.random() - 0.5) * 0.14;
          this.particleVelocities[i * 3 + 1] = 0.04 + Math.random() * 0.14;
          this.particleVelocities[i * 3 + 2] = (Math.random() - 0.5) * 0.14;
          tmpColor.set('#f7dfc2');
        }
        this.particleBaseColors[i * 3] = tmpColor.r;
        this.particleBaseColors[i * 3 + 1] = tmpColor.g;
        this.particleBaseColors[i * 3 + 2] = tmpColor.b;
      }

      colors[i * 3] = this.particleBaseColors[i * 3];
      colors[i * 3 + 1] = this.particleBaseColors[i * 3 + 1];
      colors[i * 3 + 2] = this.particleBaseColors[i * 3 + 2];
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const tex = createParticleTexture(theme);
    this.particleTex = tex;

    const mat = new THREE.PointsMaterial({
      size: theme === 'stars' ? 0.52 : theme === 'rain' ? 0.38 : theme === 'fireflies' ? 0.24 : 0.19,
      map: tex,
      vertexColors: true,
      transparent: true,
      opacity: theme === 'rain' ? 0.42 : theme === 'stars' ? 0.92 : 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.particleGeo = geo;
    this.particleMat = mat;
    this.particlePoints = new THREE.Points(geo, mat);
    this.particlePoints.frustumCulled = false;
    this.scene.add(this.particlePoints);
  }

  public buildCube(size: CubeSize) {
    this.moveQueue = [];
    this.activeTurn = null;
    this.liveDrag = null;
    this.pendingDrag = null;
    this.controls.enabled = true;
    this.moveHistory = [];
    this.userMoveCount = 0;
    this.isScrambling = false;
    this.isAutoSolving = false;
    this.hoverHighlight.visible = false;
    this.hoveredSticker = null;
    this.lastHighlightSticker = null;
    this.hoverAlpha = 0;
    this.animatedHoverStickers.clear();
    this.slicePivot.rotation.set(0, 0, 0);
    this.slicePivot.quaternion.identity();

    for (const c of this.cubies) {
      this.cubeRoot.remove(c.group);
      this.slicePivot.remove(c.group);
    }
    this.cubies = [];
    this.clickableStickers = [];
    this.sharedGeometries.forEach((g) => g.dispose());
    this.sharedGeometries = [];

    this.size = size;
    const scaleFactor = size === 2 ? 1.26 : size === 3 ? 1.0 : 0.78;
    this.spacing = 1.03 * scaleFactor;
    const cubieDim = 0.96 * scaleFactor;
    const bevel = 0.055 * scaleFactor;

    const bodyShape = createRoundedSquareShape(cubieDim - bevel * 2, 0.11 * scaleFactor);
    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: cubieDim - bevel * 2,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 3,
      curveSegments: 4,
    });
    bodyGeo.center();

    const stickerDim = cubieDim * 0.81;
    const stickerBevel = 0.014 * scaleFactor;
    const stickerShape = createRoundedSquareShape(
      stickerDim - stickerBevel * 2,
      0.08 * scaleFactor
    );
    const stickerGeo = new THREE.ExtrudeGeometry(stickerShape, {
      depth: 0.024 * scaleFactor,
      bevelEnabled: true,
      bevelThickness: stickerBevel,
      bevelSize: stickerBevel,
      bevelSegments: 2,
      curveSegments: 4,
    });
    stickerGeo.center();
    this.sharedGeometries.push(bodyGeo, stickerGeo);

    this.hoverScaleFactor = scaleFactor;
    this.hoverBaseScale = cubieDim * 0.89;
    this.hoverLocalZOffset = 0.028 * scaleFactor;
    this.hoverHighlight.scale.setScalar(this.hoverBaseScale);

    const halfSpan = ((size - 1) / 2) * this.spacing;
    this.coreMesh.scale.setScalar(halfSpan * 0.95);
    this.shadowPlane.position.y = -(halfSpan + cubieDim * 0.55 + 0.75);

    const offset = (size - 1) / 2;
    const stickerOffset = cubieDim / 2 + 0.012 * scaleFactor;

    for (let ix = 0; ix < size; ix++) {
      for (let iy = 0; iy < size; iy++) {
        for (let iz = 0; iz < size; iz++) {
          const isExterior =
            ix === 0 ||
            ix === size - 1 ||
            iy === 0 ||
            iy === size - 1 ||
            iz === 0 ||
            iz === size - 1;
          if (!isExterior) continue;

          const gx = ix - offset;
          const gy = iy - offset;
          const gz = iz - offset;

          const group = new THREE.Group();
          group.position.set(gx * this.spacing, gy * this.spacing, gz * this.spacing);

          const bodyMesh = new THREE.Mesh(bodyGeo, this.bodyMaterial);
          bodyMesh.castShadow = !this.isSoftwareGl;
          bodyMesh.receiveShadow = !this.isSoftwareGl;
          bodyMesh.renderOrder = 1;
          group.add(bodyMesh);

          const stickerMeshes: { mesh: THREE.Mesh; colorKey: string }[] = [];
          const record: CubieRecord = {
            homeKey: `${ix},${iy},${iz}`,
            group,
            gridPos: new THREE.Vector3(gx, gy, gz),
            stickerMeshes,
          };

          const faceSeeds: Record<string, [number, number]> = {
            front: [0.11, 0.17],
            back: [1.37, 0.43],
            up: [2.29, 0.81],
            down: [0.63, 1.91],
            right: [1.83, 2.47],
            left: [2.71, 1.19],
          };

          const addSticker = (
            colorKey: string,
            pos: [number, number, number],
            rot: [number, number, number],
            tileCol: number,
            tileRow: number
          ) => {
            const tileGeo = stickerGeo.clone();
            const posAttr = tileGeo.getAttribute('position');
            const starUvs = new Float32Array(posAttr.count * 2);
            const [seedX, seedY] = faceSeeds[colorKey] ?? [0, 0];
            for (let vi = 0; vi < posAttr.count; vi++) {
              const lx = THREE.MathUtils.clamp(posAttr.getX(vi) / stickerDim + 0.5, 0, 1);
              const ly = THREE.MathUtils.clamp(posAttr.getY(vi) / stickerDim + 0.5, 0, 1);
              starUvs[vi * 2] = (tileCol + lx) / size + seedX;
              starUvs[vi * 2 + 1] = (tileRow + ly) / size + seedY;
            }
            tileGeo.setAttribute('aStarUv', new THREE.BufferAttribute(starUvs, 2));
            this.sharedGeometries.push(tileGeo);

            const mesh = new THREE.Mesh(tileGeo, this.stickerMaterials[colorKey]);
            mesh.position.set(pos[0], pos[1], pos[2]);
            mesh.rotation.set(rot[0], rot[1], rot[2]);
            mesh.renderOrder = 2;
            mesh.layers.enable(1);
            mesh.userData = {
              cubie: record,
              colorKey,
              basePos: new THREE.Vector3(pos[0], pos[1], pos[2]),
              normalDir: new THREE.Vector3(pos[0], pos[1], pos[2]).normalize(),
              hoverLift: 0,
            };
            group.add(mesh);
            stickerMeshes.push({ mesh, colorKey });
            this.clickableStickers.push(mesh);
          };

          if (ix === size - 1)
            addSticker('right', [stickerOffset, 0, 0], [0, Math.PI / 2, 0], size - 1 - iz, iy);
          if (ix === 0)
            addSticker('left', [-stickerOffset, 0, 0], [0, -Math.PI / 2, 0], iz, iy);
          if (iy === size - 1)
            addSticker('up', [0, stickerOffset, 0], [-Math.PI / 2, 0, 0], ix, size - 1 - iz);
          if (iy === 0)
            addSticker('down', [0, -stickerOffset, 0], [Math.PI / 2, 0, 0], ix, iz);
          if (iz === size - 1)
            addSticker('front', [0, 0, stickerOffset], [0, 0, 0], ix, iy);
          if (iz === 0)
            addSticker('back', [0, 0, -stickerOffset], [0, Math.PI, 0], size - 1 - ix, iy);

          this.cubeRoot.add(group);
          this.cubies.push(record);
        }
      }
    }

    if (this.camera && this.controls) {
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.applyViewportFraming(w, h, true);
    }

    this.callbacks.onMoveHistoryChanged(false, 0);
  }

  public setCameraPreset(preset: CameraPresetId) {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const idealDist = this.getIdealOrbitDistance(w, h);
    const dist = Math.max(this.camera.position.length() || idealDist, idealDist * 0.88);
    const dirs: Record<CameraPresetId, [number, number, number]> = {
      iso: [0.64, 0.48, 0.60],
      front: [0, 0.08, 1],
      back: [0, 0.08, -1],
      top: [0.001, 1, 0.06],
      bottom: [0.001, -1, 0.06],
      left: [-1, 0.08, 0],
      right: [1, 0.08, 0],
    };
    const d = dirs[preset];
    this.camPresetDest
      .set(d[0], d[1], d[2])
      .normalize()
      .multiplyScalar(THREE.MathUtils.clamp(dist, this.controls.minDistance + 0.6, this.controls.maxDistance - 1.5));
    this.camTransitionActive = true;
  }

  public scramble() {
    if (this.isAutoSolving || this.isScrambling || this.liveDrag) return;
    this.buildCube(this.size);
    this.isScrambling = true;

    const count = this.size === 2 ? 14 : this.size === 3 ? 22 : 30;
    const axes: ('x' | 'y' | 'z')[] = ['x', 'y', 'z'];
    const offset = (this.size - 1) / 2;
    const layers: number[] = [];
    for (let i = 0; i < this.size; i++) {
      layers.push(i - offset);
    }

    let lastAxis: string | null = null;
    for (let i = 0; i < count; i++) {
      const availAxes = axes.filter((a) => a !== lastAxis);
      const axis = availAxes[Math.floor(Math.random() * availAxes.length)];
      lastAxis = axis;
      const layer = layers[Math.floor(Math.random() * layers.length)];
      const direction: 1 | -1 = Math.random() > 0.5 ? 1 : -1;
      this.enqueueMove(
        {
          axis,
          layer,
          direction,
          notation: this.formatNotation(axis, layer, direction),
        },
        0.075,
        true,
        false
      );
    }
  }

  public resetSolved() {
    this.buildCube(this.size);
  }

  public undo() {
    if (this.isScrambling || this.isAutoSolving || this.liveDrag || this.moveHistory.length === 0) {
      return;
    }
    if (this.activeTurn || this.moveQueue.length > 0) return;
    const last = this.moveHistory.pop()!;
    const inverse: CubeMove = {
      axis: last.axis,
      layer: last.layer,
      direction: (last.direction * -1) as 1 | -1,
      notation: this.formatNotation(last.axis, last.layer, (last.direction * -1) as 1 | -1),
    };
    this.enqueueMove(inverse, 0.2, false, false);
    this.callbacks.onMoveHistoryChanged(this.moveHistory.length > 0, this.userMoveCount);
  }

  public stepHint() {
    if (this.isScrambling || this.isAutoSolving || this.liveDrag || this.moveHistory.length === 0) {
      return;
    }
    if (this.activeTurn || this.moveQueue.length > 0) return;
    this.compactHistory();
    if (this.moveHistory.length === 0) return;
    const last = this.moveHistory.pop()!;
    const inverse: CubeMove = {
      axis: last.axis,
      layer: last.layer,
      direction: (last.direction * -1) as 1 | -1,
      notation: this.formatNotation(last.axis, last.layer, (last.direction * -1) as 1 | -1),
    };
    // Mark isUserMove=false so hint doesn't falsely claim a speedrun record
    this.enqueueMove(inverse, 0.22, false, false);
    this.callbacks.onMoveHistoryChanged(this.moveHistory.length > 0, this.userMoveCount);
  }

  public autoSolve() {
    if (this.isScrambling || this.isAutoSolving || this.liveDrag || this.moveHistory.length === 0) {
      return;
    }
    this.compactHistory();
    if (this.moveHistory.length === 0) return;

    this.isAutoSolving = true;
    const toReverse = [...this.moveHistory].reverse();
    this.moveHistory = [];

    toReverse.forEach((m) => {
      this.enqueueMove(
        {
          axis: m.axis,
          layer: m.layer,
          direction: (m.direction * -1) as 1 | -1,
          notation: m.notation,
        },
        0.13,
        false,
        false
      );
    });
    this.callbacks.onMoveHistoryChanged(false, this.userMoveCount);
  }

  /**
   * Executes a single notation move ("R", "U'", "F2", etc.) or an entire sequence ("R U R' U'")
   * Used both for keyboard shortcuts and the interactive Beginner's Guide!
   */
  public executeNotationSequence(seq: string, isUserMove = true) {
    if (this.isScrambling || this.isAutoSolving || this.liveDrag) return;
    const tokens = seq
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    const offset = (this.size - 1) / 2;

    for (const token of tokens) {
      const base = token[0]?.toUpperCase();
      const isDouble = token.includes('2');
      const isPrime = token.includes("'");
      const dir: 1 | -1 = isPrime ? -1 : 1;

      let move: CubeMove | null = null;
      switch (base) {
        case 'R':
          move = { axis: 'x', layer: offset, direction: (-1 * dir) as 1 | -1, notation: token };
          break;
        case 'L':
          move = { axis: 'x', layer: -offset, direction: (1 * dir) as 1 | -1, notation: token };
          break;
        case 'U':
          move = { axis: 'y', layer: offset, direction: (-1 * dir) as 1 | -1, notation: token };
          break;
        case 'D':
          move = { axis: 'y', layer: -offset, direction: (1 * dir) as 1 | -1, notation: token };
          break;
        case 'F':
          move = { axis: 'z', layer: offset, direction: (-1 * dir) as 1 | -1, notation: token };
          break;
        case 'B':
          move = { axis: 'z', layer: -offset, direction: (1 * dir) as 1 | -1, notation: token };
          break;
        case 'M':
          if (this.size === 3) {
            move = { axis: 'x', layer: 0, direction: (1 * dir) as 1 | -1, notation: token };
          }
          break;
      }

      if (move) {
        if (isUserMove && this.userMoveCount === 0 && !this.isScrambling) {
          this.callbacks.onFirstUserMove();
        }
        const reps = isDouble ? 2 : 1;
        for (let r = 0; r < reps; r++) {
          this.enqueueMove({ ...move }, 0.21, true, isUserMove);
        }
      }
    }
  }

  public executeKeyboardNotation(key: string, inverse: boolean) {
    const token = inverse ? `${key.toUpperCase()}'` : key.toUpperCase();
    this.executeNotationSequence(token, true);
  }

  private formatNotation(axis: 'x' | 'y' | 'z', layer: number, direction: 1 | -1): string {
    // Match standard Rubik notation relative to +X(R)/-X(L), +Y(U)/-Y(D), +Z(F)/-Z(B)
    if (axis === 'x') {
      if (layer > 0) return direction === -1 ? 'R' : "R'";
      if (layer < 0) return direction === 1 ? 'L' : "L'";
      return direction === 1 ? 'M' : "M'";
    }
    if (axis === 'y') {
      if (layer > 0) return direction === -1 ? 'U' : "U'";
      if (layer < 0) return direction === 1 ? 'D' : "D'";
      return direction === 1 ? 'E' : "E'";
    }
    if (layer > 0) return direction === -1 ? 'F' : "F'";
    if (layer < 0) return direction === 1 ? 'B' : "B'";
    return direction === -1 ? 'S' : "S'";
  }

  private compactHistory() {
    const stack: CubeMove[] = [];
    for (const m of this.moveHistory) {
      const top = stack[stack.length - 1];
      if (top && top.axis === m.axis && Math.abs(top.layer - m.layer) < 0.01) {
        if (top.direction !== m.direction) {
          stack.pop();
          continue;
        }
        const second = stack[stack.length - 2];
        if (
          second &&
          second.axis === m.axis &&
          Math.abs(second.layer - m.layer) < 0.01 &&
          second.direction === m.direction
        ) {
          stack.pop();
          stack.pop();
          const invDir = (m.direction * -1) as 1 | -1;
          stack.push({
            ...m,
            direction: invDir,
            notation: this.formatNotation(m.axis, m.layer, invDir),
          });
          continue;
        }
      }
      stack.push(m);
    }
    this.moveHistory = stack;
  }

  private pushHistoryMove(move: CubeMove) {
    const top = this.moveHistory[this.moveHistory.length - 1];
    if (
      top &&
      top.axis === move.axis &&
      Math.abs(top.layer - move.layer) < 0.01 &&
      top.direction !== move.direction
    ) {
      this.moveHistory.pop();
    } else {
      this.moveHistory.push(move);
    }
  }

  private enqueueMove(
    move: CubeMove,
    duration: number,
    recordHistory: boolean,
    isUserMove: boolean
  ) {
    if (this.moveQueue.length > 64) return;
    this.moveQueue.push({ move, duration, recordHistory, isUserMove });
  }

  private startNextTurn() {
    if (this.activeTurn || this.liveDrag || this.moveQueue.length === 0) return;
    const item = this.moveQueue.shift()!;
    const { move, duration, recordHistory, isUserMove, fromAngle, targetAngleOverride, quarterTurns } = item;

    const layerCubies = this.cubies.filter(
      (c) => Math.abs(c.gridPos[move.axis] - move.layer) < 0.12
    );

    this.slicePivot.position.set(0, 0, 0);
    this.slicePivot.rotation.set(0, 0, 0);
    this.slicePivot.quaternion.identity();

    for (const c of layerCubies) {
      this.slicePivot.attach(c.group);
    }

    const axisVec = new THREE.Vector3(
      move.axis === 'x' ? 1 : 0,
      move.axis === 'y' ? 1 : 0,
      move.axis === 'z' ? 1 : 0
    );

    const startA = fromAngle ?? 0;
    const targetA = targetAngleOverride ?? move.direction * (Math.PI / 2);
    const qTurns = quarterTurns ?? move.direction;

    this.slicePivot.setRotationFromAxisAngle(axisVec, startA);

    this.activeTurn = {
      move,
      cubies: layerCubies,
      elapsed: 0,
      duration,
      recordHistory,
      isUserMove,
      axisVec,
      startAngle: startA,
      targetAngle: targetA,
      quarterTurns: qTurns,
    };

    if (!this.isScrambling && qTurns !== 0) {
      this.onTurnSound();
    }
  }

  private finishActiveTurn() {
    if (!this.activeTurn) return;
    const {
      move,
      cubies,
      recordHistory,
      isUserMove,
      axisVec,
      targetAngle,
      quarterTurns,
    } = this.activeTurn;

    this.slicePivot.setRotationFromAxisAngle(axisVec, targetAngle);
    this.slicePivot.updateMatrixWorld(true);

    _q1.setFromAxisAngle(axisVec, targetAngle);

    for (const c of cubies) {
      this.cubeRoot.attach(c.group);
      c.gridPos.applyQuaternion(_q1);
      const snapCoord = (v: number) =>
        this.size % 2 === 0 ? Math.round(v - 0.5) + 0.5 : Math.round(v);
      c.gridPos.set(
        snapCoord(c.gridPos.x),
        snapCoord(c.gridPos.y),
        snapCoord(c.gridPos.z)
      );
      c.group.position.set(
        c.gridPos.x * this.spacing,
        c.gridPos.y * this.spacing,
        c.gridPos.z * this.spacing
      );
      this.snapQuaternionToRightAngles(c.group.quaternion);
    }

    this.slicePivot.rotation.set(0, 0, 0);
    this.slicePivot.quaternion.identity();

    const absTurns = Math.abs(quarterTurns);
    if (absTurns > 0) {
      if (recordHistory) {
        const singleDir = (Math.sign(quarterTurns) || 1) as 1 | -1;
        for (let i = 0; i < absTurns; i++) {
          this.pushHistoryMove({
            axis: move.axis,
            layer: move.layer,
            direction: singleDir,
            notation: this.formatNotation(move.axis, move.layer, singleDir),
          });
        }
      }
      if (isUserMove) {
        this.userMoveCount += 1;
      }
    }

    this.activeTurn = null;
    const wasAutoSolving = this.isAutoSolving;

    if (this.moveQueue.length === 0) {
      if (this.isScrambling) {
        this.isScrambling = false;
        this.userMoveCount = 0;
        this.callbacks.onScrambleComplete();
      } else if (this.isAutoSolving) {
        this.isAutoSolving = false;
        this.callbacks.onAutoSolveComplete();
      }
    }

    const solved = !this.isScrambling && this.checkIsSolved();
    if (solved && (isUserMove || wasAutoSolving)) {
      this.solvedBounceTime = 0.6;
      this.moveHistory = [];
    }

    this.callbacks.onMoveHistoryChanged(this.moveHistory.length > 0, this.userMoveCount);
    if (!this.isScrambling && absTurns > 0) {
      this.callbacks.onMoveExecuted(
        this.userMoveCount,
        solved,
        isUserMove && !wasAutoSolving,
        move.notation
      );
    }
  }

  private snapQuaternionToRightAngles(q: THREE.Quaternion) {
    const m = new THREE.Matrix4().makeRotationFromQuaternion(q);
    const e = m.elements;
    const snapAxis = (x: number, y: number, z: number): [number, number, number] => {
      const ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z);
      if (ax >= ay && ax >= az) return [Math.sign(x) || 1, 0, 0];
      if (ay >= ax && ay >= az) return [0, Math.sign(y) || 1, 0];
      return [0, 0, Math.sign(z) || 1];
    };
    const [x0, x1, x2] = snapAxis(e[0], e[1], e[2]);
    const [y0, y1, y2] = snapAxis(e[4], e[5], e[6]);
    const [z0, z1, z2] = snapAxis(e[8], e[9], e[10]);
    m.set(x0, y0, z0, 0, x1, y1, z1, 0, x2, y2, z2, 0, 0, 0, 0, 1);
    q.setFromRotationMatrix(m).normalize();
  }

  public checkIsSolved(): boolean {
    if (this.cubies.length === 0) return false;
    const faceBuckets: Record<string, Set<string>> = {
      '+x': new Set(),
      '-x': new Set(),
      '+y': new Set(),
      '-y': new Set(),
      '+z': new Set(),
      '-z': new Set(),
    };

    const localForward = new THREE.Vector3();
    for (const cubie of this.cubies) {
      for (const s of cubie.stickerMeshes) {
        s.mesh.getWorldQuaternion(_q1);
        localForward.set(0, 0, 1).applyQuaternion(_q1);
        const ax = Math.abs(localForward.x);
        const ay = Math.abs(localForward.y);
        const az = Math.abs(localForward.z);
        let bucket = '';
        if (ax > ay && ax > az) bucket = localForward.x > 0 ? '+x' : '-x';
        else if (ay > ax && ay > az) bucket = localForward.y > 0 ? '+y' : '-y';
        else bucket = localForward.z > 0 ? '+z' : '-z';
        faceBuckets[bucket].add(s.colorKey);
      }
    }

    return Object.values(faceBuckets).every((set) => set.size === 1);
  }

  private bindEvents() {
    const dom = this.renderer.domElement;

    const updateHover = (e: PointerEvent) => {
      if (
        this.cameraOrbitOnly ||
        this.pendingDrag ||
        this.liveDrag ||
        this.isScrambling ||
        this.isAutoSolving
      ) {
        if (this.hoveredSticker) {
          this.hoveredSticker = null;
        }
        return;
      }

      const now = performance.now();
      if (now - this.lastHoverRaycast < 28) return;
      this.lastHoverRaycast = now;

      const rect = dom.getBoundingClientRect();
      _pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      _raycaster.setFromCamera(_pointerNdc, this.camera);
      _raycaster.layers.set(1);
      const hits = _raycaster.intersectObjects(this.clickableStickers, false);

      if (hits.length > 0) {
        const hitMesh = hits[0].object as THREE.Mesh;
        if (hitMesh !== this.hoveredSticker) {
          this.hoveredSticker = hitMesh;
          this.lastHighlightSticker = hitMesh;
          this.animatedHoverStickers.add(hitMesh);
          this.hoverSweepPhase = 0;

          // Compute perceptual luminance of the tile so white/pastel faces get crisp optical contrast
          const mat = hitMesh.material as THREE.MeshPhysicalMaterial;
          if (mat && mat.color) {
            const c = mat.color;
            const luma = 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;
            this.hoverShaderMat.uniforms.uTileLuma.value = luma;
          }
        }
        dom.style.cursor = 'grab';
      } else if (this.hoveredSticker) {
        this.hoveredSticker = null;
        dom.style.cursor = 'default';
      }
    };

    const onPointerLeave = () => {
      if (this.hoveredSticker) {
        this.hoveredSticker = null;
        dom.style.cursor = 'default';
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (this.isScrambling || this.isAutoSolving) return;
      if (this.cameraOrbitOnly || e.button !== 0) return;
      if (this.activeTurn || this.liveDrag || this.moveQueue.length > 0) return;

      const rect = dom.getBoundingClientRect();
      _pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      _raycaster.setFromCamera(_pointerNdc, this.camera);
      _raycaster.layers.set(1);
      const hits = _raycaster.intersectObjects(this.clickableStickers, false);

      if (hits.length > 0) {
        const hit = hits[0];
        const cubie = hit.object.userData.cubie as CubieRecord | undefined;
        if (!cubie || !hit.face) return;

        const worldNormal = hit.face.normal
          .clone()
          .transformDirection(hit.object.matrixWorld)
          .normalize();
        const ax = Math.abs(worldNormal.x);
        const ay = Math.abs(worldNormal.y);
        const az = Math.abs(worldNormal.z);
        const snappedNormal = new THREE.Vector3();
        if (ax >= ay && ax >= az) snappedNormal.set(Math.sign(worldNormal.x), 0, 0);
        else if (ay >= ax && ay >= az) snappedNormal.set(0, Math.sign(worldNormal.y), 0);
        else snappedNormal.set(0, 0, Math.sign(worldNormal.z));

        this.controls.enabled = false;
        this.hoveredSticker = null;
        this.hoverAlpha = 0;
        this.hoverHighlight.visible = false;
        dom.style.cursor = 'grabbing';

        this.pendingDrag = {
          pointerId: e.pointerId,
          cubie,
          faceNormal: snappedNormal,
          startX: e.clientX,
          startY: e.clientY,
        };
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      // 1. Update live interactive slice drag if locked onto a slice
      if (this.liveDrag && e.pointerId === this.liveDrag.pointerId) {
        const dx = e.clientX - this.liveDrag.startX;
        const dy = e.clientY - this.liveDrag.startY;
        const projectedPx = dx * this.liveDrag.screenDir.x + dy * this.liveDrag.screenDir.y;
        this.liveDrag.velocityPx = projectedPx - this.liveDrag.lastProjectedPx;
        this.liveDrag.lastProjectedPx = projectedPx;

        // Smooth interactive follow (135px = 90 degrees feel)
        this.liveDrag.targetAngle = THREE.MathUtils.clamp(
          this.liveDrag.rotSign * projectedPx * 0.0118,
          -Math.PI * 1.15,
          Math.PI * 1.15
        );
        return;
      }

      // 2. Lock onto slice once pointer moves past 6px threshold
      if (this.pendingDrag && e.pointerId === this.pendingDrag.pointerId) {
        const dx = e.clientX - this.pendingDrag.startX;
        const dy = e.clientY - this.pendingDrag.startY;
        if (Math.hypot(dx, dy) < 6) return;

        const { cubie, faceNormal, startX, startY, pointerId } = this.pendingDrag;
        this.pendingDrag = null;

        const candidates: THREE.Vector3[] = [];
        if (Math.abs(faceNormal.x) < 0.5) candidates.push(new THREE.Vector3(1, 0, 0));
        if (Math.abs(faceNormal.y) < 0.5) candidates.push(new THREE.Vector3(0, 1, 0));
        if (Math.abs(faceNormal.z) < 0.5) candidates.push(new THREE.Vector3(0, 0, 1));

        const dragVec = new THREE.Vector2(dx, dy).normalize();
        const originWorld = cubie.group.getWorldPosition(_v1);
        const originNdc = originWorld.clone().project(this.camera);

        let bestCand = candidates[0];
        let bestScreenDir = new THREE.Vector2(1, 0);
        let bestAbsDot = -1;

        for (const cand of candidates) {
          const tipWorld = originWorld.clone().add(cand);
          const tipNdc = tipWorld.project(this.camera);
          const screenDir = new THREE.Vector2(
            tipNdc.x - originNdc.x,
            -(tipNdc.y - originNdc.y)
          );
          if (screenDir.lengthSq() < 1e-6) continue;
          screenDir.normalize();
          const dot = Math.abs(screenDir.dot(dragVec));
          if (dot > bestAbsDot) {
            bestAbsDot = dot;
            bestCand = cand;
            bestScreenDir = screenDir;
          }
        }

        // Cross product determines exact right-hand-rule rotation axis for +bestCand
        const rotAxisVec = _v2.crossVectors(faceNormal, bestCand);
        let axis: 'x' | 'y' | 'z' = 'y';
        let rotSign = 1;
        if (Math.abs(rotAxisVec.x) > 0.5) {
          axis = 'x';
          rotSign = Math.sign(rotAxisVec.x) || 1;
        } else if (Math.abs(rotAxisVec.y) > 0.5) {
          axis = 'y';
          rotSign = Math.sign(rotAxisVec.y) || 1;
        } else {
          axis = 'z';
          rotSign = Math.sign(rotAxisVec.z) || 1;
        }

        const layer = cubie.gridPos[axis];
        const layerCubies = this.cubies.filter((c) => Math.abs(c.gridPos[axis] - layer) < 0.12);

        this.slicePivot.position.set(0, 0, 0);
        this.slicePivot.rotation.set(0, 0, 0);
        this.slicePivot.quaternion.identity();
        for (const c of layerCubies) {
          this.slicePivot.attach(c.group);
        }

        const axisVec = new THREE.Vector3(
          axis === 'x' ? 1 : 0,
          axis === 'y' ? 1 : 0,
          axis === 'z' ? 1 : 0
        );
        const projectedPx = dx * bestScreenDir.x + dy * bestScreenDir.y;

        this.liveDrag = {
          pointerId,
          axis,
          layer,
          axisVec,
          cubies: layerCubies,
          screenDir: bestScreenDir,
          rotSign,
          startX,
          startY,
          currentAngle: 0,
          targetAngle: THREE.MathUtils.clamp(
            rotSign * projectedPx * 0.0118,
            -Math.PI * 1.15,
            Math.PI * 1.15
          ),
          lastProjectedPx: projectedPx,
          velocityPx: 0,
        };
        return;
      }

      // 3. Otherwise handle hover highlight
      updateHover(e);
    };

    const finalizeLiveDrag = () => {
      if (this.pendingDrag) {
        this.pendingDrag = null;
        this.controls.enabled = true;
        dom.style.cursor = 'grab';
        return;
      }
      if (!this.liveDrag) return;

      const drag = this.liveDrag;
      this.liveDrag = null;
      this.controls.enabled = true;
      dom.style.cursor = 'grab';

      // Determine nearest 90-degree detent (including quick flick support!)
      const halfPi = Math.PI / 2;
      let quarterTurns = Math.round(drag.targetAngle / halfPi);
      if (quarterTurns === 0) {
        const hasFlick = Math.abs(drag.velocityPx) > 3.5 || Math.abs(drag.targetAngle) > 0.24;
        if (hasFlick) {
          quarterTurns = Math.sign(drag.targetAngle) || 1;
        }
      }
      quarterTurns = THREE.MathUtils.clamp(quarterTurns, -2, 2);

      const snapAngle = quarterTurns * halfPi;
      const singleDir = (Math.sign(quarterTurns) || 1) as 1 | -1;

      if (quarterTurns !== 0 && this.userMoveCount === 0) {
        this.callbacks.onFirstUserMove();
      }

      if (quarterTurns !== 0) {
        this.onTurnSound();
      }

      this.activeTurn = {
        move: {
          axis: drag.axis,
          layer: drag.layer,
          direction: singleDir,
          notation:
            Math.abs(quarterTurns) === 2
              ? `${this.formatNotation(drag.axis, drag.layer, singleDir)}2`
              : this.formatNotation(drag.axis, drag.layer, singleDir),
        },
        cubies: drag.cubies,
        elapsed: 0,
        duration: quarterTurns === 0 ? 0.12 : 0.16,
        recordHistory: quarterTurns !== 0,
        isUserMove: quarterTurns !== 0,
        axisVec: drag.axisVec,
        startAngle: drag.currentAngle,
        targetAngle: snapAngle,
        quarterTurns,
      };
    };

    const onPointerUp = (e: PointerEvent) => {
      if (
        (this.pendingDrag && e.pointerId === this.pendingDrag.pointerId) ||
        (this.liveDrag && e.pointerId === this.liveDrag.pointerId)
      ) {
        finalizeLiveDrag();
      }
    };

    const onResize = () => {
      if (this.isDisposed) return;
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.applyViewportFraming(w, h, true);
      this.renderer.setSize(w, h);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      this.heldKeys.add(e.code);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      this.heldKeys.delete(e.code);
    };
    const onBlur = () => {
      this.heldKeys.clear();
      finalizeLiveDrag();
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(this.frameId);
      window.clearTimeout(this.frameId);
    };
    const onContextRestored = () => {
      if (!this.isDisposed) {
        this.lastTime = performance.now();
        this.startLoop();
      }
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointerleave', onPointerLeave);
    dom.addEventListener('webglcontextlost', onContextLost);
    dom.addEventListener('webglcontextrestored', onContextRestored);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    this.cleanupListeners = () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointerleave', onPointerLeave);
      dom.removeEventListener('webglcontextlost', onContextLost);
      dom.removeEventListener('webglcontextrestored', onContextRestored);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }

  private cleanupListeners: () => void = () => {};

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || !gl.fenceSync) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.isDisposed) return;
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private startLoop() {
    const tick = () => {
      if (this.isDisposed) return;
      const now = performance.now();
      const dt = Math.min((now - this.lastTime) / 1000, 0.05);
      this.lastTime = now;
      this.elapsedClock += dt;

      this.update(dt);
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      this.frameId = window.setTimeout(tick, 16);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  private update(dt: number) {
    // 1. Live interactive slice drag smoothing
    if (this.liveDrag) {
      this.liveDrag.currentAngle = THREE.MathUtils.damp(
        this.liveDrag.currentAngle,
        this.liveDrag.targetAngle,
        28,
        dt
      );
      this.slicePivot.setRotationFromAxisAngle(
        this.liveDrag.axisVec,
        this.liveDrag.currentAngle
      );
    } else {
      // 2. Queued or snap-back slice turn animation
      if (!this.activeTurn && this.moveQueue.length > 0) {
        this.startNextTurn();
      }
      if (this.activeTurn) {
        this.activeTurn.elapsed += dt;
        const rawT = Math.min(this.activeTurn.elapsed / this.activeTurn.duration, 1);
        // Smooth quintic ease-out for silky magnetic settle
        const eased = 1 - Math.pow(1 - rawT, 4);
        const angle = THREE.MathUtils.lerp(
          this.activeTurn.startAngle,
          this.activeTurn.targetAngle,
          eased
        );
        this.slicePivot.setRotationFromAxisAngle(this.activeTurn.axisVec, angle);
        if (rawT >= 1) {
          this.finishActiveTurn();
        }
      }
    }

    // 3. Smooth camera preset transitions
    if (this.camTransitionActive) {
      const alpha = 1 - Math.exp(-8 * dt);
      _camTargetPos.copy(this.camera.position).lerp(this.camPresetDest, alpha);
      this.camera.position.copy(_camTargetPos);
      if (this.camera.position.distanceTo(this.camPresetDest) < 0.03) {
        this.camera.position.copy(this.camPresetDest);
        this.camTransitionActive = false;
      }
    }

    // 4. Keyboard spherical camera orbiting (Arrow keys)
    const rotSpeed = 1.9 * dt;
    if (
      this.heldKeys.has('ArrowLeft') ||
      this.heldKeys.has('ArrowRight') ||
      this.heldKeys.has('ArrowUp') ||
      this.heldKeys.has('ArrowDown')
    ) {
      this.camTransitionActive = false;
      const offset = _v1.copy(this.camera.position);
      const spherical = new THREE.Spherical().setFromVector3(offset);
      if (this.heldKeys.has('ArrowLeft')) spherical.theta -= rotSpeed;
      if (this.heldKeys.has('ArrowRight')) spherical.theta += rotSpeed;
      if (this.heldKeys.has('ArrowUp')) spherical.phi = Math.max(0.1, spherical.phi - rotSpeed);
      if (this.heldKeys.has('ArrowDown'))
        spherical.phi = Math.min(Math.PI - 0.1, spherical.phi + rotSpeed);
      this.camera.position.setFromSpherical(spherical);
    }

    // 5. Gentle breathing float & celebration bounce (cubeRoot stays aligned!)
    const dampAlpha = 1 - Math.exp(-9 * dt);
    let targetY = Math.sin(this.elapsedClock * 1.15) * (this.isTitleIdle ? 0.1 : 0.04);
    if (this.solvedBounceTime > 0) {
      this.solvedBounceTime = Math.max(0, this.solvedBounceTime - dt);
      targetY += Math.sin((this.solvedBounceTime / 0.6) * Math.PI) * 0.38;
    }
    this.cubeRoot.position.y = THREE.MathUtils.lerp(this.cubeRoot.position.y, targetY, dampAlpha);

    // 6. Update 360-degree atmospheric particles & twinkling stars
    if (this.particlePoints && this.particleGeo) {
      const posAttr = this.particleGeo.getAttribute('position') as THREE.BufferAttribute;
      const colAttr = this.particleGeo.getAttribute('color') as THREE.BufferAttribute;
      const pos = posAttr.array as Float32Array;
      const col = colAttr.array as Float32Array;

      if (this.particleTheme === 'stars') {
        // Gentle celestial drift + per-star twinkle across the full 360 sky
        this.particlePoints.rotation.y += dt * 0.012;
        for (let i = 0; i < this.particleCount; i++) {
          const twinkle =
            0.62 + 0.38 * Math.sin(this.elapsedClock * (1.2 + (i % 5) * 0.35) + this.particlePhases[i]);
          col[i * 3] = this.particleBaseColors[i * 3] * twinkle;
          col[i * 3 + 1] = this.particleBaseColors[i * 3 + 1] * twinkle;
          col[i * 3 + 2] = this.particleBaseColors[i * 3 + 2] * twinkle;
        }
        colAttr.needsUpdate = true;
      } else {
        for (let i = 0; i < this.particleCount; i++) {
          pos[i * 3] += this.particleVelocities[i * 3] * dt;
          pos[i * 3 + 1] += this.particleVelocities[i * 3 + 1] * dt;
          pos[i * 3 + 2] += this.particleVelocities[i * 3 + 2] * dt;

          if (this.particleTheme === 'fireflies') {
            pos[i * 3] += Math.sin(this.elapsedClock * 1.4 + this.particlePhases[i]) * 0.16 * dt;
            pos[i * 3 + 2] += Math.cos(this.elapsedClock * 1.1 + this.particlePhases[i]) * 0.16 * dt;
            const glow =
              0.38 + 0.62 * (0.5 + 0.5 * Math.sin(this.elapsedClock * 2.1 + this.particlePhases[i]));
            col[i * 3] = this.particleBaseColors[i * 3] * glow;
            col[i * 3 + 1] = this.particleBaseColors[i * 3 + 1] * glow;
            col[i * 3 + 2] = this.particleBaseColors[i * 3 + 2] * glow;
          }

          if (pos[i * 3 + 1] > 9) pos[i * 3 + 1] = -9;
          if (pos[i * 3 + 1] < -9) pos[i * 3 + 1] = 9;
          if (pos[i * 3] > 12) pos[i * 3] = -12;
          if (pos[i * 3] < -12) pos[i * 3] = 12;
          if (pos[i * 3 + 2] > 12) pos[i * 3 + 2] = -12;
          if (pos[i * 3 + 2] < -12) pos[i * 3 + 2] = 12;
        }
        posAttr.needsUpdate = true;
        if (this.particleTheme === 'fireflies') {
          colAttr.needsUpdate = true;
        }
      }
    }

    // Update subtle astral starlight twinkle uniform inside cube tiles
    this.astralUniforms.uStarTime.value = this.elapsedClock;

    // 7. Tactile sticker keycap micro-lift & luminous dual-contrast hover reticle tracking
    for (const sticker of this.animatedHoverStickers) {
      const targetLift = sticker === this.hoveredSticker ? 1 : 0;
      const curLift = (sticker.userData.hoverLift as number) ?? 0;
      const nextLift = THREE.MathUtils.damp(curLift, targetLift, 18, dt);
      sticker.userData.hoverLift = nextLift;

      const basePos = sticker.userData.basePos as THREE.Vector3 | undefined;
      const normalDir = sticker.userData.normalDir as THREE.Vector3 | undefined;
      if (basePos && normalDir) {
        if (targetLift === 0 && nextLift < 0.004) {
          sticker.position.copy(basePos);
          sticker.scale.setScalar(1);
          sticker.userData.hoverLift = 0;
          this.animatedHoverStickers.delete(sticker);
        } else {
          sticker.position
            .copy(basePos)
            .addScaledVector(normalDir, 0.028 * this.hoverScaleFactor * nextLift);
          sticker.scale.setScalar(1 + 0.036 * nextLift);
        }
      }
    }

    const wantHover = this.hoveredSticker !== null && !this.liveDrag && !this.pendingDrag;
    this.hoverAlpha = THREE.MathUtils.damp(this.hoverAlpha, wantHover ? 1 : 0, wantHover ? 20 : 14, dt);
    if (wantHover) {
      this.hoverSweepPhase = Math.min(1, this.hoverSweepPhase + dt * 2.1);
    }

    const followSticker = this.hoveredSticker ?? this.lastHighlightSticker;
    if (followSticker && this.hoverAlpha > 0.012 && !this.liveDrag && !this.pendingDrag) {
      followSticker.getWorldPosition(_v1);
      followSticker.getWorldQuaternion(_q1);
      _v2.set(0, 0, this.hoverLocalZOffset).applyQuaternion(_q1);
      this.hoverHighlight.position.copy(_v1).add(_v2);
      this.hoverHighlight.quaternion.copy(_q1);
      this.hoverHighlight.scale.setScalar(this.hoverBaseScale * (0.94 + 0.06 * this.hoverAlpha));
      this.hoverShaderMat.uniforms.uAlpha.value = this.hoverAlpha;
      this.hoverShaderMat.uniforms.uTime.value = this.elapsedClock;
      this.hoverShaderMat.uniforms.uSweep.value = this.hoverSweepPhase;
      this.hoverHighlight.visible = true;
    } else {
      this.hoverHighlight.visible = false;
      if (!wantHover && this.hoverAlpha <= 0.012) {
        this.lastHighlightSticker = null;
      }
    }

    this.controls.update();
  }

  public captureSnapshot(): string | null {
    if (this.isDisposed) return null;
    const prevHover = this.hoverHighlight.visible;
    this.hoverHighlight.visible = false;
    this.renderer.render(this.scene, this.camera);
    const data = this.renderer.domElement.toDataURL('image/png');
    this.hoverHighlight.visible = prevHover;
    return data;
  }

  public captureCompositeThumbnail(bg: {
    colorTop: string;
    colorMid: string;
    colorBottom: string;
  }): string | null {
    if (this.isDisposed) return null;
    const prevHover = this.hoverHighlight.visible;
    this.hoverHighlight.visible = false;
    this.renderer.render(this.scene, this.camera);
    this.hoverHighlight.visible = prevHover;

    const src = this.renderer.domElement;
    const thumbW = 240;
    const thumbH = 180;
    const canvas = document.createElement('canvas');
    canvas.width = thumbW;
    canvas.height = thumbH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const grad = ctx.createLinearGradient(0, 0, 0, thumbH);
    grad.addColorStop(0, bg.colorTop || '#0d101c');
    grad.addColorStop(0.5, bg.colorMid || '#181e34');
    grad.addColorStop(1, bg.colorBottom || '#080a12');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, thumbW, thumbH);

    // Crop square around center of cube (accounting for mobile viewOffset shift)
    const minDim = Math.min(src.width, src.height);
    const cropSize = minDim * 0.72;
    const dpr = src.height / Math.max(1, this.container.clientHeight || window.innerHeight);
    const viewShiftY = this.camera.view?.enabled ? this.camera.view.offsetY * dpr : 0;
    const sx = (src.width - cropSize) / 2;
    const sy = THREE.MathUtils.clamp(
      (src.height - cropSize) / 2 - viewShiftY,
      0,
      Math.max(0, src.height - cropSize)
    );
    const destSize = thumbH * 0.96;
    const dx = (thumbW - destSize) / 2;
    const dy = (thumbH - destSize) / 2;
    ctx.drawImage(src, sx, sy, cropSize, cropSize, dx, dy, destSize, destSize);

    return canvas.toDataURL('image/jpeg', 0.85);
  }

  public exportCubeState(): SerializedCubeState {
    return {
      size: this.size,
      userMoveCount: this.userMoveCount,
      moveHistory: this.moveHistory.map((m) => ({ ...m })),
      cubies: this.cubies.map((c) => ({
        homeKey: c.homeKey,
        gridPos: [c.gridPos.x, c.gridPos.y, c.gridPos.z],
        quat: [
          c.group.quaternion.x,
          c.group.quaternion.y,
          c.group.quaternion.z,
          c.group.quaternion.w,
        ],
      })),
    };
  }

  public restoreCubeState(state: SerializedCubeState) {
    this.buildCube(state.size);
    const byKey = new Map(this.cubies.map((c) => [c.homeKey, c]));
    for (const entry of state.cubies) {
      const cubie = byKey.get(entry.homeKey);
      if (!cubie) continue;
      cubie.gridPos.set(entry.gridPos[0], entry.gridPos[1], entry.gridPos[2]);
      cubie.group.position.set(
        cubie.gridPos.x * this.spacing,
        cubie.gridPos.y * this.spacing,
        cubie.gridPos.z * this.spacing
      );
      cubie.group.quaternion
        .set(entry.quat[0], entry.quat[1], entry.quat[2], entry.quat[3])
        .normalize();
    }
    this.userMoveCount = state.userMoveCount;
    this.moveHistory = state.moveHistory.map((m) => ({ ...m }));
    this.callbacks.onMoveHistoryChanged(this.moveHistory.length > 0, this.userMoveCount);
  }

  public dispose() {
    this.isDisposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    this.cleanupListeners();
    this.controls.dispose();

    this.sharedGeometries.forEach((g) => g.dispose());
    this.coreMesh.geometry.dispose();
    (this.coreMesh.material as THREE.Material).dispose();
    this.shadowPlane.geometry.dispose();
    (this.shadowPlane.material as THREE.Material).dispose();
    this.hoverHighlight.geometry.dispose();
    (this.hoverHighlight.material as THREE.Material).dispose();
    this.bodyMaterial.dispose();
    Object.values(this.stickerMaterials).forEach((m) => m.dispose());
    this.disposableTextures.forEach((t) => t.dispose());
    this.envTexture.dispose();
    if (this.particleGeo) this.particleGeo.dispose();
    if (this.particleMat) this.particleMat.dispose();
    if (this.particleTex) this.particleTex.dispose();

    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
