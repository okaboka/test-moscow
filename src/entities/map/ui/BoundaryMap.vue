<script setup lang="ts">
  import type { LngLat2D } from '@yandex/ymaps3-types';
  import type { TMapBoundary } from '../types/TMapBoundary';

  import { computed } from 'vue';
  import {
    YandexMap,
    YandexMapClusterer,
    YandexMapDefaultFeaturesLayer,
    YandexMapDefaultMarker,
    YandexMapDefaultSchemeLayer,
    YandexMapFeature,
    yandexMapLoadStatus,
  } from 'vue-yandex-maps';
  import { boundaryStyle, getMapSettings } from '../config/mapSettings';

  const props = defineProps<{
    boundary: TMapBoundary;
    markerCoordinates?: LngLat2D[];
  }>();

  const hasApiKey = !!(import.meta.env.VITE_YANDEX_MAPS_API_KEY?.trim());

  const mapSettings = computed(() => getMapSettings(props.boundary.geometry));
  const featureSettings = computed(() => ({
    geometry: props.boundary.geometry,
    style: boundaryStyle,
  }));
</script>

<template>
  <div class="overflow-hidden rounded-lg border border-slate-200 bg-white">
    <div class="relative h-[70svh] min-h-80 bg-slate-100">
      <YandexMap
        v-if="hasApiKey && yandexMapLoadStatus !== 'error'"
        :settings="mapSettings"
      >
        <YandexMapDefaultSchemeLayer />
        <YandexMapDefaultFeaturesLayer />
        <YandexMapFeature :settings="featureSettings" />
        <YandexMapClusterer
          v-if="markerCoordinates?.length"
          zoom-on-cluster-click
        >
          <YandexMapDefaultMarker
            v-for="(coordinates, index) in markerCoordinates"
            :key="`${index}:${coordinates.join(',')}`"
            :settings="{ coordinates }"
          />
          <template #cluster="{ length }">
            <span
              class="grid size-9 cursor-pointer place-items-center rounded-full border-2 border-white bg-blue-600 text-sm font-medium text-white shadow-sm"
            >
              {{ length }}
            </span>
          </template>
        </YandexMapClusterer>
      </YandexMap>
      <p
        v-else
        class="grid h-full place-items-center p-4 text-center text-slate-700"
        role="status"
      >
        {{
          hasApiKey
            ? 'Не удалось загрузить Яндекс Карты.'
            : 'Укажите ключ Яндекс Карт в файле .env.'
        }}
      </p>
    </div>
  </div>
</template>
