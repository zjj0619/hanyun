import { request } from '@/utils/request'

// 仪表板统计数据接口
export interface DashboardStats {
  totalUsers: number
  activeUsers: number
  totalOrders: number
  totalRevenue: number
  userGrowth: number
  orderGrowth: number
  revenueGrowth: number
}

// 用户分析数据接口
export interface UserAnalytics {
  daily: {
    labels: string[]
    datasets: Array<{
      label: string
      data: number[]
    }>
  }
  monthly: {
    labels: string[]
    datasets: Array<{
      label: string
      data: number[]
    }>
  }
}

// 订单分析数据接口
export interface OrderAnalytics {
  categories: Array<{
    name: string
    orders: number
    revenue: number
  }>
  trends: {
    labels: string[]
    datasets: Array<{
      label: string
      data: number[]
    }>
  }
}

// 获取仪表板统计数据
export const getDashboardStats = async (): Promise<DashboardStats> => {
  try {
    const response = await request.get('/admin/dashboard/stats')
    return response.data
  } catch (error) {
    console.error('获取仪表板统计数据失败:', error)
    // 返回模拟数据
    return {
      totalUsers: 12580,
      activeUsers: 8960,
      totalOrders: 3420,
      totalRevenue: 156780,
      userGrowth: 12.5,
      orderGrowth: 8.3,
      revenueGrowth: 15.2
    }
  }
}

// 获取用户分析数据
export const getUserAnalytics = async (period: string = '30d'): Promise<UserAnalytics> => {
  try {
    const response = await request.get(`/admin/analytics/users?period=${period}`)
    return response.data
  } catch (error) {
    console.error('获取用户分析数据失败:', error)
    // 返回模拟数据
    return {
      daily: {
        labels: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
        datasets: [{
          label: '新增用户',
          data: [120, 190, 300, 500, 200, 300, 450]
        }]
      },
      monthly: {
        labels: ['1月', '2月', '3月', '4月', '5月', '6月'],
        datasets: [{
          label: '新增用户',
          data: [2800, 3200, 2900, 3500, 4200, 3800]
        }]
      }
    }
  }
}

// 获取订单分析数据
export const getOrderAnalytics = async (period: string = 'month'): Promise<OrderAnalytics> => {
  try {
    const response = await request.get(`/admin/analytics/orders?period=${period}`)
    return response.data
  } catch (error) {
    console.error('获取订单分析数据失败:', error)
    // 返回模拟数据
    return {
      categories: [
        { name: '汉服套装', orders: 1280, revenue: 384000 },
        { name: '配饰', orders: 890, revenue: 89000 },
        { name: 'AI试衣', orders: 650, revenue: 19500 },
        { name: 'AI焕活', orders: 420, revenue: 12600 },
        { name: '其他', orders: 180, revenue: 5400 }
      ],
      trends: {
        labels: ['1月', '2月', '3月', '4月', '5月', '6月'],
        datasets: [{
          label: '订单数量',
          data: [580, 620, 590, 680, 720, 650]
        }]
      }
    }
  }
}

// 获取最新订单
export const getRecentOrders = async (limit: number = 10) => {
  try {
    const response = await request.get(`/admin/orders/recent?limit=${limit}`)
    return response.data
  } catch (error) {
    console.error('获取最新订单失败:', error)
    // 返回模拟数据
    return [
      {
        id: 'ORD001',
        user: '张三',
        product: '唐制汉服套装',
        amount: 299,
        status: '已完成',
        createTime: new Date()
      },
      {
        id: 'ORD002',
        user: '李四',
        product: 'AI试衣服务',
        amount: 29,
        status: '进行中',
        createTime: new Date(Date.now() - 3600000)
      },
      {
        id: 'ORD003',
        user: '王五',
        product: '汉服配饰',
        amount: 89,
        status: '待支付',
        createTime: new Date(Date.now() - 7200000)
      }
    ]
  }
}

// 获取系统通知
export const getSystemNotifications = async (limit: number = 10) => {
  try {
    const response = await request.get(`/admin/notifications?limit=${limit}`)
    return response.data
  } catch (error) {
    console.error('获取系统通知失败:', error)
    // 返回模拟数据
    return [
      {
        id: 1,
        type: 'info',
        title: '系统维护通知',
        description: '系统将于今晚22:00-24:00进行维护',
        time: new Date(),
        read: false
      },
      {
        id: 2,
        type: 'warning',
        title: '存储空间警告',
        description: '服务器存储空间使用率已达85%',
        time: new Date(Date.now() - 3600000),
        read: false
      },
      {
        id: 3,
        type: 'success',
        title: '备份完成',
        description: '数据库备份已成功完成',
        time: new Date(Date.now() - 7200000),
        read: true
      }
    ]
  }
}