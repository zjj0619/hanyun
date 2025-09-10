// 成就徽章类型定义
export interface AchievementBadge {
  id: string;
  name: string;
  description: string;
  icon: string; // Lucide图标名称
  color: string; // 徽章主色调
  unlockCondition: string;
  unlocked: boolean;
  unlockDate?: Date;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  category: 'creation' | 'social' | 'exploration' | 'mastery';
}

// 用户成就进度
export interface UserAchievementProgress {
  totalBadges: number;
  unlockedBadges: number;
  completionPercentage: number;
  categories: {
    creation: number;
    social: number;
    exploration: number;
    mastery: number;
  };
}

// 成就解锁事件
export interface AchievementUnlockEvent {
  badgeId: string;
  userId: string;
  unlockDate: Date;
  message: string;
}