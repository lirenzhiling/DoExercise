<script>
export default {
  // 这是 App 的生命周期，不用写 setup，保持这样简简单单就好
  onLaunch: function () {
    console.log('App 成功启动')
  }
}
</script>

<style>
/* 全局样式重置：在 uni-app 里，我们尽量不用 * 号，而是指定常见的基础标签 */
view, text, scroll-view, image, button, input, textarea {
  box-sizing: border-box;
  -webkit-tap-highlight-color: transparent;
}

/* 🌟 重点在这里：uni-app 的根节点叫 page，它替代了你以前的 html, body 和 #app */
page {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC',
    'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial,
    sans-serif;
  font-size: 16px;
  color: #333;
  background: #f5f6fa;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  min-height: 100vh;
  /* 移除了 max-width: 480px，因为真正的 App 就要自由铺满屏幕！ */
}

/* uni-app 里尽量不使用 a 标签，所以帮你去掉了 a 标签的样式 */

/* 滚动条美化保留下来啦 (在部分安卓机型上会自动隐藏，很美观) */
::-webkit-scrollbar {
  width: 4px;
}
::-webkit-scrollbar-thumb {
  background: #ddd;
  border-radius: 4px;
}
</style>