'use client';

import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, useGLTF } from '@react-three/drei';

function SolarModel() {
  const { scene } = useGLTF('/solar-house.glb');
  return <primitive object={scene} scale={1} position={[0, 0, 0]} />;
}

export default function SolarCanvas() {
  return (
    <div className="w-full h-full min-h-[350px] relative">
      <Canvas camera={{ position: [8, 6, 8], fov: 45 }}>
        {/* Cinematic Lighting */}
        <ambientLight intensity={0.8} />
        <directionalLight position={[10, 20, 15]} intensity={1.8} castShadow />
        
        {/* Load Real 3D Model with Suspense */}
        <React.Suspense fallback={null}>
          <SolarModel />
        </React.Suspense>

        {/* Ground Floor Plane */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
          <planeGeometry args={[30, 30]} />
          <meshStandardMaterial color="#0f172a" roughness={0.8} />
        </mesh>

        {/* Orbit Controls with full rotation enabled */}
        <OrbitControls 
          enableZoom={true} 
          enableRotate={true} 
          enablePan={true}
          autoRotate={false} 
          maxPolarAngle={Math.PI / 2 - 0.05} 
        />
        
        {/* Environment reflection */}
        <Environment preset="city" />
      </Canvas>
    </div>
  );
}