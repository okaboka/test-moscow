<script setup lang="ts">
  import type { LayerGroup, Map as LeafletMap } from 'leaflet';
  import type { TMapBounds } from '../types/TMapBounds';
  import type { TMapBoundary } from '../types/TMapBoundary';
  import type { TMapCoordinate } from '../types/TMapCoordinate';

  import { onBeforeUnmount, onMounted, useTemplateRef, watch } from 'vue';
  import * as L from 'leaflet';
  import 'leaflet.markercluster';
  import 'leaflet.markercluster/dist/MarkerCluster.css';
  import 'leaflet/dist/leaflet.css';
  import {
    getBoundaryBounds,
    mapFitBoundsOptions,
    TILE_LAYER_ATTRIBUTION,
    TILE_LAYER_URL,
  } from '../config/mapSettings';
  import { getPolygonRings } from '../lib/polygonGeometry';

  const props = defineProps<{
    boundary: TMapBoundary;
    markerCoordinates?: TMapCoordinate[];
  }>();

  const mapContainer = useTemplateRef<HTMLDivElement>('mapContainer');

  let map: LeafletMap | undefined;
  let boundaryLayer: LayerGroup | undefined;
  let markerClusterGroup: L.MarkerClusterGroup | undefined;
  let resizeObserver: ResizeObserver | undefined;
  const markersById = new Map<string, L.Marker>();

  const markerIcon = L.divIcon({
    className: '',
    html: '<span class="block size-3 rounded-full border-2 border-white bg-blue-600 shadow-sm"></span>',
    iconSize: [12, 12],
    iconAnchor: [6, 6],
  });

  function toLatLng([longitude, latitude]: TMapCoordinate): L.LatLngTuple {
    return [latitude, longitude];
  }

  function toLatLngBounds([southWest, northEast]: TMapBounds): L.LatLngBounds {
    return L.latLngBounds(toLatLng(southWest), toLatLng(northEast));
  }

  function createClusterIcon(cluster: L.MarkerCluster) {
    return L.divIcon({
      className: '',
      html: `<span class="grid size-9 cursor-pointer place-items-center rounded-full border-2 border-white bg-blue-600 text-sm font-medium text-white shadow-sm">${cluster.getChildCount()}</span>`,
      iconSize: [36, 36],
    });
  }

  function renderBoundary(boundary: TMapBoundary, shouldFit = false) {
    if (!map) return;

    boundaryLayer?.remove();
    boundaryLayer = L.layerGroup(
      getPolygonRings(boundary.geometry).map((rings) =>
        L.polygon(rings.map((ring) => ring.map(toLatLng))),
      ),
    ).addTo(map);

    if (shouldFit) {
      map.fitBounds(
        toLatLngBounds(getBoundaryBounds(boundary.geometry)),
        mapFitBoundsOptions,
      );
    }
  }

  function renderMarkers(coordinates: TMapCoordinate[] = []) {
    if (!markerClusterGroup) return;

    const nextKeys = new Set<string>();
    const markersToAdd: L.Marker[] = [];
    const markersToRemove: L.Marker[] = [];

    for (const point of coordinates) {
      const key = point.join(',');
      nextKeys.add(key);

      if (!markersById.has(key)) {
        const marker = L.marker(toLatLng(point), { icon: markerIcon });
        markersById.set(key, marker);
        markersToAdd.push(marker);
      }
    }

    for (const [key, marker] of markersById) {
      if (!nextKeys.has(key)) {
        markersToRemove.push(marker);
        markersById.delete(key);
      }
    }

    if (markersToRemove.length) {
      markerClusterGroup.removeLayers(markersToRemove);
    }
    if (markersToAdd.length) {
      markerClusterGroup.addLayers(markersToAdd);
    }
  }

  onMounted(() => {
    if (!mapContainer.value) return;

    map = L.map(mapContainer.value, { zoomSnap: 0 });
    map.attributionControl.setPrefix(false);
    L.tileLayer(TILE_LAYER_URL, {
      maxZoom: 19,
      attribution: TILE_LAYER_ATTRIBUTION,
    }).addTo(map);

    markerClusterGroup = L.markerClusterGroup({
      zoomToBoundsOnClick: true,
      iconCreateFunction: createClusterIcon,
    }).addTo(map);

    renderBoundary(props.boundary, true);
    map.options.zoomSnap = 1;
    renderMarkers(props.markerCoordinates);

    resizeObserver = new ResizeObserver(() => map?.invalidateSize());
    resizeObserver.observe(mapContainer.value);
  });

  watch(
    () => props.boundary,
    (boundary) => renderBoundary(boundary),
  );

  watch(
    () => props.markerCoordinates,
    (coordinates) => renderMarkers(coordinates),
  );

  onBeforeUnmount(() => {
    resizeObserver?.disconnect();
    resizeObserver = undefined;
    markersById.clear();
    map?.remove();
    map = undefined;
    boundaryLayer = undefined;
    markerClusterGroup = undefined;
  });
</script>

<template>
  <div class="overflow-hidden rounded-lg border border-slate-200 bg-white">
    <div class="relative h-[70svh] min-h-80 bg-slate-100">
      <div
        ref="mapContainer"
        class="h-full w-full"
      />
    </div>
  </div>
</template>
