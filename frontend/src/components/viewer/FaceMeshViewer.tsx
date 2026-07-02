import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useMemo } from "react";
import type { Point3D } from "../../types";

function fallbackPoints(): Point3D[] {
  const points: Point3D[] = [];
  for (let y = 0; y < 26; y += 1) {
    for (let x = 0; x < 18; x += 1) {
      const nx = (x - 8.5) / 8.5;
      const ny = (y - 12.5) / 12.5;
      const mask = nx * nx * 0.8 + ny * ny * 0.55 < 1;
      if (mask) points.push({ x: nx * 0.7, y: -ny * 0.95, z: Math.cos(nx * Math.PI) * 0.12 - Math.abs(ny) * 0.06 });
    }
  }
  return points;
}

function PointCloud({ points }: { points: Point3D[] }) {
  const positions = useMemo(() => {
    const data = points.length ? points : fallbackPoints();
    const array = new Float32Array(data.length * 3);
    data.forEach((point, index) => {
      array[index * 3] = point.x;
      array[index * 3 + 1] = point.y;
      array[index * 3 + 2] = point.z;
    });
    return array;
  }, [points]);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#dbeafe" size={0.018} sizeAttenuation />
    </points>
  );
}

export function FaceMeshViewer({ points = [] }: { points?: Point3D[] }) {
  return (
    <Canvas camera={{ position: [0, 0, 2.6], fov: 42 }}>
      <color attach="background" args={["#030711"]} />
      <ambientLight intensity={0.9} />
      <pointLight position={[2, 2, 3]} intensity={2} color="#00d4ff" />
      <gridHelper args={[3, 30, "#0ea5e9", "#172033"]} position={[0, -1.1, 0]} />
      <PointCloud points={points} />
      <OrbitControls enableDamping />
    </Canvas>
  );
}
