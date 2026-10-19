import React, { useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { getPrimaryCategory } from '../data/historicalTaxonomy';

function latLongToVector3(latitude, longitude, radius) {
  const phi = (90 - latitude) * (Math.PI / 180);
  const theta = (longitude + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -(radius * Math.sin(phi) * Math.cos(theta)),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

const EventMarker = ({ event, color, onMarkerClick, earthSurfaceRef }) => {
  const markerRef = useRef();
  const [isHovered, setIsHovered] = useState(false);
  const { camera } = useThree();
  const position = useMemo(() => latLongToVector3(event.latitude, event.longitude, 2.009), [event.latitude, event.longitude]);
  const quaternion = useMemo(() => {
    const next = new THREE.Quaternion();
    next.setFromUnitVectors(new THREE.Vector3(0, 1, 0), position.clone().normalize());
    return next;
  }, [position]);
  const center = useMemo(() => new THREE.Vector3(), []);
  const worldPosition = useMemo(() => new THREE.Vector3(), []);
  const viewDirection = useMemo(() => new THREE.Vector3(), []);
  const surfaceNormal = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const marker = markerRef.current;
    if (!marker) return;
    marker.parent?.getWorldPosition(center);
    marker.getWorldPosition(worldPosition);
    surfaceNormal.copy(worldPosition).sub(center).normalize();
    camera.getWorldPosition(viewDirection).sub(worldPosition).normalize();
    marker.visible = surfaceNormal.dot(viewDirection) > 0.08;
  });

  const activate = (interaction) => {
    interaction.stopPropagation();
    onMarkerClick(event);
  };

  return (
    <group ref={markerRef} position={position} quaternion={quaternion}>
      <mesh
        position={[0, 0.022, 0]}
        onClick={activate}
        onPointerOver={(interaction) => { interaction.stopPropagation(); setIsHovered(true); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { setIsHovered(false); document.body.style.cursor = ''; }}
      >
        <sphereGeometry args={[0.042, 8, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>
      <mesh position={[0, 0.024, 0]} raycast={() => null}>
        <sphereGeometry args={[0.018, 8, 8]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      {isHovered && (
        <Html position={[0, 0.07, 0]} center occlude={[earthSurfaceRef]} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <span className="map-event-label" style={{ '--marker-color': color }}>{event.title}</span>
        </Html>
      )}
    </group>
  );
};

const EventMarkers = ({ selectedYear, onMarkerClick, events = [], mode, earthSurfaceRef }) => {
  const visibleEvents = useMemo(() => events.filter((event) => (
    Number.isFinite(event.latitude) && Number.isFinite(event.longitude) &&
    (mode === 'news' || (Number.isFinite(event.year) && Math.abs(event.year - selectedYear) <= 150))
  )), [selectedYear, events, mode]);

  return (
    <group>
      {visibleEvents.map((event) => (
        <EventMarker
          key={event.id}
          event={event}
          color={mode === 'news' ? '#ef8b9a' : getPrimaryCategory(event).color}
          onMarkerClick={onMarkerClick}
          earthSurfaceRef={earthSurfaceRef}
        />
      ))}
    </group>
  );
};

export default EventMarkers;
