<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { getApiKey, appendQuestions, clearQuestions, getQuestions } from '../../utils/storage'
import { generateQuestions } from '../../utils/deepseek'
import mammoth from 'mammoth'

const router = useRouter()
const text = ref('')
const loading = ref(false)
const error = ref('')
const success = ref('')
const fileName = ref('')
const inputMode = ref('paste') // 'paste' | 'upload'
const fileInput = ref(null)

function switchMode(mode) {
  inputMode.value = mode
  error.value = ''
  success.value = ''
}

function triggerFileUpload() {
  fileInput.value?.click()
}

async function handleFileChange(e) {
  const file = e.target.files?.[0]
  if (!file) return

  const validTypes = [
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword',
  ]
  const isDocx = file.name.endsWith('.docx') || file.name.endsWith('.doc')

  if (!validTypes.includes(file.type) && !isDocx) {
    error.value = '请上传 .docx 格式的 Word 文档'
    return
  }

  if (file.name.endsWith('.doc') && !file.name.endsWith('.docx')) {
    error.value = '暂不支持 .doc 格式，请转换为 .docx 后重试'
    return
  }

  error.value = ''
  fileName.value = file.name

  try {
    const arrayBuffer = await file.arrayBuffer()
    const result = await mammoth.extractRawText({ arrayBuffer })
    const extractedText = result.value?.trim()

    if (!extractedText || extractedText.length < 10) {
      error.value = '文档内容为空或太少，请检查文件'
      fileName.value = ''
      return
    }

    text.value = extractedText
    success.value = `已解析文档「${file.name}」，共 ${extractedText.length} 字`
  } catch (err) {
    error.value = '文档解析失败：' + (err.message || '未知错误')
    fileName.value = ''
  }

  // 清空 input 以便重复上传同名文件
  e.target.value = ''
}

async function handleGenerate() {
  const apiKey = getApiKey()
  if (!apiKey) {
    error.value = '请先在设置页配置 API Key'
    return
  }
  const content = text.value.trim()
  if (!content) {
    error.value = '请粘贴面经内容或上传文档'
    return
  }
  if (content.length < 20) {
    error.value = '面经内容太短，至少需要 20 字'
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
      router.push('/quiz')
    }, 1500)
  } catch (e) {
    error.value = e.message || '生成失败，请检查 API Key 和网络'
  } finally {
    loading.value = false
  }
}

function handleClearAll() {
  if (confirm('确定要清空所有已生成的题目吗？此操作不可恢复。')) {
    clearQuestions()
    success.value = '已清空全部题目'
    setTimeout(() => (success.value = ''), 2000)
  }
}

const questionCount = ref(getQuestions().length)
</script>

<template>
  <div class="page">
    <div class="nav-bar">
      <span class="back" @click="router.back()">‹ 返回</span>
      <span class="title">面经输入</span>
      <span class="placeholder"></span>
    </div>

    <div class="card">
      <!-- 输入方式切换 -->
      <div class="tab-bar">
        <div
          class="tab-item"
          :class="{ active: inputMode === 'paste' }"
          @click="switchMode('paste')"
        >
          📋 粘贴文本
        </div>
        <div
          class="tab-item"
          :class="{ active: inputMode === 'upload' }"
          @click="switchMode('upload')"
        >
          📄 上传 Word
        </div>
      </div>

      <!-- 粘贴模式 -->
      <div v-if="inputMode === 'paste'">
        <p class="card-desc">请将面经文本粘贴到下方，AI 将自动提取知识点并生成单选题。</p>
        <textarea
          v-model="text"
          class="textarea"
          placeholder="在这里粘贴面经内容...&#10;&#10;例如：&#10;1. 说说 Vue 的响应式原理？&#10;2. HTTP 和 HTTPS 的区别？&#10;3. 解释一下闭包..."
          :disabled="loading"
        ></textarea>
        <div class="word-count">{{ text.length }} 字</div>
      </div>

      <!-- 上传模式 -->
      <div v-else>
        <p class="card-desc">上传 .docx 格式的 Word 文档，自动提取文本内容并生成题目。</p>

        <input
          ref="fileInput"
          type="file"
          accept=".docx"
          style="display: none;"
          @change="handleFileChange"
        />

        <div class="upload-area" @click="triggerFileUpload" :class="{ 'has-file': fileName }">
          <template v-if="fileName">
            <div class="file-icon">📄</div>
            <div class="file-name">{{ fileName }}</div>
            <div class="file-hint">点击重新选择</div>
          </template>
          <template v-else>
            <div class="upload-icon">📁</div>
            <div class="upload-hint">点击选择 Word 文档</div>
            <div class="upload-sub">支持 .docx 格式</div>
          </template>
        </div>

        <!-- 解析出的文本预览 -->
        <div v-if="text && fileName" class="preview">
          <div class="preview-header">
            <span>📖 文档内容预览</span>
            <span class="preview-count">{{ text.length }} 字</span>
          </div>
          <div class="preview-body">{{ text.slice(0, 500) }}{{ text.length > 500 ? '...' : '' }}</div>
        </div>
      </div>

      <div v-if="error" class="msg msg-error">❌ {{ error }}</div>
      <div v-if="success" class="msg msg-success">✅ {{ success }}</div>

      <button
        class="btn btn-primary"
        :class="{ loading }"
        :disabled="loading"
        @click="handleGenerate"
      >
        <span v-if="loading" class="spinner"></span>
        {{ loading ? 'AI 正在生成题目...' : '🚀 生成面试题' }}
      </button>

      <p v-if="loading" class="loading-tip">
        正在调用 DeepSeek API，预计需要 10~30 秒，请耐心等待...
      </p>

      <!-- 清空题目 -->
      <button
        class="btn btn-outline-danger clear-btn"
        @click="handleClearAll"
      >
        🗑️ 清空全部已生成的题目
      </button>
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

