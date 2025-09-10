// 社区作品类型定义
export interface CommunityWork {
  id: string
  title: string
  description: string
  imageUrl: string
  type: 'tryon' | 'revive' | 'poster' | 'design'
  author: {
    id: string
    name: string
    avatar: string
  }
  likes: number
  comments: number
  favorites: number
  shares: number
  createdAt: string
  tags: string[]
  dynasty?: string
  style?: string
}

// 评论类型定义
export interface Comment {
  id: string
  content: string
  author: {
    id: string
    name: string
    avatar: string
  }
  createdAt: string
  likes: number
  replies?: Comment[]
}

// 筛选条件类型
export interface FilterOptions {
  type: 'all' | 'tryon' | 'revive' | 'poster' | 'design'
  sort: 'newest' | 'popular' | 'hot'
  search: string
  dynasty?: string
  style?: string
}

// 社区统计信息
export interface CommunityStats {
  totalWorks: number
  totalLikes: number
  totalComments: number
  activeUsers: number
  trendingTags: string[]
}

// 用户互动操作
export interface Interaction {
  workId: string
  userId: string
  type: 'like' | 'favorite' | 'comment' | 'share'
  data?: any
  timestamp: string
}