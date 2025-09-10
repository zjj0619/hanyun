<template>
  <MainLayout>
    <div class="achievement-container">
      <!-- 页面标题 -->
      <div class="page-header">
        <h1 class="page-title">成就系统</h1>
        <p class="page-subtitle">完成任务，解锁成就，获得专属奖励</p>
      </div>

      <!-- 成就统计 -->
      <div class="achievement-stats">
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon">
              <Trophy />
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ unlockedCount }}</div>
              <div class="stat-label">已解锁成就</div>
            </div>
          </div>
          
          <div class="stat-card">
            <div class="stat-icon">
              <Target />
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ totalCount }}</div>
              <div class="stat-label">总成就数</div>
            </div>
          </div>
          
          <div class="stat-card">
            <div class="stat-icon">
              <Star />
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ totalPoints }}</div>
              <div class="stat-label">成就积分</div>
            </div>
          </div>
          
          <div class="stat-card">
            <div class="stat-icon">
              <Award />
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ completionRate }}%</div>
              <div class="stat-label">完成率</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 成就分类 -->
      <div class="achievement-categories">
        <t-tabs v-model="activeCategory" placement="top" class="category-tabs">
          <t-tab-panel value="all" label="全部成就">
            <div class="achievements-section">
              <div class="achievements-grid">
                <div 
                  v-for="achievement in filteredAchievements" 
                  :key="achievement.id"
                  class="achievement-card"
                  :class="{ 
                    unlocked: achievement.unlocked,
                    'in-progress': achievement.progress && achievement.progress.current > 0 && !achievement.unlocked
                  }"
                  @click="viewAchievement(achievement)"
                >
                  <div class="achievement-icon">
                    <component :is="achievement.icon" />
                    <div v-if="achievement.unlocked" class="unlock-badge">
                      <Check />
                    </div>
                  </div>
                  
                  <div class="achievement-content">
                    <h3 class="achievement-title">{{ achievement.title }}</h3>
                    <p class="achievement-description">{{ achievement.description }}</p>
                    
                    <div v-if="achievement.progress" class="achievement-progress">
                      <HanfuProgress 
                        :value="achievement.progress.current"
                        :max="achievement.progress.total"
                        :show-label="false"
                        :variant="achievement.unlocked ? 'success' : 'primary'"
                        size="small"
                      />
                      <span class="progress-text">
                        {{ achievement.progress.current }}/{{ achievement.progress.total }}
                      </span>
                    </div>
                    
                    <div class="achievement-reward">
                      <div class="reward-points">
                        <Star />
                        <span>{{ achievement.points }}积分</span>
                      </div>
                      <div v-if="achievement.reward" class="reward-item">
                        <Gift />
                        <span>{{ achievement.reward }}</span>
                      </div>
                    </div>
                    
                    <div v-if="achievement.unlocked" class="unlock-date">
                      解锁时间：{{ formatDate(achievement.unlockedAt) }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </t-tab-panel>

          <t-tab-panel value="beginner" label="新手成就">
            <div class="achievements-section">
              <div class="achievements-grid">
                <div 
                  v-for="achievement in getAchievementsByCategory('beginner')" 
                  :key="achievement.id"
                  class="achievement-card"
                  :class="{ 
                    unlocked: achievement.unlocked,
                    'in-progress': achievement.progress && achievement.progress.current > 0 && !achievement.unlocked
                  }"
                >
                  <div class="achievement-icon">
                    <component :is="achievement.icon" />
                    <div v-if="achievement.unlocked" class="unlock-badge">
                      <Check />
                    </div>
                  </div>
                  
                  <div class="achievement-content">
                    <h3 class="achievement-title">{{ achievement.title }}</h3>
                    <p class="achievement-description">{{ achievement.description }}</p>
                    
                    <div v-if="achievement.progress" class="achievement-progress">
                      <HanfuProgress 
                        :value="achievement.progress.current"
                        :max="achievement.progress.total"
                        :show-label="false"
                        :variant="achievement.unlocked ? 'success' : 'primary'"
                        size="small"
                      />
                      <span class="progress-text">
                        {{ achievement.progress.current }}/{{ achievement.progress.total }}
                      </span>
                    </div>
                    
                    <div class="achievement-reward">
                      <div class="reward-points">
                        <Star />
                        <span>{{ achievement.points }}积分</span>
                      </div>
                      <div v-if="achievement.reward" class="reward-item">
                        <Gift />
                        <span>{{ achievement.reward }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </t-tab-panel>

          <t-tab-panel value="expert" label="专家成就">
            <div class="achievements-section">
              <div class="achievements-grid">
                <div 
                  v-for="achievement in getAchievementsByCategory('expert')" 
                  :key="achievement.id"
                  class="achievement-card"
                  :class="{ 
                    unlocked: achievement.unlocked,
                    'in-progress': achievement.progress && achievement.progress.current > 0 && !achievement.unlocked
                  }"
                >
                  <div class="achievement-icon">
                    <component :is="achievement.icon" />
                    <div v-if="achievement.unlocked" class="unlock-badge">
                      <Check />
                    </div>
                  </div>
                  
                  <div class="achievement-content">
                    <h3 class="achievement-title">{{ achievement.title }}</h3>
                    <p class="achievement-description">{{ achievement.description }}</p>
                    
                    <div v-if="achievement.progress" class="achievement-progress">
                      <HanfuProgress 
                        :value="achievement.progress.current"
                        :max="achievement.progress.total"
                        :show-label="false"
                        :variant="achievement.unlocked ? 'success' : 'primary'"
                        size="small"
                      />
                      <span class="progress-text">
                        {{ achievement.progress.current }}/{{ achievement.progress.total }}
                      </span>
                    </div>
                    
                    <div class="achievement-reward">
                      <div class="reward-points">
                        <Star />
                        <span>{{ achievement.points }}积分</span>
                      </div>
                      <div v-if="achievement.reward" class="reward-item">
                        <Gift />
                        <span>{{ achievement.reward }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </t-tab-panel>

          <t-tab-panel value="special" label="特殊成就">
            <div class="achievements-section">
              <div class="achievements-grid">
                <div 
                  v-for="achievement in getAchievementsByCategory('special')" 
                  :key="achievement.id"
                  class="achievement-card"
                  :class="{ 
                    unlocked: achievement.unlocked,
                    'in-progress': achievement.progress && achievement.progress.current > 0 && !achievement.unlocked
                  }"
                >
                  <div class="achievement-icon">
                    <component :is="achievement.icon" />
                    <div v-if="achievement.unlocked" class="unlock-badge">
                      <Check />
                    </div>
                  </div>
                  
                  <div class="achievement-content">
                    <h3 class="achievement-title">{{ achievement.title }}</h3>
                    <p class="achievement-description">{{ achievement.description }}</p>
                    
                    <div class="achievement-reward">
                      <div class="reward-points">
                        <Star />
                        <span>{{ achievement.points }}积分</span>
                      </div>
                      <div v-if="achievement.reward" class="reward-item">
                        <Gift />
                        <span>{{ achievement.reward }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </t-tab-panel>
        </t-tabs>
      </div>

      <!-- 每日任务 -->
      <div class="daily-tasks">
        <h2 class="section-title">每日任务</h2>
        <div class="tasks-grid">
          <div 
            v-for="task in dailyTasks" 
            :key="task.id"
            class="task-card"
            :class="{ completed: task.completed }"
          >
            <div class="task-icon">
              <component :is="task.icon" />
            </div>
            
            <div class="task-content">
              <h4 class="task-title">{{ task.title }}</h4>
              <p class="task-description">{{ task.description }}</p>
              
              <div v-if="task.progress" class="task-progress">
                <HanfuProgress 
                  :value="task.progress.current"
                  :max="task.progress.total"
                  :show-label="false"
                  :variant="task.completed ? 'success' : 'primary'"
                  size="small"
                />
                <span class="progress-text">
                  {{ task.progress.current }}/{{ task.progress.total }}
                </span>
              </div>
              
              <div class="task-reward">
                <Star />
                <span>{{ task.points }}积分</span>
              </div>
            </div>
            
            <div v-if="task.completed" class="task-completed">
              <Check />
            </div>
          </div>
        </div>
      </div>
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { MessagePlugin } from 'tdesign-vue-next'
import { 
  Trophy, Target, Star, Award, Check, Gift, Camera, Users, 
  Palette, Heart, BookOpen, Zap, Crown, Sparkles
} from 'lucide-vue-next'
import MainLayout from '@/components/layout/MainLayout.vue'
import { HanfuProgress } from '@/components/ui'

interface Achievement {
  id: string
  title: string
  description: string
  icon: any
  category: 'beginner' | 'expert' | 'special'
  points: number
  reward?: string
  unlocked: boolean
  unlockedAt?: string
  progress?: {
    current: number
    total: number
  }
}

interface DailyTask {
  id: string
  title: string
  description: string
  icon: any
  points: number
  completed: boolean
  progress?: {
    current: number
    total: number
  }
}

const activeCategory = ref('all')

// 成就数据
const achievements = ref<Achievement[]>([
  // 新手成就
  {
    id: '1',
    title: '汉服初体验',
    description: '完成第一次AI试穿',
    icon: Camera,
    category: 'beginner',
    points: 10,
    reward: '新手礼包',
    unlocked: true,
    unlockedAt: '2024-01-15T10:30:00Z'
  },
  {
    id: '2',
    title: '社区新人',
    description: '发布第一条动态',
    icon: Users,
    category: 'beginner',
    points: 15,
    unlocked: true,
    unlockedAt: '2024-01-16T14:20:00Z'
  },
  {
    id: '3',
    title: '设计萌新',
    description: '创作第一个汉服设计',
    icon: Palette,
    category: 'beginner',
    points: 20,
    unlocked: false,
    progress: { current: 0, total: 1 }
  },
  
  // 专家成就
  {
    id: '4',
    title: '试穿达人',
    description: '完成100次AI试穿',
    icon: Camera,
    category: 'expert',
    points: 100,
    reward: '专属滤镜包',
    unlocked: false,
    progress: { current: 45, total: 100 }
  },
  {
    id: '5',
    title: '人气之星',
    description: '获得1000个赞',
    icon: Heart,
    category: 'expert',
    points: 150,
    reward: '人气徽章',
    unlocked: false,
    progress: { current: 456, total: 1000 }
  },
  {
    id: '6',
    title: '文化传承者',
    description: '学习完成所有朝代历史',
    icon: BookOpen,
    category: 'expert',
    points: 200,
    reward: '文化大师称号',
    unlocked: false,
    progress: { current: 3, total: 8 }
  },
  
  // 特殊成就
  {
    id: '7',
    title: '汉服大师',
    description: '解锁所有汉服款式',
    icon: Crown,
    category: 'special',
    points: 500,
    reward: '大师专属头像框',
    unlocked: false
  },
  {
    id: '8',
    title: '传统守护者',
    description: '连续登录365天',
    icon: Sparkles,
    category: 'special',
    points: 1000,
    reward: '守护者专属称号',
    unlocked: false,
    progress: { current: 89, total: 365 }
  }
])

// 每日任务数据
const dailyTasks = ref<DailyTask[]>([
  {
    id: '1',
    title: '每日试穿',
    description: '完成1次AI试穿',
    icon: Camera,
    points: 5,
    completed: true
  },
  {
    id: '2',
    title: '社区互动',
    description: '点赞3个作品',
    icon: Heart,
    points: 5,
    completed: false,
    progress: { current: 1, total: 3 }
  },
  {
    id: '3',
    title: '文化学习',
    description: '学习1个历史知识点',
    icon: BookOpen,
    points: 10,
    completed: false,
    progress: { current: 0, total: 1 }
  },
  {
    id: '4',
    title: '创作分享',
    description: '发布1条动态',
    icon: Users,
    points: 15,
    completed: false,
    progress: { current: 0, total: 1 }
  }
])

// 计算属性
const filteredAchievements = computed(() => {
  if (activeCategory.value === 'all') {
    return achievements.value
  }
  return achievements.value.filter(a => a.category === activeCategory.value)
})

const unlockedCount = computed(() => {
  return achievements.value.filter(a => a.unlocked).length
})

const totalCount = computed(() => {
  return achievements.value.length
})

const totalPoints = computed(() => {
  return achievements.value
    .filter(a => a.unlocked)
    .reduce((sum, a) => sum + a.points, 0)
})

const completionRate = computed(() => {
  return Math.round((unlockedCount.value / totalCount.value) * 100)
})

// 方法
const getAchievementsByCategory = (category: string) => {
  return achievements.value.filter(a => a.category === category)
}

const viewAchievement = (achievement: Achievement) => {
  MessagePlugin.info(`查看成就：${achievement.title}`)
}

const formatDate = (timestamp: string): string => {
  return new Date(timestamp).toLocaleDateString('zh-CN')
}
</script>

<style scoped>
.achievement-container {
  padding: 40px;
  max-width: 1400px;
  margin: 0 auto;
  min-height: 100vh;
  background: var(--hanfu-bg-primary);
}

/* 页面标题 */
.page-header {
  text-align: center;
  margin-bottom: 60px;
}

.page-title {
  font-family: 'STXingkai', 'KaiTi', serif;
  font-size: 48px;
  color: var(--hanfu-text-primary);
  margin-bottom: 16px;
}

.page-subtitle {
  font-size: 18px;
  color: var(--hanfu-text-secondary);
}

/* 成就统计 */
.achievement-stats {
  margin-bottom: 60px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}

.stat-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  border: 2px solid var(--hanfu-border-light);
  display: flex;
  align-items: center;
  gap: 16px;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(139, 69, 19, 0.15);
}

