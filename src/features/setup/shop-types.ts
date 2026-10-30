import { Flower2, UtensilsCrossed, type LucideIcon } from 'lucide-react'
import type { ShopType } from '@/api/types'

export interface ShopTypeOption {
  value: ShopType
  label: string
  description: string
  icon: LucideIcon
}

/** Add an entry here when the backend `ShopType` and a guest layout are added. */
export const SHOP_TYPE_OPTIONS: ShopTypeOption[] = [
  { value: 'food', label: 'Quán ăn / đồ uống', description: 'Thực đơn, gọi món tại bàn.', icon: UtensilsCrossed },
  { value: 'flower', label: 'Cửa hàng hoa', description: 'Danh mục hoa, đặt hoa.', icon: Flower2 },
]
