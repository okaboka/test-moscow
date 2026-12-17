import type {
  TMarkerDistribution,
  TMarkerDistributionResponse,
} from '../types/TMarkerDistribution';

import { useWebWorker } from '@vueuse/core';
import { computed, onMounted, ref, shallowRef, watch } from 'vue';

export function useMarkerDistribution() {
  const distribution = shallowRef<TMarkerDistribution>();
  const isLoading = ref(false);
  const error = ref('');

  const { data, post, terminate, worker } = useWebWorker(
    () =>
      new Worker(new URL('./markerDistribution.worker.ts', import.meta.url), {
        type: 'module',
      }),
  );

  const canRefresh = computed(() => !!worker.value && !isLoading.value);

  watch(data, (response: TMarkerDistributionResponse) => {
    isLoading.value = false;

    if ('distribution' in response) distribution.value = response.distribution;
    else error.value = response.error;
  });

  worker.value?.addEventListener('error', () => {
    terminate();

    worker.value = undefined;
    isLoading.value = false;
    error.value = 'Не удалось запустить расчёт точек. Перезагрузите страницу.';
  });

  function refresh() {
    if (!canRefresh.value) return;

    error.value = '';
    isLoading.value = true;
    post('refresh');
  }

  onMounted(refresh);

  return { distribution, isLoading, error, canRefresh, refresh };
}
