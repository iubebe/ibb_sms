import { Loader2, TicketPercent, X } from 'lucide-react'
import { useState } from 'react'
import { useAvailableVouchers } from '@/api/hooks'
import type { StaffOrder } from '@/api/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { discountLabel } from '@/features/vouchers/voucher-labels'
import { formatPrice } from '@/lib/format-price'

interface VoucherPickerProps {
  order: StaffOrder
  /** Admin/staff; others only see the applied voucher. */
  editable: boolean
  pending: boolean
  error?: string
  /** `null` removes the voucher. */
  onChange: (code: string | null) => void
}

/** Checkout section: type a code or tap one of the usable vouchers. */
export function VoucherPicker({ order, editable, pending, error, onChange }: VoucherPickerProps) {
  const [open, setOpen] = useState(false)
  const [code, setCode] = useState('')
  const vouchers = useAvailableVouchers(open)
  const subtotal = order.total + order.discountAmount
  const trimmed = code.trim()

  function apply(value: string) {
    setOpen(false)
    setCode('')
    onChange(value)
  }

  if (!editable && !order.voucherCode) return null

  return (
    <div className="flex flex-col gap-2">
      {order.voucherCode ? (
        <div className="flex min-h-11 items-center gap-2 rounded-lg border p-2 pl-3">
          <TicketPercent className="size-4 shrink-0" />
          <p className="min-w-0 flex-1 truncate text-sm font-medium">{order.voucherCode}</p>
          <span className="text-sm tabular-nums">-{formatPrice(order.discountAmount)}</span>
          {editable && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="min-h-11 min-w-11"
              aria-label="Bỏ voucher"
              disabled={pending}
              onClick={() => onChange(null)}
            >
              {pending ? <Loader2 className="animate-spin" /> : <X />}
            </Button>
          )}
        </div>
      ) : (
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          aria-expanded={open}
          disabled={pending}
          onClick={() => setOpen((v) => !v)}
        >
          {pending ? <Loader2 className="animate-spin" /> : <TicketPercent />}
          Áp dụng voucher
        </Button>
      )}

      {open && !order.voucherCode && (
        <div className="flex flex-col gap-2 rounded-lg border p-3">
          <div className="flex gap-2">
            <Input
              aria-label="Mã voucher"
              placeholder="Nhập mã voucher"
              autoComplete="off"
              autoCapitalize="characters"
              className="h-11 text-base uppercase placeholder:normal-case"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => {
                // Inside the checkout form: Enter must not submit the payment.
                if (e.key !== 'Enter') return
                e.preventDefault()
                if (trimmed) apply(trimmed)
              }}
            />
            <Button type="button" className="min-h-11" disabled={!trimmed} onClick={() => apply(trimmed)}>
              Áp dụng
            </Button>
          </div>
          {vouchers.isPending && <p className="text-sm text-muted-foreground">Đang tải voucher...</p>}
          {vouchers.isError && <p className="text-sm text-destructive">{vouchers.error.message}</p>}
          {vouchers.data?.length === 0 && (
            <p className="text-sm text-muted-foreground">Không có voucher nào đang dùng được.</p>
          )}
          {vouchers.data?.map((v) => {
            const missing = v.minOrderAmount - subtotal
            return (
              <Button
                key={v.id}
                type="button"
                variant="outline"
                className="h-auto min-h-11 flex-col items-start gap-0 py-2 text-left whitespace-normal"
                disabled={missing > 0}
                onClick={() => apply(v.code)}
              >
                <span className="font-semibold">
                  {v.code} · {v.name}
                </span>
                <span className="text-xs text-muted-foreground">
                  {discountLabel(v)}
                  {missing > 0 && ` · cần thêm ${formatPrice(missing)}`}
                </span>
              </Button>
            )
          })}
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
