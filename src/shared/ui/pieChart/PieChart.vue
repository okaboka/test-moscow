<script setup lang="ts">
  import type { TPieChartDatum } from './TPieChartDatum';

  import { color } from '@amcharts/amcharts5';
  import { useAmChart } from '@amcharts/amcharts5-vue';
  import { PieChart, PieSeries } from '@amcharts/amcharts5/percent';
  import { computed, useTemplateRef, watch } from 'vue';

  const props = defineProps<{
    data: TPieChartDatum[];
    hiddenIds: Set<TPieChartDatum['id']>;
  }>();

  const emit = defineEmits<{ toggle: [id: TPieChartDatum['id']] }>();

  const palette = [
    '#2563eb',
    '#0f766e',
    '#b45309',
    '#7c3aed',
    '#be185d',
    '#166534',
    '#0369a1',
    '#b91c1c',
    '#4f46e5',
    '#a16207',
    '#0e7490',
    '#9333ea',
    '#64748b',
  ];
  const entries = computed(() =>
    props.data.map((entry, index) => ({
      ...entry,
      swatch: palette[index % palette.length],
    })),
  );
  const slices = computed(() =>
    entries.value.filter((entry) => entry.value > 0),
  );

  const { result } = useAmChart(useTemplateRef('chart'), (root) => {
    const chart = root.container.children.push(PieChart.new(root, {}));
    const series = chart.series.push(
      PieSeries.new(root, {
        categoryField: 'label',
        valueField: 'value',
      }),
    );

    series.labels.template.set('forceHidden', true);
    series.ticks.template.set('forceHidden', true);
    series.slices.template.setAll({
      templateField: 'sliceSettings',
      toggleKey: 'none',
      cursorOverStyle: 'pointer',
      tooltipText:
        '{category}: {value} ({valuePercentTotal.formatNumber("0.#")}%)',
    });
    series.slices.template.events.on('click', ({ target }) => {
      const entry = target.dataItem?.dataContext as TPieChartDatum | undefined;

      if (entry) emit('toggle', entry.id);
    });

    return series;
  });

  watch([result, slices], ([series, chartSlices]) => {
    series?.data.setAll(
      chartSlices.map(({ swatch, ...entry }) => ({
        ...entry,
        sliceSettings: {
          fill: color(swatch),
          fillOpacity: props.hiddenIds.has(entry.id) ? 0.3 : 1,
        },
      })),
    );
  });

  watch(
    () => props.hiddenIds,
    (hiddenIds) => {
      for (const item of result.value?.dataItems ?? []) {
        const { id } = item.dataContext as TPieChartDatum;
        item.get('slice')?.set('fillOpacity', hiddenIds.has(id) ? 0.3 : 1);
      }
    },
  );
</script>

<template>
  <div class="grid items-center gap-6 md:grid-cols-2 2xl:grid-cols-1">
    <div
      v-if="slices.length"
      ref="chart"
      class="h-72 min-w-0"
    />
    <p
      v-else
      class="grid h-72 place-items-center text-sm text-slate-600"
    >
      Нет данных для диаграммы
    </p>
    <div>
      <slot name="legend-intro" />
      <ul class="grid text-sm">
        <li
          v-for="entry in entries"
          :key="entry.id"
        >
          <button
            type="button"
            class="flex w-full cursor-pointer items-center gap-2 rounded px-2 py-1 text-left hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-slate-900"
            @click="emit('toggle', entry.id)"
          >
            <span
              class="size-3 shrink-0 rounded-full"
              :class="{ 'opacity-30': hiddenIds.has(entry.id) }"
              :style="{ backgroundColor: entry.swatch }"
            />
            <span class="flex-1">{{ entry.label }}</span>
            <span class="font-semibold">{{ entry.value }}</span>
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>
