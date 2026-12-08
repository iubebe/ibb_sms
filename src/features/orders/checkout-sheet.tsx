import { ZoomableQrCode, ZoomableQrImage } from '@/components/zoomable-qr-image'
import { Banknote, CheckCircle2, Eye, Loader2, Printer, QrCode, TriangleAlert } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useMe, useOrderPaymentQrs, usePayOrder, useSetOrderVoucher } from '@/api/hooks'
import { paymentQrImageUrl } from '@/api/hooks/use-payment-qr-codes'
import type { PaymentMethod, StaffOrder } from '@/api/types'
import { Button } from '@/components/ui/button'
import { CurrencyInput } from '@/components/currency-input'
import { Label } from '@/components/ui/label'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { formatPrice } from '@/lib/format-price'
import { ReceiptDialog, type ReceiptPayment } from './receipt'
import { VoucherPicker } from './voucher-picker'

const BILLS = [50_000, 100_000, 200_000, 500_000]

interface CheckoutSheetProps {
  /** `null` = closed. */
  order: StaffOrder | null
  onClose: () => void
}

/** Staff/Cashier checkout: pick cash (with change) or a manual QR transfer, then mark the order paid. */
export function CheckoutSheet({ order, onClose }: CheckoutSheetProps) {
  return (
    <Sheet open={order !== null} onOpenChange={(next) => !next && onClose()}>
      <SheetContent side="bottom" className="max-h-[92svh] overflow-y-auto">
        {/* Remount per order so the form starts clean. */}
        {order && <CheckoutForm key={order.id} order={order} onDone={onClose} />}
      </SheetContent>
    </Sheet>
  )
}

