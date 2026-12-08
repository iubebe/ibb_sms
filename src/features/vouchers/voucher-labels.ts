import type { Voucher } from '@/api/types'
import { formatPrice } from '@/lib/format-price'

/** e.g. "Giảm 10% (tối đa 20.000 ₫)" */
export function discountLabel(v: Voucher): string {
  if (v.discountType === 'fixed') return `Giảm ${formatPrice(v.discountValue)}`
  const cap = v.maxDiscount ? ` (tối đa ${formatPrice(v.maxDiscount)})` : ''
  return `Giảm ${v.discountValue}%${cap}`
}
