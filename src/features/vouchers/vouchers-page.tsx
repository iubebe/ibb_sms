import { Pencil, Plus, TicketPercent, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useDeleteVoucher, useSetVoucherActive, useVouchers } from '@/api/hooks'
import type { Voucher } from '@/api/types'
import { ConfirmDeleteDialog } from '@/components/confirm-delete-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { formatPrice } from '@/lib/format-price'
import { VoucherFormSheet } from './voucher-form-sheet'
import { discountLabel } from './voucher-labels'

type FormTarget = { voucher: Voucher | null } | null

const day = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })

/** Admin only (see `RoleRoute` in `src/router.tsx`). */
export function VouchersPage() {
  const vouchers = useVouchers()
  const remove = useDeleteVoucher()
  const [form, setForm] = useState<FormTarget>(null)
  const [toDelete, setToDelete] = useState<Voucher | null>(null)
  const list = vouchers.data ?? []

  function closeDelete() {
    setToDelete(null)
    remove.reset()
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">Voucher giảm giá</h2>
        {list.length > 0 && (
          <Button className="min-h-11 shrink-0" onClick={() => setForm({ voucher: null })}>
            <Plus />
            Thêm
          </Button>
        )}
      </div>

      {vouchers.isPending ? (
        <Skeleton className="h-40" />
      ) : vouchers.isError ? (
        <div role="alert" className="flex flex-col gap-2 text-sm text-destructive">
          <p>Lỗi: {vouchers.error.message}</p>
          <Button variant="outline" className="min-h-11 w-fit" onClick={() => void vouchers.refetch()}>
            Thử lại
          </Button>
        </div>
      ) : list.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-8 text-center">
          <TicketPercent className="size-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Chưa có voucher nào.</p>
          <Button className="min-h-11" onClick={() => setForm({ voucher: null })}>
            Tạo voucher đầu tiên
          </Button>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {list.map((voucher) => (
            <VoucherCard
              key={voucher.id}
              voucher={voucher}
              onEdit={() => setForm({ voucher })}
              onDelete={() => setToDelete(voucher)}
            />
          ))}
        </ul>
      )}

      <VoucherFormSheet voucher={form?.voucher ?? null} open={form !== null} onClose={() => setForm(null)} />

      <ConfirmDeleteDialog
        open={!!toDelete}
        title={`Xóa voucher "${toDelete?.code ?? ''}"?`}
        description="Voucher đã gắn vào đơn hàng thì không xóa được, hãy tắt thay vì xóa."
        pending={remove.isPending}
        error={remove.isError ? remove.error.message : null}
        onClose={closeDelete}
        onConfirm={() => toDelete && remove.mutate(toDelete.id, { onSuccess: closeDelete })}
      />
    </section>
  )
}

/** Why an enabled voucher still cannot be used, if it cannot. */
function statusOf(v: Voucher): string {
  const now = new Date()
  if (!v.isActive) return 'Đang tắt'
  if (v.endsAt && new Date(v.endsAt) < now) return 'Hết hạn'
  if (v.usageLimit !== null && v.usedCount >= v.usageLimit) return 'Hết lượt'
  if (v.startsAt && new Date(v.startsAt) > now) return 'Chưa đến ngày'
  return 'Đang dùng được'
}

function periodLabel(v: Voucher): string {
  const from = v.startsAt && day.format(new Date(v.startsAt))
  const to = v.endsAt && day.format(new Date(v.endsAt))
  if (from && to) return `${from} – ${to}`
  if (from) return `Từ ${from}`
  if (to) return `Đến ${to}`
  return 'Không giới hạn thời gian'
}

function VoucherCard({ voucher, onEdit, onDelete }: { voucher: Voucher; onEdit: () => void; onDelete: () => void }) {
  const toggle = useSetVoucherActive()
  const status = statusOf(voucher)

  return (
    <li className="flex min-w-0 flex-col gap-3 rounded-lg border p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-semibold wrap-break-word">{voucher.code}</p>
          <p className="text-sm wrap-break-word text-muted-foreground">{voucher.name}</p>
          <Badge variant={status === 'Đang dùng được' ? 'default' : 'secondary'} className="mt-1">
            {status}
          </Badge>
        </div>
        <label className="flex min-h-11 min-w-11 items-center justify-center">
          <span className="sr-only">Bật voucher {voucher.code}</span>
          <Switch
            checked={voucher.isActive}
            disabled={toggle.isPending}
            onCheckedChange={(isActive) => toggle.mutate({ id: voucher.id, isActive })}
          />
        </label>
      </div>

      <div className="text-sm">
        <p className="font-medium">{discountLabel(voucher)}</p>
        {voucher.minOrderAmount > 0 && <p>Đơn từ {formatPrice(voucher.minOrderAmount)}</p>}
        <p className="text-muted-foreground">{periodLabel(voucher)}</p>
        <p className="text-muted-foreground">
          Đã dùng {voucher.usedCount}
          {voucher.usageLimit !== null && `/${voucher.usageLimit}`} lượt
        </p>
      </div>

      {toggle.isError && (
        <p role="alert" className="text-xs text-destructive">
          Lỗi: {toggle.error.message}
        </p>
      )}

      <div className="flex gap-2">
        <Button variant="outline" className="min-h-11 flex-1" onClick={onEdit}>
          <Pencil />
          Sửa
        </Button>
        <Button variant="outline" className="min-h-11 flex-1 text-destructive" onClick={onDelete}>
          <Trash2 />
          Xóa
        </Button>
      </div>
    </li>
  )
}
