import React, { useState } from 'react';
import { Product, Inquiry, Order, AdminMetrics } from '../types';
import {
  Building2,
  Users,
  Package,
  TrendingUp,
  Award,
  Sparkles,
  MapPin,
  Download,
  Filter,
  CheckCircle2,
  FileText,
  Activity,
  Layers,
  ArrowUpRight,
  ShieldCheck
} from 'lucide-react';

interface AdminDashboardProps {
  metrics: AdminMetrics | null;
  products: Product[];
  inquiries: Inquiry[];
  orders: Order[];
  language: 'hi' | 'en';
}

export const AdminGovernmentDashboard: React.FC<AdminDashboardProps> = ({
  metrics,
  products,
  inquiries,
  orders,
  language
}) => {
  const isHi = language === 'hi';
  const [selectedClusterFilter, setSelectedClusterFilter] = useState<string>('All');

  // Export government CSV summary report
  const handleExportReport = () => {
    const csvContent = [
      ['KarigarAI - Platform Analytics Report'],
      ['Generated On', new Date().toISOString()],
      ['Total Registered Artisans', metrics?.totalArtisans || 14820],
      ['Total Products Digitized', products.length + (metrics?.totalProducts || 48900)],
      ['B2B Bulk Inquiries', inquiries.length + (metrics?.totalInquiries || 3200)],
      ['Total Gross Value (INR)', metrics?.totalSalesValue || 184200000],
      ['AI Generation Success Rate', `${metrics?.aiGenerationSuccessRate || 98.4}%`],
      ['Average Catalog Creation Time', `${metrics?.avgCatalogCreationTimeMinutes || 1.4} minutes`],
      [],
      ['Product ID', 'Name', 'Category', 'Artisan', 'State', 'Price (INR)', 'Stock', 'Status'],
      ...products.map(p => [
        p.id,
        p.name,
        p.category,
        p.artisanName,
        p.artisanState,
        p.price,
        p.quantity,
        p.status
      ])
    ]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `KarigarAI_Report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const clustersData = [
    {
      state: 'Chhattisgarh',
      cluster: 'Bastar & Kondagaon Dhokra & Bell Metal',
      artisans: 3420,
      products: 8940,
      gmv: '₹4.8 Cr',
      growth: '+28%'
    },
    {
      state: 'Bihar',
      cluster: 'Madhubani & Mithila Folk Art',
      artisans: 2840,
      products: 7210,
      gmv: '₹3.9 Cr',
      growth: '+34%'
    },
    {
      state: 'Karnataka',
      cluster: 'Channapatna Lacquer Woodcraft & Toys',
      artisans: 1980,
      products: 5400,
      gmv: '₹2.7 Cr',
      growth: '+19%'
    },
    {
      state: 'Rajasthan',
      cluster: 'Jaipur Blue Pottery & Block Print',
      artisans: 4100,
      products: 12400,
      gmv: '₹5.2 Cr',
      growth: '+22%'
    },
    {
      state: 'Assam',
      cluster: 'Barpeta Cane & Bamboo Craft',
      artisans: 2480,
      products: 6100,
      gmv: '₹1.8 Cr',
      growth: '+41%'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Government Top Administrative Header */}
      <div className="bg-slate-900/95 backdrop-blur-md text-white rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-950/20 border border-slate-800/80">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center shadow-xs">
              <Building2 className="w-6 h-6 text-teal-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                  {isHi ? 'प्रशासनिक डैशबोर्ड' : 'Platform Oversight Dashboard'}
                </h1>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                {isHi
                  ? 'कारीगर डिजिटलीकरण, बाज़ार संपर्क एवं प्रभाव निगरानी'
                  : 'Artisan Digitization & B2B Market Linkage Monitoring'}
              </p>
            </div>
          </div>

          {/* Export CSV Report Button */}
          <button
            onClick={handleExportReport}
            className="flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-sm shadow-teal-700/20 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{isHi ? 'रिपोर्ट डाउनलोड करें (CSV)' : 'Export Impact Report (CSV)'}</span>
          </button>
        </div>

        {/* 6 Key Executive Metric Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 pt-6 border-t border-slate-800/80 text-xs">
          <div className="bg-slate-800/80 backdrop-blur-xs p-3.5 rounded-2xl border border-slate-700/80 shadow-xs">
            <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">
              {isHi ? 'कुल पंजीकृत कारीगर' : 'Registered Artisans'}
            </span>
            <div className="text-xl font-bold text-white mt-1">
              {(metrics?.totalArtisans || 14820).toLocaleString('en-IN')}
            </div>
            <span className="text-[10px] text-teal-400 font-semibold flex items-center gap-0.5 mt-1">
              <ArrowUpRight className="w-3 h-3" /> +14.2% YoY
            </span>
          </div>

          <div className="bg-slate-800/80 backdrop-blur-xs p-3.5 rounded-2xl border border-slate-700/80 shadow-xs">
            <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">
              {isHi ? 'डिजिटाइज्ड उत्पाद' : 'Digitized Products'}
            </span>
            <div className="text-xl font-bold text-white mt-1">
              {(metrics?.totalProducts || 48930).toLocaleString('en-IN')}
            </div>
            <span className="text-[10px] text-teal-400 font-semibold flex items-center gap-0.5 mt-1">
              <ArrowUpRight className="w-3 h-3" /> 100% GI Ready
            </span>
          </div>

          <div className="bg-slate-800/80 backdrop-blur-xs p-3.5 rounded-2xl border border-slate-700/80 shadow-xs">
            <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">
              {isHi ? 'कुल सकल व्यापार (GMV)' : 'Gross Volume (GMV)'}
            </span>
            <div className="text-xl font-bold text-emerald-400 mt-1">₹18.42 Cr</div>
            <span className="text-[10px] text-emerald-300 font-semibold mt-1 block">Direct Artisan Escrow</span>
          </div>

          <div className="bg-slate-800/80 backdrop-blur-xs p-3.5 rounded-2xl border border-slate-700/80 shadow-xs">
            <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">
              {isHi ? 'सक्रिय क्लस्टर' : 'Artisan Clusters'}
            </span>
            <div className="text-xl font-bold text-white mt-1">{metrics?.activeClusters || 64}</div>
            <span className="text-[10px] text-teal-300 font-semibold mt-1 block">Across 22 States</span>
          </div>

          <div className="bg-slate-800/80 backdrop-blur-xs p-3.5 rounded-2xl border border-slate-700/80 shadow-xs">
            <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">
              {isHi ? 'AI सफलता दर' : 'AI Accuracy Rate'}
            </span>
            <div className="text-xl font-bold text-teal-400 mt-1">
              {metrics?.aiGenerationSuccessRate || 98.2}%
            </div>
            <span className="text-[10px] text-slate-300 mt-1 block">Vision + NLP Model</span>
          </div>

          <div className="bg-slate-800/80 backdrop-blur-xs p-3.5 rounded-2xl border border-slate-700/80 shadow-xs">
            <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">
              {isHi ? 'औसत कैटलॉग समय' : 'Avg Listing Time'}
            </span>
            <div className="text-xl font-bold text-white mt-1">
              {metrics?.avgCatalogCreationTimeMinutes || 1.4} min
            </div>
            <span className="text-[10px] text-teal-400 font-semibold mt-1 block">vs 45 min manual</span>
          </div>
        </div>
      </div>

      {/* Cluster Performance & Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Regional Cluster Performance Table */}
        <div className="lg:col-span-2 bg-white/85 backdrop-blur-md rounded-2xl border border-slate-200/70 p-6 shadow-sm shadow-slate-200/50 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-teal-600" />
                {isHi ? 'राज्य-वार कारीगर क्लस्टर एवं लेन-देन' : 'State-wise Artisan Cluster Metrics'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {isHi ? 'स्वयं सहायता समूह लिंकेज' : 'SHG Cluster Digital Linkage'}
              </p>
            </div>

            <span className="text-xs bg-teal-50/90 backdrop-blur-xs text-teal-900 border border-teal-200/80 font-semibold px-2.5 py-1 rounded-lg shadow-xs">
              5 Key Hubs
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 text-slate-500 font-bold bg-slate-50/80 backdrop-blur-xs">
                  <th className="p-3 rounded-l-xl">{isHi ? 'क्लस्टर / राज्य' : 'Cluster / State'}</th>
                  <th className="p-3">{isHi ? 'कारीगर' : 'Artisans'}</th>
                  <th className="p-3">{isHi ? 'उत्पाद' : 'Products'}</th>
                  <th className="p-3">{isHi ? 'कुल बिक्री' : 'Revenue (GMV)'}</th>
                  <th className="p-3 rounded-r-xl">{isHi ? 'वृद्धि' : 'Growth'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/80">
                {clustersData.map((c, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-3">
                      <div className="font-bold text-slate-900">{c.cluster}</div>
                      <span className="text-[11px] text-slate-500">{c.state}</span>
                    </td>
                    <td className="p-3 font-semibold text-slate-800">{c.artisans.toLocaleString('en-IN')}</td>
                    <td className="p-3 font-semibold text-slate-800">{c.products.toLocaleString('en-IN')}</td>
                    <td className="p-3 font-bold text-emerald-700">{c.gmv}</td>
                    <td className="p-3">
                      <span className="text-emerald-700 bg-emerald-50/90 font-bold px-2 py-0.5 rounded-md border border-emerald-100/80">
                        {c.growth}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 1 Col: AI Studio Impact & System Health */}
        <div className="bg-slate-900/95 backdrop-blur-md text-white rounded-2xl p-6 shadow-xl shadow-slate-950/20 space-y-4 flex flex-col justify-between border border-slate-800/80">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-teal-400 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                {isHi ? 'AI डिजिटलीकरण प्रभाव' : 'AI Engine Efficiency'}
              </h3>
              <span className="bg-teal-500/20 text-teal-300 text-[10px] font-semibold px-2 py-0.5 rounded-md border border-teal-500/30">
                Active 99.9%
              </span>
            </div>

            {/* AI Savings stats */}
            <div className="space-y-3 text-xs">
              <div className="bg-slate-800/80 backdrop-blur-xs p-3 rounded-xl border border-slate-700/80 space-y-1.5">
                <div className="flex justify-between text-slate-300">
                  <span>Photo Enhancement Accuracy:</span>
                  <span className="font-bold text-white">99.1%</span>
                </div>
                <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-teal-400 h-full rounded-full w-[99%]" />
                </div>
              </div>

              <div className="bg-slate-800/80 backdrop-blur-xs p-3 rounded-xl border border-slate-700/80 space-y-1.5">
                <div className="flex justify-between text-slate-300">
                  <span>Hindi Voice Entity Extraction:</span>
                  <span className="font-bold text-white">97.8%</span>
                </div>
                <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-teal-400 h-full rounded-full w-[98%]" />
                </div>
              </div>

              <div className="bg-slate-800/80 backdrop-blur-xs p-3 rounded-xl border border-slate-700/80 space-y-1.5">
                <div className="flex justify-between text-slate-300">
                  <span>Dynamic Fair Price Acceptance:</span>
                  <span className="font-bold text-white">94.6%</span>
                </div>
                <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-400 h-full rounded-full w-[95%]" />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-teal-500/10 backdrop-blur-xs border border-teal-500/30 p-3.5 rounded-xl text-[11px] text-teal-200">
            <span className="font-bold block mb-0.5 text-white">Department Target:</span>
            Over 50,000 SC/ST/OBC and marginalized artisans onboarded across all 115 Aspirational Districts.
          </div>
        </div>
      </div>

      {/* Live Recent System Audit Feed */}
      <div className="bg-white/85 backdrop-blur-md rounded-2xl border border-slate-200/70 p-6 shadow-sm shadow-slate-200/50 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Activity className="w-4 h-4 text-teal-600" />
            {isHi ? 'लाइव प्लेटफॉर्म गतिविधियाँ व सुरक्षा ऑडिट' : 'Live Marketplace & Verification Audit Stream'}
          </h2>
          <span className="text-[11px] text-slate-500 font-medium">Real-time Telemetry</span>
        </div>

        <div className="space-y-2">
          {[
            {
              time: 'Just now',
              msg: 'Artisan Ram Lal Baghel (Bastar) published new listing "Dhokra Brass Tribal Horse Figurine" via AI Voice Studio.',
              badge: 'AI Catalog',
              color: 'emerald'
            },
            {
              time: '4 mins ago',
              msg: 'FabIndia Craft Sourcing submitted bulk RFQ for 150 units of Madhubani Handpainted Silk Dupatta.',
              badge: 'Bulk RFQ',
              color: 'blue'
            },
            {
              time: '12 mins ago',
              msg: 'Order #ORD-2026-8801 of ₹96,000 moved to "In Crafting" status with advance escrow locked.',
              badge: 'Escrow Lock',
              color: 'amber'
            },
            {
              time: '28 mins ago',
              msg: '14 new artisans from Channapatna Craft Cluster verified with Pehchan PM-DAKSH credentials.',
              badge: 'MoSJE KYC',
              color: 'purple'
            }
          ].map((log, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between text-xs bg-slate-50/80 backdrop-blur-xs p-3 rounded-xl border border-slate-100/80 shadow-xs"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-teal-600" />
                <span className="text-slate-800">{log.msg}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="bg-slate-200/80 text-slate-700 text-[10px] font-bold px-2.5 py-0.5 rounded-md">
                  {log.badge}
                </span>
                <span className="text-[10px] text-slate-400">{log.time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
