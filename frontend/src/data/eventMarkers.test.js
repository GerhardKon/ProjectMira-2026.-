import {
  eventFeatureCollection,
  createMarkerIcon,
  createClusterBadgeIcon,
  createLinkedEndpointIcon,
  ensureEventMarkerImages,
} from './eventMarkers';

describe('MapLibre Event Markers & Icons', () => {
  beforeAll(() => {
    jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => ({
      createRadialGradient: () => ({ addColorStop: jest.fn() }),
      beginPath: jest.fn(),
      arc: jest.fn(),
      fill: jest.fn(),
      stroke: jest.fn(),
      getImageData: () => ({ data: new Uint8ClampedArray(64 * 64 * 4) }),
    }));
  });

  afterAll(() => {
    HTMLCanvasElement.prototype.getContext.mockRestore?.();
  });

  describe('eventFeatureCollection', () => {
    it('creates standard GeoJSON features for events', () => {
      const mockEvents = [
        {
          id: 'test-custom-event-999',
          title: 'Тестовое историческое событие',
          year: 1453,
          longitude: 28.97,
          latitude: 41.00,
          locationName: 'Константинополь',
        },
      ];

      const { data, eventLookup } = eventFeatureCollection(mockEvents);
      expect(data.type).toBe('FeatureCollection');
      expect(data.features.length).toBe(1);

      const feature = data.features[0];
      expect(feature.geometry.coordinates).toEqual([28.97, 41.00]);
      expect(feature.properties.eventId).toBe('test-custom-event-999');
      expect(feature.properties.title).toBe('Тестовое историческое событие');
      expect(feature.properties.hasImage).toBe(false);
      expect(eventLookup.get('test-custom-event-999')).toBe(mockEvents[0]);
    });

    it('micro-displaces overlapping events with identical coordinates so both circles are visible and hoverable', () => {
      const mockEvents = [
        {
          id: 'event-moscow-1',
          title: 'Конституция СССР 1936 года',
          year: 1936,
          longitude: 37.617,
          latitude: 55.755,
        },
        {
          id: 'event-moscow-2',
          title: 'Парад на Красной площади',
          year: 1941,
          longitude: 37.617,
          latitude: 55.755,
        },
      ];

      const { data } = eventFeatureCollection(mockEvents);
      expect(data.features.length).toBe(2);

      const [feat1, feat2] = data.features;
      // First feature stays at original location
      expect(feat1.geometry.coordinates[0]).toBeCloseTo(37.617, 3);
      expect(feat1.geometry.coordinates[1]).toBeCloseTo(55.755, 3);

      // Second feature is slightly displaced
      expect(feat2.geometry.coordinates[0]).not.toEqual(feat1.geometry.coordinates[0]);
      expect(feat2.geometry.coordinates[1]).not.toEqual(feat1.geometry.coordinates[1]);

      // Distance should be small (~0.05 - 0.12 deg)
      const dist = Math.hypot(
        feat2.geometry.coordinates[0] - feat1.geometry.coordinates[0],
        feat2.geometry.coordinates[1] - feat1.geometry.coordinates[1]
      );
      expect(dist).toBeGreaterThan(0.04);
      expect(dist).toBeLessThan(0.20);
    });

    it('detects events with image / artifact media for amber glowing beacon', () => {
      const mockEvents = [
        {
          id: 'test-event-with-img',
          title: 'Событие с фото',
          year: 1936,
          longitude: 10,
          latitude: 20,
          imageUrl: 'https://example.com/photo.jpg',
          imageCaption: 'Архивное фото',
        },
        {
          id: 'test-event-without-img',
          title: 'Событие без фото',
          year: 1936,
          longitude: 15,
          latitude: 25,
        },
      ];

      const { data } = eventFeatureCollection(mockEvents);
      expect(data.features[0].properties.hasImage).toBe(true);
      expect(data.features[0].properties.imageUrl).toBe('https://example.com/photo.jpg');

      expect(data.features[1].properties.hasImage).toBe(false);
      expect(data.features[1].properties.imageUrl).toBe('');
    });
  });

  describe('createMarkerIcon', () => {
    it('creates a high-resolution marker icon with valid dimensions and data', () => {
      const icon = createMarkerIcon('#f59e0b', 'rgba(245, 158, 11, 0.55)');
      expect(icon).not.toBeNull();
      expect(icon.width).toBeGreaterThanOrEqual(1);
      expect(icon.height).toBeGreaterThanOrEqual(1);
      expect(icon.data).toBeDefined();
    });
  });

  describe('createClusterBadgeIcon', () => {
    it('creates a high-resolution cluster badge icon for location count numbers', () => {
      const icon = createClusterBadgeIcon();
      expect(icon).not.toBeNull();
      expect(icon.width).toBeGreaterThanOrEqual(1);
      expect(icon.height).toBeGreaterThanOrEqual(1);
      expect(icon.data).toBeDefined();
    });
  });

  describe('createLinkedEndpointIcon', () => {
    it('creates a high-resolution glowing linked endpoint icon for connected events', () => {
      const icon = createLinkedEndpointIcon();
      expect(icon).not.toBeNull();
      expect(icon.width).toBeGreaterThanOrEqual(1);
      expect(icon.height).toBeGreaterThanOrEqual(1);
      expect(icon.data).toBeDefined();
    });
  });

  describe('ensureEventMarkerImages', () => {
    it('adds amber, cyan, linked, and cluster badge marker images to map when missing', () => {
      const images = new Map();
      const mockMap = {
        hasImage: jest.fn((id) => images.has(id)),
        addImage: jest.fn((id, data) => images.set(id, data)),
      };

      ensureEventMarkerImages(mockMap);

      expect(mockMap.hasImage).toHaveBeenCalledWith('mira-marker-amber');
      expect(mockMap.hasImage).toHaveBeenCalledWith('mira-marker-cyan');
      expect(mockMap.hasImage).toHaveBeenCalledWith('mira-marker-linked');
      expect(mockMap.hasImage).toHaveBeenCalledWith('mira-cluster-badge');
      expect(mockMap.hasImage).toHaveBeenCalledWith('mira-city-beacon');
      expect(mockMap.addImage).toHaveBeenCalledWith(
        'mira-marker-amber',
        expect.any(Object),
        { pixelRatio: 2 }
      );
      expect(mockMap.addImage).toHaveBeenCalledWith(
        'mira-marker-cyan',
        expect.any(Object),
        { pixelRatio: 2 }
      );
      expect(mockMap.addImage).toHaveBeenCalledWith(
        'mira-marker-linked',
        expect.any(Object),
        { pixelRatio: 2 }
      );
      expect(mockMap.addImage).toHaveBeenCalledWith(
        'mira-cluster-badge',
        expect.any(Object),
        { pixelRatio: 2 }
      );
      expect(mockMap.addImage).toHaveBeenCalledWith(
        'mira-city-beacon',
        expect.any(Object),
        { pixelRatio: 2 }
      );
    });

    it('does not re-add images if already registered on map', () => {
      const images = new Map([
        ['mira-marker-amber', {}],
        ['mira-marker-cyan', {}],
        ['mira-marker-linked', {}],
        ['mira-cluster-badge', {}],
        ['mira-city-beacon', {}],
      ]);
      const mockMap = {
        hasImage: jest.fn((id) => images.has(id)),
        addImage: jest.fn(),
      };

      ensureEventMarkerImages(mockMap);

      expect(mockMap.addImage).not.toHaveBeenCalled();
    });
  });
});

