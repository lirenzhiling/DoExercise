<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  getQuestions, addToWrongBook, getWrongBook,
  getLastQuizIndex, setLastQuizIndex, clearQuestions
} from '../../utils/storage'

const router = useRouter()
const route = useRoute()

// 模式选择
const modeSelected = ref(false)
const quizMode = ref('') // 'sequential' | 'continue' | 'random'
const allQuestions = ref([]) // 原始题目
const lastIndex = ref(0)

const questions = ref([])
const currentIndex = ref(0)
const selectedIndex = ref(-1)
const answered = ref(false)
const stats = ref({ correct: 0, wrong: 0 })
const finished = ref(false)
const noQuestions = ref(false)

const current = computed(() => questions.value[currentIndex.value] || null)
const progress = computed(() =>
  questions.value.length > 0
    ? `${currentIndex.value + 1} / ${questions.value.length}`
    : '0 / 0'
)
const progressPercent = computed(() =>
  questions.value.length > 0
    ? ((currentIndex.value + 1) / questions.value.length) * 100
    : 0
)

onMounted(() => {
  // 错题模式直接开始
  if (route.query.mode === 'wrong') {
    const book = getWrongBook()
    if (book.length === 0) {
      noQuestions.value = true
      return
    }
    questions.value = shuffleArray([...book])
    modeSelected.value = true
    quizMode.value = 'random'
    return
  }

  allQuestions.value = getQuestions()
  lastIndex.value = getLastQuizIndex()

  if (allQuestions.value.length === 0) {
    noQuestions.value = true
    return
  }
})

function startWithMode(mode) {
  quizMode.value = mode
  modeSelected.value = true

  if (mode === 'sequential') {
    questions.value = [...allQuestions.value]
    currentIndex.value = 0
  } else if (mode === 'continue') {
    questions.value = [...allQuestions.value]
    // 从上次位置继续，如果已到末尾则从头
    const idx = lastIndex.value
    currentIndex.value = idx < questions.value.length ? idx : 0
  } else if (mode === 'random') {
    questions.value = shuffleArray([...allQuestions.value])
    currentIndex.value = 0
  }

  selectedIndex.value = -1
  answered.value = false
  stats.value = { correct: 0, wrong: 0 }
  finished.value = false
}

function selectOption(index) {
  if (answered.value) return
  selectedIndex.value = index
  answered.value = true

  const isCorrect = index === current.value.answerIndex
  if (isCorrect) {
    stats.value.correct++
  } else {
    stats.value.wrong++
    addToWrongBook(current.value)
  }

  // 保存进度（在原始列表中的位置）
  if (route.query.mode !== 'wrong') {
    setLastQuizIndex(currentIndex.value + 1)
  }
}

function nextQuestion() {
  if (currentIndex.value < questions.value.length - 1) {
    currentIndex.value++
    selectedIndex.value = -1
    answered.value = false
  } else {
    finished.value = true
    // 刷完重置进度
    if (route.query.mode !== 'wrong') {
      setLastQuizIndex(0)
    }
  }
}

function getOptionClass(index) {
  if (!answered.value) return ''
  if (index === current.value.answerIndex) return 'correct'
  if (index === selectedIndex.value && index !== current.value.answerIndex) return 'wrong'
  return 'dimmed'
}

function getOptionIcon(index) {
  if (!answered.value) return String.fromCharCode(65 + index)
  if (index === current.value.answerIndex) return '✓'
  if (index === selectedIndex.value && index !== current.value.answerIndex) return '✗'
  return String.fromCharCode(65 + index)
}

function backToModeSelect() {
  modeSelected.value = false
  finished.value = false
  selectedIndex.value = -1
  answered.value = false
  stats.value = { correct: 0, wrong: 0 }
}

function handleClearAll() {
  if (confirm('确定要清空所有题目吗？此操作不可恢复。')) {
    clearQuestions()
    allQuestions.value = []
    questions.value = []
    noQuestions.value = true
    modeSelected.value = false
    finished.value = false
  }
}

function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}
</script>

