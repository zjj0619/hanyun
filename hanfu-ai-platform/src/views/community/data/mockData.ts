import { CommunityWork } from '../types'

export const mockCommunityWorks: CommunityWork[] = [
  {
    id: '1',
    title: '唐风齐胸襦裙与现代建筑的完美融合',
    description: '在故宫红墙前拍摄的汉服照片，展现了传统与现代的碰撞之美',
    imageUrl: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=400&h=400&fit=crop',
    type: 'tryon',
    author: {
      id: 'user1',
      name: '汉服爱好者',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=face'
    },
    likes: 42,
    comments: 8,
    favorites: 15,
    shares: 3,
    createdAt: '2024-01-15T10:30:00Z',
    tags: ['唐代', '齐胸襦裙', '故宫', '红墙'],
    dynasty: '唐代',
    style: '华丽'
  },
  {
    id: '2',
    title: '宋代褙子清新雅致的日常穿搭',
    description: '简约而不失优雅的宋制汉服，适合日常穿着',
    imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=400&fit=crop',
    type: 'tryon',
    author: {
      id: 'user2',
      name: '宋韵传承',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face'
    },
    likes: 28,
    comments: 5,
    favorites: 12,
    shares: 2,
    createdAt: '2024-01-14T15:20:00Z',
    tags: ['宋代', '褙子', '日常', '清新'],
    dynasty: '宋代',
    style: '简约'
  },
  {
    id: '3',
    title: '现代照片转唐代仕女画风格',
    description: 'AI将现代照片转换为唐代绘画风格，重现盛唐风采',
    imageUrl: 'https://images.unsplash.com/photo-1549490349-8643362247f3?w=400&h=400&fit=crop',
    type: 'revive',
    author: {
      id: 'user3',
      name: '唐风复兴',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b47c?w=100&h=100&fit=crop&crop=face'
    },
    likes: 67,
    comments: 12,
    favorites: 23,
    shares: 8,
    createdAt: '2024-01-13T09:45:00Z',
    tags: ['AI焕活', '唐代', '仕女画', '古风'],
    dynasty: '唐代',
    style: '绘画'
  },
  {
    id: '4',
    title: '汉服主题海报设计 - 花朝节',
    description: '为花朝节设计的汉服文化宣传海报，融合传统元素与现代设计',
    imageUrl: 'https://images.unsplash.com/photo-1584824486539-53bb4646caca?w=400&h=400&fit=crop',
    type: 'poster',
    author: {
      id: 'user4',
      name: '设计达人',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face'
    },
    likes: 89,
    comments: 15,
    favorites: 34,
    shares: 12,
    createdAt: '2024-01-12T14:10:00Z',
    tags: ['海报设计', '花朝节', '传统节日', '宣传'],
    style: '节日'
  },
  {
    id: '5',
    title: '明代马面裙的端庄典雅',
    description: '明代马面裙搭配立领长袄，展现端庄大气的明制汉服之美',
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop',
    type: 'tryon',
    author: {
      id: 'user5',
      name: '明制爱好者',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face'
    },
    likes: 35,
    comments: 7,
    favorites: 18,
    shares: 4,
    createdAt: '2024-01-11T11:30:00Z',
    tags: ['明代', '马面裙', '立领', '端庄'],
    dynasty: '明代',
    style: '正式'
  },
  {
    id: '6',
    title: 'AI设计的创新汉服款式',
    description: '基于传统纹样和现代审美，AI生成的创新汉服设计稿',
    imageUrl: 'https://images.unsplash.com/photo-1519452635265-7b1fbfd1e4e0?w=400&h=400&fit=crop',
    type: 'design',
    author: {
      id: 'user6',
      name: 'AI设计师',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf0?w=100&h=100&fit=crop&crop=face'
    },
    likes: 102,
    comments: 24,
    favorites: 45,
    shares: 15,
    createdAt: '2024-01-10T16:45:00Z',
    tags: ['AI设计', '创新', '传统纹样', '现代'],
    style: '创新'
  }
]

export const trendingTags = [
  '唐代', '宋代', '明代', '齐胸襦裙', '马面裙', 'AI焕活', 
  '海报设计', '日常穿搭', '节日主题', '传统纹样'
]