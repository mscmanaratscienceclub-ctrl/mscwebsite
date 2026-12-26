import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import {
  BoxGeometry,
  CylinderGeometry,
  DoubleSide,
  LatheGeometry,
  MeshStandardMaterial,
  Quaternion,
  TorusGeometry,
  Vector2,
  Vector3,
} from 'three';
import type { BufferGeometry, Group } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { useResources } from './useResources';

const surface = (r: number) => 0.31 * r * r;
const tau = Math.PI * 2;
const up = new Vector3(0, 1, 0);
const point = (r: number, y: number, a: number) => new Vector3(r * Math.cos(a), y, r * Math.sin(a));
const paint = {
  alloy: 0x85_8e_a8,
  dark: 0x25_28_38,
  white: 0xfa_f5_ea,
  black: 0x10_12_20,
  blue: 0x1b_4d_ff,
  red: 0xc4_20_18,
};
type Finish = keyof typeof paint;

// Batch the hundreds of braces, ribs and panels by finish, not by part.
function buildInstrument() {
  const batches = new Map<Finish, BufferGeometry[]>();
  function add(finish: Finish, geometry: BufferGeometry) {
    const batch = batches.get(finish) ?? [];
    batch.push(geometry);
    batches.set(finish, batch);
  }
  function brace(a: Vector3, b: Vector3, r: number, finish: Finish = 'dark') {
    const axis = b.clone().sub(a);
    const mid = a.clone().lerp(b, 0.5);
    add(
      finish,
      new CylinderGeometry(r, r, axis.length(), 8)
        .applyQuaternion(new Quaternion().setFromUnitVectors(up, axis.normalize()))
        .translate(mid.x, mid.y, mid.z),
    );
  }
  function ring(r: number, y: number, t: number, f: Finish) {
    add(f, new TorusGeometry(r, t, 6, 128).rotateX(Math.PI / 2).translate(0, y, 0));
  }
  function tube(r: number, y: number, h: number, f: Finish, bottom = r, n = 48) {
    add(f, new CylinderGeometry(r, bottom, h, n).translate(0, y, 0));
  }
  function combine() {
    const result = Array.from(batches, ([key, parts]) => {
      const bright = key === 'blue' || key === 'red';
      const material = new MeshStandardMaterial({
        color: paint[key],
        metalness: key === 'white' ? 0.25 : 0.73,
        roughness: 0.365,
        side: DoubleSide,
        emissive: bright ? paint[key] : 0,
        emissiveIntensity: bright ? 5 : 0,
      });
      const geometry = mergeGeometries(parts);
      for (const part of parts) {
        part.dispose();
      }
      return { key, geometry, material };
    });
    batches.clear();
    return result;
  }

  const profile = Array.from({ length: 41 }, (_, i) => new Vector2(i * 0.03, surface(i * 0.03)));
  add('white', new LatheGeometry(profile, 128));
  for (let i = 1; i <= 12; i += 1) {
    const r = 0.1 * i;
    ring(r, surface(r), 0.0024, 'alloy');
  }
  ring(1.2, 0.446, 0.016, 'white');
  ring(1.2, 0.418, 0.012, 'dark');
  ring(1.195, 0.426, 0.004, 'blue');
  ring(1.16, 0.344, 0.009, 'alloy');
  for (let i = 0; i < 48; i += 1) {
    const a = (tau * i) / 48;
    for (let j = 0; j < 12; j += 1) {
      const r = j * 0.1;
      if (i % 2 === 0 || j > 4) {
        brace(
          point(r, surface(r) + 0.001, a),
          point(r + 0.1, surface(r + 0.1) + 0.001, a),
          0.002,
          'alloy',
        );
      }
    }
    const rim = point(1.2, 0.44, a);
    const foot = point(1.16, 0.344, a);
    const inner = point(0.23, -0.19, a);
    brace(foot, rim, 0.009, 'dark');
    brace(foot, point(1.2, 0.44, a + tau / 48), 0.006, 'alloy');
    if (i % 2 === 0) {
      brace(inner, foot, 0.012, 'alloy');
      for (let j = 1; j < 6; j += 1) {
        const r = 0.23 + 0.155 * j;
        const top = point(r, surface(r), a);
        brace(inner.clone().lerp(foot, j / 6), top, 0.009);
        brace(inner.clone().lerp(foot, (j - 1) / 6), top, 0.009, 'alloy');
      }
    }
  }
  tube(0.23, -0.135, 0.27, 'black');
  tube(0.255, -0.155, 0.045, 'alloy');
  tube(0.142, 0.028, 0.065, 'dark');
  ring(0.123, 0.063, 0.006, 'blue');
  for (let i = 0; i < 4; i += 1) {
    const a = (i * Math.PI) / 2 + 0.35;
    const tip = point(0.075, 1.04, a);
    for (const side of [-1, 1]) {
      const end = point(1.14, 0.41, a + side * 0.09);
      brace(end, tip, 0.011, 'black');
      brace(end, point(0.075, 1.11, a), 0.006, 'alloy');
    }
    brace(point(1.14, 0.413, a), point(0.08, 1.08, a + 1.57), 0.0024, 'dark');
  }
  tube(0.093, 0.94, 0.14, 'dark', 0.054);
  tube(0.104, 1.071, 0.14, 'black');
  tube(0.083, 1.17, 0.07, 'alloy');
  tube(0.034, 1.22, 0.042, 'red');
  for (let i = 0; i < 6; i += 1) {
    ring(0.095, 1.005 + 0.023 * i, 0.006, i === 4 ? 'blue' : 'alloy');
  }
  const bowl = combine();
  tube(0.51, -1.245, 0.105, 'black', 0.55);
  tube(0.48, -1.155, 0.08, 'dark');
  tube(0.44, -1.09, 0.06, 'alloy');
  ring(0.449, -1.106, 0.009, 'blue');
  tube(0.229, -0.88, 0.39, 'dark', 0.36, 16);
  tube(0.34, -0.674, 0.058, 'alloy');
  tube(0.33, -0.615, 0.07, 'black');
  ring(0.32, -0.574, 0.006, 'blue');
  for (let i = 0; i < 16; i += 1) {
    const a = (tau * i) / 16;
    brace(point(0.37, -1.06, a), point(0.24, -0.7, a), 0.014, 'alloy');
  }
  for (const side of [-1, 1]) {
    for (const z of [-1, 1]) {
      brace(
        new Vector3(0.21 * side, -0.57, 0.21 * z),
        new Vector3(0.27 * side, -0.185, 0),
        0.046,
        'alloy',
      );
    }
    add('dark', new BoxGeometry(0.09, 0.34, 0.25).translate(0.24 * side, -0.417, 0));
    add(
      'alloy',
      new CylinderGeometry(0.138, 0.138, 0.125, 32)
        .rotateZ(Math.PI / 2)
        .translate(0.264 * side, -0.215, 0),
    );
    add('black', new BoxGeometry(0.09, 0.16, 0.14).translate(0.332 * side, -0.266, 0));
  }
  add('dark', new BoxGeometry(0.4, 0.18, 0.29).translate(0, -0.207, 0));
  return { bowl, base: combine() };
}
const vertex = `varying vec2 v;void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const signal = `varying vec2 v;uniform float t;void main(){float r=length(v-.5)*2.;float c=fract(r*3.-t*.35);float line=1.-smoothstep(.0,.018,abs(c-.5));gl_FragColor=vec4(.19,.43,1.,(line+.085)*(1.-smoothstep(.5,1.,r))*.8);}`;
const scan = `varying vec2 v;uniform float t;void main(){float a=fract(v.x+t*.08);gl_FragColor=vec4(.09,.31,1.,pow(a,12.)*.39);}`;
export function Dish() {
  const parts = useResources(buildInstrument);
  const bowl = useRef<Group>(null);
  const time = useRef(0);
  const uniforms = useResources(() => ({
    t: {
      get value() {
        return time.current;
      },
    },
  }));
  useFrame((_, delta) => {
    time.current += Math.min(0.05, delta);
    if (bowl.current) {
      bowl.current.rotation.y = 0.08 * Math.tanh(2 * Math.sin((time.current * tau) / 12));
    }
  });
  return (
    <group>
      <group position={[0.24, 0, 0]} rotation-y={-0.71}>
        {parts.base.map((p) => (
          <mesh geometry={p.geometry} material={p.material} key={p.key} />
        ))}
      </group>
      <group ref={bowl}>
        <group rotation={[0.54, 0, 0.74, 'ZXY']}>
          {parts.bowl.map((p) => (
            <mesh geometry={p.geometry} material={p.material} key={p.key} />
          ))}
          <mesh position-y={0.005}>
            <latheGeometry
              args={[
                Array.from({ length: 31 }, (_, i) => new Vector2(i * 0.04, 0.31 * (i * 0.04) ** 2)),
                96,
              ]}
            />
            <shaderMaterial
              uniforms={uniforms}
              vertexShader={vertex}
              fragmentShader={scan}
              transparent
              depthWrite={false}
              side={DoubleSide}
            />
          </mesh>
          <mesh position-y={1.23} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[1.29, 1.29]} />
            <shaderMaterial
              uniforms={uniforms}
              vertexShader={vertex}
              fragmentShader={signal}
              transparent
              depthWrite={false}
              side={DoubleSide}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}
