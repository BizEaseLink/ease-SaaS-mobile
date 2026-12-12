// 字号调节：CSS 变量驱动全站字号/图标/间距，3 档循环，localStorage 记忆
// 文字档位：大 1 / 更大 1.5 / 最大 2
// 图标缩放：大 1.2 / 更大 1.5 / 最大 2（随文字档位对应，更温和）
// 间距缩放：大 1 / 更大 1.2 / 最大 1.4（padding 等尺寸用温和倍率）
const SCALE_KEY = 'MOBILE_FONT_SCALE'

export const FONT_SCALE_LEVELS = [
  { value: 1, iconScale: 1.2, spacingScale: 1, label: '大' },
  { value: 1.5, iconScale: 1.5, spacingScale: 1.2, label: '更大' },
  { value: 2, iconScale: 2, spacingScale: 1.4, label: '最大' },
]

const readIndex = () => {
  const idx = Number(localStorage.getItem(SCALE_KEY))
  return Number.isInteger(idx) && idx >= 0 && idx < FONT_SCALE_LEVELS.length ? idx : 0
}

export const getFontScale = () => FONT_SCALE_LEVELS[readIndex()].value

// 图标缩放随当前文字档位对应（大 1.2 / 更大 1.5 / 最大 2）
export const getIconScale = () => FONT_SCALE_LEVELS[readIndex()].iconScale

export const getFontScaleLabel = () => FONT_SCALE_LEVELS[readIndex()].label

// 循环切换下一档，写入 localStorage 并应用文字 + 图标 + 间距三 CSS 变量
export const cycleFontScale = () => {
  const next = FONT_SCALE_LEVELS[(readIndex() + 1) % FONT_SCALE_LEVELS.length]
  localStorage.setItem(SCALE_KEY, String(FONT_SCALE_LEVELS.indexOf(next)))
  applyScale(next)
  return next
}

const applyScale = (level) => {
  document.documentElement.style.setProperty('--app-font-scale', String(level.value))
  document.documentElement.style.setProperty('--app-icon-scale', String(level.iconScale))
  document.documentElement.style.setProperty('--app-spacing-scale', String(level.spacingScale))
}

// 初始化：应用已存档位（main.js 启动时调用）
export const initFontScale = () => {
  applyScale(FONT_SCALE_LEVELS[readIndex()])
}
