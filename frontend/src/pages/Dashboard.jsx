import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axiosInstance from '../utils/axios';
import { useToast } from '../context/ToastContext';
import { 
  Users, 
  UserPlus, 
  PhoneCall, 
  CheckCircle, 
  XCircle, 
  Calendar, 
  TrendingUp, 
  ArrowRight,
  Clock
} from 'lucide-react';
import { motion } from 'framer-motion';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid,
  PieChart, 
  Pie, 
  Cell, 
  Legend 
} from 'recharts';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const { data } = await axiosInstance.get('/analytics/dashboard');
        if (data.success) {
          setData(data.data);
        }
      } catch (error) {
        console.error('Error fetching dashboard analytics:', error);
        showToast('Failed to retrieve pipeline metrics', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [showToast]);

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        {/* Header Shimmer */}
        <div className="h-10 w-64 bg-slate-800/40 rounded-xl shimmer-loader relative overflow-hidden" />
        {/* KPI Cards Shimmer */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-5">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-28 bg-slate-800/40 border border-slate-800/60 rounded-2xl shimmer-loader relative overflow-hidden" />
          ))}
        </div>
        {/* Charts and Follow-ups Shimmer */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-96 bg-slate-800/40 rounded-3xl border border-slate-800/60 shimmer-loader relative overflow-hidden" />
          <div className="h-96 bg-slate-800/40 rounded-3xl border border-slate-800/60 shimmer-loader relative overflow-hidden" />
        </div>
      </div>
    );
  }

  const { kpis, upcomingFollowUps, statusDistribution, monthlyGrowth } = data || {
    kpis: { totalLeads: 0, newLeads: 0, contactedLeads: 0, convertedLeads: 0, lostLeads: 0 },
    upcomingFollowUps: [],
    statusDistribution: [],
    monthlyGrowth: []
  };

  // KPI card configs
  const cards = [
    { title: 'Total Leads', value: kpis.totalLeads, icon: Users, color: 'indigo', desc: 'Active pipeline' },
    { title: 'New Leads', value: kpis.newLeads, icon: UserPlus, color: 'blue', desc: 'Awaiting triage' },
    { title: 'Contacted', value: kpis.contactedLeads, icon: PhoneCall, color: 'violet', desc: 'In discussion' },
    { title: 'Converted', value: kpis.convertedLeads, icon: CheckCircle, color: 'emerald', desc: 'Closed won' },
    { title: 'Lost Leads', value: kpis.lostLeads, icon: XCircle, color: 'rose', desc: 'Closed lost' },
  ];

  // Colors for Status Pie/Donut Chart
  const STATUS_COLORS = {
    'New': '#6366f1',       // brandIndigo
    'Contacted': '#8b5cf6', // brandViolet
    'Converted': '#10b981', // brandEmerald
    'Lost': '#f43f5e'        // rose-500
  };

  const getPriorityBadgeColor = (priority) => {
    switch (priority) {
      case 'High': return 'bg-red-500/10 text-red-400 border border-red-500/20';
      case 'Medium': return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      case 'Low': return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border border-slate-500/20';
    }
  };

  const formatFollowUpDate = (dateString) => {
    const d = new Date(dateString);
    const today = new Date();
    today.setHours(0,0,0,0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const checkDate = new Date(d);
    checkDate.setHours(0,0,0,0);

    if (checkDate.getTime() === today.getTime()) {
      return 'Today';
    } else if (checkDate.getTime() === tomorrow.getTime()) {
      return 'Tomorrow';
    }
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-8"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-slate-300 font-sans">
            Dashboard
          </h2>
          <p className="text-slate-400 text-sm mt-1 font-medium">Pipeline velocity, conversion rates, and action items.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/leads"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/20 transition-all cursor-pointer"
          >
            <span>Manage Pipeline</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map((card, idx) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="glass-panel p-5 rounded-2xl relative overflow-hidden group shadow-lg"
          >
            {/* Hover color accent glow */}
            <div className={`absolute top-0 right-0 w-24 h-24 rounded-full filter blur-[35px] opacity-10 group-hover:opacity-20 transition-opacity pointer-events-none
              ${card.color === 'indigo' && 'bg-indigo-500'}
              ${card.color === 'blue' && 'bg-blue-500'}
              ${card.color === 'violet' && 'bg-violet-500'}
              ${card.color === 'emerald' && 'bg-emerald-500'}
              ${card.color === 'rose' && 'bg-rose-500'}
            `} />

            <div className="flex justify-between items-start">
              <span className="text-xs font-semibold text-slate-500 tracking-wide uppercase">{card.title}</span>
              <div className={`p-2 rounded-xl border
                ${card.color === 'indigo' && 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'}
                ${card.color === 'blue' && 'bg-blue-500/10 border-blue-500/20 text-blue-400'}
                ${card.color === 'violet' && 'bg-violet-500/10 border-violet-500/20 text-violet-400'}
                ${card.color === 'emerald' && 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'}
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

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Growth Chart */}
        <div className="lg:col-span-2 space-y-6">
          {/* Growth Timeline Chart */}
          <div className="glass-panel p-6 rounded-3xl shadow-xl flex flex-col h-[380px]">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-base font-bold text-slate-200">Lead Volume Trend</h3>
                <p className="text-xs text-slate-500 mt-0.5">Leads created month-over-month (last 6 months)</p>
              </div>
              <TrendingUp className="h-5 w-5 text-slate-400" />
            </div>

            <div className="flex-1 w-full text-xs">
              {monthlyGrowth.length === 0 ? (
                <div className="h-full flex items-center justify-center text-slate-500">
                  No historical data available
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyGrowth} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                    <XAxis dataKey="name" stroke="#64748b" axisLine={false} tickLine={false} />
                    <YAxis stroke="#64748b" axisLine={false} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ 
                        background: 'rgba(15, 23, 42, 0.9)', 
                        border: '1px solid rgba(255,255,255,0.08)',
                        borderRadius: '12px',
                        color: '#f8fafc'
                      }} 
                    />
                    <Area type="monotone" dataKey="leads" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorLeads)" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Status Distribution (Pie) */}
          <div className="glass-panel p-6 rounded-3xl shadow-xl flex flex-col md:flex-row gap-6 items-center justify-between">
            <div className="flex-1">
              <h3 className="text-base font-bold text-slate-200">Status Distribution</h3>
              <p className="text-xs text-slate-500 mt-0.5">Summary of leads grouped by stage</p>
              
              {/* Detailed Breakdown Legend */}
              <div className="mt-6 space-y-3.5 max-w-xs">
                {statusDistribution.map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[item.name] }} />
                      <span className="font-semibold text-slate-400">{item.name}</span>
                    </div>
                    <span className="font-bold text-slate-200">{item.value} Leads</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="h-44 w-44 flex-shrink-0 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusDistribution}
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {statusDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.name] || '#6366f1'} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      background: 'rgba(15, 23, 42, 0.95)', 
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: '12px',
                      color: '#f8fafc'
                    }} 
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Side: Upcoming Follow-ups widget */}
        <div className="glass-panel p-6 rounded-3xl shadow-xl flex flex-col h-[585px]">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-800/40 mb-5">
            <Calendar className="h-5 w-5 text-indigo-400" />
            <div>
              <h3 className="text-base font-bold text-slate-200">Upcoming Follow-ups</h3>
              <p className="text-xs text-slate-500 mt-0.5">Tasks scheduled for action</p>
            </div>
          </div>

          <div className="flex-grow overflow-y-auto pr-1 space-y-4">
            {upcomingFollowUps.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6">
                <Clock className="h-10 w-10 text-slate-600/50 mb-3" />
                <p className="text-sm font-semibold text-slate-500">No scheduled activities</p>
                <p className="text-xs text-slate-600 mt-1">Add follow-up dates to leads to track schedules here.</p>
              </div>
            ) : (
              upcomingFollowUps.map((lead) => (
                <div 
                  key={lead._id}
                  onClick={() => navigate(`/leads/${lead._id}`)}
                  className="p-4 rounded-2xl bg-slate-900/35 border border-slate-800/60 hover:border-indigo-500/25 transition-all cursor-pointer group"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-slate-200 group-hover:text-indigo-400 transition-colors leading-tight">
                        {lead.fullName}
                      </h4>
                      <p className="text-[11px] text-slate-500 font-medium mt-0.5 truncate max-w-[150px]">
                        {lead.company}
                      </p>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getPriorityBadgeColor(lead.priority)}`}>
                      {lead.priority}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mt-3.5 pt-3 border-t border-slate-800/30">
                    <div className="flex items-center gap-1.5 text-xs text-indigo-400 font-semibold">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{formatFollowUpDate(lead.followUpDate)}</span>
                    </div>
                    
                    {/* Source Indicator */}
                    <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                      {lead.source}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </motion.div>
  );
};

export default Dashboard;
