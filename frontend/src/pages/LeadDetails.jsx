import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axiosInstance from '../utils/axios';
import { useToast } from '../context/ToastContext';
import { 
  ArrowLeft, 
  Trash2, 
  Edit3, 
  Check, 
  X, 
  Calendar, 
  Mail, 
  Phone, 
  Building2, 
  TrendingUp, 
  MessageSquare,
  History,
  AlertCircle,
  Clock,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const LeadDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [lead, setLead] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  // Edit details form state
  const [editForm, setEditForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    company: '',
    source: '',
    status: '',
    priority: '',
    followUpDate: '',
  });

  // Notes state
  const [newNote, setNewNote] = useState('');
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editingNoteContent, setEditingNoteContent] = useState('');

  const fetchLeadDetails = async () => {
    try {
      setLoading(true);
      const [leadRes, activitiesRes] = await Promise.all([
        axiosInstance.get(`/leads/${id}`),
        axiosInstance.get(`/activities/lead/${id}`),
      ]);

      if (leadRes.data.success) {
        setLead(leadRes.data.data);
        setEditForm({
          fullName: leadRes.data.data.fullName,
          email: leadRes.data.data.email,
          phone: leadRes.data.data.phone,
          company: leadRes.data.data.company,
          source: leadRes.data.data.source,
          status: leadRes.data.data.status,
          priority: leadRes.data.data.priority,
          followUpDate: leadRes.data.data.followUpDate ? leadRes.data.data.followUpDate.split('T')[0] : '',
        });
      }

      if (activitiesRes.data.success) {
        setActivities(activitiesRes.data.data);
      }
    } catch (error) {
      console.error('Error loading lead details:', error);
      showToast('Could not load lead profile', 'error');
      navigate('/leads');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeadDetails();
  }, [id]);

  const handleUpdateStatusOrPriority = async (field, value) => {
    try {
      const { data } = await axiosInstance.put(`/leads/${id}`, { [field]: value });
      if (data.success) {
        showToast(`Lead ${field} updated`, 'success');
        
        // Refresh detail and timeline to reflect system activities
        const [leadRes, activitiesRes] = await Promise.all([
          axiosInstance.get(`/leads/${id}`),
          axiosInstance.get(`/activities/lead/${id}`),
        ]);
        setLead(leadRes.data.data);
        setActivities(activitiesRes.data.data);
        setEditForm(prev => ({
          ...prev,
          [field]: value
        }));
      }
    } catch (error) {
      console.error(`Error updating lead ${field}:`, error);
      showToast(`Failed to update ${field}`, 'error');
    }
  };

  const handleSaveDetails = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...editForm };
      if (!payload.followUpDate) payload.followUpDate = null;

      const { data } = await axiosInstance.put(`/leads/${id}`, payload);
      if (data.success) {
        showToast('Lead details saved', 'success');
        setIsEditing(false);
        fetchLeadDetails(); // refresh completely
      }
    } catch (error) {
      console.error('Error saving lead details:', error);
      showToast(error.response?.data?.message || 'Failed to update details', 'error');
    }
  };

  const handleDeleteLead = async () => {
    if (window.confirm('Are you absolutely sure you want to delete this lead? This will permanently erase the lead and all associated activity logs.')) {
      try {
        const { data } = await axiosInstance.delete(`/leads/${id}`);
        if (data.success) {
          showToast('Lead deleted successfully', 'success');
          navigate('/leads');
        }
      } catch (error) {
        console.error('Error deleting lead:', error);
        showToast('Failed to delete lead', 'error');
      }
    }
  };

  // Note CRUD operations
  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    try {
      const { data } = await axiosInstance.post('/activities', {
        leadId: id,
        content: newNote.trim(),
      });

      if (data.success) {
        showToast('Note added to timeline', 'success');
        setNewNote('');
        // Append note directly to state for speed or refetch
        setActivities((prev) => [data.data, ...prev]);
      }
    } catch (error) {
      console.error('Error adding note:', error);
      showToast('Could not save note', 'error');
    }
  };

  const handleEditNote = async (noteId) => {
    if (!editingNoteContent.trim()) return;

    try {
      const { data } = await axiosInstance.put(`/activities/${noteId}`, {
        content: editingNoteContent.trim(),
      });

      if (data.success) {
        showToast('Note updated', 'success');
        setActivities((prev) =>
          prev.map((act) => (act._id === noteId ? data.data : act))
        );
        setEditingNoteId(null);
        setEditingNoteContent('');
      }
    } catch (error) {
      console.error('Error updating note:', error);
      showToast('Failed to update note', 'error');
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (window.confirm('Delete this note?')) {
      try {
        const { data } = await axiosInstance.delete(`/activities/${noteId}`);
        if (data.success) {
          showToast('Note removed from timeline', 'success');
          setActivities((prev) => prev.filter((act) => act._id !== noteId));
        }
      } catch (error) {
        console.error('Error deleting note:', error);
        showToast('Failed to delete note', 'error');
      }
    }
  };

  const getTimelineIcon = (type) => {
    switch (type) {
      case 'system':
        return <Sparkles className="h-4 w-4 text-indigo-400" />;
      case 'note':
        return <MessageSquare className="h-4 w-4 text-emerald-400" />;
      case 'status_change':
        return <History className="h-4 w-4 text-violet-400" />;
      case 'priority_change':
        return <AlertCircle className="h-4 w-4 text-amber-400" />;
      default:
        return <Clock className="h-4 w-4 text-slate-400" />;
    }
  };

  const getTimelineBg = (type) => {
    switch (type) {
      case 'system': return 'bg-indigo-500/10 border border-indigo-500/20';
      case 'note': return 'bg-emerald-500/10 border border-emerald-500/20';
      case 'status_change': return 'bg-violet-500/10 border border-violet-500/20';
      case 'priority_change': return 'bg-amber-500/10 border border-amber-500/20';
      default: return 'bg-slate-800 border border-slate-700/50';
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

  if (loading && !lead) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-6 w-32 bg-slate-800/40 rounded-xl shimmer-loader relative overflow-hidden" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 h-96 bg-slate-800/40 rounded-3xl border border-slate-800/60 shimmer-loader relative overflow-hidden" />
          <div className="lg:col-span-2 h-[500px] bg-slate-800/40 rounded-3xl border border-slate-800/60 shimmer-loader relative overflow-hidden" />
        </div>
      </div>
    );
  }

  const leadSources = ['Website', 'LinkedIn', 'Instagram', 'Facebook', 'Referral', 'Email Campaign', 'Other'];
  const leadStatuses = ['New', 'Contacted', 'Converted', 'Lost'];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      {/* Back Button */}
      <Link 
        to="/leads" 
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-slate-200 transition-colors uppercase tracking-wider"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Pipeline</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Lead Metadata Card */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-panel p-6 rounded-3xl shadow-xl relative overflow-hidden">
            {/* Header info */}
            <div className="pb-5 border-b border-slate-800/40 flex justify-between items-start gap-4">
              <div>
                <h3 className="text-xl font-extrabold text-slate-200 font-sans leading-snug">
                  {lead?.fullName}
                </h3>
                <span className="text-xs text-indigo-400 font-semibold">{lead?.company}</span>
              </div>
              <button
                onClick={handleDeleteLead}
                className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all cursor-pointer"
                title="Delete Lead"
              >
                <Trash2 className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Quick Status/Priority Updates */}
            <div className="py-5 border-b border-slate-800/40 space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-500 uppercase tracking-wide">Status</span>
                <select
                  value={editForm.status}
                  onChange={(e) => handleUpdateStatusOrPriority('status', e.target.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold ${getStatusBadge(editForm.status)} bg-slate-900/60 focus:outline-none cursor-pointer`}
                >
                  {leadStatuses.map(st => (
                    <option key={st} value={st} className="bg-slate-950 text-slate-300 font-semibold">{st}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-500 uppercase tracking-wide">Priority</span>
                <select
                  value={editForm.priority}
                  onChange={(e) => handleUpdateStatusOrPriority('priority', e.target.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold ${getPriorityColor(editForm.priority)} bg-slate-900/60 focus:outline-none cursor-pointer`}
                >
                  <option value="Low" className="bg-slate-950 text-slate-300 font-semibold">Low</option>
                  <option value="Medium" className="bg-slate-950 text-slate-300 font-semibold">Medium</option>
                  <option value="High" className="bg-slate-950 text-slate-300 font-semibold">High</option>
                </select>
              </div>
            </div>

            {/* Edit details form or display list */}
            {isEditing ? (
              <form onSubmit={handleSaveDetails} className="pt-5 space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
                  <input
                    type="text"
                    value={editForm.fullName}
                    onChange={(e) => setEditForm(prev => ({ ...prev, fullName: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950/40 border border-slate-800/80 text-slate-200 text-xs font-semibold focus:outline-none focus:border-indigo-500/50"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Email</label>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950/40 border border-slate-800/80 text-slate-200 text-xs font-semibold focus:outline-none focus:border-indigo-500/50"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Phone</label>
                  <input
                    type="text"
                    value={editForm.phone}
                    onChange={(e) => setEditForm(prev => ({ ...prev, phone: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950/40 border border-slate-800/80 text-slate-200 text-xs font-semibold focus:outline-none focus:border-indigo-500/50"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Company</label>
                  <input
                    type="text"
                    value={editForm.company}
                    onChange={(e) => setEditForm(prev => ({ ...prev, company: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950/40 border border-slate-800/80 text-slate-200 text-xs font-semibold focus:outline-none focus:border-indigo-500/50"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Source</label>
                  <select
                    value={editForm.source}
                    onChange={(e) => setEditForm(prev => ({ ...prev, source: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950/40 border border-slate-800/80 text-slate-300 text-xs font-semibold focus:outline-none focus:border-indigo-500/50 cursor-pointer"
                  >
                    {leadSources.map(src => (
                      <option key={src} value={src}>{src}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Follow-Up Date</label>
                  <input
                    type="date"
                    value={editForm.followUpDate}
                    onChange={(e) => setEditForm(prev => ({ ...prev, followUpDate: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950/40 border border-slate-800/80 text-slate-200 text-xs font-semibold focus:outline-none focus:border-indigo-500/50"
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="flex-1 py-2 rounded-xl border border-slate-850 hover:border-slate-800 text-slate-400 text-xs font-semibold hover:text-slate-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/10 cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            ) : (
              <div className="pt-5 space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-500 uppercase tracking-wide">Email</span>
                  <div className="flex items-center gap-1.5 text-slate-300 font-semibold max-w-[170px] overflow-hidden">
                    <Mail className="h-3.5 w-3.5 text-slate-500 flex-shrink-0" />
                    <span className="truncate">{lead?.email}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-500 uppercase tracking-wide">Phone</span>
                  <div className="flex items-center gap-1.5 text-slate-300 font-semibold">
                    <Phone className="h-3.5 w-3.5 text-slate-500 flex-shrink-0" />
                    <span>{lead?.phone}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-500 uppercase tracking-wide">Source</span>
                  <span className="font-semibold text-slate-300">{lead?.source}</span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-500 uppercase tracking-wide">Follow Up</span>
                  <div className="flex items-center gap-1.5 text-slate-300 font-semibold">
                    <Calendar className="h-3.5 w-3.5 text-slate-500 flex-shrink-0" />
                    <span>
                      {lead?.followUpDate 
                        ? new Date(lead.followUpDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                        : 'Not Scheduled'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-4 border-t border-slate-800/40">
                  <span className="font-bold text-slate-500 uppercase tracking-wide">Created At</span>
                  <span className="text-slate-500 font-semibold">
                    {lead?.createdAt && new Date(lead.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>

                <button
                  onClick={() => setIsEditing(true)}
                  className="w-full mt-4 py-2.5 rounded-xl border border-slate-800 hover:border-indigo-500/20 bg-slate-900/10 hover:bg-indigo-600/5 text-slate-400 hover:text-indigo-400 font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Edit Details</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Unified Activity Timeline */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-6 rounded-3xl shadow-xl flex flex-col h-[650px]">
            <h3 className="text-base font-bold text-slate-200 pb-4 border-b border-slate-800/40 mb-5 flex items-center gap-2">
              <History className="h-5 w-5 text-indigo-400" />
              <span>Activity Timeline & Timeline History</span>
            </h3>

            {/* Note Entry Field */}
            <form onSubmit={handleAddNote} className="mb-6">
              <div className="relative">
                <textarea
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Draft a follow-up summary, call note, or next actions..."
                  className="w-full px-4 py-3 pb-12 rounded-2xl bg-slate-950/30 border border-slate-800/80 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500/40 text-xs font-semibold resize-none h-24"
                  required
                />
                <div className="absolute right-3.5 bottom-3.5">
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md shadow-indigo-600/10 transition-all cursor-pointer"
                  >
                    Add Entry
                  </button>
                </div>
              </div>
            </form>

            {/* Timeline Stream */}
            <div className="flex-grow overflow-y-auto pr-1 space-y-5 relative">
              {/* Line strip indicator */}
              <div className="absolute left-[17.5px] top-2 bottom-2 w-[1px] bg-slate-800/60 pointer-events-none" />

              {activities.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6">
                  <Clock className="h-10 w-10 text-slate-600/40 mb-3" />
                  <p className="text-sm font-semibold text-slate-500">Timeline is quiet</p>
                  <p className="text-xs text-slate-600 mt-1">Activities and system updates appear here.</p>
                </div>
              ) : (
                activities.map((act) => (
                  <div key={act._id} className="flex gap-4 items-start relative group">
                    {/* Icon Column */}
                    <div className={`h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0 z-10 ${getTimelineBg(act.type)}`}>
                      {getTimelineIcon(act.type)}
                    </div>

                    {/* Timeline Bubble Content */}
                    <div className="flex-1 bg-slate-900/15 border border-slate-800/40 rounded-2xl p-4 relative">
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <h4 className="text-xs font-extrabold text-slate-300">
                            {act.title}
                          </h4>
                          <span className="text-[10px] text-slate-500 font-semibold mt-0.5 block">
                            {new Date(act.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            {act.createdBy && ` • by ${act.createdBy.name}`}
                          </span>
                        </div>

                        {/* Edit/Delete controls for notes */}
                        {act.type === 'note' && (
                          <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => {
                                setEditingNoteId(act._id);
                                setEditingNoteContent(act.content);
                              }}
                              className="p-1 rounded text-slate-500 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all cursor-pointer"
                              title="Edit Note"
                            >
                              <Edit3 className="h-3 w-3" />
                            </button>
                            <button
                              onClick={() => handleDeleteNote(act._id)}
                              className="p-1 rounded text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all cursor-pointer"
                              title="Delete Note"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Content Section */}
                      <div className="mt-2 text-xs text-slate-400 leading-relaxed font-medium">
                        {editingNoteId === act._id ? (
                          <div className="space-y-2 mt-1">
                            <textarea
                              value={editingNoteContent}
                              onChange={(e) => setEditingNoteContent(e.target.value)}
                              className="w-full p-2.5 rounded-xl bg-slate-950/50 border border-slate-800 text-slate-200 text-xs font-semibold focus:outline-none"
                            />
                            <div className="flex gap-2 justify-end">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingNoteId(null);
                                  setEditingNoteContent('');
                                }}
                                className="px-2.5 py-1 text-[10px] font-bold text-slate-400 border border-slate-850 rounded-lg hover:text-slate-200 cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => handleEditNote(act._id)}
                                className="px-2.5 py-1 text-[10px] font-bold text-white bg-indigo-600 rounded-lg hover:bg-indigo-500 cursor-pointer"
                              >
                                Save Note
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p>{act.content}</p>
                        )}
                      </div>

                    </div>
                  </div>
                ))
              )}
            </div>

          </div>
        </div>

      </div>
    </motion.div>
  );
};

export default LeadDetails;
