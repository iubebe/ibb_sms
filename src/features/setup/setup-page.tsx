import { Loader2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { useBranch, useSetupBranch } from '@/api/hooks'
import type { ShopType } from '@/api/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { SHOP_TYPE_OPTIONS } from './shop-types'

/** Admin only, shown until the shop is set up (see `SetupRoute`). */
export function SetupPage() {
  const navigate = useNavigate()
  const branch = useBranch().data
  const setup = useSetupBranch()
  const [shopType, setShopType] = useState<ShopType | null>(branch?.shopType ?? null)
  const [name, setName] = useState(branch?.name ?? '')

  const trimmed = name.trim()
  const canSubmit = shopType !== null && trimmed.length > 0 && !setup.isPending

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!canSubmit) return
    setup.mutate({ shopType, name: trimmed }, { onSuccess: () => navigate('/', { replace: true }) })
  }

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-lg flex-col justify-center gap-6 px-4 py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
      <div>
        <h1 className="text-2xl font-semibold">Thiết lập cửa hàng</h1>
        <p className="text-sm text-muted-foreground">
          Chọn loại cửa hàng để chọn giao diện cho khách. Trang khách sẽ mở sau khi bạn hoàn tất bước này.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1.5 text-sm font-medium">Loại cửa hàng</legend>
          {SHOP_TYPE_OPTIONS.map(({ value, label, description, icon: Icon }) => (
            <label
              key={value}
              className={cn(
                'flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border p-3 active:bg-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
                shopType === value && 'border-primary bg-accent',
              )}
            >
              <input
                type="radio"
                name="shop-type"
                value={value}
                checked={shopType === value}
                onChange={() => setShopType(value)}
                className="sr-only"
              />
              <Icon className="size-6 shrink-0" />
              <span className="flex flex-col">
                <span className="font-medium">{label}</span>
                <span className="text-sm text-muted-foreground">{description}</span>
              </span>
            </label>
          ))}
        </fieldset>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="setup-name">Tên cửa hàng</Label>
          <Input
            id="setup-name"
            className="min-h-11 text-base"
            maxLength={100}
            autoComplete="off"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        {setup.isError && (
          <p role="alert" className="text-sm text-destructive">
            {setup.error.message}
          </p>
        )}

        <Button type="submit" className="min-h-12 w-full text-base" disabled={!canSubmit}>
          {setup.isPending && <Loader2 className="animate-spin" />}
          Hoàn tất thiết lập
        </Button>
      </form>
    </main>
  )
}