.stat-icon {
  width: 48px;
  height: 48px;
  background: var(--hanfu-primary);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.stat-number {
  font-size: 28px;
  font-weight: bold;
  color: var(--hanfu-primary);
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: var(--hanfu-text-secondary);
}

/* 成就分类 */
.achievement-categories {
  background: white;
  border-radius: 20px;
  border: 2px solid var(--hanfu-border-light);
  overflow: hidden;
  margin-bottom: 60px;
}

.category-tabs {
  padding: 0;
}

.achievements-section {
  padding: 32px;
}

.achievements-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 24px;
}

.achievement-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  border: 2px solid var(--hanfu-border-light);
  cursor: pointer;
  transition: all 0.3s ease;
  opacity: 0.6;
  position: relative;
}

.achievement-card.unlocked {
  opacity: 1;
  border-color: var(--hanfu-success);
  background: linear-gradient(135deg, #f0f9f0 0%, white 100%);
}

.achievement-card.in-progress {
  opacity: 0.8;
  border-color: var(--hanfu-primary);
}

.achievement-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(139, 69, 19, 0.15);
}

.achievement-icon {
  position: relative;
  width: 64px;
  height: 64px;
  background: var(--hanfu-bg-secondary);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--hanfu-primary);
  margin-bottom: 16px;
}

