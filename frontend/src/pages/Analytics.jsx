import React, { useState, useEffect } from 'react';
import axiosInstance from '../utils/axios';
import { useToast } from '../context/ToastContext';
import { 
  BarChart3, 
  TrendingUp, 
  UserCheck, 
  UserMinus, 
  Activity, 
  CalendarRange,
  Zap,
  Target
} from 'lucide-react';
import { motion } from 'framer-motion';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  CartesianGrid,
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    const fetchAnalyticsData = async () => {
      try {
        const { data } = await axiosInstance.get('/analytics/detailed');
        if (data.success) {
          setData(data.data);
        }
      } catch (error) {
        console.error('Error loading analytics:', error);
        showToast('Could not load detailed metrics', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalyticsData();
  }, [showToast]);

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-10 w-44 bg-slate-800/40 rounded-xl shimmer-loader relative overflow-hidden" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-slate-800/40 rounded-2xl shimmer-loader relative overflow-hidden" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-96 bg-slate-800/40 rounded-3xl border border-slate-800/60 shimmer-loader relative overflow-hidden" />
          <div className="h-96 bg-slate-800/40 rounded-3xl border border-slate-800/60 shimmer-loader relative overflow-hidden" />
        </div>
      </div>
    );
  }

  const {
    totalLeads,
    conversionRate,
    leadsThisMonth,
    convertedThisMonth,
    lostLeadsCount,
    lostThisMonth,
    sourceMetrics,
    priorityDistribution,
  } = data || {
    totalLeads: 0,
    conversionRate: 0,
    leadsThisMonth: 0,
    convertedThisMonth: 0,
    lostLeadsCount: 0,
    lostThisMonth: 0,
    sourceMetrics: [],
    priorityDistribution: []
  };

  const cards = [
    { title: 'Conversion Rate', value: `${conversionRate}%`, desc: 'Leads → Converted', icon: Target, color: 'emerald' },
    { title: 'Leads (This Month)', value: leadsThisMonth, desc: 'New pipeline volume', icon: CalendarRange, color: 'indigo' },
    { title: 'Won (This Month)', value: convertedThisMonth, desc: 'Successfully closed', icon: UserCheck, color: 'blue' },
    { title: 'Lost (This Month)', value: lostThisMonth, desc: 'Closed lost velocity', icon: UserMinus, color: 'rose' },
  ];

  // Priority Pie Chart colors
  const PRIORITY_COLORS = {
    'High': '#f43f5e',   // rose-500
    'Medium': '#f59e0b', // amber-500
    'Low': '#3b82f6'     // blue-500
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-8"
    >
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-slate-300 font-sans">
          Deep Analytics
        </h2>
        <p className="text-slate-400 text-sm mt-1 font-medium">Pipeline ratios, channel performance, and volume charts.</p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, idx) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="glass-panel p-5 rounded-2xl shadow-lg relative overflow-hidden group"
          >
            <div className="flex justify-between items-start">
              <span className="text-xs font-semibold text-slate-500 tracking-wide uppercase">{card.title}</span>
              <div className={`p-2 rounded-xl border
                ${card.color === 'emerald' && 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'}
                ${card.color === 'indigo' && 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'}
                ${card.color === 'blue' && 'bg-blue-500/10 border-blue-500/20 text-blue-400'}
                ${card.color === 'rose' && 'bg-rose-500/10 border-rose-500/20 text-rose-400'}
              `}>
                <card.icon className="h-4.5 w-4.5" />
              </div>
            </div>

            <div className="mt-4">
              <span className="text-3xl font-extrabold tracking-tight text-white leading-none">
                {card.value}
              </span>
              <p className="text-[10px] text-slate-400 font-medium mt-1.5">{card.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Lead Source Effectiveness (Vertical Bar Chart) */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl shadow-xl flex flex-col h-[400px]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-slate-200">Source Performance</h3>
              <p className="text-xs text-slate-500 mt-0.5">Leads created vs. Converted by channel</p>
            </div>
            <Zap className="h-5 w-5 text-slate-400" />
          </div>

          <div className="flex-grow w-full text-xs">
            {sourceMetrics.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-500">
                No data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={sourceMetrics}
                  layout="vertical"
                  margin={{ top: 0, right: 10, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" horizontal={false} />
                  <XAxis type="number" stroke="#64748b" axisLine={false} tickLine={false} />
                  <YAxis dataKey="source" type="category" stroke="#64748b" axisLine={false} tickLine={false} width={80} />
                  <Tooltip
                    contentStyle={{
                      background: 'rgba(15, 23, 42, 0.95)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: '12px',
                      color: '#f8fafc',
                    }}
                  />
                  <Legend wrapperStyle={{ color: '#94a3b8', fontSize: '11px', fontWeight: '500' }} />
                  <Bar dataKey="total" name="Total Leads" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={8} />
                  <Bar dataKey="converted" name="Converted" fill="#10b981" radius={[0, 4, 4, 0]} barSize={8} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Priority Breakdown (Pie/Donut) */}
        <div className="glass-panel p-6 rounded-3xl shadow-xl flex flex-col h-[400px]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-200">Priority Volume</h3>
              <p className="text-xs text-slate-500 mt-0.5">Leads split by critical level</p>
            </div>
            <Activity className="h-5 w-5 text-slate-400" />
          </div>

          <div className="flex-grow flex items-center justify-center">
            <div className="h-44 w-44">
              {priorityDistribution.every(item => item.value === 0) ? (
                <div className="h-full flex items-center justify-center text-slate-500 text-xs">
                  No priority data
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={priorityDistribution}
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {priorityDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PRIORITY_COLORS[entry.name] || '#6366f1'} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: 'rgba(15, 23, 42, 0.95)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        borderRadius: '12px',
                        color: '#f8fafc',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Breakdown list legend */}
          <div className="border-t border-slate-800/40 pt-4 space-y-2 text-xs">
            {priorityDistribution.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full" style={{ backgroundColor: PRIORITY_COLORS[item.name] }} />
                  <span className="font-semibold text-slate-400">{item.name} Priority</span>
                </div>
                <span className="font-bold text-slate-200">{item.value} Leads</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </motion.div>
  );
};

export default Analytics;
