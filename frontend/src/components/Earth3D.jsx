import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import EventMarkers from './EventMarkers';
import HistoricalBoundaryLayer from './HistoricalBoundaryLayer';

function coordinatesToVector(longitude, latitude, radius) {
  const phi = (90 - latitude) * Math.PI / 180;
  const theta = (longitude + 180) * Math.PI / 180;
  return [
    -(radius * Math.sin(phi) * Math.cos(theta)),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  ];
}

function createSchematicLandSeaTexture() {
  const width = 1024;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  context.fillStyle = '#0b2b3d';
  context.fillRect(0, 0, width, height);
  context.lineJoin = 'round';
  context.lineCap = 'round';
  context.lineWidth = 2;
  context.fillStyle = '#527b60';
  context.strokeStyle = '#87a77b';

  const landPolygons = [
    // North America
    [[-168, 69], [-162, 64], [-153, 59], [-148, 57], [-143, 60], [-137, 59], [-131, 54], [-127, 50], [-123, 48], [-124, 42], [-120, 38], [-117, 32], [-111, 31], [-108, 26], [-104, 24], [-99, 20], [-95, 18], [-91, 16], [-88, 17], [-86, 22], [-83, 25], [-81, 27], [-80, 32], [-77, 35], [-75, 40], [-70, 43], [-66, 45], [-60, 48], [-58, 53], [-63, 57], [-71, 60], [-78, 61], [-84, 66], [-92, 69], [-102, 73], [-114, 75], [-127, 73], [-142, 70], [-153, 71], [-163, 70]],
    // Greenland
    [[-52, 59], [-42, 60], [-31, 65], [-22, 71], [-21, 78], [-31, 83], [-44, 82], [-55, 77], [-60, 70]],
    // Central America
    [[-92, 18], [-88, 16], [-85, 13], [-83, 9], [-79, 9], [-77, 8], [-80, 5], [-84, 7], [-88, 11]],
    // South America
    [[-81, 12], [-74, 10], [-68, 11], [-62, 8], [-55, 4], [-48, 1], [-40, -3], [-35, -9], [-38, -16], [-45, -22], [-50, -27], [-52, -34], [-57, -39], [-63, -55], [-69, -53], [-74, -43], [-72, -33], [-76, -24], [-80, -10]],
    // Europe and Asia
    [[-11, 36], [-9, 43], [-4, 47], [0, 50], [2, 55], [12, 58], [18, 61], [23, 66], [30, 70], [42, 71], [55, 68], [67, 71], [80, 75], [98, 75], [115, 73], [130, 68], [145, 62], [160, 60], [170, 63], [180, 66], [180, 50], [170, 52], [160, 48], [148, 46], [140, 42], [133, 35], [126, 34], [122, 28], [117, 21], [112, 18], [108, 10], [104, 5], [108, 1], [115, -3], [112, -7], [105, -5], [101, 1], [97, 5], [95, 10], [91, 12], [88, 18], [82, 22], [78, 28], [72, 32], [66, 34], [60, 30], [56, 24], [50, 25], [46, 30], [42, 36], [36, 39], [32, 42], [28, 45], [24, 45], [18, 40], [13, 38], [9, 41], [4, 43], [0, 39], [-5, 36]],
    // Africa
    [[-17, 37], [-5, 35], [4, 37], [10, 36], [17, 33], [25, 31], [32, 31], [34, 27], [43, 13], [50, 11], [50, 0], [43, -12], [40, -19], [34, -26], [26, -34], [18, -35], [12, -28], [8, -19], [2, -11], [-4, -2], [-9, 5], [-15, 15], [-17, 25]],
    // Arabian peninsula
    [[34, 31], [43, 31], [50, 26], [56, 23], [53, 17], [48, 12], [44, 13], [40, 16], [38, 22]],
    // Indian subcontinent
    [[68, 24], [76, 28], [83, 26], [88, 22], [86, 17], [82, 10], [77, 7], [73, 10], [70, 18]],
    // Japan
    [[131, 34], [135, 34], [139, 38], [143, 43], [141, 46], [136, 44], [132, 39]],
    // Philippines
    [[119, 18], [124, 18], [126, 12], [123, 5], [120, 7]],
    // Sumatra, Java, Borneo, Sulawesi and nearby islands
    [[96, 5], [104, 4], [106, -2], [102, -6], [98, -4]],
    [[105, -6], [114, -7], [113, -9], [107, -8]],
    [[109, 7], [118, 7], [117, -4], [112, -5], [109, 0]],
    [[120, 2], [124, 4], [123, -4], [120, -5]],
    // New Guinea
    [[130, -2], [142, -2], [147, -6], [143, -10], [136, -9], [131, -6]],
    // Australia
    [[113, -11], [119, -14], [124, -17], [129, -16], [134, -12], [139, -12], [145, -16], [153, -24], [151, -34], [144, -39], [136, -35], [130, -33], [123, -35], [116, -32], [114, -26], [116, -20], [113, -15]],
    // Madagascar
    [[49, -12], [50, -16], [50, -24], [47, -26], [44, -22], [45, -15]],
    // Generalized Antarctica silhouette; it is not a political boundary.
    [[-180, -69], [-168, -71], [-155, -72], [-143, -74], [-130, -73], [-118, -77], [-106, -75], [-94, -72], [-82, -73], [-70, -75], [-58, -78], [-45, -75], [-32, -73], [-20, -72], [-8, -75], [4, -77], [17, -74], [30, -72], [43, -73], [56, -76], [70, -74], [84, -72], [98, -74], [112, -76], [126, -73], [140, -72], [154, -74], [168, -71], [180, -69], [180, -90], [-180, -90]],
  ];

  landPolygons.forEach((polygon) => {
    context.beginPath();
    polygon.forEach(([longitude, latitude], index) => {
      const x = ((longitude + 180) / 360) * width;
      const y = ((90 - latitude) / 180) * height;
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.closePath();
    context.fill();
    context.stroke();
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 1;
  texture.needsUpdate = true;
  return texture;
}

function createGraticuleGeometry() {
  const vertices = [];
  const radius = 2.008;
  const addSegment = (longitudeA, latitudeA, longitudeB, latitudeB) => {
    vertices.push(
      ...coordinatesToVector(longitudeA, latitudeA, radius),
      ...coordinatesToVector(longitudeB, latitudeB, radius),
    );
  };

  for (const latitude of [-60, -30, 0, 30, 60]) {
    for (let step = 0; step < 72; step += 1) {
      const longitudeA = -180 + step * 5;
      addSegment(longitudeA, latitude, longitudeA + 5, latitude);
    }
  }

  for (let longitude = -180; longitude < 180; longitude += 30) {
    for (let step = 0; step < 36; step += 1) {
      const latitudeA = -87.5 + step * 5;
      addSegment(longitude, latitudeA, longitude, latitudeA + 5);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.computeBoundingSphere();
  return geometry;
}

const Earth3D = ({ selectedYear, onMarkerClick, events, mode, showBoundaries = true, showAtmosphere = false, onBoundaryCoverage }) => {
  const earthSurfaceRef = useRef();
  const landSeaTexture = useMemo(createSchematicLandSeaTexture, []);
  const graticuleGeometry = useMemo(createGraticuleGeometry, []);

  useEffect(() => () => {
    landSeaTexture.dispose();
    graticuleGeometry.dispose();
  }, [graticuleGeometry, landSeaTexture]);

  return (
    <group>
      <mesh ref={earthSurfaceRef} renderOrder={0}>
        <sphereGeometry args={[2, 32, 24]} />
        <meshBasicMaterial map={landSeaTexture} color="#ffffff" toneMapped={false} />
      </mesh>

      <lineSegments geometry={graticuleGeometry} renderOrder={2} raycast={() => null}>
        <lineBasicMaterial color="#b5d1c5" transparent opacity={0.23} depthWrite={false} toneMapped={false} />
      </lineSegments>

      {showAtmosphere && (
        <mesh scale={1.035} raycast={() => null} renderOrder={1}>
          <sphereGeometry args={[2, 24, 16]} />
          <meshBasicMaterial color="#73aaba" transparent opacity={0.075} side={THREE.BackSide} depthWrite={false} />
        </mesh>
      )}

      {showBoundaries && <HistoricalBoundaryLayer selectedYear={selectedYear} onCoverageChange={onBoundaryCoverage} />}
      <EventMarkers selectedYear={selectedYear} onMarkerClick={onMarkerClick} events={events} mode={mode} earthSurfaceRef={earthSurfaceRef} />
    </group>
  );
};

export default Earth3D;
