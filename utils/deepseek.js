/**
 * DeepSeek API 调用模块
 */

const API_URL = 'https://api.deepseek.com/chat/completions'

/**
 * 调用 DeepSeek API 生成面试题
 * @param {string} apiKey - DeepSeek API Key
 * @param {string} interviewText - 面经文本
 * @returns {Promise<Array>} 题目数组
 */
export async function generateQuestions(apiKey, interviewText) {
    const systemPrompt = `你是一个专业的技术面试出题专家。用户会给你一段面经文本，你需要从中提取关键技术知识点，并生成高质量的单选题。

要求：
1. 每道题包含：题干(stem)、4个选项(options数组,第一个为正确答案)、正确答案索引(answerIndex,固定为0)、解析(analysis)
2. 错误选项要具有迷惑性，是常见的易混淆概念
3. 题干要清晰准确，考察核心知识点
4. 解析要详细说明为什么正确答案是对的，错误选项为什么错
5. 按面经的问题生成对应数量的问题
6. 严格按照 JSON 数组格式输出，不要输出任何其他内容

输出格式：
[
  {
    "stem": "题干内容",
    "options": ["正确答案", "错误选项1", "错误选项2", "错误选项3"],
    "answerIndex": 0,
    "analysis": "详细解析"
  }
]`

    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            model: 'deepseek-chat',
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: `请根据以下面经生成单选题：\n\n${interviewText}` },
            ],
            temperature: 0.7,
            max_tokens: 4096,
        }),
    })

    if (!response.ok) {
        const err = await response.text()
        throw new Error(`API 请求失败 (${response.status}): ${err}`)
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content || ''

    // 提取 JSON（可能被 markdown 代码块包裹）
    let jsonStr = content
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/)
    if (jsonMatch) {
        jsonStr = jsonMatch[1].trim()
    }

    const questions = JSON.parse(jsonStr)

    if (!Array.isArray(questions)) {
        throw new Error('API 返回格式不正确')
    }

    // 对每道题的选项进行随机打乱，同时更新正确答案索引
    return questions.map(q => {
        const correctAnswer = q.options[q.answerIndex ?? 0]
        const shuffled = shuffleArray([...q.options])
        const newIndex = shuffled.indexOf(correctAnswer)
        return {
            ...q,
            options: shuffled,
            answerIndex: newIndex,
            id: generateId(),
        }
    })
}

function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
            ;[arr[i], arr[j]] = [arr[j], arr[i]]
    }
    return arr
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}
