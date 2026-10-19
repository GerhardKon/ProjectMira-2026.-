import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import Earth3D from './Earth3D';
import TwinklingStars from './TwinklingStars';

const Scene3D = ({ selectedYear, onMarkerClick, events, mode, mapLayers = {}, onBoundaryCoverage }) => {
  if (typeof window !== 'undefined' && window.location.pathname === '/map-prototype') return null;

  return (
    <div className="w-full h-full">
      <Canvas
        camera={{ position: [5, 0, 0], fov: 45 }}
        frameloop="demand"
        dpr={[1, 1.5]}
        style={{ background: '#070a0f' }}
        gl={{ antialias: true, powerPreference: 'high-performance', toneMappingExposure: 0.9 }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.85} color="#dce5e5" />
          <directionalLight position={[5, 3, 5]} intensity={1.6} color="#dbe5e2" />
          <pointLight position={[-5, 2, -5]} intensity={0.55} color="#5b7d8f" distance={20} />

          {mapLayers.stars !== false && <TwinklingStars />}
          <Earth3D
            selectedYear={selectedYear}
            onMarkerClick={onMarkerClick}
            events={mapLayers.events === false ? [] : events}
            mode={mode}
            showBoundaries={mapLayers.boundaries !== false}
            showAtmosphere={mapLayers.atmosphere === true}
            onBoundaryCoverage={onBoundaryCoverage}
          />

          <OrbitControls
            makeDefault
            enablePan={false}
            enableZoom
            enableDamping
            dampingFactor={0.06}
            minDistance={3}
            maxDistance={10}
            rotateSpeed={0.5}
            zoomSpeed={0.8}
          />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default Scene3D;
