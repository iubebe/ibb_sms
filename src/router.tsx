import { createBrowserRouter } from 'react-router'
import { ChangePasswordPage } from '@/features/auth/change-password-page'
import { LoginPage } from '@/features/auth/login-page'
import {
  GuestOnlyRoute,
  PasswordChangeRoute,
  ProtectedRoute,
  RoleRoute,
  SetupRoute,
} from '@/features/auth/route-guards'
import { CheckInPage } from '@/features/check-in/check-in-page'
import { CustomersPage } from '@/features/customers/customers-page'
import { DashboardPage } from '@/features/dashboard/dashboard-page'
import { PageNotFound } from '@/features/errors/page-not-found'
import { BackdatedOrdersPage } from '@/features/orders/backdated-orders-page'
import { CreateOrderPage } from '@/features/orders/create-order-page'
import { FinancePage } from '@/features/finance/finance-page'
import { ImportDraftsPage } from '@/features/stock/import-drafts-page'
import { OrderHistoryPage } from '@/features/orders/order-history-page'
import { OrdersPage } from '@/features/orders/orders-page'
import { WifiPage } from '@/features/wifi/wifi-page'
import { PaymentQrPage } from '@/features/payment-qr/payment-qr-page'
import { ProductsPage } from '@/features/products/products-page'
import { SetupPage } from '@/features/setup/setup-page'
import { ShopPage } from '@/features/shop/shop-page'
import { WriteOffsPage } from '@/features/stock/write-offs-page'
import { StockPage } from '@/features/stock/stock-page'
import { StaffPage } from '@/features/staff/staff-page'
import { TablesPage } from '@/features/tables/tables-page'
import { StaffRegistrationPage } from '@/features/staff-schedules/staff-registration-page'

export const router = createBrowserRouter([
  {
    element: <GuestOnlyRoute />,
    children: [{ path: '/login', element: <LoginPage /> }],
  },
  {
    element: <PasswordChangeRoute />,
    children: [{ path: '/change-password', element: <ChangePasswordPage /> }],
  },
  {
    element: <SetupRoute />,
    children: [{ path: '/setup', element: <SetupPage /> }],
  },
  {
    element: <ProtectedRoute />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'orders', element: <OrdersPage /> },
      {
        element: <RoleRoute roles={['admin', 'staff']} />,
        children: [
          { path: 'orders/create', element: <CreateOrderPage /> },
          { path: 'orders/history', element: <OrderHistoryPage /> },
        ],
      },
      {
        element: <RoleRoute roles={['admin']} />,
        children: [
          { path: 'products', element: <ProductsPage /> },
          { path: 'orders/backdated', element: <BackdatedOrdersPage /> },
          { path: 'payment-qr', element: <PaymentQrPage /> },
          { path: 'wifi', element: <WifiPage /> },
          { path: 'staff', element: <StaffPage /> },
          { path: 'stock', element: <StockPage /> },
          { path: 'finance', element: <FinancePage /> },
          { path: 'tables', element: <TablesPage /> },
          { path: 'customers', element: <CustomersPage /> },
          { path: 'shop', element: <ShopPage /> },
        ],
      },
      {
        element: <RoleRoute roles={['staff']} />,
        children: [
          { path: 'schedules/register', element: <StaffRegistrationPage /> },
          { path: 'stock/drafts', element: <ImportDraftsPage /> },
          { path: 'stock/write-offs', element: <WriteOffsPage /> },
        ],
      },
      {
        element: <RoleRoute roles={['staff', 'cashier']} />,
        children: [{ path: 'check-in', element: <CheckInPage /> }],
      },
    ],
  },
  { path: '*', element: <PageNotFound /> },
])
