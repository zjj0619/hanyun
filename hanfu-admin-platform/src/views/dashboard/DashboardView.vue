<template>
  <div class="dashboard">
    <!-- 统计卡片 -->
    <div class="stats-grid">
      <el-card
        v-for="stat in statsCards"
        :key="stat.title"
        class="stat-card"
        :class="stat.color"
        shadow="hover"
      >
        <div class="stat-content">
          <div class="stat-info">
            <h3 class="stat-title">{{ stat.title }}</h3>
            <div class="stat-value">{{ stat.value }}</div>
            <div v-if="stat.change" class="stat-change" :class="stat.change.type">
              <TrendingUp v-if="stat.change.type === 'increase'" :size="16" />
              <TrendingDown v-else :size="16" />
              <span>{{ stat.change.value }}%</span>
              <span class="change-text">较昨日</span>
            </div>
          </div>
          <div class="stat-icon">
            <component :is="stat.icon" :size="40" />
          </div>
        </div>
      </el-card>
    </div>

    <!-- 图表区域 -->
    <div class="charts-grid">
      <!-- 用户增长趋势 -->
      <el-card class="chart-card" shadow="hover">
        <template #header>
          <div class="chart-header">
            <h4>用户增长趋势</h4>
            <el-radio-group v-model="userGrowthPeriod" size="small">
              <el-radio-button label="7d">近7天</el-radio-button>
              <el-radio-button label="30d">近30天</el-radio-button>
              <el-radio-button label="90d">近90天</el-radio-button>
            </el-radio-group>
          </div>
        </template>
        <div class="chart-container">
          <v-chart
            :option="userGrowthChartOption"
            :loading="chartsLoading"
            style="height: 300px"
          />
        </div>
      </el-card>

      <!-- 订单统计 -->
      <el-card class="chart-card" shadow="hover">
        <template #header>
          <div class="chart-header">
            <h4>订单统计</h4>
            <el-radio-group v-model="revenuePeriod" size="small">
              <el-radio-button label="week">本周</el-radio-button>
              <el-radio-button label="month">本月</el-radio-button>
              <el-radio-button label="quarter">本季度</el-radio-button>
            </el-radio-group>
          </div>
        </template>
        <div class="chart-container">
          <v-chart
            :option="orderChartOption"
            :loading="chartsLoading"
            style="height: 300px"
          />
        </div>
      </el-card>
    </div>

    <!-- 数据表格和活动 -->
    <div class="bottom-grid">
      <!-- 最新订单 -->
      <el-card class="table-card" shadow="hover">
        <template #header>
          <div class="card-header">
            <h4>最新订单</h4>
            <el-button type="primary" size="small" @click="viewAllOrders">
              查看全部
            </el-button>
          </div>
        </template>
        <el-table :data="recentOrders" style="width: 100%">
          <el-table-column prop="id" label="订单号" width="120" />
          <el-table-column prop="user" label="用户" width="100" />
          <el-table-column prop="product" label="商品" />
          <el-table-column prop="amount" label="金额" width="100">
            <template #default="scope">
              ¥{{ scope.row.amount }}
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="scope">
              <el-tag :type="getStatusType(scope.row.status)">
                {{ scope.row.status }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="创建时间" width="150">
            <template #default="scope">
              {{ formatDateTime(scope.row.createTime) }}
            </template>
          </el-table-column>
        </el-table>
      </el-card>

      <!-- 系统通知 -->
      <el-card class="notification-card" shadow="hover">
        <template #header>
          <div class="card-header">
            <h4>系统通知</h4>
            <el-badge :value="unreadCount" class="notification-badge">
              <Bell :size="20" />
            </el-badge>
          </div>
        </template>
        <div class="notification-list">
          <div
            v-for="notification in notifications"
            :key="notification.id"
            class="notification-item"
            :class="{ unread: !notification.read }"
          >
            <div class="notification-icon">
              <component :is="getNotificationIcon(notification.type)" :size="16" />
            </div>
            <div class="notification-content">
              <div class="notification-title">{{ notification.title }}</div>
              <div class="notification-desc">{{ notification.description }}</div>
              <div class="notification-time">{{ formatDateTime(notification.time) }}</div>
            </div>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart, BarChart, PieChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
} from 'echarts/components'
import VChart from 'vue-echarts'
import { useRouter } from 'vue-router'
import {
  User,
  FileText,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Bell,
  AlertTriangle,
  MessageCircle
} from 'lucide-vue-next'
import { getDashboardStats, getUserAnalytics, getOrderAnalytics } from '@/api/dashboard'
import { formatDate, formatDateTime } from '@/utils/date'

// 注册ECharts组件
use([
  CanvasRenderer,
  LineChart,
  BarChart,
  PieChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
])

// 路由
const router = useRouter()

// 响应式数据
const loading = ref(false)
const chartsLoading = ref(false)
const userGrowthPeriod = ref('30d')
const revenuePeriod = ref('month')

// 统计数据
const dashboardStats = reactive({
  totalUsers: 0,
  activeUsers: 0,
  totalOrders: 0,
  totalRevenue: 0,
  userGrowth: 0,
  orderGrowth: 0,
  revenueGrowth: 0
})

