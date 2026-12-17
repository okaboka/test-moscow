import { createApp } from 'vue';
import { createYmaps } from 'vue-yandex-maps';
import App from './App.vue';
import './styles/index.css';

const app = createApp(App);
const apikey = import.meta.env.VITE_YANDEX_MAPS_API_KEY?.trim();

if (apikey) {
  app.use(createYmaps({ apikey }));
}

app.mount('#app');
