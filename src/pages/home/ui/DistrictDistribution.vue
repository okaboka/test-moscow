<script setup lang="ts">
  import type { TPieChartDatum } from '@/shared/ui/pieChart';

  import { PieChart } from '@/shared/ui/pieChart';

  defineProps<{
    data: TPieChartDatum[];
    hiddenIds: Set<TPieChartDatum['id']>;
  }>();

  const emit = defineEmits<{ toggle: [id: TPieChartDatum['id']] }>();
</script>

<template>
  <section
    class="min-h-72 rounded-lg border border-slate-200 bg-white p-4 sm:p-6"
  >
    <h2
      id="district-distribution"
      class="mb-4 text-xl font-semibold"
    >
      Распределение маркеров по округам
    </h2>
    <PieChart
      :data="data"
      :hidden-ids="hiddenIds"
      @toggle="emit('toggle', $event)"
    >
      <template #legend-intro>
        <p class="mb-2 px-2 text-xs text-slate-500">
          Нажмите на сегмент диаграммы или строку легенды, чтобы скрыть или
          показать точки этого округа на карте.
        </p>
      </template>
    </PieChart>
  </section>
</template>
