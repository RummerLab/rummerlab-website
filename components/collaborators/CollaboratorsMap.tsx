'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import {
  AttributionControl,
  GlobeControl,
  Map,
  NavigationControl,
  Popup,
  setWorkerUrl,
  type Map as MapLibreMap,
  type MapLayerMouseEvent,
} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import './collaborators-map.css';
import { CollaboratorLocationModal } from '@/components/collaborators/CollaboratorLocationModal';
import { InstitutionList } from '@/components/collaborators/InstitutionList';
import {
  collaboratorLocations,
  type CollaboratorLocation,
} from '@/data/collaborator-locations';
import { collaboratorsCatalog, getCollaboratorsForInstitution } from '@/data/collaborators';
import { formatListedCount } from '@/lib/collaborator-locations';

// Next.js does not emit the worker's shared sibling; serve both from /public/maplibre.
setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');

const AUTO_ROTATE_INTERVAL = 12000;
const ROTATION_DEGREES = 40;
const DEFAULT_CENTER: [number, number] = [20, 10];
const DEFAULT_ZOOM = 1.35;
const DEFAULT_PROJECTION = { type: 'mercator' as const };

let webGl2Support: boolean | undefined;

/**
 * MapLibre throws without WebGL2, and an uncaught throw replaces the whole page with the
 * error screen. The answer cannot change while the page is open, so ask once.
 */
const getWebGl2Support = (): boolean => {
  webGl2Support ??= Boolean(document.createElement('canvas').getContext('webgl2'));
  return webGl2Support;
};
const subscribeToNothing = () => () => {};

const buildPopupContent = (university: string, country: string): HTMLDivElement => {
  const container = document.createElement('div');

  const titleEl = document.createElement('div');
  titleEl.className = 'collaborators-popup-title';
  titleEl.textContent = university;

  const subtitleEl = document.createElement('div');
  subtitleEl.className = 'collaborators-popup-subtitle';
  subtitleEl.textContent = country;

  const metricEl = document.createElement('div');
  metricEl.className = 'collaborators-popup-metric';
  const listed = formatListedCount(getCollaboratorsForInstitution(university).length);
  metricEl.textContent = listed ? `${listed} · click for details` : 'Click for details';

  container.append(titleEl, subtitleEl, metricEl);
  return container;
};

