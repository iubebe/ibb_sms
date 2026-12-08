/** Response shapes of `ibb_shop_backend` (`src/auth`, `src/modules/orders/orders.types.ts`). */

export type UserRole = 'admin' | 'staff' | 'cashier'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
  branchId: string
  /** When true, only change-password/me/logout work until the password is changed. */
  mustChangePassword: boolean
}

export interface LoginInput {
  email: string
  password: string
}

export interface ChangePasswordInput {
  currentPassword: string
  /** 10-128 characters */
  newPassword: string
}

export type OrderStatus = 'pending_confirmation' | 'confirmed' | 'paid' | 'cancelled'

export interface StaffOrderItem {
  id: string
  productId: string
  name: string
  quantity: number
  /** Units already delivered to the table (0..quantity). */
  servedQuantity: number
  /** VND price snapshot at order time. */
  unitPrice: number
  notes: string | null
}

export interface StaffOrder {
  id: string
  status: OrderStatus
  tableId: string | null
  tableName: string | null
  /** Optional customer info entered on the order. */
  customerId: string | null
  customerName: string | null
  customerPhone: string | null
  customerAddress: string | null
  /** ISO timestamp; online orders only. */
  deliveryAt: string | null
  /** VND payable; the item subtotal is `total + discountAmount`. */
  total: number
  voucherCode: string | null
  discountAmount: number
  /** ISO timestamp */
  createdAt: string
  confirmedAt: string | null
  items: StaffOrderItem[]
}

export type VoucherDiscountType = 'percent' | 'fixed'

export interface VoucherInput {
  code: string
  name: string
  discountType: VoucherDiscountType
  /** Percent (1-100) or VND. */
  discountValue: number
  /** Percent vouchers only; null = no cap. */
  maxDiscount: number | null
  minOrderAmount: number
  /** ISO timestamps; null = open-ended. */
  startsAt: string | null
  endsAt: string | null
  /** null = unlimited. */
  usageLimit: number | null
}

export interface Voucher extends VoucherInput {
  id: string
  usedCount: number
  isActive: boolean
}

export interface CreateOrderItemInput {
  productId: string
  quantity: number
  notes?: string
}

/** Optional customer fields; on edit, `null` clears a field and a missing one is left alone. */
export interface OrderCustomerInput {
  customerName?: string | null
  customerPhone?: string | null
  customerAddress?: string | null
  /** ISO timestamp; online orders only. */
  deliveryAt?: string | null
}

export interface CreateOrderStaffInput extends OrderCustomerInput {
  tableId: string
  items: CreateOrderItemInput[]
}

/** `ibb_shop_backend/src/modules/orders/backdated` (admin only): finished, paid orders for a past day. */
export interface BackdatedOrdersInput {
  /** Shop day, `YYYY-MM-DD` */
  date: string
  paymentMethod: PaymentMethod
  orders: {
    tableId: string
    /** `HH:mm`; defaults to 12:00 on the backend */
    time?: string
    items: CreateOrderItemInput[]
  }[]
}

export interface BackdatedOrdersResult {
  created: number
  orders: { id: string; tableName: string; orderedAt: string; itemCount: number; total: number }[]
}

/** `ibb_shop_backend/src/modules/orders/order-import`: `errors` comes with a 400 and nothing is imported. */
export interface OrderImportResult {
  created: number
  orders: { id: string; orderKey: string; tableName: string; itemCount: number; total: number; orderedAt: string | null }[]
}

export interface OrderImportRowError {
  row: number
  message: string
}

/** `ibb_shop_backend/src/modules/customers` (admin only). Created by orders, not by hand. */
export interface Customer {
  id: string
  name: string | null
  phone: string | null
  address: string | null
  /** Orders linked to the customer, cancelled ones excluded. */
  orderCount: number
  /** VND, paid orders only. */
  totalSpent: number
  lastOrderAt: string | null
  createdAt: string
}

/** Result of an exact phone lookup (admin, staff); used to pre-fill the create-order form. */
export interface CustomerLookup {
  id: string
  name: string | null
  phone: string | null
  address: string | null
}

export interface CustomerInput {
  name: string | null
  phone: string | null
  address: string | null
}

export interface AddOrderItemsInput {
  items: CreateOrderItemInput[]
}

export type PaymentMethod = 'cash' | 'qr_manual'

export interface PaymentQrCode {
  id: string
  branchId: string
  label: string
  /** S3 key of the image (private, fetched via GET /payment-qr-codes/:id/image). Named `imagePath` for API compatibility. */
  imagePath: string
  /** VietQR text decoded from the image on upload; null = static image only (no amount can be added). */
  qrPayload: string | null
  isActive: boolean
  createdAt: string
  updatedAt: string
}

