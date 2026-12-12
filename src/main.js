import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Vant from 'vant'
import 'vant/lib/index.css'
import App from './App.vue'
import router from './router'
import { initFontScale } from './utils/fontScale'
import './styles/index.css'

// 初始化字号档位（localStorage 记忆，应用到根 CSS 变量）
initFontScale()

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.use(Vant)
app.mount('#app')
