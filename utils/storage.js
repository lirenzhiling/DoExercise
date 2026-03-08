/**
 * 存储工具模块 - 彻底修复 App 端 getItem 报错
 * 统一使用 uni-app 原生存储 API
 */

const KEYS = {
  API_KEY: 'deepseek_api_key',
  QUESTIONS: 'quiz_questions',
  WRONG_BOOK: 'wrong_book',
  LAST_INDEX: 'last_quiz_index'
};

// 🌟 获取 API Key
export const getApiKey = () => {
  try {
    return uni.getStorageSync(KEYS.API_KEY) || '';
  } catch (e) {
    return '';
  }
};

// 🌟 设置 API Key
export const setApiKey = (val) => {
  try {
    uni.setStorageSync(KEYS.API_KEY, val);
  } catch (e) {
    console.error('存储 API Key 失败', e);
  }
};

// 🌟 题目管理
export const getQuestions = () => {
  try {
    return uni.getStorageSync(KEYS.QUESTIONS) || [];
  } catch (e) {
    return [];
  }
};

export const appendQuestions = (newList) => {
  const old = getQuestions();
  uni.setStorageSync(KEYS.QUESTIONS, [...old, ...newList]);
};

export const clearQuestions = () => {
  uni.removeStorageSync(KEYS.QUESTIONS);
  uni.removeStorageSync(KEYS.LAST_INDEX);
};

// 🌟 错题本管理
export const getWrongBook = () => {
  try {
    return uni.getStorageSync(KEYS.WRONG_BOOK) || [];
  } catch (e) {
    return [];
  }
};

export const addToWrongBook = (q) => {
  const book = getWrongBook();
  if (!book.find(item => item.stem === q.stem)) {
    book.push(q);
    uni.setStorageSync(KEYS.WRONG_BOOK, book);
  }
};

export const removeFromWrongBook = (stem) => {
  const book = getWrongBook().filter(item => item.stem !== stem);
  uni.setStorageSync(KEYS.WRONG_BOOK, book);
};

export const clearWrongBook = () => uni.removeStorageSync(KEYS.WRONG_BOOK);

// 🌟 进度管理
export const getLastQuizIndex = () => {
  try {
    return uni.getStorageSync(KEYS.LAST_INDEX) || 0;
  } catch (e) {
    return 0;
  }
};

export const setLastQuizIndex = (val) => {
  uni.setStorageSync(KEYS.LAST_INDEX, val);
};