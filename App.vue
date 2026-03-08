<script>
export default {
  onLaunch: function () {
    console.log('App 成功启动')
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
  
  /* 🌟 核心适配：使用 min-height 让页面能被内容自然撑开（恢复滑动） */
  /* 同时使用 constant 和 env 全面兼容各版本苹果手机底部的安全小黑条 */
  min-height: 100vh;
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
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