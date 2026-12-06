import * as THREE from 'three';

export const chocolateSwirlVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const chocolateSwirlFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform vec2 uMouse;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv * 2.2 + uMouse * 0.12;
    float t = uTime * 0.14;

    // Domain warping for silky melted chocolate ribbons
    vec2 q = vec2(
      fbm(uv + vec2(0.0, t)),
      fbm(uv + vec2(5.2, 1.3 - t * 0.7))
    );
    vec2 r = vec2(
      fbm(uv + 2.8 * q + vec2(1.7, 9.2) + 0.18 * t),
      fbm(uv + 2.8 * q + vec2(8.3, 2.8) - 0.15 * t)
    );
    float f = fbm(uv + 2.2 * r);

    vec3 darkGanache = vec3(0.14, 0.07, 0.04);   // #24120A
    vec3 cacaoBrown  = vec3(0.28, 0.15, 0.09);   // #472617
    vec3 warmCaramel = vec3(0.76, 0.54, 0.38);   // #C28A61
    vec3 creamHighlight = vec3(0.91, 0.80, 0.70); // #E8CCB3

    vec3 col = mix(darkGanache, cacaoBrown, smoothstep(0.15, 0.55, f));
    col = mix(col, warmCaramel, smoothstep(0.48, 0.78, length(q)));
    col = mix(col, creamHighlight, smoothstep(0.76, 0.96, f) * 0.65);

    gl_FragColor = vec4(col, uOpacity);
  }
`;

export function createChocolateSwirlMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: chocolateSwirlVertexShader,
    fragmentShader: chocolateSwirlFragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
    },
    transparent: true,
    depthWrite: false,
  });
}