// 统计卡片数据
const statsCards = computed(() => [
  {
    title: '总用户数',
    value: dashboardStats.totalUsers.toLocaleString(),
    change: {
      type: dashboardStats.userGrowth >= 0 ? 'increase' : 'decrease',
      value: Math.abs(dashboardStats.userGrowth)
    },
    color: 'blue',
    icon: User
  },
  {
    title: '活跃用户',
    value: dashboardStats.activeUsers.toLocaleString(),
    change: {
      type: 'increase',
      value: 8.2
    },
    color: 'green',
    icon: User
  },
  {
    title: '总订单数',
    value: dashboardStats.totalOrders.toLocaleString(),
    change: {
      type: dashboardStats.orderGrowth >= 0 ? 'increase' : 'decrease',
      value: Math.abs(dashboardStats.orderGrowth)
    },
    color: 'orange',
    icon: FileText
  },
  {
    title: '总收入',
    value: `¥${dashboardStats.totalRevenue.toLocaleString()}`,
    change: {
      type: dashboardStats.revenueGrowth >= 0 ? 'increase' : 'decrease',
      value: Math.abs(dashboardStats.revenueGrowth)
    },
    color: 'purple',
    icon: DollarSign
  }
])

// 用户增长图表配置
const userGrowthChartOption = ref({
  title: {
    text: '用户增长趋势',
    left: 'center'
  },
  tooltip: {
    trigger: 'axis'
  },
  xAxis: {
    type: 'category',
    data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
  },
  yAxis: {
    type: 'value'
  },
  series: [{
    name: '新增用户',
    type: 'line',
    data: [120, 190, 300, 500, 200, 300, 450],
    smooth: true,
    itemStyle: {
      color: '#409EFF'
    }
  }]
})

// 订单统计图表配置
const orderChartOption = ref({
  title: {
    text: '订单统计',
    left: 'center'
  },
  tooltip: {
    trigger: 'axis'
  },
  xAxis: {
    type: 'category',
    data: ['汉服套装', '配饰', 'AI试衣', 'AI焕活', '其他']
  },
  yAxis: {
    type: 'value'
  },
  series: [{
    name: '订单数量',
    type: 'bar',
    data: [1280, 890, 650, 420, 180],
    itemStyle: {
      color: '#67C23A'
    }
  }]
})

// 最新订单数据
const recentOrders = ref([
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
])

// 系统通知数据
const notifications = ref([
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
])

// 未读通知数量
const unreadCount = computed(() => {
  return notifications.value.filter(n => !n.read).length
})

// 获取状态类型
const getStatusType = (status: string) => {
  const statusMap: Record<string, string> = {
    '已完成': 'success',
    '进行中': 'warning',
    '待支付': 'danger',
    '已取消': 'info'
  }
  return statusMap[status] || 'info'
}

// 获取通知图标
const getNotificationIcon = (type: string) => {
  const iconMap: Record<string, any> = {
    'info': MessageCircle,
    'warning': AlertTriangle,
    'success': TrendingUp,
    'error': AlertTriangle
  }
  return iconMap[type] || MessageCircle
}

// 查看所有订单
const viewAllOrders = () => {
  router.push('/orders')
}

// 加载数据
const loadData = async () => {
  try {
    loading.value = true
    chartsLoading.value = true
    
    const [stats, userAnalytics, orderAnalytics] = await Promise.all([
      getDashboardStats(),
      getUserAnalytics(),
      getOrderAnalytics()
    ])
    
    Object.assign(dashboardStats, stats)
    
    // 更新图表数据
    userGrowthChartOption.value.series[0].data = userAnalytics.daily.datasets[0].data
    orderChartOption.value.series[0].data = orderAnalytics.categories.map(c => c.orders)
    
  } catch (error) {
    console.error('加载仪表板数据失败:', error)
  } finally {
    loading.value = false
    chartsLoading.value = false
  }
}

// 组件挂载时加载数据
onMounted(() => {
  loadData()
})
</script>

<style scoped>
.dashboard {
  padding: 20px;
  background-color: #f5f5f5;
  min-height: 100vh;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 8px;
  overflow: hidden;
}

.stat-card.blue {
  border-left: 4px solid #409EFF;
}

.stat-card.green {
  border-left: 4px solid #67C23A;
}

.stat-card.orange {
  border-left: 4px solid #E6A23C;
}

.stat-card.purple {
  border-left: 4px solid #9C27B0;
}

.stat-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
}

.stat-info {
  flex: 1;
}

.stat-title {
  font-size: 14px;
  color: #666;
  margin: 0 0 8px 0;
  font-weight: normal;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.stat-change {
  display: flex;
  align-items: center;
  font-size: 12px;
  gap: 4px;
}

.stat-change.increase {
  color: #67C23A;
}

.stat-change.decrease {
  color: #F56C6C;
}

.change-text {
  color: #999;
}

.stat-icon {
  opacity: 0.3;
}

.charts-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.chart-card {
  border-radius: 8px;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-header h4 {
  margin: 0;
  color: #333;
}

.chart-container {
  padding: 10px 0;
}

.bottom-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
}

.table-card,
.notification-card {
  border-radius: 8px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h4 {
  margin: 0;
  color: #333;
}

.notification-badge {
  cursor: pointer;
}

.notification-list {
  max-height: 400px;
  overflow-y: auto;
}

.notification-item {
  display: flex;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background-color 0.3s;
}

.notification-item:hover {
  background-color: #f9f9f9;
}

.notification-item.unread {
  background-color: #f0f9ff;
}

.notification-item:last-child {
  border-bottom: none;
}

.notification-icon {
  margin-right: 12px;
  padding-top: 2px;
}

.notification-content {
  flex: 1;
}

.notification-title {
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.notification-desc {
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
}

.notification-time {
  font-size: 11px;
  color: #999;
}

@media (max-width: 768px) {
  .charts-grid,
  .bottom-grid {
    grid-template-columns: 1fr;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>