/* Tab 切换 */
.tab-bar {
  display: flex;
  background: #f0f0f5;
  border-radius: 10px;
  padding: 3px;
  margin-bottom: 20px;
}
.tab-item {
  flex: 1;
  text-align: center;
  padding: 10px 0;
  font-size: 14px;
  font-weight: 600;
  color: #999;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}
.tab-item.active {
  background: #fff;
  color: #4f6ef7;
  box-shadow: 0 1px 4px rgba(0,0,0,0.08);
}

.card-desc {
  font-size: 13px;
  color: #999;
  margin: 0 0 16px;
}
.textarea {
  width: 100%;
  min-height: 240px;
  padding: 16px;
  border: 1.5px solid #e0e0e0;
  border-radius: 12px;
  font-size: 14px;
  line-height: 1.8;
  resize: vertical;
  outline: none;
  transition: border-color 0.2s;
  background: #fafbfc;
  font-family: inherit;
  box-sizing: border-box;
}
.textarea:focus {
  border-color: #4f6ef7;
  background: #fff;
}
.textarea:disabled {
  opacity: 0.6;
}
.word-count {
  text-align: right;
  font-size: 12px;
  color: #bbb;
  margin: 6px 0 16px;
}

/* 上传区 */
.upload-area {
  border: 2px dashed #d0d0dd;
  border-radius: 14px;
  padding: 40px 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
  background: #fafbfc;
  margin-bottom: 16px;
}
.upload-area:hover {
  border-color: #4f6ef7;
  background: #f8f9ff;
}
.upload-area.has-file {
  border-color: #27ae60;
  border-style: solid;
  background: #f0faf4;
  padding: 24px 20px;
}
.upload-icon {
  font-size: 48px;
  margin-bottom: 12px;
}
.upload-hint {
  font-size: 15px;
  font-weight: 600;
  color: #555;
  margin-bottom: 6px;
}
.upload-sub {
  font-size: 12px;
  color: #bbb;
}
.file-icon {
  font-size: 36px;
  margin-bottom: 8px;
}
.file-name {
  font-size: 14px;
  font-weight: 600;
  color: #27ae60;
  margin-bottom: 4px;
  word-break: break-all;
}
.file-hint {
  font-size: 12px;
  color: #999;
}

/* 预览 */
.preview {
  background: #f8f9fc;
  border-radius: 10px;
  margin-bottom: 16px;
  overflow: hidden;
}
.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 14px;
  background: #eef0f8;
  font-size: 13px;
  color: #666;
}
.preview-count {
  font-size: 12px;
  color: #999;
}
.preview-body {
  padding: 12px 14px;
  font-size: 13px;
  line-height: 1.8;
  color: #555;
  max-height: 160px;
  overflow-y: auto;
  white-space: pre-wrap;
  word-break: break-all;
}

.msg {
  padding: 10px 14px;
  border-radius: 8px;
  font-size: 13px;
  margin-bottom: 16px;
}
.msg-error {
  background: #fff0f0;
  color: #e74c3c;
}
.msg-success {
  background: #f0fff0;
  color: #27ae60;
}
.btn {
  width: 100%;
  padding: 14px 0;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.btn-primary {
  background: linear-gradient(135deg, #4f6ef7, #6c5ce7);
  color: #fff;
}
.btn-primary:active {
  transform: scale(0.97);
}
.btn-primary:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}
.btn.loading {
  background: linear-gradient(135deg, #8e9bf7, #a29be7);
}
.btn-outline-danger {
  background: transparent;
  border: 1.5px solid #f5c6c6;
  color: #e74c3c;
  font-size: 13px;
  padding: 10px 0;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.btn-outline-danger:active {
  background: #fef0f0;
}
.clear-btn {
  margin-top: 16px;
}
.spinner {
  width: 18px;
  height: 18px;
  border: 2.5px solid rgba(255,255,255,0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
.loading-tip {
  text-align: center;
  font-size: 12px;
  color: #999;
  margin-top: 12px;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
