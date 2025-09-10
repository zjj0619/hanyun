/**
 * 日期时间工具函数
 */

// 格式化日期
export const formatDate = (date: Date | string | number, format: string = 'YYYY-MM-DD'): string => {
  const d = new Date(date)
  
  if (isNaN(d.getTime())) {
    return ''
  }
  
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  const seconds = String(d.getSeconds()).padStart(2, '0')
  
  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds)
}

// 格式化日期时间
export const formatDateTime = (date: Date | string | number): string => {
  return formatDate(date, 'YYYY-MM-DD HH:mm:ss')
}

// 格式化时间
export const formatTime = (date: Date | string | number): string => {
  return formatDate(date, 'HH:mm:ss')
}

// 获取相对时间描述
export const getRelativeTime = (date: Date | string | number): string => {
  const now = new Date()
  const target = new Date(date)
  const diff = now.getTime() - target.getTime()
  
  const minute = 60 * 1000
  const hour = 60 * minute
  const day = 24 * hour
  const week = 7 * day
  const month = 30 * day
  const year = 365 * day
  
  if (diff < minute) {
    return '刚刚'
  } else if (diff < hour) {
    return `${Math.floor(diff / minute)}分钟前`
  } else if (diff < day) {
    return `${Math.floor(diff / hour)}小时前`
  } else if (diff < week) {
    return `${Math.floor(diff / day)}天前`
  } else if (diff < month) {
    return `${Math.floor(diff / week)}周前`
  } else if (diff < year) {
    return `${Math.floor(diff / month)}个月前`
  } else {
    return `${Math.floor(diff / year)}年前`
  }
}

// 判断是否为今天
export const isToday = (date: Date | string | number): boolean => {
  const today = new Date()
  const target = new Date(date)
  
  return today.getFullYear() === target.getFullYear() &&
         today.getMonth() === target.getMonth() &&
         today.getDate() === target.getDate()
}

// 判断是否为昨天
export const isYesterday = (date: Date | string | number): boolean => {
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const target = new Date(date)
  
  return yesterday.getFullYear() === target.getFullYear() &&
         yesterday.getMonth() === target.getMonth() &&
         yesterday.getDate() === target.getDate()
}

// 获取日期范围
export const getDateRange = (days: number): { start: Date; end: Date } => {
  const end = new Date()
  const start = new Date()
  start.setDate(start.getDate() - days)
  
  return { start, end }
}

// 获取月份范围
export const getMonthRange = (months: number): { start: Date; end: Date } => {
  const end = new Date()
  const start = new Date()
  start.setMonth(start.getMonth() - months)
  
  return { start, end }
}

// 获取年份范围
export const getYearRange = (years: number): { start: Date; end: Date } => {
  const end = new Date()
  const start = new Date()
  start.setFullYear(start.getFullYear() - years)
  
  return { start, end }
}

// 格式化持续时间
export const formatDuration = (milliseconds: number): string => {
  const seconds = Math.floor(milliseconds / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  
  if (days > 0) {
    return `${days}天${hours % 24}小时`
  } else if (hours > 0) {
    return `${hours}小时${minutes % 60}分钟`
  } else if (minutes > 0) {
    return `${minutes}分钟${seconds % 60}秒`
  } else {
    return `${seconds}秒`
  }
}

// 获取时间戳
export const getTimestamp = (date?: Date | string | number): number => {
  return date ? new Date(date).getTime() : Date.now()
}

// 解析时间戳
export const parseTimestamp = (timestamp: number): Date => {
  return new Date(timestamp)
}

// 获取本周开始和结束日期
export const getWeekRange = (): { start: Date; end: Date } => {
  const now = new Date()
  const dayOfWeek = now.getDay()
  const start = new Date(now)
  start.setDate(now.getDate() - dayOfWeek + 1) // 周一
  start.setHours(0, 0, 0, 0)
  
  const end = new Date(start)
  end.setDate(start.getDate() + 6) // 周日
  end.setHours(23, 59, 59, 999)
  
  return { start, end }
}

// 获取本月开始和结束日期
export const getMonthRangeOfCurrent = (): { start: Date; end: Date } => {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), 1)
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0)
  end.setHours(23, 59, 59, 999)
  
  return { start, end }
}

// 获取本季度开始和结束日期
export const getQuarterRange = (): { start: Date; end: Date } => {
  const now = new Date()
  const quarter = Math.floor(now.getMonth() / 3)
  const start = new Date(now.getFullYear(), quarter * 3, 1)
  const end = new Date(now.getFullYear(), quarter * 3 + 3, 0)
  end.setHours(23, 59, 59, 999)
  
  return { start, end }
}