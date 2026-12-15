import { lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router';
import { ZapKartProvider } from '@/zapkart';
import { AppFrame } from '@admin/components/AppFrame';
import { Screen } from '@admin/components/Screen';
import { NotFound } from '@admin/components/States';
import { Login, Profile, Settings } from '@admin/pages/Account';
import Home from '@admin/pages/Home';
import Inventory from '@admin/pages/Inventory';
import { ActivityLog, Reports } from '@admin/pages/Insights';
import Orders, { OrderDetail } from '@admin/pages/Orders';
import { Customers, Staff } from '@admin/pages/People';
import Products, { Categories, ProductEdit } from '@admin/pages/Products';
import Roles, { RoleEdit } from '@admin/pages/Roles';
import Stores, { StoreDetail, StoreNew } from '@admin/pages/Stores';
import { AdminDataProvider, useAdmin } from '@admin/state/AdminData';
import { AuthProvider, SessionProvider, useAuth } from '@admin/state/Session';

const Components = lazy(() => import('@admin/pages/Components'));

/** One app for everyone. Who is logged in decides what it shows. */
function Pages() {
  const { staff, roles } = useAdmin();
  const { userId } = useAuth();
  const user = staff.find((s) => s.id === userId && s.status === 'active');
  const role = roles.find((r) => r.id === user?.roleId);
  if (!user || !role) return <Login />;
  return (
    <SessionProvider user={user} role={role}>
      <Routes>
        <Route element={<AppFrame />}>
          <Route index element={<Home />} />
          <Route path="orders" element={<Orders />} />
          <Route path="orders/:id" element={<OrderDetail />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="stores" element={<Stores />} />
          <Route path="stores/new" element={<StoreNew />} />
          <Route path="stores/:id" element={<StoreDetail />} />
          <Route path="products" element={<Products />} />
          <Route path="products/new" element={<ProductEdit />} />
          <Route path="products/:id" element={<ProductEdit />} />
          <Route path="categories" element={<Categories />} />
          <Route path="customers" element={<Customers />} />
          <Route path="staff" element={<Staff />} />
          <Route path="roles" element={<Roles />} />
          <Route path="roles/new" element={<RoleEdit />} />
          <Route path="roles/:id" element={<RoleEdit />} />
          <Route path="reports" element={<Reports />} />
          <Route path="activity" element={<ActivityLog />} />
          <Route path="settings" element={<Settings />} />
          <Route path="profile" element={<Profile />} />
          <Route path="*" element={<Screen title="Page not found"><NotFound /></Screen>} />
        </Route>
      </Routes>
    </SessionProvider>
  );
}

export default function App() {
  return (
    <ZapKartProvider defaultTheme="light">
      <AdminDataProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/components" element={<Components />} />
              <Route path="*" element={<Pages />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </AdminDataProvider>
    </ZapKartProvider>
  );
}
