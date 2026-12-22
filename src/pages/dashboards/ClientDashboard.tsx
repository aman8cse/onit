import React, { useState } from 'react';
import {
  BarChart3,
  Building2,
  FileText,
  Layers,
  MapPin,
  MessageSquareWarning,
  Ticket,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DashboardShell, type DashboardNavItem } from '../../components/layout/DashboardShell';
import { StatusBadge } from '../../components/ui/Primitives';
import { useBootstrap, useCreateBooking } from '../../hooks/useOnitQueries';
import { useAuth } from '../../context/AuthContext';
import { REVENUE_CHART_DATA } from '../../data/seedData';

export function ClientDashboard() {
  const { data: db } = useBootstrap();
  const createBooking = useCreateBooking();
  const { pushToast } = useAuth();
  const [tab, setTab] = useState('overview');

  const [siteName, setSiteName] = useState('Aditya Mall Flagship');
  const [serviceSlug, setServiceSlug] = useState('cctv');
  const [qty, setQty] = useState(2);
  const [notes, setNotes] = useState('Quarterly preventive health check & lens cleaning.');

  const navItems: DashboardNavItem[] = [
    { id: 'overview', label: 'Business Overview', icon: BarChart3 },
    { id: 'bulk', label: 'Bulk Service Request', icon: Layers },
    { id: 'sites', label: 'Sites & Locations', icon: Building2, badge: db?.corporateSites.length ?? 0 },
    { id: 'tickets', label: 'Order & Ticket History', icon: Ticket },
    { id: 'coverage', label: 'PIN Code Coverage', icon: MapPin },
    { id: 'invoices', label: 'Invoices & Payments', icon: FileText },
    { id: 'complaints', label: 'Complaints', icon: MessageSquareWarning },
  ];

  const handleBulkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const site = db?.corporateSites.find((s) => s.siteName === siteName);
    await createBooking.mutateAsync({
      source: 'client',
      companyName: 'Skyline Retail Ventures',
      siteName,
      customerName: 'Skyline Retail Ventures',
      mobile: '9820011223',
      pinCode: site?.pinCode ?? '201014',
      address: site?.address ?? 'Indirapuram, Ghaziabad',
      serviceSlug,
      serviceRequired: `Bulk Request (${qty} units/points)`,
      problemDescription: notes,
      preferredDate: new Date().toISOString().slice(0, 10),
      preferredTime: '11:00 AM - 12:00 PM',
      estimatedAmount: qty * 699,
      warrantyType: 'amc',
    });
    pushToast('Bulk Ticket Created', `${qty} units queued for ${siteName}.`, 'success');
    setTab('tickets');
  };

  return (
    <DashboardShell
      role="client"
      portalTitle="Corporate / B2B Client"
      portalSubtitle="Multi-site service operations, bulk tickets, invoices & SLA analytics."
      navItems={navItems}
      activeTab={tab}
      onTabChange={setTab}
      primaryAction={{ label: 'Bulk Booking', onClick: () => setTab('bulk') }}
    >
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Active Corporate Sites', value: db?.corporateSites.length ?? 0 },
              { label: 'Open B2B Tickets', value: (db?.bookings ?? []).filter((b) => b.source === 'client').length },
              { label: 'AMC SLA Compliance', value: '97.4%' },
              { label: 'Monthly Spend', value: '₹48,500' },
            ].map((k) => (
              <div key={k.label} className="rounded-2xl border border-zinc-200 bg-white p-5">
                <p className="text-xs font-medium text-zinc-500">{k.label}</p>
                <p className="mt-1.5 text-2xl font-extrabold text-[#0A0A0A]">{k.value}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-6">
            <h3 className="text-sm font-bold text-[#0A0A0A] mb-4">Monthly B2B Service Volume</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={REVENUE_CHART_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#71717A' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#71717A' }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="b2b" name="Corporate Tickets" fill="#0D9488" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {tab === 'bulk' && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 max-w-2xl">
          <h3 className="text-base font-bold text-[#0A0A0A]">Create Bulk Service Request</h3>
          <p className="text-xs text-zinc-500 mb-5">Raise multi-unit requests tied to any corporate site & PIN code.</p>
          <form onSubmit={handleBulkSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1.5">Select Site</label>
                <select
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm"
                >
                  {(db?.corporateSites ?? []).map((s) => (
                    <option key={s.id} value={s.siteName}>
                      {s.siteName} ({s.pinCode})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-zinc-700 block mb-1.5">Service Category</label>
                <select
                  value={serviceSlug}
                  onChange={(e) => setServiceSlug(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm"
                >
                  {(db?.services ?? []).map((s) => (
                    <option key={s.id} value={s.slug}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-zinc-700 block mb-1.5">Unit / Asset Quantity</label>
              <input
                type="number"
                min={1}
                max={100}
                value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
                className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              className="rounded-xl bg-teal-600 hover:bg-teal-700 px-5 py-2.5 text-sm font-bold text-white transition"
            >
              Dispatch Bulk Ticket
            </button>
          </form>
        </div>
      )}

      {tab === 'sites' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(db?.corporateSites ?? []).map((site) => (
            <div key={site.id} className="rounded-2xl border border-zinc-200 bg-white p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="text-sm font-bold text-[#0A0A0A]">{site.siteName}</h4>
                  <p className="text-xs text-zinc-500 mt-0.5">{site.address}</p>
                </div>
                <span className="font-mono text-xs font-semibold bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full">
                  {site.pinCode}
                </span>
              </div>
              <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-600">
                <span>Contact: {site.contactPerson}</span>
                <span className="font-bold text-[#0A0A0A]">{site.activeTickets} Active</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'tickets' && (
        <div className="rounded-2xl border border-zinc-200 bg-white overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-zinc-50 text-[11px] uppercase tracking-wider text-zinc-500 border-b border-zinc-200">
              <tr>
                <th className="px-4 py-3">Ticket ID</th>
                <th className="px-4 py-3">Site / Customer</th>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">PIN</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {(db?.bookings ?? []).map((b) => (
                <tr key={b.id} className="hover:bg-zinc-50/70">
                  <td className="px-4 py-3 font-mono text-xs font-bold text-teal-700">{b.ticketId}</td>
                  <td className="px-4 py-3 font-medium text-[#0A0A0A]">{b.siteName || b.customerName}</td>
                  <td className="px-4 py-3 text-zinc-600">{b.serviceName}</td>
                  <td className="px-4 py-3 font-mono text-xs text-zinc-500">{b.pinCode}</td>
                  <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                  <td className="px-4 py-3 text-right font-semibold">₹{b.estimatedAmount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'coverage' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(db?.pinCodes ?? []).map((p) => (
            <div key={p.pinCode} className="rounded-2xl border border-zinc-200 bg-white p-4 flex items-center justify-between">
              <div>
                <p className="font-mono text-base font-bold text-[#0A0A0A]">{p.pinCode}</p>
                <p className="text-xs text-zinc-500">{p.locality}, {p.city}</p>
              </div>
              <StatusBadge status="available" />
            </div>
          ))}
        </div>
      )}

      {tab === 'invoices' && (
        <div className="rounded-2xl border border-zinc-200 bg-white overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-zinc-50 text-[11px] uppercase tracking-wider text-zinc-500 border-b border-zinc-200">
              <tr>
                <th className="px-4 py-3">Invoice</th>
                <th className="px-4 py-3">Account</th>
                <th className="px-4 py-3">Tickets</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {(db?.invoices ?? []).map((inv) => (
                <tr key={inv.id}>
                  <td className="px-4 py-3 font-mono text-xs font-bold">{inv.invoiceNo}</td>
                  <td className="px-4 py-3">{inv.partyName}</td>
                  <td className="px-4 py-3">{inv.ticketCount}</td>
                  <td className="px-4 py-3 text-zinc-500">{inv.date}</td>
                  <td className="px-4 py-3"><StatusBadge status={inv.status} /></td>
                  <td className="px-4 py-3 text-right font-bold">₹{inv.amount.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'complaints' && (
        <div className="space-y-3">
          {(db?.complaints ?? []).map((c) => (
            <div key={c.id} className="rounded-2xl border border-zinc-200 bg-white p-5 flex items-center justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-bold text-teal-700">{c.ticketId}</p>
                <p className="text-sm font-semibold text-[#0A0A0A] mt-0.5">{c.subject}</p>
                <p className="text-xs text-zinc-500 mt-0.5">Raised by {c.raisedBy} · {c.createdAt}</p>
              </div>
              <StatusBadge status={c.status} />
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
