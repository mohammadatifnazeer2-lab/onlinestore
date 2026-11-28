'use client';
import { PageLoader } from '@/components/ui';
import { useFetch } from '@/lib/client';
import { formatDate, formatPrice } from '@/lib/utils';

export default function AdminCustomers() {
  const { data, loading } = useFetch<{ items: any[] }>('/api/admin/customers');
  if (loading) return <PageLoader />;
  return (
    <div>
      <h2 className="mb-5 text-xl font-bold">Customers</h2>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[680px]">
          <thead className="border-b border-line bg-slate-50"><tr><th className="th">Name</th><th className="th">Email</th><th className="th">Phone</th><th className="th">Joined</th><th className="th">Orders</th><th className="th">Spent</th></tr></thead>
          <tbody className="divide-y divide-line">
            {data?.items.map((u) => (
              <tr key={u.id}>
                <td className="td font-medium text-brand-950">{u.name} {u.role === 'admin' && <span className="badge ml-1 bg-brand-100 text-brand-800">Admin</span>}</td>
                <td className="td text-slate-500">{u.email}</td>
                <td className="td text-slate-500">{u.phone || '-'}</td>
                <td className="td text-slate-500">{formatDate(u.created_at)}</td>
                <td className="td">{u.orders}</td>
                <td className="td font-semibold">{formatPrice(u.spent)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
