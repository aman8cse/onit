import React, { useState } from 'react';
import {
  BarChart3,
  Bell,
  Bot,
  Building2,
  Check,
  Cpu,
  Globe,
  MapPin,
  Plus,
  Star,
  Ticket,
  Trash2,
  Users,
  Video,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DashboardShell, type DashboardNavItem } from '../../components/layout/DashboardShell';
import { RatingStars, StatusBadge } from '../../components/ui/Primitives';
import {
  useAddPinCode,
  useBootstrap,
  useCreateService,
  useCreateVlog,
  useDeletePinCode,
  useDeleteService,
  useDeleteVlog,
  useModerateReview,
  useUpdateBooking,
  useUpdateChannels,
  useUpdateCms,
} from '../../hooks/useOnitQueries';
import { useAuth } from '../../context/AuthContext';
import { CATEGORY_VOLUME_DATA, REVENUE_CHART_DATA } from '../../data/seedData';

const PIE_COLORS = ['#0D9488', '#0891B2', '#0A0A0A', '#14B8A6', '#52525B', '#CBD5E1'];

export function AdminDashboard() {
  const { data: db } = useBootstrap();
  const updateBooking = useUpdateBooking();
  const createService = useCreateService();
  const deleteService = useDeleteService();
  const addPin = useAddPinCode();
  const deletePin = useDeletePinCode();
  const moderateReview = useModerateReview();
  const createVlog = useCreateVlog();
  const deleteVlog = useDeleteVlog();
  const updateCms = useUpdateCms();
  const updateChannels = useUpdateChannels();
  const { pushToast } = useAuth();

  const [tab, setTab] = useState('dashboard');

  // Forms state
  const [newServiceName, setNewServiceName] = useState('');
  const [newServicePrice, setNewServicePrice] = useState('399');
  const [newPin, setNewPin] = useState('');
  const [newLocality, setNewLocality] = useState('');
  const [newCity, setNewCity] = useState('Ghaziabad');

  const [vlogTitle, setVlogTitle] = useState('');
  const [vlogDesc, setVlogDesc] = useState('');
  const [vlogCategory, setVlogCategory] = useState<'Service Tips' | 'Technician Stories' | 'Safety' | 'ONIT Updates'>('Service Tips');
  const [vlogYoutubeId, setVlogYoutubeId] = useState('dQw4w9WgXcQ');

  const [heroTagline, setHeroTagline] = useState(db?.cmsConfig.heroTagline ?? 'Ab har kaam bahut asaan.');
  const [bannerText, setBannerText] = useState(db?.cmsConfig.bannerText ?? '');

  const pendingReviewsCount = (db?.reviews ?? []).filter((r) => r.status === 'pending').length;

  const navItems: DashboardNavItem[] = [
    { id: 'dashboard', label: 'Overview & Reports', icon: BarChart3 },
    { id: 'bookings', label: 'Bookings', icon: Ticket, badge: db?.bookings.length ?? 0 },
    { id: 'services', label: 'Services CRUD', icon: Wrench },
    { id: 'pincodes', label: 'PIN Codes', icon: MapPin },
    { id: 'ratings', label: 'Ratings Approval', icon: Star, badge: pendingReviewsCount || undefined },
    { id: 'vlogs', label: 'Vlogs Manager', icon: Video },
    { id: 'partners', label: 'Users & Partners', icon: Users },
    { id: 'payments', label: 'Payments & Invoices', icon: Wallet },
    { id: 'chatbot', label: 'Chatbot KB', icon: Bot },
    { id: 'notifications', label: 'Alert Channels', icon: Bell },
    { id: 'cms', label: 'Website CMS', icon: Globe },
  ];

  const handleAssignTech = async (bookingId: string, technicianId: string) => {
    await updateBooking.mutateAsync({
      id: bookingId,
      payload: { technicianId, status: 'assigned' },
    });
    pushToast('Technician Assigned', 'Customer & Partner dashboards updated.', 'success');
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newServiceName.trim()) return;
    await createService.mutateAsync({
      name: newServiceName.trim(),
      startingPrice: Number(newServicePrice) || 299,
      shortDesc: `Verified ${newServiceName.trim()} technicians at your doorstep.`,
    });
    setNewServiceName('');
    pushToast('Service Added', 'Live on the public homepage now!', 'success');
  };

  const handleAddPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(newPin.trim()) || !newLocality.trim()) return;
    await addPin.mutateAsync({
      pinCode: newPin.trim(),
      locality: newLocality.trim(),
      city: newCity.trim(),
    });
    setNewPin('');
    setNewLocality('');
    pushToast('PIN Code Added', `${newPin} enabled for service coverage.`, 'success');
  };

  const handleAddVlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vlogTitle.trim()) return;
    await createVlog.mutateAsync({
      title: vlogTitle.trim(),
      description: vlogDesc.trim() || 'Featured ONIT video guide.',
      category: vlogCategory,
      youtubeId: vlogYoutubeId.trim() || 'dQw4w9WgXcQ',
    });
    setVlogTitle('');
    setVlogDesc('');
    pushToast('Vlog Published', 'Now visible in the homepage ONIT Vlogs section.', 'success');
  };

  const handleSaveCms = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateCms.mutateAsync({ heroTagline, bannerText });
    pushToast('CMS Updated', 'Homepage tagline & announcement banner synced live!', 'success');
  };

  return (
    <DashboardShell
      role="admin"
      portalTitle="Super Admin Console"
      portalSubtitle="Centralized control for bookings, services, PIN codes, reviews, vlogs & CMS."
      navItems={navItems}
      activeTab={tab}
      onTabChange={setTab}
    >
      {tab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Bookings', value: db?.bookings.length ?? 0, sub: '+18.4% vs last mo' },
              { label: 'Monthly Revenue', value: '₹3.86L', sub: 'B2C + B2B + OEM' },
              { label: 'Active Jobs', value: (db?.bookings ?? []).filter((b) => ['assigned', 'accepted', 'in_progress'].includes(b.status)).length, sub: 'Live in field' },
              { label: 'Verified Partners', value: db?.technicians.length ?? 0, sub: `${db?.pinCodes.length ?? 0} PIN zones` },
            ].map((k) => (
              <div key={k.label} className="rounded-2xl border border-zinc-200 bg-white p-5">
                <p className="text-xs font-medium text-zinc-500">{k.label}</p>
                <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#0A0A0A]">{k.value}</p>
                <p className="text-[11px] font-medium text-teal-700 mt-1">{k.sub}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 rounded-2xl border border-zinc-200 bg-white p-6">
              <h3 className="text-sm font-bold text-[#0A0A0A] mb-4">Platform Revenue Growth (INR)</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={REVENUE_CHART_DATA}>
                    <defs>
                      <linearGradient id="tealGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0D9488" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#0D9488" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4E4E7" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#71717A' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 12, fill: '#71717A' }} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Area type="monotone" dataKey="revenue" stroke="#0D9488" strokeWidth={2.5} fill="url(#tealGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-6">
              <h3 className="text-sm font-bold text-[#0A0A0A] mb-4">Volume by Category</h3>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={CATEGORY_VOLUME_DATA} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={2}>
                      {CATEGORY_VOLUME_DATA.map((entry, idx) => (
                        <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-1.5 mt-2 text-[11px] text-zinc-600">
                {CATEGORY_VOLUME_DATA.map((d, i) => (
                  <div key={d.name} className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full" style={{ background: PIE_COLORS[i] }} />
                    {d.name}: {d.value}%
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'bookings' && (
        <div className="rounded-2xl border border-zinc-200 bg-white overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-zinc-50 text-[11px] uppercase tracking-wider text-zinc-500 border-b border-zinc-200">
              <tr>
                <th className="px-4 py-3">Ticket</th>
                <th className="px-4 py-3">Customer / Source</th>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Assign Technician</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {(db?.bookings ?? []).map((b) => (
                <tr key={b.id}>
                  <td className="px-4 py-3 font-mono text-xs font-bold text-teal-700">{b.ticketId}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#0A0A0A]">{b.customerName}</p>
                    <p className="text-[11px] text-zinc-500 uppercase">{b.source} · PIN {b.pinCode}</p>
                  </td>
                  <td className="px-4 py-3 text-zinc-700">{b.serviceName}</td>
                  <td className="px-4 py-3">
                    <select
                      value={b.technicianId ?? ''}
                      onChange={(e) => handleAssignTech(b.id, e.target.value)}
                      className="rounded-lg border border-zinc-200 px-2 py-1 text-xs"
                    >
                      <option value="">Unassigned</option>
                      {(db?.technicians ?? []).map((t) => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                  <td className="px-4 py-3 text-right">
                    {b.status !== 'cancelled' && b.status !== 'completed' && (
                      <button
                        onClick={() => updateBooking.mutate({ id: b.id, payload: { status: 'cancelled' } })}
                        className="text-xs font-semibold text-rose-600 hover:underline"
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'services' && (
        <div className="space-y-5">
          <form onSubmit={handleAddService} className="rounded-2xl border border-zinc-200 bg-white p-5 flex flex-col sm:flex-row gap-3">
            <input
              value={newServiceName}
              onChange={(e) => setNewServiceName(e.target.value)}
              placeholder="New service category (e.g. Solar Panels)"
              className="flex-1 rounded-xl border border-zinc-200 px-3.5 py-2 text-sm"
            />
            <input
              type="number"
              value={newServicePrice}
              onChange={(e) => setNewServicePrice(e.target.value)}
              placeholder="Start ₹"
              className="w-32 rounded-xl border border-zinc-200 px-3.5 py-2 text-sm"
            />
            <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 px-4 py-2 text-xs font-bold text-white">
              <Plus className="w-3.5 h-3.5" /> Add Service
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(db?.services ?? []).map((s) => (
              <div key={s.id} className="rounded-2xl border border-zinc-200 bg-white p-4 flex items-start justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-[#0A0A0A]">{s.name}</h4>
                  <p className="text-xs text-zinc-500 mt-0.5">₹{s.startingPrice} · SLA {s.avgSlaMinutes}m</p>
                </div>
                <button
                  onClick={() => {
                    deleteService.mutate(s.id);
                    pushToast('Service Removed', s.name);
                  }}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'pincodes' && (
        <div className="space-y-5">
          <form onSubmit={handleAddPin} className="rounded-2xl border border-zinc-200 bg-white p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input value={newPin} maxLength={6} onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))} placeholder="6-digit PIN" className="rounded-xl border border-zinc-200 px-3.5 py-2 font-mono text-sm" />
            <input value={newLocality} onChange={(e) => setNewLocality(e.target.value)} placeholder="Locality" className="rounded-xl border border-zinc-200 px-3.5 py-2 text-sm" />
            <input value={newCity} onChange={(e) => setNewCity(e.target.value)} placeholder="City" className="rounded-xl border border-zinc-200 px-3.5 py-2 text-sm" />
            <button type="submit" className="rounded-xl bg-[#0A0A0A] hover:bg-teal-700 px-4 py-2 text-xs font-bold text-white transition">Add PIN Zone</button>
          </form>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(db?.pinCodes ?? []).map((p) => (
              <div key={p.pinCode} className="rounded-2xl border border-zinc-200 bg-white p-4 flex items-center justify-between">
                <div>
                  <p className="font-mono text-base font-bold">{p.pinCode}</p>
                  <p className="text-xs text-zinc-500">{p.locality}, {p.city}</p>
                </div>
                <button onClick={() => deletePin.mutate(p.pinCode)} className="p-1.5 text-zinc-400 hover:text-rose-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'ratings' && (
        <div className="space-y-3">
          {(db?.reviews ?? []).map((r) => (
            <div key={r.id} className="rounded-2xl border border-zinc-200 bg-white p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <RatingStars rating={r.rating} />
                  <StatusBadge status={r.status} />
                  <span className="text-xs text-zinc-500">{r.serviceName}</span>
                </div>
                <p className="text-sm text-zinc-800">“{r.message}”</p>
                <p className="text-xs text-zinc-400 mt-1">{r.customerName} · {r.date}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => {
                    moderateReview.mutate({ id: r.id, status: 'approved' });
                    pushToast('Review Approved', 'Now live on the public homepage.', 'success');
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  <Check className="w-3.5 h-3.5" /> Approve
                </button>
                <button
                  onClick={() => {
                    moderateReview.mutate({ id: r.id, status: 'rejected' });
                    pushToast('Review Rejected', 'Hidden from homepage.');
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-600 hover:bg-rose-50 hover:text-rose-600"
                >
                  <X className="w-3.5 h-3.5" /> Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'vlogs' && (
        <div className="space-y-5">
          <form onSubmit={handleAddVlog} className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#0A0A0A]">Publish YouTube Vlog to Homepage</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input value={vlogTitle} onChange={(e) => setVlogTitle(e.target.value)} placeholder="Video title" className="rounded-xl border border-zinc-200 px-3.5 py-2 text-sm" />
              <select value={vlogCategory} onChange={(e) => setVlogCategory(e.target.value as typeof vlogCategory)} className="rounded-xl border border-zinc-200 px-3.5 py-2 text-sm">
                <option value="Service Tips">Service Tips</option>
                <option value="Technician Stories">Technician Stories</option>
                <option value="Safety">Safety</option>
                <option value="ONIT Updates">ONIT Updates</option>
              </select>
              <input value={vlogYoutubeId} onChange={(e) => setVlogYoutubeId(e.target.value)} placeholder="YouTube Video ID" className="rounded-xl border border-zinc-200 px-3.5 py-2 font-mono text-sm" />
            </div>
            <div className="flex gap-3">
              <input value={vlogDesc} onChange={(e) => setVlogDesc(e.target.value)} placeholder="Short description..." className="flex-1 rounded-xl border border-zinc-200 px-3.5 py-2 text-sm" />
              <button type="submit" className="rounded-xl bg-teal-600 hover:bg-teal-700 px-5 py-2 text-xs font-bold text-white">Publish Vlog</button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(db?.vlogs ?? []).map((v) => (
              <div key={v.id} className="rounded-2xl border border-zinc-200 bg-white p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase text-teal-700">{v.category}</span>
                  <h4 className="text-sm font-bold truncate">{v.title}</h4>
                  <p className="text-xs text-zinc-400 font-mono">YT: {v.youtubeId}</p>
                </div>
                <button onClick={() => deleteVlog.mutate(v.id)} className="p-2 text-zinc-400 hover:text-rose-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'partners' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { icon: Users, title: 'Customers', count: '1,240+', desc: 'Registered B2C households across NCR.' },
            { icon: Building2, title: 'B2B Clients', count: '38', desc: 'Corporate sites, societies & retail chains.' },
            { icon: Cpu, title: 'OEM Partners', count: '14', desc: 'Appliance, RO & smart-lock brands.' },
          ].map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.title} className="rounded-2xl border border-zinc-200 bg-white p-6">
                <Icon className="w-5 h-5 text-teal-600 mb-3" />
                <p className="text-2xl font-extrabold text-[#0A0A0A]">{c.count}</p>
                <p className="text-sm font-bold mt-0.5">{c.title}</p>
                <p className="text-xs text-zinc-500 mt-1">{c.desc}</p>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'payments' && (
        <div className="rounded-2xl border border-zinc-200 bg-white overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-zinc-50 text-[11px] uppercase tracking-wider text-zinc-500 border-b border-zinc-200">
              <tr>
                <th className="px-4 py-3">Invoice</th>
                <th className="px-4 py-3">Party</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {(db?.invoices ?? []).map((inv) => (
                <tr key={inv.id}>
                  <td className="px-4 py-3 font-mono text-xs font-bold">{inv.invoiceNo}</td>
                  <td className="px-4 py-3 font-medium">{inv.partyName}</td>
                  <td className="px-4 py-3 uppercase text-xs text-zinc-500">{inv.partyType}</td>
                  <td className="px-4 py-3"><StatusBadge status={inv.status} /></td>
                  <td className="px-4 py-3 text-right font-bold">₹{inv.amount.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'chatbot' && (
        <div className="space-y-3">
          {(db?.chatbotFaqs ?? []).map((f) => (
            <div key={f.id} className="rounded-2xl border border-zinc-200 bg-white p-5">
              <p className="text-sm font-bold text-[#0A0A0A]">{f.question}</p>
              <p className="text-xs text-zinc-600 mt-1 leading-relaxed">{f.answer}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'notifications' && db && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 max-w-lg space-y-4">
          <h3 className="text-base font-bold text-[#0A0A0A]">Automated Dispatch Alert Channels</h3>
          {(['sms', 'email', 'whatsapp'] as const).map((ch) => (
            <label key={ch} className="flex items-center justify-between p-3 rounded-xl border border-zinc-200">
              <span className="text-sm font-semibold uppercase tracking-wide">{ch} Notifications</span>
              <input
                type="checkbox"
                checked={db.channelConfig[ch]}
                onChange={(e) => {
                  updateChannels.mutate({ [ch]: e.target.checked });
                  pushToast(`${ch.toUpperCase()} Alerts`, e.target.checked ? 'Enabled' : 'Disabled');
                }}
                className="w-5 h-5 accent-teal-600"
              />
            </label>
          ))}
        </div>
      )}

      {tab === 'cms' && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 max-w-xl">
          <h3 className="text-base font-bold text-[#0A0A0A] mb-1">Homepage CMS Controls</h3>
          <p className="text-xs text-zinc-500 mb-4">Edits reflect immediately on the public storefront.</p>
          <form onSubmit={handleSaveCms} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-zinc-700 block mb-1.5">Hero Tagline</label>
              <input value={heroTagline} onChange={(e) => setHeroTagline(e.target.value)} className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
            </div>
            <div>
              <label className="text-xs font-semibold text-zinc-700 block mb-1.5">Top Announcement Banner</label>
              <input value={bannerText} onChange={(e) => setBannerText(e.target.value)} className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm" />
            </div>
            <button type="submit" className="rounded-xl bg-[#0A0A0A] hover:bg-teal-700 px-5 py-2.5 text-xs font-bold text-white transition">
              Save & Sync Homepage
            </button>
          </form>
        </div>
      )}
    </DashboardShell>
  );
}
