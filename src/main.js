import { createApp, Suspense, h } from 'vue'
import App from './App.vue'
import './style.css'

createApp({
  render: () => h(Suspense, null, { default: () => h(App) })
}).mount('#app')