.achievement-card.unlocked .achievement-icon {
  background: var(--hanfu-success);
  color: white;
}

.unlock-badge {
  position: absolute;
  top: -8px;
  right: -8px;
  width: 24px;
  height: 24px;
  background: var(--hanfu-success);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  border: 2px solid white;
}

.achievement-title {
  font-size: 20px;
  color: var(--hanfu-text-primary);
  margin-bottom: 8px;
  font-weight: 600;
}

.achievement-description {
  color: var(--hanfu-text-secondary);
  line-height: 1.6;
  margin-bottom: 16px;
}

.achievement-progress {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.progress-text {
  font-size: 12px;
  color: var(--hanfu-text-tertiary);
  white-space: nowrap;
}

.achievement-reward {
  display: flex;
  gap: 16px;
  margin-bottom: 12px;
}

.reward-points,
.reward-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  color: var(--hanfu-text-secondary);
}

.reward-points {
  color: var(--hanfu-accent);
}

.unlock-date {
  font-size: 12px;
  color: var(--hanfu-text-tertiary);
  font-style: italic;
}

/* 每日任务 */
.daily-tasks {
  background: white;
  border-radius: 20px;
  border: 2px solid var(--hanfu-border-light);
  padding: 32px;
}

.section-title {
  font-family: 'STXingkai', 'KaiTi', serif;
  font-size: 32px;
  color: var(--hanfu-text-primary);
  margin-bottom: 24px;
  text-align: center;
}

