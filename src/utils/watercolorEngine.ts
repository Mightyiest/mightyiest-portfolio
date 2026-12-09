export interface WatercolorParams {
  amount: number;
  flow: number;
  directionRad: number;
  directionStrength: number;
  time: number;
  grayscale: number;
  contrast: number;
}

interface TextureCacheEntry {
  texture: WebGLTexture;
  srcKey: string;
}

interface EngineState {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  program: WebGLProgram;
  positionBuffer: WebGLBuffer;
  textures: WeakMap<HTMLImageElement, TextureCacheEntry>;
  uniforms: {
    uTexture: WebGLUniformLocation | null;
    uResolution: WebGLUniformLocation | null;
    uTime: WebGLUniformLocation | null;
    uAmount: WebGLUniformLocation | null;
    uFlow: WebGLUniformLocation | null;
    uDirection: WebGLUniformLocation | null;
    uDirectionStrength: WebGLUniformLocation | null;
    uGrayscale: WebGLUniformLocation | null;
    uContrast: WebGLUniformLocation | null;
  };
}

const VERTEX_SHADER_SRC = `
attribute vec2 aPosition;
varying vec2 vUv;

void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

// Reverse-engineered Mosh Pro Watercolor shader:
// 1. Exact zero bypass (amount, flow, directionStrength < 0.001 => untouched photograph)
// 2. Domain-warped 4-octave FBM fluid advection (flow + directional drift)
// 3. Soft-weighted 4-sector Kuwahara painterly pooling + directional dark pigment bleed
// 4. Wet-edge darkening, subtle paper tooth, and monochrome/color grading
const FRAGMENT_SHADER_SRC = `
precision highp float;

varying vec2 vUv;

uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform float uTime;
uniform float uAmount;
uniform float uFlow;
uniform float uDirection;
uniform float uDirectionStrength;
uniform float uGrayscale;
uniform float uContrast;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise2D(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);

  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));

  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amp * noise2D(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p;
    amp *= 0.5;
  }
  return value;
}

float luma(vec3 c) {
  return dot(c, vec3(0.299, 0.587, 0.114));
}

void sectorStats(
  vec2 centerUv,
  vec2 offsetSign,
  vec2 stepUv,
  out vec3 meanColor,
  out float variance
) {
  vec3 sum = vec3(0.0);
  vec3 sqSum = vec3(0.0);
  for (int ix = 0; ix < 2; ix++) {
    for (int iy = 0; iy < 2; iy++) {
      vec2 sampleOffset = offsetSign * vec2(float(ix) + 0.5, float(iy) + 0.5) * stepUv;
      vec3 c = texture2D(uTexture, clamp(centerUv + sampleOffset, 0.002, 0.998)).rgb;
      sum += c;
      sqSum += c * c;
    }
  }
  meanColor = sum * 0.25;
  vec3 varVec = max(vec3(0.0), sqSum * 0.25 - meanColor * meanColor);
  variance = dot(varVec, vec3(0.3333));
}

vec3 applyGrade(vec3 c, float grayscaleAmt, float contrastAmt) {
  float g = luma(c);
  vec3 mono = vec3(g);
  vec3 graded = mix(c, mono, clamp(grayscaleAmt, 0.0, 1.0));
  return clamp((graded - 0.5) * contrastAmt + 0.5, 0.0, 1.0);
}

