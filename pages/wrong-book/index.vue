<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { getWrongBook, removeFromWrongBook, clearWrongBook } from '../../utils/storage'

const router = useRouter()
const wrongList = ref([])
const expandedIndex = ref(-1)
const showConfirm = ref(false)

onMounted(() => {
  wrongList.value = getWrongBook()
})

function toggleExpand(index) {
  expandedIndex.value = expandedIndex.value === index ? -1 : index
}

function removeItem(stem) {
  removeFromWrongBook(stem)
  wrongList.value = getWrongBook()
  expandedIndex.value = -1
}

function handleClearAll() {
  showConfirm.value = true
}

function confirmClear() {
  clearWrongBook()
  wrongList.value = []
  showConfirm.value = false
}

function startPractice() {
  router.push('/quiz?mode=wrong')
}

const isEmpty = computed(() => wrongList.value.length === 0)
</script>

<template>
  <div class="page">
    <div class="nav-bar">
      <span class="back" @click="router.back()">‹ 返回</span>
      <span class="title">错题本</span>
      <span class="count">{{ wrongList.length }} 题</span>
    </div>

    <!-- 操作栏 -->
    <div class="action-bar" v-if="!isEmpty">
      <button class="btn btn-primary" @click="startPractice">🔄 重新练习</button>
      <button class="btn btn-danger-ghost" @click="handleClearAll">🗑️ 清空</button>
    </div>

    <!-- 空状态 -->
    <div v-if="isEmpty" class="empty">
      <div class="empty-icon">🎯</div>
      <p>错题本空空如也</p>
      <p class="empty-sub">答错的题目会自动收录在这里</p>
      <button class="btn btn-primary" @click="router.push('/')">返回首页</button>
    </div>

    <!-- 错题列表 -->
    <div v-else class="wrong-list">
      <div
        v-for="(item, index) in wrongList"
        :key="item.stem"
        class="wrong-item"
        :class="{ expanded: expandedIndex === index }"
      >
        <div class="wrong-header" @click="toggleExpand(index)">
          <span class="wrong-index">{{ index + 1 }}</span>
          <span class="wrong-stem">{{ item.stem }}</span>
          <span class="arrow">{{ expandedIndex === index ? '▲' : '▼' }}</span>
        </div>

        <div v-if="expandedIndex === index" class="wrong-detail">
          <div class="options-review">
            <div
              v-for="(opt, i) in item.options"
              :key="i"
              class="opt-row"
              :class="{ 'opt-correct': i === item.answerIndex }"
            >
              <span class="opt-label">{{ String.fromCharCode(65 + i) }}</span>
              <span>{{ opt }}</span>
              <span v-if="i === item.answerIndex" class="correct-badge">✓ 正确答案</span>
            </div>
          </div>
          <div class="analysis">
            <strong>📖 解析：</strong>{{ item.analysis }}
          </div>
          <button class="btn btn-small btn-ghost" @click.stop="removeItem(item.stem)">
            移出错题本
          </button>
        </div>
      </div>
    </div>

    <!-- 确认弹窗 -->
    <div v-if="showConfirm" class="modal-mask" @click="showConfirm = false">
      <div class="modal" @click.stop>
        <h3>确认清空</h3>
        <p>确定要清空所有错题吗？此操作不可恢复。</p>
        <div class="modal-btns">
          <button class="btn btn-ghost" @click="showConfirm = false">取消</button>
          <button class="btn btn-danger" @click="confirmClear">确认清空</button>
        </div>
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
.count {
  font-size: 13px;
  color: #999;
  min-width: 60px;
  text-align: right;
}

.action-bar {
  display: flex;
  gap: 12px;
  padding: 16px;
}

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
  margin: 0 0 8px;
}
.empty-sub {
  font-size: 13px !important;
  color: #bbb !important;
  margin-bottom: 24px !important;
}

.wrong-list {
  padding: 0 16px;
}
.wrong-item {
  background: #fff;
  border-radius: 14px;
  margin-bottom: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.03);
  overflow: hidden;
  border-left: 4px solid #e74c3c;
}
.wrong-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  cursor: pointer;
}
.wrong-index {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #fef0f0;
  color: #e74c3c;
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.wrong-stem {
  flex: 1;
  font-size: 14px;
  color: #333;
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.arrow {
  font-size: 10px;
  color: #ccc;
  flex-shrink: 0;
}

.wrong-detail {
  padding: 0 16px 16px;
  animation: slideDown 0.2s ease;
}
.options-review {
  margin-bottom: 12px;
}
.opt-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 13px;
  color: #666;
  margin-bottom: 4px;
}
.opt-correct {
  background: #f0faf4;
  color: #27ae60;
  font-weight: 600;
}
.opt-label {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #f0f0f5;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
  flex-shrink: 0;
}
.opt-correct .opt-label {
  background: #27ae60;
  color: #fff;
}
.correct-badge {
  font-size: 11px;
  margin-left: auto;
  color: #27ae60;
}
.analysis {
  background: #fafbfc;
  padding: 12px;
  border-radius: 10px;
  font-size: 13px;
  line-height: 1.8;
  color: #555;
  margin-bottom: 12px;
}

/* 弹窗 */
.modal-mask {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}
.modal {
  background: #fff;
  border-radius: 16px;
  padding: 28px 24px;
  width: 85%;
  max-width: 340px;
  text-align: center;
}
.modal h3 {
  margin: 0 0 12px;
  color: #1a1a2e;
}
.modal p {
  color: #666;
  font-size: 14px;
  margin: 0 0 24px;
}
.modal-btns {
  display: flex;
  gap: 12px;
}

/* 按钮 */
.btn {
  flex: 1;
  padding: 12px 0;
  border: none;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-primary {
  background: linear-gradient(135deg, #4f6ef7, #6c5ce7);
  color: #fff;
}
.btn-primary:active { transform: scale(0.97); }
.btn-ghost {
  background: #f0f0f5;
  color: #666;
}
.btn-danger {
  background: #e74c3c;
  color: #fff;
}
.btn-danger-ghost {
  background: #fef0f0;
  color: #e74c3c;
}
.btn-small {
  padding: 8px 16px;
  font-size: 13px;
  flex: none;
}

@keyframes slideDown {
  from { opacity: 0; transform: translateY(-8px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
