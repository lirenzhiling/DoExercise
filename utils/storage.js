/**
 * 本地存储工具模块
 * 封装 localStorage，模拟 uni.setStorageSync / uni.getStorageSync
 */

const KEYS = {
    API_KEY: 'deepseek_api_key',
    QUESTIONS: 'quiz_questions',
    WRONG_BOOK: 'wrong_book',
    HISTORY: 'quiz_history',
    LAST_QUIZ_INDEX: 'last_quiz_index',
}

export function setStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value))
    } catch (e) {
        console.error('存储失败', e)
    }
}

export function getStorage(key, defaultValue = null) {
    try {
        const raw = localStorage.getItem(key)
        return raw ? JSON.parse(raw) : defaultValue
    } catch (e) {
        console.error('读取存储失败', e)
        return defaultValue
    }
}

export function removeStorage(key) {
    localStorage.removeItem(key)
}

// ---- API Key ----
export function getApiKey() {
    return getStorage(KEYS.API_KEY, '')
}
export function setApiKey(key) {
    setStorage(KEYS.API_KEY, key)
}

// ---- 题目列表 ----
export function getQuestions() {
    return getStorage(KEYS.QUESTIONS, [])
}
export function setQuestions(list) {
    setStorage(KEYS.QUESTIONS, list)
}
export function appendQuestions(newList) {
    const old = getQuestions()
    setQuestions([...old, ...newList])
}
export function clearQuestions() {
    removeStorage(KEYS.QUESTIONS)
    removeStorage(KEYS.LAST_QUIZ_INDEX)
}

// ---- 刷题进度 ----
export function getLastQuizIndex() {
    return getStorage(KEYS.LAST_QUIZ_INDEX, 0)
}
export function setLastQuizIndex(index) {
    setStorage(KEYS.LAST_QUIZ_INDEX, index)
}

// ---- 错题本 ----
export function getWrongBook() {
    return getStorage(KEYS.WRONG_BOOK, [])
}
export function addToWrongBook(question) {
    const book = getWrongBook()
    // 避免重复（按题干去重）
    if (!book.find(q => q.stem === question.stem)) {
        book.push({ ...question, addedAt: Date.now() })
        setStorage(KEYS.WRONG_BOOK, book)
    }
}
export function removeFromWrongBook(stem) {
    const book = getWrongBook().filter(q => q.stem !== stem)
    setStorage(KEYS.WRONG_BOOK, book)
}
export function clearWrongBook() {
    removeStorage(KEYS.WRONG_BOOK)
}

export { KEYS }
