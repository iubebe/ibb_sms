import { CalendarDays, Loader2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import type { DateRange } from 'react-day-picker'
import { useSaveVoucher } from '@/api/hooks'
import type { Voucher, VoucherDiscountType } from '@/api/types'
import { CurrencyInput } from '@/components/currency-input'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'

interface VoucherFormSheetProps {
  /** `null` = creating. */
  voucher: Voucher | null
  open: boolean
  onClose: () => void
}

export function VoucherFormSheet({ voucher, open, onClose }: VoucherFormSheetProps) {
  return (
    <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
      <SheetContent side="bottom" className="max-h-[92svh] overflow-y-auto">
        {/* Remounts per open so the form starts from the stored values. */}
        {open && <VoucherForm key={voucher?.id ?? 'new'} voucher={voucher} onDone={onClose} />}
      </SheetContent>
    </Sheet>
  )
}

const day = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
const CODE = /^[A-Z0-9_-]{3,32}$/

const toText = (value: number | null | undefined) => (value ? String(value) : '')
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const endOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999)

function VoucherForm({ voucher, onDone }: { voucher: Voucher | null; onDone: () => void }) {
  const save = useSaveVoucher()
  const [code, setCode] = useState(voucher?.code ?? '')
  const [name, setName] = useState(voucher?.name ?? '')
  const [type, setType] = useState<VoucherDiscountType>(voucher?.discountType ?? 'percent')
  const [value, setValue] = useState(toText(voucher?.discountValue))
  const [maxDiscount, setMaxDiscount] = useState(toText(voucher?.maxDiscount))
  const [minOrder, setMinOrder] = useState(toText(voucher?.minOrderAmount))
  const [usageLimit, setUsageLimit] = useState(toText(voucher?.usageLimit))
  const [period, setPeriod] = useState<DateRange | undefined>(() =>
    voucher?.startsAt || voucher?.endsAt
      ? {
          from: voucher.startsAt ? new Date(voucher.startsAt) : undefined,
          to: voucher.endsAt ? new Date(voucher.endsAt) : undefined,
        }
      : undefined,
  )
  const [calendarOpen, setCalendarOpen] = useState(false)

  const isPercent = type === 'percent'
  const codeValid = CODE.test(code)
  const amount = Number(value)
  const valueValid = amount >= 1 && (!isPercent || amount <= 100)
  const valid = codeValid && name.trim() !== '' && valueValid

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!valid || save.isPending) return
    save.mutate(
      {
        id: voucher?.id,
        input: {
          code,
          name: name.trim(),
          discountType: type,
          discountValue: amount,
          maxDiscount: isPercent && maxDiscount ? Number(maxDiscount) : null,
          minOrderAmount: Number(minOrder) || 0,
          startsAt: period?.from ? startOfDay(period.from).toISOString() : null,
          endsAt: period?.to ? endOfDay(period.to).toISOString() : null,
          usageLimit: Number(usageLimit) || null,
        },
      },
      { onSuccess: onDone },
    )
  }

  const periodText =
    period?.from || period?.to
      ? `${period.from ? day.format(period.from) : '…'} – ${period.to ? day.format(period.to) : '…'}`
      : 'Không giới hạn'

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mx-auto flex w-full max-w-lg flex-col gap-4 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
    >
      <SheetHeader className="px-0">
        <SheetTitle>{voucher ? 'Sửa voucher' : 'Tạo voucher'}</SheetTitle>
        <SheetDescription>Thay đổi chỉ áp dụng cho lần dùng sau, đơn đã gắn voucher giữ nguyên.</SheetDescription>
      </SheetHeader>

      <div className="flex flex-col gap-2">
        <Label htmlFor="voucher-code">Mã voucher</Label>
        <Input
          id="voucher-code"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={32}
          placeholder="VD: SALE10"
          className="h-11 text-base"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase().replace(/\s/g, ''))}
        />
        {code !== '' && !codeValid && (
          <p role="alert" className="text-sm text-destructive">
            Mã gồm 3-32 chữ không dấu, số, “-” hoặc “_”.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="voucher-name">Tên chương trình</Label>
        <Input
          id="voucher-name"
          maxLength={100}
          className="h-11 text-base"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-2" role="group" aria-label="Loại giảm giá">
        {(['percent', 'fixed'] as const).map((option) => (
          <Button
            key={option}
            type="button"
            variant={type === option ? 'default' : 'outline'}
            aria-pressed={type === option}
            className="min-h-11"
            onClick={() => {
              setType(option)
              setValue('')
            }}
          >
            {option === 'percent' ? 'Theo %' : 'Số tiền'}
          </Button>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="voucher-value">{isPercent ? 'Phần trăm giảm (%)' : 'Số tiền giảm (₫)'}</Label>
        <CurrencyInput
          id="voucher-value"
          maxDigits={isPercent ? 3 : 9}
          autoComplete="off"
          className="h-11 text-base"
          value={value}
          onValueChange={setValue}
        />
        {isPercent && amount > 100 && (
          <p role="alert" className="text-sm text-destructive">
            Không được quá 100%.
          </p>
        )}
      </div>

      {isPercent && (
        <div className="flex flex-col gap-2">
          <Label htmlFor="voucher-max">Giảm tối đa (₫, bỏ trống = không giới hạn)</Label>
          <CurrencyInput
            id="voucher-max"
            maxDigits={9}
            autoComplete="off"
            className="h-11 text-base"
            value={maxDiscount}
            onValueChange={setMaxDiscount}
          />
        </div>
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="voucher-min">Đơn tối thiểu (₫, bỏ trống = không yêu cầu)</Label>
        <CurrencyInput
          id="voucher-min"
          maxDigits={9}
          autoComplete="off"
          className="h-11 text-base"
          value={minOrder}
          onValueChange={setMinOrder}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="voucher-limit">Số lượt dùng (bỏ trống = không giới hạn)</Label>
        <CurrencyInput
          id="voucher-limit"
          maxDigits={6}
          autoComplete="off"
          className="h-11 text-base"
          value={usageLimit}
          onValueChange={setUsageLimit}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="voucher-period">Thời gian áp dụng</Label>
        <Button
          id="voucher-period"
          type="button"
          variant="outline"
          className="min-h-11 justify-start"
          aria-expanded={calendarOpen}
          onClick={() => setCalendarOpen((v) => !v)}
        >
          <CalendarDays />
          {periodText}
        </Button>
        {calendarOpen && (
          <div className="flex flex-col items-center gap-2">
            <Calendar mode="range" selected={period} onSelect={setPeriod} defaultMonth={period?.from} />
            <Button type="button" variant="outline" className="min-h-11" onClick={() => setPeriod(undefined)}>
              Không giới hạn
            </Button>
          </div>
        )}
      </div>

      {save.isError && (
        <p role="alert" className="text-sm text-destructive">
          Lỗi: {save.error.message}
        </p>
      )}

      <Button type="submit" className="min-h-11 w-full" disabled={!valid || save.isPending}>
        {save.isPending && <Loader2 className="size-4 animate-spin" />}
        {voucher ? 'Lưu thay đổi' : 'Tạo voucher'}
      </Button>
    </form>
  )
}
