import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  OrbitControls,
  Sparkles,
  Float,
} from "@react-three/drei";

function BottleMesh() {
  const groupRef = useRef();

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.35;
    }
  });

  return (
    <Float speed={1.8} rotationIntensity={0.25} floatIntensity={0.35}>
      <group ref={groupRef} position={[0, -0.2, 0]}>
        {/* Golden Inner Perfume Liquid */}
        <mesh position={[0, -0.25, 0]}>
          <boxGeometry args={[1.45, 1.85, 0.85]} />
          <meshPhysicalMaterial
            color="#c99b4e"
            roughness={0.12}
            metalness={0.1}
            transmission={0.55}
            thickness={1.2}
            ior={1.45}
          />
        </mesh>

        {/* Outer Glass Flacon */}
        <mesh position={[0, -0.15, 0]}>
          <boxGeometry args={[1.65, 2.1, 1.05]} />
          <meshPhysicalMaterial
            color="#fffdf9"
            roughness={0.05}
            metalness={0.0}
            transmission={0.92}
            transparent
            opacity={0.96}
            ior={1.52}
            thickness={0.6}
            reflectivity={0.9}
          />
        </mesh>

        {/* Gold Neck Collar */}
        <mesh position={[0, 1.02, 0]}>
          <cylinderGeometry args={[0.34, 0.36, 0.24, 32]} />
          <meshStandardMaterial
            color="#d4af63"
            metalness={0.9}
            roughness={0.2}
          />
        </mesh>

        {/* Luxury Gold Cap */}
        <mesh position={[0, 1.42, 0]}>
          <boxGeometry args={[0.78, 0.58, 0.78]} />
          <meshStandardMaterial
            color="#c89d4c"
            metalness={0.88}
            roughness={0.22}
          />
        </mesh>

        {/* Subtle Floating Golden Aroma Sparkles */}
        <Sparkles
          count={28}
          scale={[3.2, 3.2, 2.4]}
          size={2.2}
          speed={0.4}
          color="#e2be76"
        />
      </group>
    </Float>
  );
}

export default function PerfumeBottle3D() {
  return (
    <div className="bottle-3d-wrapper" title="Drag to rotate in 3D">
      <Canvas
        camera={{ position: [0, 0.2, 4.4], fov: 38 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[4, 5, 4]} intensity={1.8} color="#fff5e0" />
        <pointLight position={[-3, -2, 3]} intensity={1.1} color="#d4af63" />

        <Environment resolution={256}>
          <Lightformer
            form="rect"
            intensity={2}
            color="#fff9ec"
            position={[0, 5, 2]}
            scale={[6, 3, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="circle"
            intensity={1.5}
            color="#e3be76"
            position={[-4, 1, 3]}
            scale={2.5}
          />
        </Environment>

        <BottleMesh />

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={(2 * Math.PI) / 3}
        />
      </Canvas>
      <span className="bottle-3d-hint">Drag 360° • Interactive 3D</span>
    </div>
  );
}