/** A transfer QR for one order: `dynamicPayload` already carries the order total and note. */
export interface OrderPaymentQr {
  id: string
  label: string
  dynamicPayload: string | null
  bank: { bin: string; bankName: string; accountNo: string; accountName: string | null } | null
}

export type WifiSecurity = 'WPA' | 'WEP' | 'nopass'

/** The password is never returned: only its QR image (GET /wifi/:id/image, admin). */
export interface WifiNetwork {
  id: string
  ssid: string
  security: WifiSecurity
  hidden: boolean
  isActive: boolean
  createdAt: string
  updatedAt: string
}

/** Result of confirm / cancel / pay on an order. */
export interface OrderTransition {
  id: string
  status: OrderStatus
  confirmedAt: string | null
  paidAt: string | null
  paymentMethod: PaymentMethod | null
}

export interface ServedItem {
  id: string
  quantity: number
  servedQuantity: number
}

/** `ibb_shop_backend/src/modules/categories` (admin only). */
export interface Category {
  id: string
  name: string
  /** Products in the category, active or not. */
  productCount: number
  createdAt: string
}

export interface CategoryInput {
  name: string
}

/** `ibb_shop_backend/src/modules/tables` (admin only). */
export interface DiningTable {
  id: string
  name: string
  /** Printed in the table QR as `{guest app}/t/{qrToken}`. */
  qrToken: string
  createdAt: string
}

export interface TableInput {
  name: string
}

export interface TableQrPdfOptions {
  columns: number
  rows: number
}

