import { MeshTransmissionMaterial, useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { DoubleSide, SRGBColorSpace } from 'three';
import type { Group } from 'three';
import { flight } from './store';

const rings = [0, 1, 2];
const signal = ['#1b4dff', '#ffc53d', '#faf5ea'];
export function Orbits(props: { events?: boolean }) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    for (const [i, pivot] of ref.current?.children.entries() ?? []) {
      pivot.rotation.z = (i - 1) * 1.04 + flight.station * 0.42 + time * 0.055;
      const [orbit] = pivot.children;
      if (orbit) {
        orbit.rotation.z = flight.station * 1.3 + time * (0.62 - i * 0.13);
      }
      if (i === 0 && props.events) {
        orbit?.children[1]?.scale.setScalar(1 + 0.18 * Math.sin(time * 4));
      }
    }
  });
  return (
    <>
      <mesh>
        <icosahedronGeometry args={[props.events ? 0.21 : 0.33, 1]} />
        <meshPhysicalMaterial
          color="#faf5ea"
          metalness={0.46}
          roughness={0.22}
          clearcoat={0.7}
          flatShading
        />
      </mesh>
      <group ref={ref}>
        {rings.map((i) => {
          const r = props.events ? 0.59 + i * 0.31 : 1.2;
          const markers = i === 0 ? 2 : 3;
          const n = props.events ? markers : 1;
          return (
            <group key={i}>
              <group rotation-x={props.events ? 0.91 : 1.13}>
                <mesh>
                  <torusGeometry args={[r, 0.012, 8, 112]} />
                  <meshStandardMaterial
                    color={signal[i]}
                    emissive={signal[i]}
                    emissiveIntensity={0.7}
                  />
                </mesh>
                {Array.from({ length: n }, (_, j) => {
                  const a = (Math.PI * 2 * j) / n;
                  const color = props.events && i + j === 0 ? '#c42018' : signal[i];
                  return (
                    <mesh key={j} position={[Math.cos(a) * r, Math.sin(a) * r, 0]}>
                      <sphereGeometry args={[0.085, 24, 16]} />
                      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={3} />
                    </mesh>
                  );
                })}
              </group>
            </group>
          );
        })}
      </group>
    </>
  );
}
const frames = Array.from({ length: 8 }, (_, i) => `/home/fest-${i}.webp`);
export function Carousel() {
  const textures = useTexture(frames);
  const ref = useRef<Group>(null);
  useFrame(() => {
    if (ref.current) {
      ref.current.rotation.y = -flight.fest * 7 * 0.293;
    }
  });
  return (
    <group ref={ref} position={[0, -0.2, 8]}>
      {textures.map((texture, i) => {
        const a = 0.293 * i;
        texture.colorSpace = SRGBColorSpace;
        return (
          <group key={texture.uuid} rotation-y={a}>
            <mesh position-z={-8}>
              <planeGeometry args={[2.16, 1.44]} />
              <meshBasicMaterial map={texture} toneMapped={false} />
            </mesh>
            <mesh position-z={-8.018}>
              <boxGeometry args={[2.186, 1.466, 0.022]} />
              <meshStandardMaterial color="#faf5ea" />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
export function Pages() {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    for (const [i, sheet] of ref.current?.children.entries() ?? []) {
      const v = flight.station * 5 + i * 0.56;
      sheet.rotation.z = 0.12 * Math.sin(v);
      sheet.rotation.x = 0.17 * Math.cos(v);
      sheet.position.y = 0.21 * i - 0.58 + 0.06 * Math.sin(clock.elapsedTime + v);
    }
  });
  return (
    <group rotation={[0.57, 0.24, -0.12]} ref={ref}>
      {Array.from({ length: 6 }, (_, i) => (
        <group key={i}>
          <mesh>
            <boxGeometry args={[1.32, 0.018, 1.78]} />
            <meshStandardMaterial color={i === 0 ? '#1b4dff' : '#faf5ea'} />
          </mesh>
          {Array.from({ length: 7 }, (_line, j) => (
            <mesh key={j} position={[0, 0.012, -0.59 + j * 0.145]}>
              <boxGeometry args={[1.03, 0.004, j === 0 ? 0.069 : 0.016]} />
              <meshBasicMaterial color={j === 0 ? '#1b4dff' : '#12100e'} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
export function Gateway(props: { full: boolean }) {
  return (
    <>
      {[1, 1.12, 1.32].map((r, i) => (
        <mesh key={r}>
          <torusGeometry args={[r, i === 1 ? 0.092 : 0.018, 24, 128]} />
          <meshPhysicalMaterial
            color={signal[i]}
            metalness={0.68}
            roughness={0.23}
            emissive={signal[i]}
            emissiveIntensity={i === 1 ? 0.22 : 1.6}
          />
        </mesh>
      ))}
      <mesh>
        <circleGeometry args={[1, 80]} />
        {props.full ? (
          <MeshTransmissionMaterial
            transmissionSampler
            thickness={0.28}
            samples={4}
            color="#1b4dff"
          />
        ) : (
          <meshBasicMaterial side={DoubleSide} color="#1b4dff" opacity={0.38} transparent />
        )}
      </mesh>
    </>
  );
}