<template>
  <div class="page">
    <div class="nav-bar">
      <span class="back" @click="modeSelected && !finished ? backToModeSelect() : router.back()">‹ 返回</span>
      <span class="title">{{ route.query.mode === 'wrong' ? '错题重练' : '刷题' }}</span>
      <span class="stats-mini" v-if="modeSelected">✅{{ stats.correct }} ❌{{ stats.wrong }}</span>
      <span class="placeholder" v-else></span>
    </div>

    <!-- 无题目 -->
    <div v-if="noQuestions" class="empty">
      <div class="empty-icon">📭</div>
      <p>暂无题目</p>
      <button class="btn btn-primary" @click="router.push('/input')">去生成题目</button>
    </div>

    <!-- 模式选择 -->
    <div v-else-if="!modeSelected" class="mode-select">
      <div class="mode-header">
        <h2>选择刷题模式</h2>
        <p>题库共 {{ allQuestions.length }} 题{{ lastIndex > 0 && lastIndex < allQuestions.length ? `，上次刷到第 ${lastIndex} 题` : '' }}</p>
      </div>

      <div class="mode-list">
        <div class="mode-card" @click="startWithMode('sequential')">
          <div class="mode-icon" style="background: #eef2ff;">📋</div>
          <div class="mode-info">
            <h3>按顺序重新开始</h3>
            <p>从第 1 题开始，按顺序逐题练习</p>
          </div>
          <span class="mode-arrow">›</span>
        </div>

        <div class="mode-card" :class="{ disabled: lastIndex === 0 }" @click="lastIndex > 0 ? startWithMode('continue') : null">
          <div class="mode-icon" style="background: #f0faf4;">▶️</div>
          <div class="mode-info">
            <h3>继续往下刷</h3>
            <p v-if="lastIndex > 0 && lastIndex < allQuestions.length">从第 {{ lastIndex + 1 }} 题继续</p>
            <p v-else-if="lastIndex >= allQuestions.length">上次已全部刷完，请重新开始</p>
            <p v-else>还没有刷题记录</p>
          </div>
          <span class="mode-arrow">›</span>
        </div>

        <div class="mode-card" @click="startWithMode('random')">
          <div class="mode-icon" style="background: #fef7e0;">🎲</div>
          <div class="mode-info">
            <h3>随机出题</h3>
            <p>打乱顺序，随机练习所有题目</p>
          </div>
          <span class="mode-arrow">›</span>
        </div>
      </div>

      <div class="mode-actions">
        <button class="btn btn-outline-danger" @click="handleClearAll">🗑️ 清空全部题目</button>
      </div>
    </div>

    <!-- 进度条 -->
    <div class="progress-bar" v-if="modeSelected && !finished">
      <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
      <span class="progress-text">{{ progress }}</span>
    </div>

    <!-- 答题完成 -->
    <div v-if="modeSelected && finished" class="result-card">
      <div class="result-icon">🎉</div>
      <h2>答题完成！</h2>
      <div class="result-stats">
        <div class="stat-item">
          <span class="stat-num correct-color">{{ stats.correct }}</span>
          <span class="stat-label">正确</span>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <span class="stat-num wrong-color">{{ stats.wrong }}</span>
          <span class="stat-label">错误</span>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <span class="stat-num">{{ questions.length }}</span>
          <span class="stat-label">总题数</span>
        </div>
      </div>
      <div class="result-rate">
        正确率：{{ questions.length > 0 ? Math.round(stats.correct / questions.length * 100) : 0 }}%
      </div>
      <div class="btn-row">
        <button class="btn btn-primary" @click="backToModeSelect">再来一轮</button>
        <button class="btn btn-ghost" @click="router.push('/')">返回首页</button>
      </div>
    </div>

    <!-- 答题中 -->
    <div v-else-if="modeSelected && current" class="quiz-area">
      <div class="question-card">
        <div class="question-tag">Q{{ currentIndex + 1 }}</div>
        <h3 class="stem">{{ current.stem }}</h3>
      </div>

      <div class="options">
        <div
          v-for="(opt, i) in current.options"
          :key="i"
          class="option-item"
          :class="getOptionClass(i)"
          @click="selectOption(i)"
        >
          <span class="option-icon" :class="getOptionClass(i)">{{ getOptionIcon(i) }}</span>
          <span class="option-text">{{ opt }}</span>
        </div>
      </div>

      <!-- 解析 -->
      <div v-if="answered" class="analysis-card">
        <div class="analysis-header">
          <span v-if="selectedIndex === current.answerIndex" class="analysis-tag correct-tag">✅ 回答正确</span>
          <span v-else class="analysis-tag wrong-tag">❌ 回答错误</span>
        </div>
        <div class="analysis-body">
          <strong>解析：</strong>{{ current.analysis }}
        </div>
        <button class="btn btn-primary btn-next" @click="nextQuestion">
          {{ currentIndex < questions.length - 1 ? '下一题 →' : '查看结果' }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page {
  min-height: 100vh;
  background: #f5f6fa;
  padding-bottom: 40px;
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
.stats-mini {
  font-size: 13px;
  color: #666;
  min-width: 60px;
  text-align: right;
}
.placeholder {
  min-width: 60px;
}

/* 模式选择 */
.mode-select {
  padding: 0 16px;
}
.mode-header {
  text-align: center;
  padding: 32px 0 24px;
}
.mode-header h2 {
  margin: 0 0 8px;
  font-size: 20px;
  color: #1a1a2e;
}
.mode-header p {
  margin: 0;
  font-size: 13px;
  color: #999;
}
.mode-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.mode-card {
  display: flex;
  align-items: center;
  gap: 14px;
  background: #fff;
  border-radius: 14px;
  padding: 18px 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.03);
  cursor: pointer;
  transition: all 0.2s;
  border: 2px solid transparent;
}
.mode-card:active:not(.disabled) {
  transform: scale(0.98);
  border-color: #4f6ef7;
}
.mode-card.disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.mode-icon {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  flex-shrink: 0;
}
.mode-info {
  flex: 1;
}
.mode-info h3 {
  margin: 0 0 4px;
  font-size: 16px;
  color: #1a1a2e;
}
.mode-info p {
  margin: 0;
  font-size: 13px;
  color: #999;
}
.mode-arrow {
  font-size: 20px;
  color: #ccc;
  flex-shrink: 0;
}
.mode-actions {
  margin-top: 32px;
  text-align: center;
}
.btn-outline-danger {
  padding: 10px 24px;
  border: 1.5px solid #f5c6c6;
  border-radius: 10px;
  background: transparent;
  font-size: 13px;
  color: #e74c3c;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-outline-danger:active {
  background: #fef0f0;
}

.progress-bar {
  margin: 16px 16px 0;
  height: 6px;
  background: #e8e8f0;
  border-radius: 3px;
  position: relative;
  overflow: visible;
}
.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #4f6ef7, #6c5ce7);
  border-radius: 3px;
  transition: width 0.3s ease;
}
.progress-text {
  position: absolute;
  right: 0;
  top: 10px;
  font-size: 12px;
  color: #999;
}

