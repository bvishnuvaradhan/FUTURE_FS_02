import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axiosInstance from '../utils/axios';
import { useToast } from '../context/ToastContext';
import { 
  Search, 
  Plus, 
  Filter, 
  ArrowUpDown, 
  Calendar, 
  Mail, 
  Building2, 
  Phone,
  Clock,
  Sparkles,
  X,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Leads = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();

  // Search & Filter state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  // Add Lead Form state
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    company: '',
    source: 'Website',
    status: 'New',
    priority: 'Medium',
    followUpDate: '',
  });

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.q = search;
      if (statusFilter !== 'All') params.status = statusFilter;
      if (priorityFilter !== 'All') params.priority = priorityFilter;
      params.sortBy = sortBy;

      const { data } = await axiosInstance.get('/leads', { params });
      if (data.success) {
        setLeads(data.data);
      }
    } catch (error) {
      console.error('Error fetching leads:', error);
      showToast('Could not load client list', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchLeads();
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [search, statusFilter, priorityFilter, sortBy]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateLead = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData };
      if (!payload.followUpDate) delete payload.followUpDate;

      const { data } = await axiosInstance.post('/leads', payload);
      if (data.success) {
        showToast('Lead added to sales pipeline', 'success');
        setIsModalOpen(false);
        setFormData({
          fullName: '',
          email: '',
          phone: '',
          company: '',
          source: 'Website',
          status: 'New',
          priority: 'Medium',
          followUpDate: '',
        });
        fetchLeads(); // reload list
      }
    } catch (error) {
      console.error('Error creating lead:', error);
      const message = error.response?.data?.message || 'Failed to create new lead';
      showToast(message, 'error');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'New': return 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20';
      case 'Contacted': return 'bg-violet-500/10 text-violet-400 border border-violet-500/20';
      case 'Converted': return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case 'Lost': return 'bg-rose-500/10 text-rose-400 border border-rose-500/20';
      default: return 'bg-slate-500/10 text-slate-400';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'bg-red-500/10 text-red-400 border border-red-500/25';
      case 'Medium': return 'bg-amber-500/10 text-amber-400 border border-amber-500/25';
      case 'Low': return 'bg-blue-500/10 text-blue-400 border border-blue-500/25';
      default: return 'bg-slate-500/10 text-slate-400';
    }
  };

  const leadSources = ['Website', 'LinkedIn', 'Instagram', 'Facebook', 'Referral', 'Email Campaign', 'Other'];
  const leadStatuses = ['New', 'Contacted', 'Converted', 'Lost'];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-slate-300 font-sans">
            Pipeline Directory
          </h2>
          <p className="text-slate-400 text-sm mt-1 font-medium">Add, track, filter, and nurture incoming sales leads.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/20 transition-all cursor-pointer w-full md:w-auto"
        >
          <Plus className="h-4 w-4" />
          <span>Add Lead</span>
        </button>
      </div>

      {/* Filters Panel */}
      <div className="glass-panel p-5 rounded-2xl space-y-4 shadow-md">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Search bar */}
          <div className="relative w-full md:max-w-md">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
              <Search className="h-4.5 w-4.5" />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, company..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-950/30 border border-slate-800/80 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500/50 transition-all text-xs font-medium"
            />
          </div>

          {/* Sorters and filter dropdowns */}
          <div className="flex gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:flex-none">
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="w-full md:w-44 pl-3 pr-8 py-2.5 rounded-xl bg-slate-950/30 border border-slate-800/80 text-slate-400 hover:text-slate-200 transition-colors focus:outline-none focus:border-indigo-500/50 text-xs font-semibold appearance-none cursor-pointer"
              >
                <option value="All">All Priorities</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
              <Filter className="absolute right-3 top-3 h-3.5 w-3.5 text-slate-500 pointer-events-none" />
            </div>

            <div className="relative flex-1 md:flex-none">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full md:w-44 pl-3 pr-8 py-2.5 rounded-xl bg-slate-950/30 border border-slate-800/80 text-slate-400 hover:text-slate-200 transition-colors focus:outline-none focus:border-indigo-500/50 text-xs font-semibold appearance-none cursor-pointer"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="name">Alphabetical (A-Z)</option>
              </select>
              <ArrowUpDown className="absolute right-3 top-3 h-3.5 w-3.5 text-slate-500 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800/40">
          {['All', ...leadStatuses].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                statusFilter === status
                  ? 'bg-indigo-600/15 border border-indigo-500/25 text-indigo-400 shadow-md'
                  : 'bg-transparent border border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Directory Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-56 bg-slate-800/40 rounded-3xl border border-slate-800/60 shimmer-loader relative overflow-hidden" />
          ))}
        </div>
      ) : leads.length === 0 ? (
        <div className="glass-panel rounded-3xl p-16 text-center shadow-xl">
          <Sparkles className="h-10 w-10 text-slate-600/40 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-400">No matching leads found</h3>
          <p className="text-slate-500 text-sm mt-1.5 max-w-sm mx-auto">Try refining your search filter query or add a brand new lead to kick off the pipeline.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {leads.map((lead) => (
            <motion.div
              layout
              key={lead._id}
              onClick={() => navigate(`/leads/${lead._id}`)}
              className="glass-panel p-5 rounded-3xl relative overflow-hidden group shadow-lg glass-panel-hover flex flex-col justify-between h-56 cursor-pointer"
            >
              {/* Top Row: Info + Priority */}
              <div>
                <div className="flex justify-between items-start gap-2">
                  <div className="overflow-hidden">
                    <h3 className="font-extrabold text-base text-slate-200 group-hover:text-indigo-400 transition-colors leading-tight truncate">
                      {lead.fullName}
                    </h3>
                    <div className="flex items-center gap-1.5 text-slate-500 mt-1 text-xs">
                      <Building2 className="h-3.5 w-3.5 flex-shrink-0" />
                      <span className="truncate font-semibold">{lead.company}</span>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${getPriorityColor(lead.priority)}`}>
                    {lead.priority}
                  </span>
                </div>

                {/* Mid Details */}
                <div className="mt-4 space-y-2 text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-slate-500 flex-shrink-0" />
                    <span className="truncate">{lead.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-slate-500 flex-shrink-0" />
                    <span>{lead.phone}</span>
                  </div>
                </div>
              </div>

              {/* Bottom Row: Status + FollowUp */}
              <div className="pt-4 border-t border-slate-800/40 flex items-center justify-between mt-4">
                <span className={`text-[10px] font-bold px-2.5 py-0.75 rounded-full ${getStatusBadge(lead.status)}`}>
                  {lead.status}
                </span>

                {lead.followUpDate ? (
                  <div className="flex items-center gap-1 text-[10px] text-indigo-400 font-bold uppercase tracking-wider">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>
                      {new Date(lead.followUpDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                ) : (
                  <span className="text-[9px] text-slate-600 font-bold uppercase tracking-wider">
                    No follow-up
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Add Lead Modal Overlay */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setIsModalOpen(false)}
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="glass-panel w-full max-w-lg rounded-3xl p-6 relative z-10 shadow-2xl flex flex-col max-h-[90vh]"
            >
              {/* Title Header */}
              <div className="flex justify-between items-center pb-4 border-b border-slate-800/40 mb-5">
                <h3 className="text-lg font-bold text-slate-200">Initialize Lead Pipeline</h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 text-slate-500 hover:text-slate-300 rounded-lg hover:bg-slate-800/50 transition-all"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Scrollable Form Body */}
              <form onSubmit={handleCreateLead} className="flex-grow overflow-y-auto space-y-4 pr-1">
                {/* 1. Name */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Full Name *</label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    placeholder="Enter full name"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950/30 border border-slate-800/80 text-slate-200 focus:outline-none focus:border-indigo-500/50 text-xs font-semibold"
                    required
                  />
                </div>

                {/* 2. Contact details (email/phone) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Email *</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="e.g. john@company.com"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950/30 border border-slate-800/80 text-slate-200 focus:outline-none focus:border-indigo-500/50 text-xs font-semibold"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Phone *</label>
                    <input
                      type="text"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="+1 (555) 012-3456"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950/30 border border-slate-800/80 text-slate-200 focus:outline-none focus:border-indigo-500/50 text-xs font-semibold"
                      required
                    />
                  </div>
                </div>

                {/* 3. Company & Source */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Company *</label>
                    <input
                      type="text"
                      name="company"
                      value={formData.company}
                      onChange={handleInputChange}
                      placeholder="e.g. Acme Inc."
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950/30 border border-slate-800/80 text-slate-200 focus:outline-none focus:border-indigo-500/50 text-xs font-semibold"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Source *</label>
                    <div className="relative">
                      <select
                        name="source"
                        value={formData.source}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950/30 border border-slate-800/80 text-slate-300 focus:outline-none focus:border-indigo-500/50 text-xs font-semibold appearance-none cursor-pointer"
                        required
                      >
                        {leadSources.map((src) => (
                          <option key={src} value={src}>{src}</option>
                        ))}
                      </select>
                      <Filter className="absolute right-3.5 top-3 h-3.5 w-3.5 text-slate-500 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* 4. Priority & Status */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Priority *</label>
                    <div className="relative">
                      <select
                        name="priority"
                        value={formData.priority}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950/30 border border-slate-800/80 text-slate-300 focus:outline-none focus:border-indigo-500/50 text-xs font-semibold appearance-none cursor-pointer"
                        required
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                      </select>
                      <Filter className="absolute right-3.5 top-3 h-3.5 w-3.5 text-slate-500 pointer-events-none" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Initial Status *</label>
                    <div className="relative">
                      <select
                        name="status"
                        value={formData.status}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950/30 border border-slate-800/80 text-slate-300 focus:outline-none focus:border-indigo-500/50 text-xs font-semibold appearance-none cursor-pointer"
                        required
                      >
                        {leadStatuses.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                      <Filter className="absolute right-3.5 top-3 h-3.5 w-3.5 text-slate-500 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* 5. Follow Up Date */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Follow-Up Date</label>
                  <div className="relative">
                    <input
                      type="date"
                      name="followUpDate"
                      value={formData.followUpDate}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950/30 border border-slate-800/80 text-slate-300 focus:outline-none focus:border-indigo-500/50 text-xs font-semibold appearance-none"
                    />
                  </div>
                </div>

                {/* Form Buttons */}
                <div className="flex gap-3 pt-6 border-t border-slate-800/40 mt-6">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-3 text-xs font-bold text-slate-400 hover:text-slate-200 border border-slate-800 hover:border-slate-700 rounded-xl transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-all cursor-pointer shadow-lg shadow-indigo-600/10"
                  >
                    Create Lead
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Leads;
