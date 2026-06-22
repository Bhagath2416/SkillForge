import React, { useRef, useState, useMemo, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
// import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Text, MeshDistortMaterial, Float, Billboard } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';

// ─── Skill Orb Data ────────────────────────────────────────────────────────
const SKILLS = [
  { name: 'React', color: '#61dafb', radius: 2.6, speed: 0.52, size: 0.23, phase: 0.0, tilt: 0.10 },
  { name: 'Python', color: '#ffd43b', radius: 3.5, speed: 0.36, size: 0.26, phase: 1.1, tilt: 0.22 },
  { name: 'Node', color: '#68a063', radius: 4.3, speed: 0.27, size: 0.21, phase: 2.3, tilt: 0.35 },
  { name: 'TypeScript', color: '#3178c6', radius: 5.1, speed: 0.20, size: 0.25, phase: 3.6, tilt: 0.15 },
  { name: 'AWS', color: '#ff9900', radius: 5.9, speed: 0.16, size: 0.24, phase: 0.9, tilt: 0.42 },
  { name: 'Docker', color: '#2496ed', radius: 3.1, speed: 0.44, size: 0.20, phase: 4.2, tilt: 0.28 },
  { name: 'GraphQL', color: '#e535ab', radius: 4.7, speed: 0.31, size: 0.22, phase: 5.4, tilt: 0.50 },
  { name: 'Rust', color: '#ce422b', radius: 6.5, speed: 0.12, size: 0.27, phase: 2.8, tilt: 0.18 },
];

// ─── Particle Field ───────────────────────────────────────────────────────────
function ParticleField({ count = 3000 }) {
  const meshRef = useRef();

  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      // Spread into a large sphere volume
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 12 + Math.random() * 18;
      pos[i3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i3 + 2] = r * Math.cos(phi);
      // Blue-violet palette
      c.setHSL(0.68 + Math.random() * 0.18, 0.7, 0.5 + Math.random() * 0.35);
      col[i3] = c.r;
      col[i3 + 1] = c.g;
      col[i3 + 2] = c.b;
    }
    return [pos, col];
  }, [count]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.y += delta * 0.008;
    meshRef.current.rotation.x += delta * 0.003;
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.042}
        vertexColors
        transparent
        opacity={0.8}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

// ─── Core Sphere ──────────────────────────────────────────────────────────────
function CoreSphere() {
  const meshRef = useRef();
  const glowRef = useRef();
  const lightRef = useRef();
  const light2 = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (meshRef.current) {
      meshRef.current.rotation.y = t * 0.18;
      meshRef.current.rotation.z = t * 0.09;
      const pulse = 1 + Math.sin(t * 1.9) * 0.065;
      meshRef.current.scale.setScalar(pulse);
    }
    if (glowRef.current) {
      const gPulse = 1.3 + Math.sin(t * 1.5) * 0.08;
      glowRef.current.scale.setScalar(gPulse);
    }
    if (lightRef.current) {
      lightRef.current.intensity = 3.8 + Math.sin(t * 2.1) * 1.3;
    }
    if (light2.current) {
      light2.current.intensity = 2.0 + Math.sin(t * 1.4 + 1.2) * 0.8;
    }
  });

  return (
    <group>
      {/* Primary glow light */}
      <pointLight ref={lightRef} color="#a78bfa" intensity={4} distance={9} decay={2} />
      {/* Secondary warm accent */}
      <pointLight ref={light2} color="#60a5fa" intensity={2} distance={6} decay={2.5} />

      {/* Outer diffuse halo */}
      <mesh ref={glowRef} scale={1.55}>
        <sphereGeometry args={[0.55, 32, 32]} />
        <meshStandardMaterial
          color="#7c3aed"
          transparent
          opacity={0.055}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Mid halo */}
      <mesh scale={1.18}>
        <sphereGeometry args={[0.55, 32, 32]} />
        <meshStandardMaterial
          color="#a78bfa"
          transparent
          opacity={0.10}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Core mesh with distort material */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[0.55, 64, 64]} />
        <MeshDistortMaterial
          color="#ffffff"
          emissive="#9b5de5"
          emissiveIntensity={2.5}
          roughness={0.04}
          metalness={0.35}
          distort={0.38}
          speed={2.8}
        />
      </mesh>
    </group>
  );
}

