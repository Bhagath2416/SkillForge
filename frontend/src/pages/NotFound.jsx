import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

function FloatingQuestionMark() {
  const groupRef = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    if (groupRef.current) {
      // Rotation
      groupRef.current.rotation.y = elapsed * 0.5;
      // Pulse scale on hover
      const targetScale = hovered ? 1.25 : 1.0;
      groupRef.current.scale.x = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, 0.1);
      groupRef.current.scale.y = THREE.MathUtils.lerp(groupRef.current.scale.y, targetScale, 0.1);
      groupRef.current.scale.z = THREE.MathUtils.lerp(groupRef.current.scale.z, targetScale, 0.1);
    }
  });

  return (
    <group 
      ref={groupRef} 
      position={[0, 0.2, 0]}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* 3D Question Mark constructed from primitives */}
      
      {/* Top hook - Torus segment */}
      <mesh position={[0, 0.8, 0]} rotation={[0, 0, -Math.PI * 0.15]}>
        <torusGeometry args={[0.7, 0.18, 16, 100, Math.PI * 1.35]} />
        <meshStandardMaterial 
          color={hovered ? "#a855f7" : "#6c63ff"} 
          emissive={hovered ? "#c084fc" : "#8b5cf6"}
          emissiveIntensity={1.8}
          roughness={0.1}
          metalness={0.8}
        />
      </mesh>

      {/* Down hook continuation - small cylinder/box */}
      <mesh position={[0.42, 0.25, 0]} rotation={[0, 0, Math.PI * 0.1]}>
        <cylinderGeometry args={[0.18, 0.18, 0.4, 32]} />
        <meshStandardMaterial 
          color={hovered ? "#a855f7" : "#6c63ff"} 
          emissive={hovered ? "#c084fc" : "#8b5cf6"}
          emissiveIntensity={1.8}
          roughness={0.1}
          metalness={0.8}
        />
      </mesh>

      {/* Straight connector - cylinder */}
      <mesh position={[0.18, -0.15, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 0.45, 32]} />
        <meshStandardMaterial 
          color={hovered ? "#a855f7" : "#6c63ff"} 
          emissive={hovered ? "#c084fc" : "#8b5cf6"}
          emissiveIntensity={1.8}
          roughness={0.1}
          metalness={0.8}
        />
      </mesh>

      {/* Dot at bottom - sphere */}
      <mesh position={[0.18, -0.75, 0]}>
        <sphereGeometry args={[0.2, 32, 32]} />
        <meshStandardMaterial 
          color={hovered ? "#a855f7" : "#6c63ff"} 
          emissive={hovered ? "#c084fc" : "#8b5cf6"}
          emissiveIntensity={2.5}
          roughness={0.1}
          metalness={0.8}
        />
      </mesh>

      {/* Background point light to illuminate mark */}
      <pointLight color="#a855f7" intensity={2} distance={5} />
    </group>
  );
}

const NotFound = () => {
  return (
    <div className="min-h-screen bg-darkBg flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Background glows */}
      <div className="absolute top-[20%] left-[25%] w-[50%] h-[50%] bg-accent/5 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[20%] right-[25%] w-[50%] h-[50%] bg-[#9d4edd]/5 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-lg h-96 mb-6">
        <Canvas camera={{ position: [0, 0, 4.5], fov: 50 }}>
          <ambientLight intensity={0.4} />
          <pointLight position={[5, 5, 5]} intensity={1.5} color="#e0d4ff" />
          <directionalLight position={[-5, 5, -5]} intensity={0.5} />
          
          <Float speed={3.5} rotationIntensity={0.8} floatIntensity={1.2}>
            <FloatingQuestionMark />
          </Float>
          
          <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.5} />
        </Canvas>
      </div>

      <div className="text-center z-10 space-y-4 max-w-md">
        <span className="px-3.5 py-1 rounded-full bg-accent/15 border border-accent/30 text-accent font-bold text-xs uppercase tracking-widest">
          Error 404
        </span>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white">Uncharted Territory</h2>
        <p className="text-sm text-textMuted leading-relaxed">
          The skill node or page you are searching for has not been forged yet. Try resetting your roadmap index.
        </p>

        <div className="pt-6">
          <Link
            to="/dashboard"
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-full bg-accent hover:bg-accentHover text-white font-bold text-sm shadow-lg shadow-accent/25 hover:shadow-accent/45 transition-all transform hover:-translate-y-0.5"
          >
            <span>Return to Dashboard</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