.tasks-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.task-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: var(--hanfu-bg-secondary);
  border-radius: 12px;
  border: 2px solid var(--hanfu-border-light);
  transition: all 0.3s ease;
  position: relative;
}

.task-card.completed {
  background: linear-gradient(135deg, #f0f9f0 0%, var(--hanfu-bg-secondary) 100%);
  border-color: var(--hanfu-success);
}

.task-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(139, 69, 19, 0.1);
}

.task-icon {
  width: 40px;
  height: 40px;
  background: var(--hanfu-primary);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.task-card.completed .task-icon {
  background: var(--hanfu-success);
}

.task-content {
  flex: 1;
}

.task-title {
  font-size: 16px;
  color: var(--hanfu-text-primary);
  margin-bottom: 4px;
  font-weight: 600;
}

.task-description {
  font-size: 14px;
  color: var(--hanfu-text-secondary);
  margin-bottom: 12px;
}

.task-progress {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.task-reward {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--hanfu-accent);
}

.task-completed {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 24px;
  height: 24px;
  background: var(--hanfu-success);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .achievements-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .achievement-container {
    padding: 20px;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .achievements-grid {
    grid-template-columns: 1fr;
  }
  
  .tasks-grid {
    grid-template-columns: 1fr;
  }
  
  .page-title {
    font-size: 36px;
  }
}
</style>