// ─── Orbit Ring ───────────────────────────────────────────────────────────────
function OrbitRing({ radius, tilt }) {
  const geometry = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 160; i++) {
      const a = (i / 160) * Math.PI * 2;
      pts.push(new THREE.Vector3(
        Math.cos(a) * radius,
        Math.sin(a) * radius * tilt,
        Math.sin(a) * radius,
      ));
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, [radius, tilt]);

  return (
    <line geometry={geometry}>
      <lineBasicMaterial color="#8b7cf8" transparent opacity={0.055} />
    </line>
  );
}

// ─── Skill Orb ────────────────────────────────────────────────────────────────
function SkillOrb({ name, color, radius, speed, size, phase, tilt }) {
  const groupRef = useRef();
  const orbRef = useRef();
  const lightRef = useRef();
  const [hovered, setHovered] = useState(false);

  const lerpedScale = useRef(1);
  const lerpedGlow = useRef(1.4);
  const threeColor = useMemo(() => new THREE.Color(color), [color]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const angle = t * speed + phase;

    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const y = Math.sin(angle) * radius * tilt;

    if (groupRef.current) {
      groupRef.current.position.set(x, y, z);
    }

    // Smooth scale lerp
    const targetScale = hovered ? 1.4 : 1.0;
    lerpedScale.current = THREE.MathUtils.lerp(lerpedScale.current, targetScale, 0.1);
    if (orbRef.current) {
      orbRef.current.scale.setScalar(lerpedScale.current);
    }

    // Glow intensity
    const targetGlow = hovered
      ? 3.6 + Math.sin(t * 5) * 0.6
      : 1.3 + Math.sin(t * 2 + phase) * 0.45;
    lerpedGlow.current = THREE.MathUtils.lerp(lerpedGlow.current, targetGlow, 0.12);
    if (lightRef.current) {
      lightRef.current.intensity = lerpedGlow.current;
    }
  });

  const onEnter = useCallback((e) => {
    e.stopPropagation();
    setHovered(true);
    document.body.style.cursor = 'pointer';
  }, []);
  const onLeave = useCallback((e) => {
    e.stopPropagation();
    setHovered(false);
    document.body.style.cursor = 'auto';
  }, []);

  return (
    <group ref={groupRef}>
      {/* Orb point light */}
      <pointLight ref={lightRef} color={color} intensity={1.5} distance={3.5} decay={2} />

      {/* Orb sphere */}
      <mesh
        ref={orbRef}
        onPointerEnter={onEnter}
        onPointerLeave={onLeave}
      >
        <sphereGeometry args={[size, 32, 32]} />
        <meshStandardMaterial
          color={threeColor}
          emissive={threeColor}
          emissiveIntensity={hovered ? 3.2 : 1.6}
          roughness={0.08}
          metalness={0.55}
          envMapIntensity={0.5}
        />
      </mesh>

      {/* Tiny glow halo around orb */}
      <mesh scale={1.5}>
        <sphereGeometry args={[size, 16, 16]} />
        <meshStandardMaterial
          color={threeColor}
          transparent
          opacity={hovered ? 0.12 : 0.04}
          depthWrite={false}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Floating label on hover */}
      {hovered && (
        <Billboard follow lockX={false} lockY={false} lockZ={false}>
          <Float speed={4} rotationIntensity={0} floatIntensity={0.5}>
            {/* Label background pill */}
            <mesh position={[0, size + 0.38, 0]}>
              <planeGeometry args={[name.length * 0.12 + 0.22, 0.26]} />
              <meshBasicMaterial color={color} transparent opacity={0.18} depthWrite={false} />
            </mesh>
            <Text
              position={[0, size + 0.38, 0.001]}
              fontSize={0.175}
              color={color}
              anchorX="center"
              anchorY="middle"
              outlineWidth={0.015}
              outlineColor="#000000"
              font="https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiJ-Ek-_EeA.woff2"
            >
              {name}
            </Text>
          </Float>
        </Billboard>
      )}
    </group>
  );
}

