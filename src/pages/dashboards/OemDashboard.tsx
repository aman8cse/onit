import React, { useState } from 'react';
import {
  Activity,
  Box,
  Cpu,
  FileSpreadsheet,
  MapPin,
  PlusCircle,
  ShieldCheck,
  Ticket,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DashboardShell, type DashboardNavItem } from '../../components/layout/DashboardShell';
import { StatusBadge } from '../../components/ui/Primitives';
import { useBootstrap, useCreateBooking } from '../../hooks/useOnitQueries';
import { useAuth } from '../../context/AuthContext';
import { OEM_TAT_DATA } from '../../data/seedData';

export function OemDashboard() {
  const { data: db } = useBootstrap();
  const createBooking = useCreateBooking();
  const { pushToast } = useAuth();
  const [tab, setTab] = useState('mis');

  const [warrantyType, setWarrantyType] = useState<'warranty' | 'non_warranty'>('warranty');
  const [customerName, setCustomerName] = useState('Vikram Mehta');
  const [pinCode, setPinCode] = useState('201301');
  const [productDetails, setProductDetails] = useState('Yale Luna Pro+ Smart Lock');
  const [serviceSlug, setServiceSlug] = useState('digital-lock');

  const oemTickets = (db?.bookings ?? []).filter((b) => b.source === 'oem' || b.warrantyType === 'warranty');

  const navItems: DashboardNavItem[] = [
    { id: 'mis', label: 'TAT & MIS Reports', icon: Activity },
    { id: 'tickets', label: 'Tickets & Warranty', icon: Ticket, badge: oemTickets.length },
    { id: 'generate', label: 'Generate Call Ticket', icon: PlusCircle },
    { id: 'products', label: 'Product Categories', icon: Cpu },
    { id: 'parts', label: 'Parts & Material Log', icon: Box },
    { id: 'coverage', label: 'PIN Coverage', icon: MapPin },
    { id: 'invoices', label: 'Invoices & Payouts', icon: FileSpreadsheet },
  ];

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    await createBooking.mutateAsync({
      source: 'oem',
      companyName: 'Yale India Pvt. Ltd.',
      customerName,
      mobile: '9811002233',
      pinCode,
      address: `OEM Service Dispatch, PIN ${pinCode}`,
      serviceSlug,
      serviceRequired: `${warrantyType === 'warranty' ? 'Warranty' : 'Non-Warranty'} Install / Repair`,
      productDetails,
      brandName: 'Yale',
      warrantyType,
      preferredDate: new Date().toISOString().slice(0, 10),
      preferredTime: '01:00 PM - 02:00 PM',
      estimatedAmount: warrantyType === 'warranty' ? 0 : 1299,
    });
    pushToast('OEM Ticket Generated', `Logged for ${customerName} (${warrantyType}).`, 'success');
    setTab('tickets');
  };

  return (
    <DashboardShell
      role="oem"
      portalTitle="OEM & Manufacturers"
      portalSubtitle="After-sales warranty calls, bulk dispatch, parts logs & TAT analytics."
      navItems={navItems}
      activeTab={tab}
      onTabChange={setTab}
      primaryAction={{ label: 'New OEM Call', onClick: () => setTab('generate') }}
    >
      {tab === 'mis' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Active Warranty Calls', value: oemTickets.filter((t) => t.warrantyType === 'warranty').length },
              { label: 'Avg Turnaround (TAT)', value: '2.4 hrs' },
              { label: 'First-Visit Resolution', value: '91.8%' },
              { label: 'Covered PIN Zones', value: db?.pinCodes.length ?? 0 },
            ].map((k) => (
              <div key={k.label} className="rounded-2xl border border-zinc-200 bg-white p-5">
                <p className="text-xs font-medium text-zinc-500">{k.label}</p>
                <p className="mt-1.5 text-2xl font-extrabold text-[#0A0A0A]">{k.value}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-[#0A0A0A]">TAT Performance vs 4h SLA Target</h3>
                <p className="text-xs text-zinc-500">Lower hours = faster field resolution</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700">
                <ShieldCheck className="w-3 h-3" /> Beating SLA
              </span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={OEM_TAT_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" vertical={false} />
                  <XAxis dataKey="week" tick={{ fontSize: 12, fill: '#71717A' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 5]} tick={{ fontSize: 12, fill: '#71717A' }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="avgHours" name="Avg TAT (hrs)" stroke="#0D9488" strokeWidth={3} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="target" name="SLA Target (hrs)" stroke="#0A0A0A" strokeDasharray="5 5" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {tab === 'tickets' && (
        <div className="rounded-2xl border border-zinc-200 bg-white overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-zinc-50 text-[11px] uppercase tracking-wider text-zinc-500 border-b border-zinc-200">
              <tr>
                <th className="px-4 py-3">Ticket ID</th>
                <th className="px-4 py-3">End Customer</th>
                <th className="px-4 py-3">Product / Brand</th>
                <th className="px-4 py-3">Call Type</th>
                <th className="px-4 py-3">Technician</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {oemTickets.map((t) => (
                <tr key={t.id}>
                  <td className="px-4 py-3 font-mono text-xs font-bold text-teal-700">{t.ticketId}</td>
                  <td className="px-4 py-3 font-medium text-[#0A0A0A]">{t.customerName}</td>
                  <td className="px-4 py-3 text-zinc-600">{t.productDetails || t.serviceName}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-zinc-700">
                      {t.warrantyType || 'warranty'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-700">{t.technicianName || 'Assigning'}</td>
                  <td className="px-4 py-3"><StatusBadge status={t.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'generate' && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 max-w-2xl">
          <h3 className="text-base font-bold text-[#0A0A0A] mb-4">Generate OEM Installation / Service Ticket</h3>
          <form onSubmit={handleGenerate} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1.5">Customer Name</label>
                <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1.5">PIN Code</label>
                <input value={pinCode} onChange={(e) => setPinCode(e.target.value)} className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 font-mono text-sm" />
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1.5">Product Category</label>
                <select value={serviceSlug} onChange={(e) => setServiceSlug(e.target.value)} className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm">
                  {(db?.services ?? []).filter((s) => s.requiresProductDetails).map((s) => (
                    <option key={s.id} value={s.slug}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1.5">Warranty Type</label>
                <select
                  value={warrantyType}
                  onChange={(e) => setWarrantyType(e.target.value as 'warranty' | 'non_warranty')}
                  className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm"
                >
                  <option value="warranty">Under Warranty</option>
                  <option value="non_warranty">Non-Warranty (Paid)</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-zinc-700 block mb-1.5">Model / Product Details</label>
              <input value={productDetails} onChange={(e) => setProductDetails(e.target.value)} className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
            </div>
            <button type="submit" className="rounded-xl bg-teal-600 hover:bg-teal-700 px-5 py-2.5 text-sm font-bold text-white transition">
              Generate Service Ticket
            </button>
          </form>
        </div>
      )}

      {tab === 'products' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(db?.services ?? []).filter((s) => s.requiresProductDetails).map((s) => (
            <div key={s.id} className="rounded-2xl border border-zinc-200 bg-white p-5">
              <h4 className="text-sm font-bold text-[#0A0A0A]">{s.name}</h4>
              <p className="text-xs text-zinc-500 mt-1">Supported OEM Brands:</p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {s.popularBrands.map((b) => (
                  <span key={b} className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-700">
                    {b}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'parts' && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-3">
          <h3 className="text-sm font-bold text-[#0A0A0A]">Parts & Material Consumption</h3>
          {(db?.bookings ?? [])
            .filter((b) => b.partsUsed)
            .map((b) => (
              <div key={b.id} className="rounded-xl bg-zinc-50 border border-zinc-200 p-4 flex items-center justify-between">
                <div>
                  <p className="font-mono text-xs font-bold text-teal-700">{b.ticketId}</p>
                  <p className="text-sm font-semibold text-[#0A0A0A]">{b.partsUsed}</p>
                  <p className="text-xs text-zinc-500">{b.serviceName} · Tech: {b.technicianName}</p>
                </div>
                <StatusBadge status={b.status} />
              </div>
            ))}
        </div>
      )}

      {tab === 'coverage' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(db?.pinCodes ?? []).map((p) => (
            <div key={p.pinCode} className="rounded-2xl border border-zinc-200 bg-white p-4">
              <p className="font-mono text-base font-bold text-[#0A0A0A]">{p.pinCode}</p>
              <p className="text-xs text-zinc-500">{p.locality}, {p.city}, {p.state}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'invoices' && (
        <div className="space-y-3">
          {(db?.invoices ?? []).filter((i) => i.partyType === 'oem').map((inv) => (
            <div key={inv.id} className="rounded-2xl border border-zinc-200 bg-white p-5 flex items-center justify-between">
              <div>
                <p className="font-mono text-xs font-bold">{inv.invoiceNo}</p>
                <p className="text-sm font-bold text-[#0A0A0A]">{inv.partyName}</p>
                <p className="text-xs text-zinc-500">{inv.ticketCount} calls · {inv.date}</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-extrabold text-[#0A0A0A]">₹{inv.amount.toLocaleString()}</p>
                <StatusBadge status={inv.status} />
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
