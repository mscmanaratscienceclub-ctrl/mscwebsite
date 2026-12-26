'use client';
import { ContactShadows, Environment, Lightformer, PerformanceMonitor } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { easing } from 'maath';
import { Suspense, useState, useRef } from 'react';
import { ACESFilmicToneMapping, CatmullRomCurve3, Vector3 } from 'three';
import type { Group } from 'three';
import { Dish } from './Dish';
import { Driver } from './Driver';
import { Effects, Stardust } from './Effects';
import { Instruments } from './Instruments';
import { Carousel, Orbits, Pages, Gateway } from './Stations3D';
import { flight, stationIds } from './store';

const path = new CatmullRomCurve3(
  stationIds.map((_, i) => new Vector3(Math.sin(i) * 0.25, -i * 4.5, 6)),
);
function framing(narrow: boolean, aspect: number, i: number) {
  const mobileScale = Math.min(0.45, aspect * 1.05);
  const baseScale = narrow ? mobileScale : Math.min(0.86, aspect * 0.56);
  const desktopX = aspect * (i === 3 ? 0.94 : 0.72);
  const offset = narrow ? 0 : desktopX;
  const mobileY = i === 0 ? -0.62 : 1.02;
  return { baseScale, offset, y: narrow ? mobileY : 0.06 };
}
function Journey(props: { full: boolean; capture: boolean; ready: () => void }) {
  const world = useRef<Group>(null);
  const lights = useRef<Group>(null);
  const motion = useRef({
    p: props.capture ? Number(new URLSearchParams(location.search).get('model') ?? 0) : 0,
    exit: 0,
    x: 0,
    y: 0,
    frame: 0,
    elapsed: 0,
  });
  useFrame(({ camera, size, gl }, dt) => {
    const m = motion.current;
    const delta = Math.min(dt, 0.08);
    m.elapsed += delta;
    m.frame += 1;
    if (m.frame === 3) {
      props.ready();
    }
    if (!props.capture) {
      easing.damp(m, 'p', flight.station, 0.1, delta);
    }
    easing.damp(m, 'exit', flight.exit, 0.14, delta);
    easing.damp(m, 'x', flight.x, 0.32, delta);
    easing.damp(m, 'y', flight.y, 0.32, delta);
    path.getPoint(m.p / 6, camera.position);
    const intro = props.capture ? 0 : Math.max(0, 1 - m.elapsed / 2.4) ** 3;
    camera.position.z += 3 * intro - 6.6 * m.exit;
    gl.toneMappingExposure = 1.1 + m.exit * 1.4;
    const aspect = size.width / size.height;
    const narrow = size.width <= 760;
    lights.current?.position.copy(camera.position);
    for (const [i, group] of world.current?.children.entries() ?? []) {
      const center = props.capture || i === 4 || i === 6;
      const { baseScale, offset, y } = framing(narrow, aspect, i);
      const scale = center ? 1 : baseScale;
      group.visible = Math.abs(m.p - i) < 0.94 && m.exit < 0.995;
      group.scale.setScalar(i === 3 && !props.capture ? scale * 0.75 : scale);
      group.position.set(
        Math.sin(i) * 0.25 + (center ? 0 : offset),
        -i * 4.5 + (center ? 0 : y),
        0,
      );
      group.rotation.y = center ? 0 : Math.atan(-offset / 6) + m.x * 0.085;
      group.rotation.x = center ? 0 : m.y * 0.052;
    }
  });
  return (
    <>
      <ambientLight intensity={0.46} />
      <directionalLight position={[-4, 6, 2]} color="#fffdf8" intensity={2.5} />
      <group ref={lights}>
        <pointLight position={[3, 1, -6]} color="#1b4dff" intensity={27} />
        <pointLight position={[-2, -2, -5]} color="#1b4dff" intensity={14} />
        <pointLight position={[2, -1, -7]} color="#c42018" intensity={4} />
      </group>
      <Environment resolution={128} frames={1}>
        <Lightformer
          position={[0, 4, 0]}
          rotation-x={Math.PI / 2}
          scale={[8, 3, 1]}
          intensity={3}
        />
        <Lightformer
          position={[-4, 0, 0]}
          rotation-y={Math.PI / 2}
          scale={[2, 8, 1]}
          intensity={3}
        />
        <Lightformer
          position={[3, 0, -3]}
          rotation-y={-Math.PI / 4}
          scale={[1, 8, 1]}
          color="#1b4dff"
          intensity={7}
        />
      </Environment>
      <group ref={world}>
        <group>
          <Dish />
          {!props.capture && (
            <ContactShadows
              frames={1}
              position-y={-1.31}
              scale={3.6}
              blur={2}
              opacity={0.8}
              resolution={128}
            />
          )}
        </group>
        <group>
          <Orbits />
        </group>
        <group>
          <Instruments full={props.full} />
        </group>
        <group>
          <Orbits events />
        </group>
        <group>
          {props.full && !props.capture && (
            <Suspense fallback={null}>
              <Carousel />
            </Suspense>
          )}
        </group>
        <group>
          <Pages />
        </group>
        <group>
          <Gateway full={props.full && !props.capture} />
        </group>
      </group>
      {!props.capture && (
        <>
          <Stardust full={props.full} />
          <Effects full={props.full} />
        </>
      )}
    </>
  );
}
export function ObservatoryCanvas(props: {
  full: boolean;
  capture: boolean;
  ready: () => void;
  lost: () => void;
}) {
  const [dpr, setDpr] = useState(Math.min(devicePixelRatio, props.full ? 1.75 : 1.5));
  return (
    <>
      {!props.capture && <Driver full={props.full} />}
      <Canvas
        dpr={dpr}
        camera={{ fov: 32, near: 0.1, far: 60, position: [0, 0, 6] }}
        gl={{
          alpha: true,
          antialias: props.capture,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: props.capture,
        }}
        onCreated={({ gl }) => {
          gl.toneMapping = ACESFilmicToneMapping;
          gl.domElement.addEventListener('webglcontextlost', props.lost, { once: true });
        }}
      >
        <PerformanceMonitor
          onDecline={() => {
            setDpr(1);
          }}
        />
        <Journey {...props} />
      </Canvas>
    </>
  );
}
