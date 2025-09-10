import { Crown, Scroll, BookOpen, Palette } from 'lucide-vue-next'
import type { DynastyStyle } from '../types'

export const dynasties: DynastyStyle[] = [
  {
    id: 'tang',
    name: '唐代',
    period: '618-907年',
    icon: Crown,
    description: '唐代以丰腴为美，服饰华丽多彩，妆容精致繁复，体现了盛唐时期的繁荣与开放。',
    features: [
      '齐胸襦裙，色彩鲜艳',
      '宽袖大袍，雍容华贵',
      '金钗步摇，珠翠满头',
      '花钿面靥，妆容精致'
    ],
    hairstyle: '高髻、双环望仙髻，配以金钗、步摇、花钿',
    tags: ['华丽', '开放', '丰腴']
  },
  {
    id: 'song',
    name: '宋代',
    period: '960-1279年',
    icon: Scroll,
    description: '宋代崇尚简约雅致，服饰清新素雅，体现了文人雅士的审美情趣。',
    features: [
      '褙子对襟，简洁大方',
      '淡雅色彩，清新脱俗',
      '简约发型，自然优雅',
      '淡妆素抹，气质出众'
    ],
    hairstyle: '低髻、包髻，配以玉簪、珠花',
    tags: ['简约', '雅致', '文人']
  },
  {
    id: 'ming',
    name: '明代',
    period: '1368-1644年',
    icon: BookOpen,
    description: '明代服饰端庄大气，织锦工艺精湛，体现了传统礼仪文化的严谨与尊贵。',
    features: [
      '马面裙，端庄典雅',
      '织锦缎面，工艺精湛',
      '正式发型，规整大气',
      '妆容得体，仪态万方'
    ],
    hairstyle: '高髻、牡丹头，配以金凤钗、珠冠',
    tags: ['端庄', '传统', '织锦']
  },
  {
    id: 'qing',
    name: '清代',
    period: '1644-1912年',
    icon: Palette,
    description: '清代满汉文化融合，服饰既有满族的旗装特色，又保留了汉族的传统元素。',
    features: [
      '旗袍旗头，满族特色',
      '刺绣精美，图案繁复',
      '两把头髻，典型发式',
      '妆容细腻，眉眼精致'
    ],
    hairstyle: '两把头、大拉翅，配以绒花、流苏',
    tags: ['融合', '精致', '刺绣']
  }
]