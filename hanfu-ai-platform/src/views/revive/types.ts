export interface DynastyStyle {
  id: string
  name: string
  period: string
  icon: any
  description: string
  features: string[]
  hairstyle: string
  tags: string[]
}

export interface StyleParams {
  ancientStrength: number
  detailPreservation: number
  artisticEffect: number
  colorSaturation: number
}

export interface HistoryItem {
  id: string
  originalImage: string
  resultImage: string
  dynasty: string
  params: StyleParams
  quality: string
  generationTime: number
  createdAt: string
}