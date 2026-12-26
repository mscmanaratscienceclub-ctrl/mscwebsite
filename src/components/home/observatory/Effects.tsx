import { useFrame } from '@react-three/fiber';
import {
  EffectComposer,
  Bloom,
  ChromaticAberration,
  Noise,
  ToneMapping,
  SMAA as Smaa,
  Vignette,
  DepthOfField,
} from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import type { BloomEffect, ChromaticAberrationEffect } from 'postprocessing';
import { useRef, useState } from 'react';
import { Vector2, MathUtils } from 'three';
import { flight } from './store';
import { useResources } from './useResources';

const offset = new Vector2(0, 0);
export function Effects(props: { full: boolean }) {
  const [focus, setFocus] = useState(false);
  const bloom = useRef<BloomEffect>(null);
  const lens = useRef<ChromaticAberrationEffect>(null);
  useFrame((_, dt) => {
    const active = props.full && Math.abs(flight.station - 4) < 0.35;
    if (active !== focus) {
      setFocus(active);
    }
    if (bloom.current) {
      bloom.current.intensity = 0.42 + flight.exit * 1.8;
    }
    flight.velocity *= Math.exp(-dt * 6);
    if (lens.current) {
      lens.current.offset.x = MathUtils.clamp(flight.velocity * 0.00000032, -0.0009, 0.0009);
    }
  });
  return (
    <EffectComposer multisampling={0}>
      <Bloom ref={bloom} mipmapBlur luminanceThreshold={1.85} intensity={0.9} />
      {props.full ? (
        <ChromaticAberration
          ref={lens}
          offset={offset}
          radialModulation={false}
          modulationOffset={0}
        />
      ) : null}
      {props.full ? <Noise premultiply opacity={0.014} /> : null}
      {props.full ? <Vignette darkness={0.32} /> : null}
      {focus ? <DepthOfField focusDistance={0.0985} focalLength={0.01} bokehScale={2} /> : null}
      {props.full ? <Smaa /> : null}
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}
export function Stardust(props: { full: boolean }) {
  const stars = useResources(() => {
    const array = new Float32Array((props.full ? 3000 : 1200) * 3);
    for (let i = 0; i < array.length; i += 3) {
      array[i] = MathUtils.randFloatSpread(24);
      array[i + 1] = MathUtils.randFloatSpread(40) - 13;
      array[i + 2] = -Math.random() * 9 - 1;
    }
    return array;
  });
  const time = useRef(0);
  const uniforms = useResources(() => ({
    t: {
      get value() {
        return time.current;
      },
    },
  }));
  useFrame((_, dt) => {
    time.current += Math.min(dt, 0.05);
  });
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[stars, 3]} />
      </bufferGeometry>
      <shaderMaterial
        depthWrite={false}
        transparent
        uniforms={uniforms}
        vertexShader="uniform float t; varying float glow;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;glow=.35+.32*sin(t+position.x*250.);gl_PointSize=15./max(-p.z,1.);}"
        fragmentShader="varying float glow;void main(){gl_FragColor=vec4(.85,.91,1.,glow*(1.-smoothstep(.0,.5,distance(gl_PointCoord,vec2(.5)))));}"
      />
    </points>
  );
}
