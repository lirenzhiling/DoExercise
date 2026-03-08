<script>
export default {
  onLaunch: function () {
    console.log('App Launch')
  }
}
</script>

<style>
/* 全局样式重置 */
view, text, scroll-view, image, button, input, textarea {
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
}

page {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC',
    'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial,
    sans-serif;
  font-size: 16px;
  color: #333;
  background: #f5f6fa;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  
  /* 🌟 核心适配：解开高度锁，让页面可以滚动 */
  min-height: 100vh;
  display: block;
  
  /* 🌟 核心适配：兼容 iPhone 全面屏底部安全区 */
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
}

/* 移除所有可能导致无法滚动的包裹层限制 */
uni-page-body, #app {
  height: auto !important;
  min-height: 100% !important;
}

::-webkit-scrollbar {
  width: 0;
  height: 0;
  color: transparent;
}
</style>