function CheckoutForm({ order: initialOrder, onDone }: { order: StaffOrder; onDone: () => void }) {
  // Local copy: applying a voucher changes the total while the sheet is open.
  const [order, setOrder] = useState(initialOrder)
  const pay = usePayOrder()
  const voucher = useSetOrderVoucher()
  const { data: me } = useMe()
  const canUseVoucher = me?.role === 'admin' || me?.role === 'staff'
  const { data: qrCodes } = useOrderPaymentQrs(order.id, order.total)
  const [method, setMethod] = useState<PaymentMethod>('cash')
  const [received, setReceived] = useState('')
  const [isPending, setIsPending] = useState(false)
  const [paid, setPaid] = useState<ReceiptPayment | null>(null)
  const [receiptOpen, setReceiptOpen] = useState(false)

  const receivedAmount = Number(received) || 0
  const change = receivedAmount - order.total
  const unserved = order.items.reduce((sum, i) => sum + i.quantity - i.servedQuantity, 0)
  // Offer the bills that cover the total, so the cashier taps instead of typing.
  const quickAmounts = [order.total, ...BILLS.filter((b) => b > order.total).slice(0, 3)]
  const isCash = method === 'cash'
  const validCash = receivedAmount >= order.total
  const valid = !isCash || validCash

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!valid || voucher.isPending) return
    const paymentMethod: PaymentMethod = isCash ? 'cash' : 'qr_manual'
    setIsPending(true)
    pay.mutate(
      { orderId: order.id, paymentMethod },
      {
        onSuccess: () => {
          // Stay open so the cashier can print the bill; the sheet closes via "Xong".
          setPaid({ method: paymentMethod, received: isCash ? receivedAmount : undefined, paidAt: new Date() })
          setReceiptOpen(true)
        },
        onSettled: () => setIsPending(false),
      },
    )
  }

  if (paid) {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col gap-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <SheetHeader className="px-0">
          <SheetTitle className="flex items-center gap-2">
            <CheckCircle2 className="size-5" /> Đã thanh toán
          </SheetTitle>
          <SheetDescription>{order.tableName ?? 'Không có bàn'}</SheetDescription>
        </SheetHeader>
        <p className="text-3xl font-semibold tabular-nums">{formatPrice(order.total)}</p>
        <Button type="button" className="min-h-12 w-full text-base" onClick={() => setReceiptOpen(true)}>
          <Printer /> In hóa đơn
        </Button>
        <Button type="button" variant="outline" className="min-h-12 w-full text-base" onClick={onDone}>
          Xong
        </Button>
        <ReceiptDialog order={order} payment={paid} open={receiptOpen} onOpenChange={setReceiptOpen} />
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto flex w-full max-w-lg flex-col gap-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
    >
      <SheetHeader className="px-0">
        <SheetTitle>Thanh toán · {order.tableName ?? 'Không có bàn'}</SheetTitle>
        <SheetDescription>{order.items.length} món cần thanh toán</SheetDescription>
      </SheetHeader>

      <div>
        <p className="text-3xl font-semibold tabular-nums">{formatPrice(order.total)}</p>
        {order.discountAmount > 0 && (
          <p className="text-sm text-muted-foreground tabular-nums">
            <s>{formatPrice(order.total + order.discountAmount)}</s> · giảm {formatPrice(order.discountAmount)}
          </p>
        )}
      </div>

      <VoucherPicker
        order={order}
        editable={canUseVoucher}
        pending={voucher.isPending}
        error={voucher.error?.message}
        onChange={(code) => {
          pay.reset()
          voucher.mutate({ orderId: order.id, code }, { onSuccess: setOrder })
        }}
      />

      {unserved > 0 && (
        <p className="flex items-start gap-2 rounded-lg border p-3 text-sm">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" />
          Còn {unserved} phần chưa ra bàn. Bạn vẫn có thể thanh toán.
        </p>
      )}

      <div className="grid grid-cols-2 gap-2" role="group" aria-label="Phương thức thanh toán">
        <Button
          type="button"
          variant={method === 'cash' ? 'default' : 'outline'}
          aria-pressed={method === 'cash'}
          className="min-h-11"
          onClick={() => setMethod('cash')}
        >
          <Banknote /> Tiền mặt
        </Button>
        <Button
          type="button"
          variant={method === 'qr_manual' ? 'default' : 'outline'}
          aria-pressed={method === 'qr_manual'}
          className="min-h-11"
          onClick={() => setMethod('qr_manual')}
        >
          <QrCode /> Chuyển khoản
        </Button>
      </div>

      {isCash ? (
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="received">Khách đưa (₫)</Label>
            <CurrencyInput
              id="received"
              className="min-h-11 text-base"
              maxDigits={10}
              autoComplete="off"
              placeholder="0"
              value={received}
              onValueChange={setReceived}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {quickAmounts.map((amount, index) => (
              <Button
                key={amount}
                type="button"
                variant="outline"
                className="min-h-11"
                onClick={() => setReceived(String(amount))}
              >
                {index === 0 ? 'Đủ tiền' : formatPrice(amount)}
              </Button>
            ))}
          </div>
          <div className="flex items-baseline justify-between rounded-lg border p-3">
            <span className="text-sm text-muted-foreground">Tiền thừa</span>
            <span className="text-lg font-semibold tabular-nums">
              {receivedAmount > 0 && change >= 0 ? formatPrice(change) : '—'}
            </span>
          </div>
          {receivedAmount > 0 && change < 0 && (
            <p className="text-sm text-destructive">Còn thiếu {formatPrice(-change)}.</p>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {qrCodes && qrCodes.length > 0 ? (
            <>
              <div className="flex flex-col gap-2">
                {qrCodes.map((qr) => (
                  <div key={qr.id} className="flex flex-col items-center gap-2 rounded-lg border p-3">
                    {qr.dynamicPayload ? (
                      <ZoomableQrCode value={qr.dynamicPayload} alt={qr.label} className="mx-auto h-48 w-48" />
                    ) : (
                      <ZoomableQrImage src={paymentQrImageUrl(qr.id)} alt={qr.label} className="mx-auto h-48 w-48 object-contain" />
                    )}
                    <p className="text-sm font-medium">{qr.label}</p>
                    {qr.dynamicPayload && qr.bank && (
                      <p className="text-center text-xs text-muted-foreground">
                        {[qr.bank.bankName, qr.bank.accountName, qr.bank.accountNo].filter(Boolean).join(' - ')}
                      </p>
                    )}
                  </div>
                ))}
              </div>
              <p className="text-center text-sm text-muted-foreground">
                Thanh toán <strong>{formatPrice(order.total)}</strong> rồi nhấn xác nhận.
              </p>
            </>
          ) : (
            <p className="rounded-lg border p-3 text-center text-sm text-muted-foreground">
              Chưa có mã QR thanh toán. Liên hệ quản lý để thiết lập.
            </p>
          )}
        </div>
      )}

      {pay.isError && (
        <p role="alert" className="text-sm text-destructive">
          {pay.error.message}
        </p>
      )}

      <Button type="submit" className="min-h-12 w-full text-base" disabled={!valid || pay.isPending || isPending || voucher.isPending}>
        {(pay.isPending || isPending) && <Loader2 className="animate-spin" />}
        {isCash ? 'Xác nhận thanh toán tiền mặt' : 'Khách đã thanh toán'}
      </Button>
      <Button type="button" variant="outline" className="min-h-12 w-full text-base" onClick={() => setReceiptOpen(true)}>
        <Eye /> Xem hóa đơn
      </Button>
      <ReceiptDialog order={order} open={receiptOpen} onOpenChange={setReceiptOpen} />
    </form>
  )
}
