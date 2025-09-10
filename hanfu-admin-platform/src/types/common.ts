// 通用类型定义

export interface ApiResponse<T = any> {
  success: boolean
  data: T
  message?: string
  code?: number
}

export interface PaginationParams {
  page: number
  limit: number
  total?: number
}

export interface PaginationResponse<T> {
  list: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export interface TableColumn {
  prop: string
  label: string
  width?: number | string
  minWidth?: number | string
  fixed?: boolean | 'left' | 'right'
  sortable?: boolean
  formatter?: (row: any, column: any, cellValue: any) => string
}

export interface FilterOption {
  label: string
  value: string | number
}

export interface SearchForm {
  keyword?: string
  status?: string
  dateRange?: [string, string]
  [key: string]: any
}

// 统计数据
export interface StatCard {
  title: string
  value: number | string
  icon: string
  color: string
  change?: {
    value: number
    type: 'increase' | 'decrease'
  }
}

// 图表数据
export interface ChartData {
  labels: string[]
  datasets: {
    label: string
    data: number[]
    backgroundColor?: string | string[]
    borderColor?: string
    borderWidth?: number
  }[]
}

// 操作日志
export interface OperationLog {
  id: string
  adminId: string
  adminName: string
  action: string
  resource: string
  resourceId?: string
  details?: string
  ip: string
  userAgent: string
  createdAt: string
}