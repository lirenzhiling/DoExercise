<script setup>
import { ref } from 'vue'
import { getApiKey, appendQuestions, clearQuestions, getQuestions } from '../../utils/storage'
import { generateQuestions } from '../../utils/deepseek'

const text = ref('')
const loading = ref(false)
const error = ref('')
const success = ref('')

// 🌟 补回的返回首页逻辑
function goBack() {
  uni.switchTab({ url: '/pages/home/index' })
}

async function handleGenerate() {
  const apiKey = getApiKey()
  if (!apiKey) {
    error.value = '请先在设置页配置 API Key'
    return
  }
  const content = text.value.trim()
  if (!content) {
    error.value = '请粘贴面经内容'
    return
  }
  if (content.length < 3) {
    error.value = '面经内容太短，至少需要 3 字'
    return
  }

  error.value = ''
  success.value = ''
  loading.value = true

  try {
    const questions = await generateQuestions(apiKey, content)
    appendQuestions(questions)
    success.value = `成功生成 ${questions.length} 道题目！`
    setTimeout(() => {
      // 成功后跳转到刷题页 (使用 switchTab 适配底部导航)
      uni.switchTab({ url: '/pages/quiz/index' })
    }, 1500)
  } catch (e) {
    error.value = e.message || '生成失败，请检查 API Key 和网络'
  } finally {
    loading.value = false
  }
}

function handleClearAll() {
  uni.showModal({
    title: '确认清空',
    content: '确定要清空所有已生成的题目吗？此操作不可恢复。',
    success: (res) => {
      if (res.confirm) {
        clearQuestions()
        success.value = '已清空全部题目'
        setTimeout(() => (success.value = ''), 2000)
      }
    }
  })
}
</script>

<template>
  <div class="page">
    <div class="nav-bar">
      <!-- 🌟 返回键回来了，并且加上了占位符让标题居中 -->
      <span class="back" @click="goBack">‹ 返回</span>
      <span class="title">面经输入</span>
      <span class="placeholder"></span>
    </div>

    <div class="card">
      <div>
        <p class="card-desc">请将面经文本粘贴到下方，AI 将自动提取知识点并生成单选题。</p>
        <textarea
          v-model="text" class="textarea"
          placeholder="在这里粘贴面经内容...&#10;&#10;例如：&#10;1. 说说 Vue 的响应式原理？&#10;2. HTTP 和 HTTPS 的区别？"
          :disabled="loading"
        ></textarea>
        <div class="word-count">{{ text.length }} 字</div>
      </div>

      <div v-if="error" class="msg msg-error">❌ {{ error }}</div>
      <div v-if="success" class="msg msg-success">✅ {{ success }}</div>

      <button class="btn btn-primary" :class="{ loading }" :disabled="loading" @click="handleGenerate">
        <span v-if="loading" class="spinner"></span>
        {{ loading ? 'AI 正在生成题目...' : '🚀 生成面试题' }}
      </button>

      <p v-if="loading" class="loading-tip">正在调用 DeepSeek API，预计需要 10~30 秒，请耐心等待...</p>
      <button class="btn btn-outline-danger clear-btn" @click="handleClearAll">🗑️ 清空全部已生成的题目</button>
    </div>
  </div>
</template>

<style scoped>
.page { min-height: 100vh; background: #f5f6fa; }
/* 恢复了 space-between 布局以支撑返回键 */
.nav-bar { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; background: #fff; border-bottom: 1px solid #eee; position: sticky; top: 0; z-index: 10; }
.back { font-size: 18px; color: #4f6ef7; cursor: pointer; min-width: 60px; }
.title { font-size: 17px; font-weight: 600; color: #1a1a2e; }
.placeholder { min-width: 60px; }
.card { margin: 20px 16px; padding: 24px 20px; background: #fff; border-radius: 16px; box-shadow: 0 2px 12px rgba(0,0,0,0.04); }
.card-desc { font-size: 13px; color: #999; margin: 0 0 16px; }
.textarea { width: 100%; min-height: 240px; padding: 16px; border: 1.5px solid #e0e0e0; border-radius: 12px; font-size: 14px; line-height: 1.8; resize: vertical; outline: none; transition: border-color 0.2s; background: #fafbfc; font-family: inherit; box-sizing: border-box; }
.textarea:focus { border-color: #4f6ef7; background: #fff; }
.textarea:disabled { opacity: 0.6; }
.word-count { text-align: right; font-size: 12px; color: #bbb; margin: 6px 0 16px; }
.msg { padding: 10px 14px; border-radius: 8px; font-size: 13px; margin-bottom: 16px; }
.msg-error { background: #fff0f0; color: #e74c3c; }
.msg-success { background: #f0fff0; color: #27ae60; }
.btn { width: 100%; padding: 14px 0; border: none; border-radius: 12px; font-size: 16px; font-weight: 600; cursor: pointer; transition: all 0.2s; display: flex; align-items: center; justify-content: center; gap: 8px; }
.btn-primary { background: linear-gradient(135deg, #4f6ef7, #6c5ce7); color: #fff; }
.btn-primary:active { transform: scale(0.97); }
.btn-primary:disabled { opacity: 0.7; cursor: not-allowed; }
.btn.loading { background: linear-gradient(135deg, #8e9bf7, #a29be7); }
.btn-outline-danger { background: transparent; border: 1.5px solid #f5c6c6; color: #e74c3c; font-size: 13px; padding: 10px 0; border-radius: 10px; cursor: pointer; transition: all 0.2s; width: 100%; display: flex; align-items: center; justify-content: center; }
.btn-outline-danger:active { background: #fef0f0; }
.clear-btn { margin-top: 16px; }
.spinner { width: 18px; height: 18px; border: 2.5px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin 0.8s linear infinite; }
.loading-tip { text-align: center; font-size: 12px; color: #999; margin-top: 12px; }
@keyframes spin { to { transform: rotate(360deg); } }
</style>