// ─── Nebula Background Glow ───────────────────────────────────────────────────
function NebulaSphere() {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = clock.getElapsedTime() * 0.02;
      ref.current.rotation.x = clock.getElapsedTime() * 0.01;
    }
  });
  return (
    <mesh ref={ref} scale={28}>
      <sphereGeometry args={[1, 32, 32]} />
      <meshStandardMaterial
        color="#1a0533"
        side={THREE.BackSide}
        transparent
        opacity={0.5}
      />
    </mesh>
  );
}

// ─── Mouse-Reactive Scene Wrapper ─────────────────────────────────────────────
function SceneGroup({ children }) {
  const groupRef = useRef();
  const mouse = useRef({ x: 0, y: 0 });
  const { gl } = useThree();

  const onMove = useCallback((e) => {
    mouse.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
    mouse.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
  }, []);

  useEffect(() => {
    const el = gl.domElement;
    el.addEventListener('pointermove', onMove);
    return () => el.removeEventListener('pointermove', onMove);
  }, [gl, onMove]);

  useFrame(() => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y, mouse.current.x * 0.28, 0.035
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x, -mouse.current.y * 0.13, 0.035
    );
  });

  return <group ref={groupRef}>{children}</group>;
}

// ─── Full 3D Scene ────────────────────────────────────────────────────────────
function Scene() {
  return (
    <>
      <color attach="background" args={['#0a0a0f']} />
      <ambientLight intensity={0.12} />
      <directionalLight position={[8, 12, 6]} intensity={0.35} color="#e0d4ff" />

      <NebulaSphere />
      <ParticleField count={3000} />

      <SceneGroup>
        <CoreSphere />

        {SKILLS.map((s) => (
          <SkillOrb key={s.name} {...s} />
        ))}

        {SKILLS.map((s) => (
          <OrbitRing key={`ring-${s.name}`} radius={s.radius} tilt={s.tilt} />
        ))}
      </SceneGroup>

      <EffectComposer>
        <Bloom
          intensity={1.8}
          luminanceThreshold={0.08}
          luminanceSmoothing={0.92}
          mipmapBlur
          radius={0.5}
        />
      </EffectComposer>
    </>
  );
}

// ─── CTA Button Components ────────────────────────────────────────────────────
function PrimaryButton({ to, children }) {
  const [hovering, setHovering] = useState(false);
  return (
    <Link
      to={to}
      id="hero-cta-primary"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5rem',
        padding: '0.9rem 2.2rem',
        borderRadius: '999px',
        fontWeight: 700,
        fontSize: '0.95rem',
        color: '#fff',
        textDecoration: 'none',
        background: 'linear-gradient(135deg, #6c63ff 0%, #a855f7 55%, #38bdf8 100%)',
        boxShadow: hovering
          ? '0 0 40px 8px rgba(108,99,255,0.55), 0 8px 32px rgba(168,85,247,0.4)'
          : '0 0 20px 4px rgba(108,99,255,0.3)',
        transform: hovering ? 'translateY(-2px) scale(1.04)' : 'translateY(0) scale(1)',
        transition: 'all 0.25s cubic-bezier(0.34,1.56,0.64,1)',
        letterSpacing: '0.01em',
      }}
    >
      {children}
      <svg
        width="16" height="16" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth="2.5"
        style={{
          transform: hovering ? 'translateX(3px)' : 'translateX(0)',
          transition: 'transform 0.2s ease',
        }}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
      </svg>
    </Link>
  );
}

function OutlineButton({ to, children }) {
  const [hovering, setHovering] = useState(false);
  return (
    <Link
      to={to}
      id="hero-cta-secondary"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5rem',
        padding: '0.9rem 2.2rem',
        borderRadius: '999px',
        fontWeight: 600,
        fontSize: '0.95rem',
        color: hovering ? '#fff' : 'rgba(255,255,255,0.75)',
        textDecoration: 'none',
        border: '1.5px solid',
        borderColor: hovering ? 'rgba(168,85,247,0.7)' : 'rgba(255,255,255,0.15)',
        background: hovering ? 'rgba(108,99,255,0.12)' : 'rgba(255,255,255,0.04)',
        backdropFilter: 'blur(12px)',
        transform: hovering ? 'translateY(-2px)' : 'translateY(0)',
        transition: 'all 0.25s ease',
        letterSpacing: '0.01em',
      }}
    >
      <svg
        width="15" height="15" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth="2"
      >
        <polygon points="5 3 19 12 5 21 5 3" />
      </svg>
      {children}
    </Link>
  );
}