/* 空状态 */
.empty {
  text-align: center;
  padding: 80px 20px;
}
.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
}
.empty p {
  font-size: 16px;
  color: #999;
  margin-bottom: 24px;
}

/* 结果卡片 */
.result-card {
  margin: 40px 16px;
  padding: 40px 24px;
  background: #fff;
  border-radius: 20px;
  text-align: center;
  box-shadow: 0 4px 20px rgba(0,0,0,0.06);
}
.result-icon {
  font-size: 56px;
  margin-bottom: 12px;
}
.result-card h2 {
  margin: 0 0 24px;
  color: #1a1a2e;
}
.result-stats {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 24px;
  margin-bottom: 20px;
}
.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}
.stat-num {
  font-size: 28px;
  font-weight: 700;
  color: #1a1a2e;
}
.correct-color { color: #27ae60; }
.wrong-color { color: #e74c3c; }
.stat-label {
  font-size: 13px;
  color: #999;
}
.stat-divider {
  width: 1px;
  height: 36px;
  background: #eee;
}
.result-rate {
  font-size: 15px;
  color: #666;
  margin-bottom: 28px;
}
.btn-row {
  display: flex;
  gap: 12px;
}

/* 答题区 */
.quiz-area {
  padding: 0 16px;
  margin-top: 28px;
}
.question-card {
  background: #fff;
  border-radius: 16px;
  padding: 24px 20px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.04);
  margin-bottom: 20px;
}
.question-tag {
  display: inline-block;
  background: linear-gradient(135deg, #4f6ef7, #6c5ce7);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 20px;
  margin-bottom: 12px;
}
.stem {
  margin: 0;
  font-size: 16px;
  line-height: 1.7;
  color: #1a1a2e;
}

/* 选项 */
.options {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}
.option-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 16px;
  background: #fff;
  border: 2px solid #ebebf0;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s;
}
.option-item:active:not(.correct):not(.wrong):not(.dimmed) {
  transform: scale(0.98);
}
.option-item.correct {
  border-color: #27ae60;
  background: #f0faf4;
}
.option-item.wrong {
  border-color: #e74c3c;
  background: #fef0f0;
}
.option-item.dimmed {
  opacity: 0.5;
}
.option-icon {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #f0f0f5;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  color: #666;
  flex-shrink: 0;
}
.option-icon.correct {
  background: #27ae60;
  color: #fff;
}
.option-icon.wrong {
  background: #e74c3c;
  color: #fff;
}
.option-text {
  font-size: 14px;
  line-height: 1.6;
  color: #333;
  padding-top: 3px;
}

/* 解析 */
.analysis-card {
  background: #fff;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.04);
  animation: slideUp 0.3s ease;
}
.analysis-header {
  margin-bottom: 12px;
}
.analysis-tag {
  font-size: 14px;
  font-weight: 600;
  padding: 4px 12px;
  border-radius: 20px;
}
.correct-tag {
  background: #f0faf4;
  color: #27ae60;
}
.wrong-tag {
  background: #fef0f0;
  color: #e74c3c;
}
.analysis-body {
  font-size: 14px;
  line-height: 1.8;
  color: #555;
  margin-bottom: 20px;
}
.btn-next {
  width: 100%;
}

/* 通用按钮 */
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

@keyframes slideUp {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
