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
  import { administrativeDistricts } from '../config/administrativeDistricts';
  import {
    getBoundaryBounds,
    mapFitBoundsOptions,
    TILE_LAYER_ATTRIBUTION,
    TILE_LAYER_URL,
  } from '../config/mapSettings';
  import { getCoordinatesByDistrict } from '../lib/getCoordinatesByDistrict';
  import { getDistrictColor } from '../lib/getDistrictColor';
  import { getPolygonRings } from '../lib/polygonGeometry';

  const props = defineProps<{
    boundary: TMapBoundary;
    markerCoordinates?: TMapCoordinate[];
  }>();

  const mapContainer = useTemplateRef<HTMLDivElement>('mapContainer');

  let map: LeafletMap | undefined;
  let boundaryLayer: LayerGroup | undefined;
  let districtLayer: LayerGroup | undefined;
  let resizeObserver: ResizeObserver | undefined;
  const markerClusterGroups = new Map<string, L.MarkerClusterGroup>();
  const markersById = new Map<
    string,
    { marker: L.Marker; groupKey: string }
  >();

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

  function renderDistricts() {
    if (!map) return;

    districtLayer?.remove();
    districtLayer = L.layerGroup(
      administrativeDistricts.map(({ id, name, geometry }) => {
        const color = getDistrictColor(id);
        const polygon = L.polygon(
          getPolygonRings(geometry).map((rings) =>
            rings.map((ring) => ring.map(toLatLng)),
          ),
          {
            color,
            weight: 1.5,
            dashArray: '4 4',
            fillColor: color,
            fillOpacity: 0.12,
          },
        );

        polygon
          .on('mouseover', () => {
            polygon.setStyle({
              weight: 3,
              dashArray: undefined,
              fillOpacity: 0.3,
            });
          })
          .on('mouseout', () => {
            polygon.setStyle({
              weight: 1.5,
              dashArray: '4 4',
              fillOpacity: 0.12,
            });
          })
          .bindTooltip(name);

        return polygon;
      }),
    ).addTo(map);
  }

  function renderBoundary(boundary: TMapBoundary, shouldFit = false) {
    if (!map) return;

    boundaryLayer?.remove();
    boundaryLayer = L.layerGroup(
      getPolygonRings(boundary.geometry).map((rings) =>
        L.polygon(rings.map((ring) => ring.map(toLatLng)), {
          interactive: false,
        }),
      ),
    ).addTo(map);

    if (shouldFit) {
      map.fitBounds(
        toLatLngBounds(getBoundaryBounds(boundary.geometry)),
        mapFitBoundsOptions,
      );
    }
  }

  function getOrCreateClusterGroup(groupKey: string) {
    if (!map) return undefined;

    let clusterGroup = markerClusterGroups.get(groupKey);
    if (!clusterGroup) {
      clusterGroup = L.markerClusterGroup({
        zoomToBoundsOnClick: true,
        iconCreateFunction: createClusterIcon,
      }).addTo(map);
      markerClusterGroups.set(groupKey, clusterGroup);
    }

    return clusterGroup;
  }

  function renderMarkers(coordinates: TMapCoordinate[] = []) {
    if (!map) return;

    const { groups, unassigned } = getCoordinatesByDistrict(coordinates);
    const pointsByGroup = new Map<string, TMapCoordinate[]>();
    for (const group of groups) {
      pointsByGroup.set(`district:${group.id}`, group.coordinates);
    }
    if (unassigned.length) pointsByGroup.set('unassigned', unassigned);

    const nextKeys = new Set<string>();
    const markersToAdd = new Map<string, L.Marker[]>();

    for (const [groupKey, points] of pointsByGroup) {
      for (const point of points) {
        const key = point.join(',');
        nextKeys.add(key);

        if (!markersById.has(key)) {
          const marker = L.marker(toLatLng(point), { icon: markerIcon });
          markersById.set(key, { marker, groupKey });

          const groupMarkers = markersToAdd.get(groupKey) ?? [];
          groupMarkers.push(marker);
          markersToAdd.set(groupKey, groupMarkers);
        }
      }
    }

    const markersToRemove = new Map<string, L.Marker[]>();
    for (const [key, { marker, groupKey }] of markersById) {
      if (!nextKeys.has(key)) {
        const groupMarkers = markersToRemove.get(groupKey) ?? [];
        groupMarkers.push(marker);
        markersToRemove.set(groupKey, groupMarkers);
        markersById.delete(key);
      }
    }

    for (const [groupKey, groupMarkers] of markersToRemove) {
      markerClusterGroups.get(groupKey)?.removeLayers(groupMarkers);
    }
    for (const [groupKey, groupMarkers] of markersToAdd) {
      getOrCreateClusterGroup(groupKey)?.addLayers(groupMarkers);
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

    renderDistricts();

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
    markerClusterGroups.clear();
    map?.remove();
    map = undefined;
    boundaryLayer = undefined;
    districtLayer = undefined;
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
