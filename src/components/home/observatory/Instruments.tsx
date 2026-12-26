import { MeshTransmissionMaterial, RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { easing } from 'maath';
import { useRef } from 'react';
import type { Group } from 'three';
import { Path, Shape } from 'three';
import { flight } from './store';

const colors = ['#c42018', '#1b4dff', '#ffc53d', '#1b4dff', '#ffc53d', '#1b4dff'];
const ceramic = { color: '#faf5ea', roughness: 0.38, clearcoat: 0.6 };
const metal = { color: '#505568', metalness: 0.85, roughness: 0.28 };
const gear = new Shape();
for (let i = 0; i < 48; i += 1) {
  const r = i % 4 < 2 ? 0.62 : 0.49;
  const a = (i * Math.PI) / 24;
  gear.lineTo(Math.cos(a) * r, Math.sin(a) * r);
}
gear.closePath();
const hole = new Path();
hole.absarc(0, 0, 0.21, 0, 2 * Math.PI, true);
gear.holes.push(hole);
const flag = new Shape();
flag.moveTo(-0.72, 0.92);
flag.lineTo(0.95, 0.53);
flag.lineTo(-0.72, 0.02);
flag.closePath();
function Kit(props: { full: boolean }) {
  const ref = useRef<Group>(null);
  useFrame((_, dt) => {
    for (const [i, obj] of ref.current?.children.entries() ?? []) {
      const selected = i === flight.division;
      easing.damp(obj.position, 'z', selected ? 0.62 : 0, 0.16, dt);
      easing.damp(obj.rotation, 'y', selected ? -0.39 : 0.25, 0.21, dt);
      const resting = flight.division < 0 ? 0.328 : 0.26;
      const size = selected ? 0.415 : resting;
      easing.damp3(obj.scale, [size, size, size], 0.19, dt);
    }
  });
  const items = [
    <group key="activity">
      <mesh position-x={-0.72}>
        <cylinderGeometry args={[0.05, 0.05, 2.1]} />
        <meshPhysicalMaterial {...ceramic} />
      </mesh>
      <mesh>
        <extrudeGeometry args={[flag, { depth: 0.02, bevelSize: 0.018, bevelThickness: 0.01 }]} />
        <meshStandardMaterial color={colors[0]} />
      </mesh>
    </group>,
    <group key="camera">
      <RoundedBox args={[2, 1.35, 0.72]} radius={0.12}>
        <meshPhysicalMaterial {...ceramic} />
      </RoundedBox>
      <mesh position-z={0.53} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.58, 0.58, 0.48, 32]} />
        <meshStandardMaterial {...metal} />
      </mesh>
      <mesh position-z={0.77}>
        <sphereGeometry args={[0.44, 24, 16, 0, Math.PI]} />
        {props.full ? (
          <MeshTransmissionMaterial
            transmissionSampler
            color={colors[1]}
            thickness={0.18}
            samples={3}
          />
        ) : (
          <meshStandardMaterial color={colors[1]} />
        )}
      </mesh>
    </group>,
    <group key="book">
      {[-1, 1].map((side) => (
        <group key={side} position-x={side * 0.55} rotation-y={-0.32 * side}>
          <mesh>
            <boxGeometry args={[1.16, 1.58, 0.16]} />
            <meshPhysicalMaterial {...ceramic} />
          </mesh>
          <mesh position-z={-0.13}>
            <boxGeometry args={[1.25, 1.7, 0.08]} />
            <meshStandardMaterial color={colors[2]} />
          </mesh>
          {[-0.36, -0.14, 0.08, 0.3].map((y) => (
            <mesh key={y} position={[0, y, 0.09]}>
              <boxGeometry args={[0.74, 0.055, 0.012]} />
              <meshStandardMaterial {...metal} />
            </mesh>
          ))}
        </group>
      ))}
    </group>,
    <group key="it" rotation-x={0.32}>
      <RoundedBox args={[2, 1.4, 0.13]} radius={0.04}>
        <meshPhysicalMaterial {...ceramic} />
      </RoundedBox>
      <mesh position-z={0.07}>
        <planeGeometry args={[1.85, 1.22]} />
        <meshStandardMaterial color="#12100e" emissive="#1b4dff" emissiveIntensity={0.65} />
      </mesh>
      <mesh position={[0, -0.7, 0.65]}>
        <boxGeometry args={[2, 0.12, 1.4]} />
        <meshPhysicalMaterial {...ceramic} />
      </mesh>
    </group>,
    <group key="gears">
      {[-1, 1].map((n) => (
        <mesh key={n} position={[n * 0.48, n * 0.29, 0]} rotation-z={n * 0.067}>
          <extrudeGeometry args={[gear, { depth: 0.22, bevelSize: 0.015, bevelThickness: 0.01 }]} />
          <meshPhysicalMaterial {...ceramic} color={n < 0 ? colors[4] : ceramic.color} />
        </mesh>
      ))}
    </group>,
    <group key="palette">
      <mesh rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.92, 0.92, 0.15, 40]} />
        <meshPhysicalMaterial {...ceramic} />
      </mesh>
      {colors.slice(0, 4).map((color, i) => (
        <mesh key={i} position={[0.62 * Math.cos(i * 1.19), 0.62 * Math.sin(i * 1.19), 0.1]}>
          <sphereGeometry args={[0.18]} />
          <meshStandardMaterial color={color} />
        </mesh>
      ))}
      <mesh position={[0.22, -0.42, 0.09]}>
        <ringGeometry args={[0.18, 0.27, 32]} />
        <meshStandardMaterial {...metal} />
      </mesh>
    </group>,
  ];
  return (
    <group ref={ref}>
      {items.map((item, i) => (
        <group
          key={item.key ?? i}
          position={[Math.sin((i * Math.PI) / 3) * 0.92, Math.cos((i * Math.PI) / 3) * 0.92, 0]}
          scale={0.328}
        >
          {item}
          <pointLight color={colors[i]} position={[0, 0.3, 1.6]} intensity={0.28} distance={1} />
        </group>
      ))}
    </group>
  );
}
export function Instruments(props: { full: boolean }) {
  return (
    <>
      <mesh>
        <torusGeometry args={[0.92, 0.008, 8, 96]} />
        <meshStandardMaterial color="#1b4dff" emissive="#1b4dff" />
      </mesh>
      <Kit {...props} />
    </>
  );
}
