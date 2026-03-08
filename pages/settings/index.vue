<script setup>
import { ref, onMounted } from 'vue'
import { getApiKey, setApiKey } from '../../utils/storage'
import { useRouter } from 'vue-router'

const router = useRouter()
const apiKey = ref('')
const showKey = ref(false)
const saved = ref(false)

onMounted(() => {
  apiKey.value = getApiKey()
})

function handleSave() {
  const key = apiKey.value.trim()
  if (!key) return
  setApiKey(key)
  saved.value = true
  setTimeout(() => (saved.value = false), 2000)
}

function handleClear() {
  apiKey.value = ''
  setApiKey('')
}
</script>

<template>
  <div class="page">
    <div class="nav-bar">
      <span class="back" @click="router.back()">‹ 返回</span>
      <span class="title">设置</span>
      <span class="placeholder"></span>
    </div>

    <div class="card">
      <h3 class="card-title">DeepSeek API Key</h3>
      <p class="card-desc">请输入你的 DeepSeek API Key，数据仅保存在本地。</p>

      <div class="input-group">
        <input
          :type="showKey ? 'text' : 'password'"
          v-model="apiKey"
          placeholder="sk-xxxxxxxxxxxxxxxxxxxxxxxx"
          class="input"
        />
        <button class="btn-icon" @click="showKey = !showKey">
          {{ showKey ? '🙈' : '👁️' }}
        </button>
      </div>

      <div class="btn-row">
        <button class="btn btn-primary" @click="handleSave">保存</button>
        <button class="btn btn-ghost" @click="handleClear">清除</button>
      </div>

      <div v-if="saved" class="toast">✅ 已保存</div>
    </div>

    <div class="card tips">
      <h4>如何获取 API Key？</h4>
      <ol>
        <li>访问 <a href="https://platform.deepseek.com" target="_blank">platform.deepseek.com</a></li>
        <li>注册/登录账号</li>
        <li>在 API Keys 页面创建新的 Key</li>
        <li>复制 Key 粘贴到上方输入框</li>
      </ol>
    </div>
  </div>
</template>

<style scoped>
.page {
  min-height: 100vh;
  background: #f5f6fa;
}
.nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: #fff;
  border-bottom: 1px solid #eee;
  position: sticky;
  top: 0;
  z-index: 10;
}
.back {
  font-size: 18px;
  color: #4f6ef7;
  cursor: pointer;
  min-width: 60px;
}
.title {
  font-size: 17px;
  font-weight: 600;
  color: #1a1a2e;
}
.placeholder {
  min-width: 60px;
}
.card {
  margin: 20px 16px;
  padding: 24px 20px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.04);
}
.card-title {
  font-size: 18px;
  color: #1a1a2e;
  margin: 0 0 8px;
}
.card-desc {
  font-size: 13px;
  color: #999;
  margin: 0 0 20px;
}
.input-group {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}
.input {
  flex: 1;
  padding: 12px 16px;
  border: 1.5px solid #e0e0e0;
  border-radius: 10px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
  background: #fafbfc;
}
.input:focus {
  border-color: #4f6ef7;
  background: #fff;
}
.btn-icon {
  width: 44px;
  border: 1.5px solid #e0e0e0;
  border-radius: 10px;
  background: #fafbfc;
  cursor: pointer;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.btn-row {
  display: flex;
  gap: 12px;
}
.btn {
  flex: 1;
  padding: 12px 0;
  border: none;
  border-radius: 10px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-primary {
  background: linear-gradient(135deg, #4f6ef7, #6c5ce7);
  color: #fff;
}
.btn-primary:active {
  transform: scale(0.97);
}
.btn-ghost {
  background: #f0f0f5;
  color: #666;
}
.toast {
  margin-top: 16px;
  text-align: center;
  color: #27ae60;
  font-size: 14px;
  animation: fadeIn 0.3s;
}
.tips {
  font-size: 14px;
  color: #555;
}
.tips h4 {
  margin: 0 0 12px;
  color: #1a1a2e;
}
.tips ol {
  margin: 0;
  padding-left: 20px;
  line-height: 2;
}
.tips a {
  color: #4f6ef7;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-4px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