/** `ibb_shop_backend/src/modules/products` (admin only). */
export interface Product {
  id: string
  categoryId: string | null
  name: string
  /** VND, whole number */
  price: number
  imageUrl: string | null
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface ProductInput {
  name: string
  price: number
  /** `null` = uncategorized */
  categoryId: string | null
  /** `null` = no image */
  imageUrl: string | null
  isActive: boolean
}

/** `ibb_shop_backend/src/modules/dashboard` (all roles; `sales` is admin only). */
export interface DashboardQueue {
  pendingConfirmation: number
  confirmed: number
  /** Units still to deliver across confirmed orders. */
  unservedItems: number
}

export interface DashboardRecentOrder {
  id: string
  status: OrderStatus
  tableName: string | null
  total: number
  itemCount: number
  createdAt: string
}

export interface DashboardTopProduct {
  productId: string
  name: string
  quantity: number
  revenue: number
}

export interface DashboardSales {
  revenue: number
  paidOrders: number
  topProducts: DashboardTopProduct[]
}

export interface Dashboard {
  /** Start of the shop-local day the figures cover (ISO). */
  since: string
  queue: DashboardQueue
  recentOrders: DashboardRecentOrder[]
  /** `null` unless the user is an admin. */
  sales: DashboardSales | null
}

/** `ibb_shop_backend/src/modules/users` (admin only). */
export interface ManagedUser {
  id: string
  name: string
  email: string
  role: UserRole
  isActive: boolean
  /** VND per worked hour; `null` = not set (salary not estimated). */
  hourlyRate: number | null
  /** Still on a temporary password. */
  mustChangePassword: boolean
  createdAt: string
}

export interface CreateUserInput {
  name: string
  email: string
  role: UserRole
  /** Temporary password, 10-128 characters; the user changes it at first login. */
  password: string
}

export type UpdateUserInput = Partial<Pick<ManagedUser, 'name' | 'email' | 'role' | 'isActive' | 'hourlyRate'>>

export type FaceCheckStatus = 'pending' | 'passed' | 'failed'
/** `incomplete` = open longer than the max shift, i.e. a forgotten check-out. */
export type AttendanceStatus = 'open' | 'completed' | 'incomplete'
export type AttendancePhotoKind = 'check-in' | 'check-out'

/** `ibb_shop_backend/src/modules/attendance`. */
export interface AttendanceRecord {
  id: string
  userId: string
  /** Only filled on admin lists. */
  userName: string | null
  checkInAt: string
  checkOutAt: string | null
  /** Worked minutes; `null` until the session is completed. */
  minutes: number | null
  status: AttendanceStatus
  checkInFaceStatus: FaceCheckStatus
  checkOutFaceStatus: FaceCheckStatus
  hasCheckOutPhoto: boolean
  /** An admin corrected the times. */
  adjusted: boolean
}

export interface MonthTotals {
  /** Calendar days with at least one session. */
  days: number
  sessions: number
  /** Completed sessions only. */
  minutes: number
  /** Forgotten check-outs. */
  incomplete: number
}

export interface MyAttendance {
  timezone: string
  state: 'idle' | 'checked_in'
  open: { id: string; checkInAt: string } | null
  today: { minutes: number; sessions: number }
  month: MonthTotals & { month: string }
  recent: AttendanceRecord[]
}

export interface AttendanceSummaryRow extends MonthTotals {
  userId: string
  name: string
  email: string
  role: UserRole
  isActive: boolean
}

export interface AttendanceReport {
  month: string
  rows: AttendanceSummaryRow[]
}

export interface AdjustAttendanceInput {
  /** ISO timestamps */
  checkInAt?: string
  checkOutAt?: string
}

export interface StaffSchedule {
  id: string
  branchId: string
  assignedToUserId: string | null
  weekStartDate: string
  dayOfWeek: number
  startTime: string
  endTime: string
  shiftType: string | null
  position: string | null
  /** scheduled | proposed | rejected | cancelled | no-show */
  status: string
  proposedByUserId: string | null
  reviewedByUserId: string | null
  reviewedAt: string | null
  reviewNotes: string | null
  /** Set on list/get endpoints. */
  assignedToUser?: { id: string; name: string } | null
  /** Set on the admin proposal list only. */
  proposedByUser?: { id: string; name: string } | null
}

export interface ShiftInput {
  dayOfWeek: number
  startTime: string
  endTime: string
  shiftType?: string
  position?: string
}

export interface CreateStaffScheduleInput {
  weekStartDate: string
  shifts: ShiftInput[]
}

export interface UpdateStaffScheduleInput {
  startTime?: string
  endTime?: string
  shiftType?: string
  position?: string
  status?: string
  assignedToUserId?: string | null
}

export interface StaffShiftRegistration {
  id: string
  scheduleId: string
  staffUserId: string
  status: string
  adminNotes: string | null
  reviewedAt: string | null
  reviewedByUserId: string | null
}

export type StockItemKind = 'goods' | 'material'

export interface StockItem {
  id: string
  name: string
  kind: StockItemKind
  unit: string
  quantity: number
  lowStockThreshold: number
  /** `quantity <= lowStockThreshold` (never when the threshold is 0). */
  isLow: boolean
  /** VND per unit of the latest import. */
  lastUnitCost: number | null
  /** Days the stock stays good after the latest import; null = unknown. */
  shelfLifeDays: number | null
  isActive: boolean
}

export interface StockItemInput {
  name: string
  kind: StockItemKind
  unit: string
  lowStockThreshold: number
  /** `null` clears it. */
  shelfLifeDays: number | null
}

export interface StockItemUpdate extends Partial<StockItemInput> {
  isActive?: boolean
}

export interface StockMovement {
  id: string
  /** Positive adds stock, negative removes it. */
  change: number
  quantityAfter: number
  reason: 'import' | 'adjustment' | 'write_off'
  receiptCode: string | null
  note: string | null
  createdAt: string
  createdByName: string | null
}

export interface Supplier {
  id: string
  name: string
  phone: string | null
  note: string | null
}

export interface SupplierInput {
  name: string
  phone: string
  note: string
}

export interface ImportLine {
  stockItemId: string
  name: string
  unit: string
  quantity: number
  unitCost: number
  lineTotal: number
}

/** `pending` = staff draft waiting for an admin; only `confirmed` receipts changed stock. */
export type ImportStatus = 'pending' | 'confirmed' | 'rejected'

export interface ImportReceipt {
  id: string
  code: string
  importedAt: string
  supplier: { id: string; name: string } | null
  note: string | null
  totalCost: number
  createdByName: string | null
  createdByUserId: string | null
  status: ImportStatus
  /** Photo of the invoice/goods, fetched via `importImageUrl(id)`. */
  hasImage: boolean
  rejectReason: string | null
  lines: ImportLine[]
}

export type WriteOffCause = 'expired' | 'spoiled' | 'damaged' | 'other'

/** `pending` = staff proposal waiting for an admin; only `confirmed` write-offs removed stock. */
export type WriteOffStatus = 'pending' | 'confirmed' | 'rejected'

export interface WriteOff {
  id: string
  stockItem: { id: string; name: string; unit: string }
  quantity: number
  cause: WriteOffCause
  note: string | null
  status: WriteOffStatus
  /** `null` for staff: costs are admin-only. */
  unitCost: number | null
  totalCost: number | null
  writtenOffAt: string | null
  rejectReason: string | null
  createdByName: string | null
  createdByUserId: string | null
  createdAt: string
}

export interface WriteOffInput {
  stockItemId: string
  quantity: number
  cause: WriteOffCause
  note?: string
}

/** Stock on hand that is expired, near expiry or not moving (admin only). */
export interface AtRiskItem {
  id: string
  name: string
  kind: StockItemKind
  unit: string
  quantity: number
  lastUnitCost: number | null
  /** `quantity * lastUnitCost` at cost. */
  value: number
  shelfLifeDays: number | null
  lastImportedAt: string | null
  lastOutflowAt: string | null
  estimatedExpiryAt: string | null
  expired: boolean
  expiringSoon: boolean
  stale: boolean
  idleDays: number | null
}

/** Stock item as staff see it when drafting: no quantities or costs. */
export interface StockItemOption {
  id: string
  name: string
  kind: StockItemKind
  unit: string
}

export interface ImportDraftInput {
  supplierId?: string
  note?: string
  lines: { stockItemId: string; quantity: number; unitCost: number }[]
  image: Blob
}

export interface ImportInput {
  supplierId?: string
  importedAt?: string
  note?: string
  lines: { stockItemId: string; quantity: number; unitCost: number }[]
}

/** `ibb_shop_backend/src/modules/finance` (admin only). */
export type ExpenseCategory = 'rent' | 'electricity' | 'water' | 'internet' | 'gas' | 'maintenance' | 'marketing' | 'other'

export interface Expense {
  id: string
  category: ExpenseCategory
  amount: number
  /** `YYYY-MM-DD` */
  incurredOn: string
  note: string | null
  createdByName: string | null
  createdAt: string
}

export interface ExpenseInput {
  category: ExpenseCategory
  amount: number
  incurredOn: string
  note: string
}

export type InvestmentCategory = 'renovation' | 'equipment' | 'furniture' | 'technology' | 'deposit' | 'other'

export interface Investment {
  id: string
  name: string
  category: InvestmentCategory
  amount: number
  /** `YYYY-MM-DD` */
  investedOn: string
  note: string | null
  createdByName: string | null
  createdAt: string
}

export interface InvestmentInput {
  name: string
  category: InvestmentCategory
  amount: number
  investedOn: string
  note: string
}

/** Shop profit of `[from, to)` over the capital invested before `to`; profit is not split per item. */
export interface RoiSummary {
  from: string
  to: string
  totalInvested: number
  investedInRange: number
  profit: number
  /** `null` when nothing is invested. */
  roiPercent: number | null
  /** `null` when profit is not positive. */
  paybackMonths: number | null
  byCategory: { category: InvestmentCategory; amount: number }[]
  items: (Investment & { sharePercent: number })[]
}

/** Operating break-even and suggested KPI targets of `[from, to)`; `null` = cannot be computed. */
export interface BreakEven {
  from: string
  to: string
  days: number
  fixedCost: number
  variableCostRatio: number | null
  contributionMarginRatio: number | null
  avgOrderValue: number | null
  breakEvenRevenue: number | null
  breakEvenRevenuePerDay: number | null
  breakEvenOrdersPerDay: number | null
  revenue: number
  paidOrders: number
  profit: number
  breakEvenProgressPercent: number | null
  kpi: {
    targetProfit: number
    paybackTargetMonths: number
    totalInvested: number
    targetRevenue: number | null
    targetRevenuePerDay: number | null
    targetOrders: number | null
    targetOrdersPerDay: number | null
    maxImportCost: number | null
  }
}

export interface FinanceTotals {
  revenue: number
  paidOrders: number
  /** Cash spent on stock imports (not cost of goods sold). */
  importCost: number
  operatingCost: number
  /** Cost of confirmed write-offs; already inside `importCost`, not added to `totalCost`. */
  writeOffLoss: number
  /** Estimated: worked hours x hourly rate. */
  salaryCost: number
  totalCost: number
  profit: number
}

export interface FinanceSalaryLine {
  userId: string
  name: string
  hours: number
  hourlyRate: number | null
  amount: number
}

export interface FinanceDay {
  /** `YYYY-MM-DD` */
  date: string
  revenue: number
  importCost: number
  operatingCost: number
  writeOffLoss: number
  salaryCost: number
}

export interface FinanceSummary {
  from: string
  to: string
  totals: FinanceTotals
  revenueByMethod: { method: PaymentMethod | null; amount: number }[]
  expensesByCategory: { category: ExpenseCategory; amount: number }[]
  salary: FinanceSalaryLine[]
  /** Staff who worked in the range but have no hourly rate. */
  staffWithoutRate: number
  daily: FinanceDay[]
}

export interface Branch {
  id: string
  /** The shop name shown in the app and on receipts. */
  name: string
  address: string | null
  /** Guest layout of this deployment (`SHOP_TYPE` in the backend config); null = not configured. */
  shopType: string | null
}

export interface BranchInput {
  name: string
  /** Empty string clears the address. */
  address?: string
}