export const CollaboratorsMap = () => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const rotationEnabledRef = useRef(true);
  const rotationHandlerRef = useRef<(() => void) | null>(null);
  const popupRef = useRef<Popup | null>(null);
  const handlePointEnterRef = useRef<((event: MapLayerMouseEvent) => void) | null>(null);
  const handlePointLeaveRef = useRef<(() => void) | null>(null);
  const handlePointClickRef = useRef<((event: MapLayerMouseEvent) => void) | null>(null);
  const clearRotationHandlerRef = useRef<(() => void) | null>(null);
  const scheduleRotationRef = useRef<(() => void) | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<CollaboratorLocation | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const isMapSupported = useSyncExternalStore(subscribeToNothing, getWebGl2Support, () => true);

  const totalCollaborators = useMemo(
    () => collaboratorsCatalog.regions.reduce((sum, region) => sum + region.people.length, 0),
    [],
  );
  const totalInstitutions = collaboratorLocations.length;
  const totalCountries = useMemo(
    () => new Set(collaboratorLocations.map((location) => location.country)).size,
    [],
  );

  useEffect(() => {
    // Re-enable after React Strict Mode remounts (cleanup sets this to false).
    rotationEnabledRef.current = true;

    if (!mapContainerRef.current || !getWebGl2Support()) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const clearPendingRotation = () => {
      if (!mapRef.current || !rotationHandlerRef.current) return;
      mapRef.current.off('moveend', rotationHandlerRef.current);
      rotationHandlerRef.current = null;
    };
    clearRotationHandlerRef.current = clearPendingRotation;

    const scheduleRotation = () => {
      if (
        !mapRef.current ||
        !rotationEnabledRef.current ||
        prefersReducedMotion ||
        document.hidden
      ) {
        return;
      }

      const mapInstance = mapRef.current;
      const currentCenter = mapInstance.getCenter();

      const handleMoveEnd = () => {
        rotationHandlerRef.current = null;
        if (!rotationEnabledRef.current) return;
        scheduleRotation();
      };

      clearPendingRotation();
      rotationHandlerRef.current = handleMoveEnd;
      mapInstance.once('moveend', handleMoveEnd);

      mapInstance.easeTo({
        center: [currentCenter.lng + ROTATION_DEGREES, currentCenter.lat],
        bearing: 0,
        pitch: 0,
        duration: AUTO_ROTATE_INTERVAL,
        easing: (t) => t,
      });
    };
    scheduleRotationRef.current = scheduleRotation;

    const handleUserInteractionStart = () => {
      if (!rotationEnabledRef.current) return;
      rotationEnabledRef.current = false;
      clearPendingRotation();
      mapRef.current?.stop();
    };

    const collaboratorGeoJson = {
      type: 'FeatureCollection' as const,
      features: collaboratorLocations.map((location) => ({
        type: 'Feature' as const,
        geometry: {
          type: 'Point' as const,
          coordinates: [location.lon, location.lat] as [number, number],
        },
        properties: {
          university: location.university,
          country: location.country,
          count: location.n,
          lon: location.lon,
          lat: location.lat,
        },
      })),
    };

    const map = new Map({
      container: mapContainerRef.current,
      style: 'https://maps.wanderstories.space/gl/dark-gl-style/style.json',
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      pitch: 0,
      bearing: 0,
      dragRotate: true,
      scrollZoom: false,
      attributionControl: false,
    });

    mapRef.current = map;
    let isMapReady = false;

    map.on('style.load', () => {
      // Flat mercator by default; GlobeControl lets visitors switch to globe.
      map.setProjection(DEFAULT_PROJECTION);
      map.addSource('collaborators', {
        type: 'geojson',
        data: collaboratorGeoJson,
      });

      map.addLayer({
        id: 'collaborator-glow',
        type: 'circle',
        source: 'collaborators',
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['get', 'count'], 1, 4, 5, 9, 15, 14],
          'circle-color': '#38bdf8',
          'circle-opacity': 1,
          'circle-blur': 0.25,
        },
      });

      map.addLayer({
        id: 'collaborator-core',
        type: 'circle',
        source: 'collaborators',
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['get', 'count'], 1, 2.5, 5, 5, 15, 9],
          'circle-color': '#e0f2fe',
          'circle-opacity': 1,
          'circle-stroke-color': '#0ea5e9',
          'circle-stroke-width': 1.5,
          'circle-stroke-opacity': 1,
        },
      });

      const popup = new Popup({
        closeButton: false,
        offset: 12,
        className: 'collaborators-popup',
      });
      popupRef.current = popup;

      const handlePointEnter = (event: MapLayerMouseEvent) => {
        const feature = event.features?.[0];
        if (!feature?.properties) return;

        const { university, country } = feature.properties as {
          university: string;
          country: string;
        };

        map.getCanvas().style.cursor = 'pointer';
        popup
          .setLngLat(event.lngLat)
          .setDOMContent(buildPopupContent(university, country))
          .addTo(map);
      };
      handlePointEnterRef.current = handlePointEnter;

      const handlePointLeave = () => {
        map.getCanvas().style.cursor = '';
        popup.remove();
      };
      handlePointLeaveRef.current = handlePointLeave;

      const handlePointClick = (event: MapLayerMouseEvent) => {
        const feature = event.features?.[0];
        if (!feature?.properties) return;

        const { university, country, count, lon, lat } = feature.properties as {
          university: string;
          country: string;
          count: number;
          lon: number;
          lat: number;
        };

        handleUserInteractionStart();
        popup.remove();
        setSelectedLocation({
          university,
          country,
          n: count,
          lon,
          lat,
        });
        setIsModalOpen(true);
      };
      handlePointClickRef.current = handlePointClick;

      map.on('mouseenter', 'collaborator-core', handlePointEnter);
      map.on('mouseleave', 'collaborator-core', handlePointLeave);
      map.on('mouseenter', 'collaborator-glow', handlePointEnter);
      map.on('mouseleave', 'collaborator-glow', handlePointLeave);
      map.on('click', 'collaborator-core', handlePointClick);
      map.on('click', 'collaborator-glow', handlePointClick);

      map.jumpTo({
        center: DEFAULT_CENTER,
        zoom: DEFAULT_ZOOM,
        pitch: 0,
        bearing: 0,
      });

      // Start panning once the map is idle so jumpTo does not cancel the first easeTo.
      map.once('idle', () => {
        isMapReady = true;
        if (!rotationEnabledRef.current) return;
        scheduleRotation();
      });
    });

    map.addControl(new NavigationControl({ showCompass: true }), 'top-right');
    map.addControl(new GlobeControl(), 'top-right');
    map.addControl(new AttributionControl({ compact: false }));

    map.on('mousedown', handleUserInteractionStart);
    map.on('touchstart', handleUserInteractionStart);

    const handleVisibilityChange = () => {
      if (document.hidden) {
        clearPendingRotation();
        mapRef.current?.stop();
      } else if (isMapReady && rotationEnabledRef.current && !prefersReducedMotion) {
        scheduleRotation();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      rotationEnabledRef.current = false;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      clearPendingRotation();
      clearRotationHandlerRef.current = null;
      scheduleRotationRef.current = null;
      if (mapRef.current) {
        const handlePointEnter = handlePointEnterRef.current;
        const handlePointLeave = handlePointLeaveRef.current;
        const handlePointClick = handlePointClickRef.current;
        if (handlePointEnter) {
          mapRef.current.off('mouseenter', 'collaborator-core', handlePointEnter);
          mapRef.current.off('mouseenter', 'collaborator-glow', handlePointEnter);
        }
        if (handlePointLeave) {
          mapRef.current.off('mouseleave', 'collaborator-core', handlePointLeave);
          mapRef.current.off('mouseleave', 'collaborator-glow', handlePointLeave);
        }
        if (handlePointClick) {
          mapRef.current.off('click', 'collaborator-core', handlePointClick);
          mapRef.current.off('click', 'collaborator-glow', handlePointClick);
        }
        mapRef.current.off('mousedown', handleUserInteractionStart);
        mapRef.current.off('touchstart', handleUserInteractionStart);
        mapRef.current.remove();
        mapRef.current = null;
      }
      if (popupRef.current) {
        popupRef.current.remove();
        popupRef.current = null;
      }
    };
  }, []);

  const handleResetView = () => {
    const map = mapRef.current;
    if (!map) return;

    rotationEnabledRef.current = true;
    clearRotationHandlerRef.current?.();
    map.stop();
    map.setProjection(DEFAULT_PROJECTION);
    map.easeTo({
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      pitch: 0,
      bearing: 0,
      duration: 1200,
      easing: (t) => t,
    });
    map.once('moveend', () => {
      if (!rotationEnabledRef.current) return;
      scheduleRotationRef.current?.();
    });
  };

  const handleSelectLocation = (location: CollaboratorLocation) => {
    setSelectedLocation(location);
    setIsModalOpen(true);
  };

  // The dialog stays mounted while it closes: the browser then returns focus to whatever
  // opened it. Removing an open dialog from the page would drop focus instead.
  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  return (
    <div>
      <div className="relative">
        <div
          ref={mapContainerRef}
          className="h-[420px] w-full overflow-hidden rounded-xl bg-gray-900 sm:h-[560px]"
          role="region"
          aria-label="Interactive map showing RummerLab collaborator institutions"
        />
        {!isMapSupported ? (
          <p className="absolute inset-0 flex items-center justify-center rounded-xl bg-gray-900 p-8 text-center text-lg text-gray-100">
            The map can&apos;t be shown because this browser doesn&apos;t support WebGL.
            The institutions are listed below.
          </p>
        ) : (
          <button
            type="button"
            onClick={handleResetView}
            className="absolute left-4 top-4 z-10 rounded-md bg-white/90 px-3 py-2 text-sm font-medium text-gray-900 shadow-md backdrop-blur transition hover:bg-white dark:bg-gray-900/90 dark:text-gray-100 dark:hover:bg-gray-900"
            aria-label="Reset map view"
          >
            Reset View
          </button>
        )}
      </div>

      <dl className="mt-6 flex flex-wrap gap-x-14 gap-y-5">
        {[
          { label: 'Collaborators listed', value: totalCollaborators },
          { label: 'Institutions', value: totalInstitutions },
          { label: 'Countries', value: totalCountries },
        ].map((item) => (
          <div key={item.label} className="flex flex-col-reverse">
            <dt className="text-muted">{item.label}</dt>
            <dd className="font-display text-4xl font-bold text-gray-900 dark:text-white">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>

      <InstitutionList
        locations={collaboratorLocations}
        onSelect={handleSelectLocation}
        defaultOpen={!isMapSupported}
      />

      {selectedLocation && (
        <CollaboratorLocationModal
          location={selectedLocation}
          isOpen={isModalOpen}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};
