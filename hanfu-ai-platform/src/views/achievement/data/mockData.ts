import { AchievementBadge } from '../types';

// 成就徽章模拟数据
export const mockAchievementBadges: AchievementBadge[] = [
  {
    id: 'first_try',
    name: '初试云裳',
    description: '完成第一次AI试衣体验',
    icon: 'sparkles',
    color: '#FFD700',
    unlockCondition: '完成一次AI试衣',
    unlocked: true,
    unlockDate: new Date('2024-01-15'),
    rarity: 'common',
    category: 'creation'
  },
  {
    id: 'hanfu_master',
    name: '汉服大师',
    description: '试穿过所有朝代的汉服',
    icon: 'award',
    color: '#C0C0C0',
    unlockCondition: '试穿10套不同汉服',
    unlocked: false,
    rarity: 'rare',
    category: 'mastery'
  },
  {
    id: 'social_butterfly',
    name: '社交蝴蝶',
    description: '获得100个点赞',
    icon: 'heart',
    color: '#FF6B6B',
    unlockCondition: '获得100个社区点赞',
    unlocked: true,
    unlockDate: new Date('2024-02-01'),
    rarity: 'common',
    category: 'social'
  },
  {
    id: 'time_traveler',
    name: '时空旅人',
    description: '体验过所有朝代的焕活效果',
    icon: 'clock',
    color: '#4ECDC4',
    unlockCondition: '使用所有朝代焕活效果',
    unlocked: false,
    rarity: 'epic',
    category: 'exploration'
  },
  {
    id: 'creative_genius',
    name: '创意天才',
    description: '创作10个高质量作品',
    icon: 'palette',
    color: '#9B59B6',
    unlockCondition: '发布10个作品',
    unlocked: true,
    unlockDate: new Date('2024-01-20'),
    rarity: 'rare',
    category: 'creation'
  },
  {
    id: 'community_leader',
    name: '社区领袖',
    description: '获得社区认可的影响力',
    icon: 'users',
    color: '#3498DB',
    unlockCondition: '粉丝数达到100',
    unlocked: false,
    rarity: 'epic',
    category: 'social'
  },
  {
    id: 'history_scholar',
    name: '历史学者',
    description: '深入了解汉服文化历史',
    icon: 'book-open',
    color: '#8E44AD',
    unlockCondition: '使用AI历史顾问10次',
    unlocked: false,
    rarity: 'legendary',
    category: 'mastery'
  },
  {
    id: 'design_guru',
    name: '设计宗师',
    description: '设计出令人惊叹的汉服作品',
    icon: 'pen-tool',
    color: '#E74C3C',
    unlockCondition: '设计5套原创汉服',
    unlocked: false,
    rarity: 'legendary',
    category: 'creation'
  }
];

// 用户成就进度模拟数据
export const mockUserProgress = {
  totalBadges: 8,
  unlockedBadges: 3,
  completionPercentage: 37.5,
  categories: {
    creation: 2,
    social: 1,
    exploration: 0,
    mastery: 0
  }
};