void main() {
  vec3 origRgb = texture2D(uTexture, vUv).rgb;

  if (uAmount < 0.001 && uFlow < 0.001 && uDirectionStrength < 0.001) {
    gl_FragColor = vec4(applyGrade(origRgb, uGrayscale, uContrast), 1.0);
    return;
  }

  vec2 texel = 1.0 / max(uResolution, vec2(1.0));
  float aspectX = uResolution.x / max(uResolution.y, 1.0);
  vec2 aspect = vec2(aspectX, 1.0);

  vec2 dirVec = vec2(cos(uDirection), sin(uDirection));
  vec2 drift = dirVec * (uTime * 0.24);

  vec2 p = (vUv * aspect) * 5.0;
  vec2 q = vec2(
    fbm(p + drift),
    fbm(p + vec2(5.2, 1.3) - drift * 0.65)
  );
  vec2 r = vec2(
    fbm(p + 3.2 * q + vec2(1.7, 9.2) + drift * 0.55),
    fbm(p + 3.2 * q + vec2(8.3, 2.8) - drift * 0.45)
  );

  vec2 organicDisp = (r - 0.5) * 0.058 * uAmount * uFlow;
  float wispMask = smoothstep(0.22, 0.86, q.x);
  vec2 dirDisp = dirVec * (0.015 + 0.042 * wispMask) * uAmount * uDirectionStrength;

  vec2 warpedUv = clamp(vUv + (organicDisp + dirDisp) / aspect, 0.002, 0.998);

  // Soft 4-sector Kuwahara painterly pooling (smooth variance weights for jitter-free hover return)
  vec2 sectorStep = texel * (1.0 + 3.6 * uAmount);
  vec3 m0, m1, m2, m3;
  float v0, v1, v2, v3;
  sectorStats(warpedUv, vec2(-1.0, -1.0), sectorStep, m0, v0);
  sectorStats(warpedUv, vec2( 1.0, -1.0), sectorStep, m1, v1);
  sectorStats(warpedUv, vec2(-1.0,  1.0), sectorStep, m2, v2);
  sectorStats(warpedUv, vec2( 1.0,  1.0), sectorStep, m3, v3);

  float sharpness = 42.0;
  float minV = min(min(v0, v1), min(v2, v3));
  float w0 = exp(-(v0 - minV) * sharpness);
  float w1 = exp(-(v1 - minV) * sharpness);
  float w2 = exp(-(v2 - minV) * sharpness);
  float w3 = exp(-(v3 - minV) * sharpness);
  float wSum = max(0.0001, w0 + w1 + w2 + w3);
  vec3 kuwaharaRgb = (m0 * w0 + m1 * w1 + m2 * w2 + m3 * w3) / wSum;

  // Directional dark pigment bleed trailing along -dirVec
  vec2 trailStep = (-dirVec / aspect) * uAmount * uDirectionStrength;
  vec3 t1 = texture2D(uTexture, clamp(warpedUv + trailStep * 0.010, 0.002, 0.998)).rgb;
  vec3 t2 = texture2D(uTexture, clamp(warpedUv + trailStep * 0.022, 0.002, 0.998)).rgb;
  vec3 t3 = texture2D(uTexture, clamp(warpedUv + trailStep * 0.036, 0.002, 0.998)).rgb;
  vec3 bleedDark = min(kuwaharaRgb, min(t1, min(t2, t3)));
  float bleedWeight = smoothstep(0.32, 0.85, r.y) * 0.55 * uAmount * uDirectionStrength;
  vec3 paintedRgb = mix(kuwaharaRgb, bleedDark, bleedWeight);

  // Subtle wet-edge darkening + organic paper tooth
  float lumR = luma(texture2D(uTexture, clamp(warpedUv + vec2(texel.x * 2.0, 0.0), 0.002, 0.998)).rgb);
  float lumL = luma(texture2D(uTexture, clamp(warpedUv - vec2(texel.x * 2.0, 0.0), 0.002, 0.998)).rgb);
  float lumU = luma(texture2D(uTexture, clamp(warpedUv + vec2(0.0, texel.y * 2.0), 0.002, 0.998)).rgb);
  float lumD = luma(texture2D(uTexture, clamp(warpedUv - vec2(0.0, texel.y * 2.0), 0.002, 0.998)).rgb);
  float edgeMag = clamp(length(vec2(lumR - lumL, lumU - lumD)) * 2.2, 0.0, 1.0);
  paintedRgb *= 1.0 - edgeMag * 0.22 * uAmount;

  float grain = (hash21(vUv * uResolution * 0.5) - 0.5) * 0.04 * uAmount;
  paintedRgb = clamp(paintedRgb + grain, 0.0, 1.0);

  float effectMix = smoothstep(0.0, 0.14, max(uAmount, max(uFlow, uDirectionStrength)));
  vec3 combined = mix(origRgb, paintedRgb, effectMix);

  gl_FragColor = vec4(applyGrade(combined, uGrayscale, uContrast), 1.0);
}
`;

let engine: EngineState | null = null;
let supportChecked = false;
let supported = false;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn('Watercolor shader compile error:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createEngine(): EngineState | null {
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  const attrs: WebGLContextAttributes = {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  };

  const gl =
    (canvas.getContext('webgl2', attrs) as WebGLRenderingContext | null) ||
    (canvas.getContext('webgl', attrs) as WebGLRenderingContext | null);

  if (!gl) return null;

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('Watercolor program link error:', gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }

  const positionBuffer = gl.createBuffer();
  if (!positionBuffer) {
    gl.deleteProgram(program);
    return null;
  }

  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW
  );

  const aPosition = gl.getAttribLocation(program, 'aPosition');
  gl.useProgram(program);
  gl.enableVertexAttribArray(aPosition);
  gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    engine = null;
  });

  return {
    canvas,
    gl,
    program,
    positionBuffer,
    textures: new WeakMap(),
    uniforms: {
      uTexture: gl.getUniformLocation(program, 'uTexture'),
      uResolution: gl.getUniformLocation(program, 'uResolution'),
      uTime: gl.getUniformLocation(program, 'uTime'),
      uAmount: gl.getUniformLocation(program, 'uAmount'),
      uFlow: gl.getUniformLocation(program, 'uFlow'),
      uDirection: gl.getUniformLocation(program, 'uDirection'),
      uDirectionStrength: gl.getUniformLocation(program, 'uDirectionStrength'),
      uGrayscale: gl.getUniformLocation(program, 'uGrayscale'),
      uContrast: gl.getUniformLocation(program, 'uContrast'),
    },
  };
}

function getEngine(): EngineState | null {
  if (engine) {
    if (engine.gl.isContextLost()) {
      engine = null;
    } else {
      return engine;
    }
  }
  engine = createEngine();
  return engine;
}

export function isWatercolorSupported(): boolean {
  if (supportChecked) return supported;
  supportChecked = true;
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    supported = false;
    return false;
  }
  supported = Boolean(getEngine());
  return supported;
}

function getOrUploadTexture(
  state: EngineState,
  img: HTMLImageElement
): WebGLTexture | null {
  const { gl, textures } = state;
  const srcKey = `${img.currentSrc || img.src}|${img.naturalWidth}x${img.naturalHeight}`;
  const cached = textures.get(img);

  if (cached && cached.srcKey === srcKey) {
    return cached.texture;
  }

  const texture = cached?.texture ?? gl.createTexture();
  if (!texture) return null;

  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  try {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  } catch (err) {
    console.warn('Failed to upload image texture for watercolor:', err);
    if (!cached) gl.deleteTexture(texture);
    return null;
  }

  textures.set(img, { texture, srcKey });
  return texture;
}

export function renderWatercolorToCanvas(
  sourceImg: HTMLImageElement,
  targetCanvas: HTMLCanvasElement,
  params: WatercolorParams
): boolean {
  if (!sourceImg.complete || sourceImg.naturalWidth === 0 || sourceImg.naturalHeight === 0) {
    return false;
  }

  const tw = targetCanvas.width;
  const th = targetCanvas.height;
  if (tw <= 0 || th <= 0) return false;

  const state = getEngine();
  if (!state) return false;

  const { gl, canvas: glCanvas, program, uniforms } = state;
  const renderW = Math.min(640, tw);
  const renderH = Math.min(860, th);

  if (glCanvas.width !== renderW || glCanvas.height !== renderH) {
    glCanvas.width = renderW;
    glCanvas.height = renderH;
  }

  const texture = getOrUploadTexture(state, sourceImg);
  if (!texture) return false;

  gl.viewport(0, 0, renderW, renderH);
  gl.useProgram(program);

  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.uniform1i(uniforms.uTexture, 0);
  gl.uniform2f(uniforms.uResolution, renderW, renderH);
  gl.uniform1f(uniforms.uTime, params.time);
  gl.uniform1f(uniforms.uAmount, params.amount);
  gl.uniform1f(uniforms.uFlow, params.flow);
  gl.uniform1f(uniforms.uDirection, params.directionRad);
  gl.uniform1f(uniforms.uDirectionStrength, params.directionStrength);
  gl.uniform1f(uniforms.uGrayscale, params.grayscale);
  gl.uniform1f(uniforms.uContrast, params.contrast);

  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

  const ctx2d = targetCanvas.getContext('2d');
  if (!ctx2d) return false;

  ctx2d.clearRect(0, 0, tw, th);
  ctx2d.drawImage(glCanvas, 0, 0, tw, th);
  return true;
}
