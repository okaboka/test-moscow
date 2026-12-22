<script setup lang="ts">
  import type { TPieChartDatum } from '@/shared/ui/pieChart';

  import { computed, shallowRef } from 'vue';
  import {
    BoundaryMap,
    boundary,
    getDistrictColor,
    useMarkerDistribution,
  } from '@/entities/map';
  import { UIButton } from '@/shared/ui/uiButton';
  import DistrictDistribution from './DistrictDistribution.vue';

  const { distribution, isLoading, error, canRefresh, refresh } =
    useMarkerDistribution();
  const hiddenIds = shallowRef<Set<TPieChartDatum['id']>>(new Set());
  const markerGroups = computed(() => {
    if (!distribution.value) return [];

    const { groups, unassigned } = distribution.value;

    return [
      ...groups.map(({ id, name, coordinates }) => ({
        id: String(id),
        label: name,
        color: getDistrictColor(id),
        coordinates,
      })),
      ...(unassigned.length
        ? [
            {
              id: 'unassigned',
              label: 'Без округа',
              color: getDistrictColor('unassigned'),
              coordinates: unassigned,
            },
          ]
        : []),
    ];
  });
  const chartData = computed(() =>
    markerGroups.value.map(({ id, label, color, coordinates }) => ({
      id,
      label,
      color,
      value: coordinates.length,
    })),
  );
  const visibleMarkerCoordinates = computed(() => {
    const hiddenCoordinates = new Set(
      markerGroups.value
        .filter((group) => hiddenIds.value.has(group.id))
        .flatMap((group) => group.coordinates),
    );

    return (
      distribution.value?.coordinates.filter(
        (point) => !hiddenCoordinates.has(point),
      ) ?? []
    );
  });

  function toggleDistrict(id: TPieChartDatum['id']) {
    const nextHiddenIds = new Set(hiddenIds.value);
    if (nextHiddenIds.has(id)) nextHiddenIds.delete(id);
    else nextHiddenIds.add(id);
    hiddenIds.value = nextHiddenIds;
  }
</script>

<template>
  <main class="min-h-screen bg-slate-50 text-slate-950">
    <div class="container mx-auto px-3">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">
          {{ boundary.title }}
        </h1>
        <UIButton
          :disabled="!canRefresh"
          @click="refresh"
        >
          {{ isLoading ? 'Обновление…' : 'Обновить' }}
        </UIButton>
      </div>
      <p
        v-if="error"
        class="mb-4 text-sm text-red-700"
        role="alert"
      >
        {{ error }}
      </p>
      <div
        class="grid items-start gap-6 2xl:grid-cols-2"
      >
        <BoundaryMap
          :boundary="boundary"
          :marker-coordinates="visibleMarkerCoordinates"
        />
        <DistrictDistribution
          :data="chartData"
          :hidden-ids="hiddenIds"
          @toggle="toggleDistrict"
        />
      </div>
    </div>
  </main>
</template>
