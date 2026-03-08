import App from './App'
import { createSSRApp } from 'vue'

export function createApp() {
  const app = createSSRApp(App)
  
  // 如果你以前的代码里用到了 Pinia 等全局插件，可以在这里 app.use()
  // 但千万不要写 app.use(router) 也不要写 app.mount('#app') 哦！
  
  return {
    app
  }
}