// ─── Hero Export ──────────────────────────────────────────────────────────────
const Hero = () => {
  return (
    <section
      id="hero"
      style={{ position: 'relative', width: '100%', background: '#0a0a0f', overflow: 'hidden' }}
    >
      {/* ── 3D Canvas ── */}


      {/* ── Bottom canvas fade ── */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '220px',
          background: 'linear-gradient(to top, #0a0a0f 0%, #0a0a0f 18%, rgba(10,10,15,0.7) 60%, transparent 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* ── Hero Text Section ── */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          padding: '0 1.5rem 5rem',
          marginTop: '-5rem',
        }}
      >
        {/* Badge */}
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            marginBottom: '1.5rem',
            padding: '0.35rem 1.1rem',
            borderRadius: '999px',
            background: 'rgba(108,99,255,0.12)',
            border: '1px solid rgba(108,99,255,0.32)',
            color: '#a78bfa',
            fontSize: '0.72rem',
            fontWeight: 700,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
          }}
        >
          <span style={{ fontSize: '0.9rem' }}>✦</span>
          Skill Tracking Reimagined
        </span>

        {/* Headline */}
        <div style={{ marginTop: "120px" }}>
          <h1
            style={{
              fontSize: 'clamp(2.2rem, 6vw, 4rem)',
              fontWeight: 900,
              color: '#ffffff',
              lineHeight: 1.12,
              maxWidth: '860px',
              margin: '0 0 1.2rem',
              letterSpacing: '-0.02em',
              fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
            }}
          >
            Forge Your{' '}
            <span
              style={{
                background: 'linear-gradient(120deg, #6c63ff 0%, #a78bfa 45%, #38bdf8 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                display: 'inline-block',
              }}
            >
              Developer Skills
            </span>
          </h1>
        </div>

        {/* Subtext */}
        <p
          style={{
            fontSize: 'clamp(1rem, 2.2vw, 1.2rem)',
            color: 'rgba(200,200,230,0.62)',
            maxWidth: '520px',
            lineHeight: 1.65,
            margin: '0 0 2.8rem',
            fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
          }}
        >
          Track progress. Set goals. Get AI guidance.
        </p>

        {/* CTA Buttons */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '1rem',
            justifyContent: 'center',
            marginBottom: '3.5rem',
          }}
        >
          <PrimaryButton to="/register">Get Started Free</PrimaryButton>
          <OutlineButton to="/login">View Demo</OutlineButton>
        </div>

        {/* Skill pill badges */}
        {/* <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.6rem',
            justifyContent: 'center',
            maxWidth: '560px',
          }}
        >
          {SKILLS.map((s) => (
            <span
              key={s.name}
              style={{
                padding: '0.35rem 0.9rem',
                borderRadius: '999px',
                fontSize: '0.72rem',
                fontWeight: 600,
                color: s.color,
                border: `1px solid ${s.color}44`,
                background: `${s.color}14`,
                letterSpacing: '0.04em',
                fontFamily: "'Inter', monospace, sans-serif",
                transition: 'all 0.2s ease',
                cursor: 'default',
              }}
            >
              {s.name}
            </span>
          ))}
        </div> */}

        {/* Social proof strip */}
        <div
          style={{
            marginTop: '3rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            color: 'rgba(160,160,200,0.5)',
            fontSize: '0.8rem',
            fontFamily: "'Inter', sans-serif",
          }}
        >
          {/* <span style={{ letterSpacing: '0.06em' }}>⭐⭐⭐⭐⭐</span>
          <span>Loved by <strong style={{ color: 'rgba(200,200,240,0.75)' }}>2,400+</strong> developers worldwide</span> */}
        </div>
      </div>
    </section>
  );
};

export default Hero;
