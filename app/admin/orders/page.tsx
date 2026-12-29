'use client';

import { ShoppingCart } from 'lucide-react';
import { CrudTable } from '@/components/admin/crud-table';
import { useOrders } from '@/hooks/use-orders';

export default function OrdersPage() {
  const {
    orders,
    isLoading,
    columns,
    handleView,
  } = useOrders();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-pink-500/10 flex items-center justify-center text-pink-500 shadow-inner">
            <ShoppingCart className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white uppercase tracking-tight">Pesanan Toko</h1>
            <p className="text-slate-500 text-sm mt-0.5">Terima, proses, input resi pengiriman, dan kelola semua pesanan pelanggan toko Anda.</p>
          </div>
        </div>
      </div>

      <CrudTable
        data={orders}
        columns={columns}
        searchKey="orders"
        onView={handleView}
        hasActions={true}
        isLoading={isLoading}
      />
    </div>
  );
}
