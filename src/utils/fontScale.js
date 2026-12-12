// 字号调节：CSS 变量 --app-font-scale 驱动全局字号，3 档循环，localStorage 记忆
const SCALE_KEY = 'MOBILE_FONT_SCALE'

export const FONT_SCALE_LEVELS = [
  { value: 1, label: '大' },
  { value: 1.15, label: '更大' },
  { value: 1.3, label: '最大' },
]

const readIndex = () => {
  const idx = Number(localStorage.getItem(SCALE_KEY))
  return Number.isInteger(idx) && idx >= 0 && idx < FONT_SCALE_LEVELS.length ? idx : 0
}

export const getFontScale = () => FONT_SCALE_LEVELS[readIndex()].value

export const getFontScaleLabel = () => FONT_SCALE_LEVELS[readIndex()].label

// 循环切换下一档，写入 localStorage 并应用 CSS 变量
export const cycleFontScale = () => {
  const next = FONT_SCALE_LEVELS[(readIndex() + 1) % FONT_SCALE_LEVELS.length]
  localStorage.setItem(SCALE_KEY, String(FONT_SCALE_LEVELS.indexOf(next)))
  document.documentElement.style.setProperty('--app-font-scale', String(next.value))
  return next
}

// 初始化：应用已存档位（main.js 启动时调用）
export const initFontScale = () => {
  document.documentElement.style.setProperty('--app-font-scale', String(getFontScale()))
}
