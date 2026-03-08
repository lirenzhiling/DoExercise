<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getQuestions, getWrongBook, getApiKey, clearQuestions } from '../../utils/storage'

const hasApiKey = ref(false)
const questionCount = ref(0)
const wrongCount = ref(0)

// 使用 onShow 替代 onMounted，这样每次回到首页，数字都会自动刷新
onShow(() => {
  hasApiKey.value = !!getApiKey()
  questionCount.value = getQuestions().length
  wrongCount.value = getWrongBook().length
})

function handleClearQuestions() {
  uni.showModal({
    title: '提示',
    content: '确定要清空所有题目吗？',
    success: function (res) {
      if (res.confirm) {
        clearQuestions()
        questionCount.value = 0
      }
    }
  })
}

const menuItems = [
  {
    icon: '📝', title: '面经生成题目', desc: '粘贴面经，AI 自动生成单选题', 
    path: '/pages/input/index', isTab: true, color: '#4f6ef7',
  },
  {
    icon: '📖', title: '开始刷题', desc: '逐题练习，即时反馈', 
    path: '/pages/quiz/index', isTab: true, color: '#27ae60',
  },
  {
    icon: '❌', title: '错题本', desc: '集中复习错题，巩固薄弱点', 
    path: '/pages/wrong-book/index', isTab: true, color: '#e74c3c',
  },
  {
    icon: '⚙️', title: '设置', desc: '配置 DeepSeek API Key', 
    path: '/pages/settings/index', isTab: false, color: '#f39c12',
  },
]

// 全新的跳转逻辑
function handleNav(item) {
  if (item.isTab) {
    uni.switchTab({ url: item.path })
  } else {
    uni.navigateTo({ url: item.path })
  }
}
</script>

<template>
  <div class="page">
    <div class="header">
      <div class="header-bg"></div>
      <div class="header-content">
        <h1 class="app-title">面试刷题助手</h1>
        <p class="app-desc">AI 驱动 · 面经秒变题库</p>
      </div>
    </div>

    <div class="stats-bar">
      <div class="stat-card">
        <span class="stat-num">{{ questionCount }}</span>
        <span class="stat-label">题库总数</span>
      </div>
      <div class="stat-card">
        <span class="stat-num wrong-num">{{ wrongCount }}</span>
        <span class="stat-label">错题数</span>
      </div>
      <div class="stat-card">
        <span class="stat-dot" :class="hasApiKey ? 'dot-on' : 'dot-off'"></span>
        <span class="stat-label">{{ hasApiKey ? 'API 已配置' : '未配置' }}</span>
      </div>
    </div>

    <div class="menu-list">
      <div v-for="item in menuItems" :key="item.path" class="menu-item" @click="handleNav(item)">
        <div class="menu-icon" :style="{ background: item.color + '15' }">
          <span>{{ item.icon }}</span>
        </div>
        <div class="menu-info">
          <h3>{{ item.title }}</h3>
          <p>{{ item.desc }}</p>
        </div>
        <span class="menu-arrow">›</span>
      </div>
    </div>

    <div class="quick-actions" v-if="questionCount > 0">
      <button class="btn btn-outline" @click="handleClearQuestions">🗑️ 清空题库</button>
    </div>
    
    <div class="footer"><p>Powered by DeepSeek AI</p></div>
  </div>
</template>

<style scoped>
.page { min-height: 100vh; background: #f5f6fa; padding-bottom: 40px; }
.header { position: relative; padding: 48px 20px 36px; overflow: hidden; }
.header-bg { position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: linear-gradient(135deg, #4f6ef7 0%, #6c5ce7 50%, #a29bfe 100%); border-radius: 0 0 32px 32px; }
.header-content { position: relative; z-index: 1; text-align: center; }
.app-title { font-size: 26px; font-weight: 800; color: #fff; margin: 0 0 8px; letter-spacing: 1px; }
.app-desc { font-size: 14px; color: rgba(255,255,255,0.8); margin: 0; }
.stats-bar { display: flex; gap: 12px; margin: -20px 16px 24px; position: relative; z-index: 2; }
.stat-card { flex: 1; background: #fff; border-radius: 14px; padding: 16px 12px; text-align: center; box-shadow: 0 4px 16px rgba(0,0,0,0.06); display: flex; flex-direction: column; align-items: center; gap: 6px; }
.stat-num { font-size: 24px; font-weight: 700; color: #4f6ef7; }
.wrong-num { color: #e74c3c; }
.stat-label { font-size: 12px; color: #999; }
.stat-dot { width: 12px; height: 12px; border-radius: 50%; margin: 8px 0; }
.dot-on { background: #27ae60; box-shadow: 0 0 8px rgba(39,174,96,0.4); }
.dot-off { background: #ddd; }
.menu-list { padding: 0 16px; }
.menu-item { display: flex; align-items: center; gap: 14px; background: #fff; border-radius: 14px; padding: 18px 16px; margin-bottom: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.03); cursor: pointer; transition: all 0.2s; }
.menu-item:active { transform: scale(0.98); background: #fafafe; }
.menu-icon { width: 48px; height: 48px; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 24px; flex-shrink: 0; }
.menu-info { flex: 1; }
.menu-info h3 { margin: 0 0 4px; font-size: 16px; color: #1a1a2e; }
.menu-info p { margin: 0; font-size: 13px; color: #999; }
.menu-arrow { font-size: 20px; color: #ccc; flex-shrink: 0; }
.quick-actions { padding: 20px 16px 0; text-align: center; }
.btn-outline { padding: 10px 24px; border: 1.5px solid #e0e0e0; border-radius: 10px; background: transparent; font-size: 13px; color: #999; cursor: pointer; transition: all 0.2s; }
.btn-outline:active { background: #f0f0f5; }
.footer { text-align: center; padding: 32px 0 16px; }
.footer p { font-size: 12px; color: #ccc; margin: 0; }
</style>