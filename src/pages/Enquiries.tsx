import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Enquiry } from '../types';
import { supabase } from '../lib/supabase';
import { formatDate } from '../lib/utils';
import { useToast } from '../context/ToastContext';
import {
  MessageSquareText,
  Search,
  RefreshCw,
  Phone,
  Mail,
  Car,
  Disc3,
  Trash2,
  Eye,
  X,
  MessageCircle,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Sparkles,
  FileText,
  Hash,
  Layers,
} from 'lucide-react';

const STATUS_OPTIONS = ['New', 'Contacted', 'Quoted', 'Converted', 'Closed'] as const;

function getStatusBadgeClasses(status: string): string {
  switch (status) {
    case 'New':
      return 'bg-red-50 text-red-700 border-red-200';
    case 'Contacted':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'Quoted':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'Converted':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'Closed':
      return 'bg-slate-100 text-slate-600 border-slate-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

export const Enquiries: React.FC = () => {
  const { success, error: toastError, info } = useToast();

  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [sourceFilter, setSourceFilter] = useState<string>('ALL');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Detail & Delete modals
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);
  const [enquiryToDelete, setEnquiryToDelete] = useState<Enquiry | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchEnquiries = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('enquiries')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setEnquiries(data || []);
    } catch (err: any) {
      toastError('Failed to Load Enquiries', err.message || 'Please check Supabase enquiries table.');
    } finally {
      setLoading(false);
    }
  }, [toastError]);

  useEffect(() => {
    fetchEnquiries();
  }, [fetchEnquiries]);

  // Unique sources for dropdown
  const availableSources = useMemo(() => {
    const set = new Set<string>();
    enquiries.forEach((e) => {
      if (e.source) set.add(e.source);
    });
    return Array.from(set).sort();
  }, [enquiries]);

  // Summary counts
  const stats = useMemo(() => {
    const total = enquiries.length;
    const newCount = enquiries.filter((e) => e.status === 'New').length;
    const inProgress = enquiries.filter((e) => e.status === 'Contacted' || e.status === 'Quoted').length;
    const converted = enquiries.filter((e) => e.status === 'Converted').length;
    return { total, newCount, inProgress, converted };
  }, [enquiries]);

  // Filtered list
  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((item) => {
      if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
      if (sourceFilter !== 'ALL' && item.source !== sourceFilter) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = [
          item.reference_no,
          item.customer_name,
          item.phone,
          item.email,
          item.product_name,
          item.vehicle_manufacturer,
          item.vehicle_model,
          item.vehicle_variant,
          item.tyre_size,
          item.message,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [enquiries, statusFilter, sourceFilter, searchQuery]);

  // Update status inline
  const handleStatusChange = async (enquiry: Enquiry, newStatus: string) => {
    setUpdatingId(enquiry.id);
    try {
      const updatedAt = new Date().toISOString();
      const { error } = await supabase
        .from('enquiries')
        .update({ status: newStatus, updated_at: updatedAt })
        .eq('id', enquiry.id);

      if (error) throw error;

      setEnquiries((prev) =>
        prev.map((e) => (e.id === enquiry.id ? { ...e, status: newStatus, updated_at: updatedAt } : e))
      );
      if (selectedEnquiry?.id === enquiry.id) {
        setSelectedEnquiry({ ...selectedEnquiry, status: newStatus, updated_at: updatedAt });
      }
      info('Status Updated', `${enquiry.reference_no} marked as "${newStatus}".`);
    } catch (err: any) {
      toastError('Update Failed', err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  // Delete enquiry
  const confirmDelete = async () => {
    if (!enquiryToDelete) return;
    setDeleting(true);
    try {
      const { error } = await supabase
        .from('enquiries')
        .delete()
        .eq('id', enquiryToDelete.id);

      if (error) throw error;

      setEnquiries((prev) => prev.filter((e) => e.id !== enquiryToDelete.id));
      if (selectedEnquiry?.id === enquiryToDelete.id) {
        setSelectedEnquiry(null);
      }
      success('Enquiry Deleted', `Removed enquiry ${enquiryToDelete.reference_no}.`);
      setEnquiryToDelete(null);
    } catch (err: any) {
      toastError('Delete Failed', err.message);
    } finally {
      setDeleting(false);
    }
  };

  const buildWhatsAppLink = (item: Enquiry) => {
    const digits = item.phone.replace(/\D/g, '');
    const phoneWithCode = digits.length === 10 ? `91${digits}` : digits;
    const vehicle = [item.vehicle_manufacturer, item.vehicle_model, item.vehicle_variant]
      .filter(Boolean)
      .join(' ');
    const text = `Hello ${item.customer_name}, thank you for your enquiry (${item.reference_no}) with Vishnu Enterprises${
      item.product_name ? ` for ${item.product_name}` : ''
    }${item.tyre_size ? ` (${item.tyre_size})` : ''}${vehicle ? ` - ${vehicle}` : ''}. Qty: ${
      item.quantity
    }. How can we assist you?`;
    return `https://wa.me/${phoneWithCode}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <MessageSquareText className="w-7 h-7 text-red-600" />
            <span>Customer Enquiries</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Live tyre quotes, callback requests, and fitment leads submitted from the website.
          </p>
        </div>

        <button
          onClick={fetchEnquiries}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition-colors shadow-sm cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Leads</span>
            <Layers className="w-4 h-4 text-slate-400" />
          </div>
          <p className="text-2xl font-black text-slate-900 mt-1">{stats.total}</p>
        </div>

        <div className="bg-white rounded-2xl border border-red-200/70 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-red-600">New Enquiries</span>
            <Sparkles className="w-4 h-4 text-red-500" />
          </div>
          <p className="text-2xl font-black text-red-600 mt-1">{stats.newCount}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600">Contacted / Quoted</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-black text-slate-900 mt-1">{stats.inProgress}</p>
        </div>

        <div className="bg-white rounded-2xl border border-emerald-200/70 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Converted</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-black text-emerald-600 mt-1">{stats.converted}</p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by ref no, customer name, phone, car model, tyre size..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-500 transition-all font-medium"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-red-500/30"
          >
            <option value="ALL">All Statuses</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-red-500/30"
          >
            <option value="ALL">All Sources</option>
            {availableSources.map((src) => (
              <option key={src} value={src}>
                {src}
              </option>
            ))}
          </select>

          <span className="text-xs font-semibold text-slate-500 px-1">
            Showing <strong className="text-slate-900">{filteredEnquiries.length}</strong> of {enquiries.length}
          </span>
        </div>
      </div>

      {/* Enquiries Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center text-slate-500">
            <Loader2 className="w-7 h-7 animate-spin text-red-600 mb-2" />
            <p className="text-xs font-semibold">Loading customer enquiries...</p>
          </div>
        ) : filteredEnquiries.length === 0 ? (
          <div className="py-16 text-center px-4">
            <MessageSquareText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-800">No Enquiries Found</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              {enquiries.length === 0
                ? 'Customer enquiries submitted from your main website will appear here automatically.'
                : 'Try adjusting your search query or status filter.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4">Ref & Date</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Tyre / Vehicle Fitment</th>
                  <th className="py-3.5 px-4">Qty</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredEnquiries.map((item) => {
                  const vehicleLabel = [
                    item.vehicle_manufacturer,
                    item.vehicle_model,
                    item.vehicle_variant,
                  ]
                    .filter(Boolean)
                    .join(' ');

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Ref & Date */}
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <div className="font-mono font-bold text-slate-900 text-xs">{item.reference_no}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{formatDate(item.created_at)}</div>
                        <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-semibold">
                          {item.source || 'Website'}
                        </span>
                      </td>

                      {/* Customer */}
                      <td className="py-3.5 px-4 align-top">
                        <div className="font-bold text-slate-900">{item.customer_name}</div>
                        <a
                          href={`tel:${item.phone}`}
                          className="inline-flex items-center gap-1 text-slate-600 hover:text-red-600 mt-0.5 font-medium"
                        >
                          <Phone className="w-3 h-3" />
                          <span>{item.phone}</span>
                        </a>
                        {item.email && (
                          <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
                            <Mail className="w-3 h-3" />
                            <span>{item.email}</span>
                          </div>
                        )}
                      </td>

                      {/* Tyre / Vehicle */}
                      <td className="py-3.5 px-4 align-top max-w-xs">
                        {item.product_name && (
                          <div className="font-bold text-slate-900 flex items-center gap-1.5">
                            <Disc3 className="w-3.5 h-3.5 text-red-500 shrink-0" />
                            <span className="truncate">{item.product_name}</span>
                          </div>
                        )}
                        {item.tyre_size && (
                          <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-red-50 text-red-700 border border-red-100 font-mono text-[11px] font-bold">
                            {item.tyre_size}
                          </span>
                        )}
                        {vehicleLabel && (
                          <div className="flex items-center gap-1 text-[11px] text-slate-600 mt-1">
                            <Car className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="truncate">{vehicleLabel}</span>
                          </div>
                        )}
                        {item.message && (
                          <p className="text-[11px] text-slate-500 mt-1 line-clamp-1 italic">
                            "{item.message}"
                          </p>
                        )}
                      </td>

                      {/* Qty */}
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 font-bold">
                          {item.quantity}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <select
                          value={item.status}
                          disabled={updatingId === item.id}
                          onChange={(e) => handleStatusChange(item, e.target.value)}
                          className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer focus:outline-none ${getStatusBadgeClasses(
                            item.status
                          )}`}
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st} className="bg-white text-slate-900">
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <a
                            href={buildWhatsAppLink(item)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
                            title="Reply on WhatsApp"
                          >
                            <MessageCircle className="w-4 h-4" />
                          </a>
                          <button
                            onClick={() => setSelectedEnquiry(item)}
                            className="p-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
                            title="View Full Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setEnquiryToDelete(item)}
                            className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors cursor-pointer"
                            title="Delete Enquiry"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* View Enquiry Detail Modal */}
      {selectedEnquiry && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <div>
                <div className="flex items-center gap-2">
                  <Hash className="w-4 h-4 text-red-600" />
                  <h3 className="font-black text-slate-900 text-sm">{selectedEnquiry.reference_no}</h3>
                  <span
                    className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${getStatusBadgeClasses(
                      selectedEnquiry.status
                    )}`}
                  >
                    {selectedEnquiry.status}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Submitted {formatDate(selectedEnquiry.created_at)} via {selectedEnquiry.source}
                </p>
              </div>
              <button
                onClick={() => setSelectedEnquiry(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400">Customer Name</span>
                  <p className="font-bold text-slate-900 mt-0.5">{selectedEnquiry.customer_name}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400">Phone</span>
                  <p className="font-bold text-slate-900 mt-0.5">{selectedEnquiry.phone}</p>
                </div>
                <div className="col-span-2">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Email</span>
                  <p className="font-medium text-slate-700 mt-0.5">{selectedEnquiry.email || 'Not provided'}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                <div className="col-span-2">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Requested Tyre / Product</span>
                  <p className="font-bold text-slate-900 mt-0.5">
                    {selectedEnquiry.product_name || 'General Fitment Enquiry'}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400">Tyre Size</span>
                  <p className="font-mono font-bold text-red-600 mt-0.5">
                    {selectedEnquiry.tyre_size || '—'}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400">Quantity</span>
                  <p className="font-bold text-slate-900 mt-0.5">{selectedEnquiry.quantity} Tyres</p>
                </div>
                <div className="col-span-2">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Vehicle</span>
                  <p className="font-semibold text-slate-800 mt-0.5">
                    {[
                      selectedEnquiry.vehicle_manufacturer,
                      selectedEnquiry.vehicle_model,
                      selectedEnquiry.vehicle_variant,
                    ]
                      .filter(Boolean)
                      .join(' • ') || 'Not specified'}
                  </p>
                </div>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1 mb-1">
                  <FileText className="w-3.5 h-3.5" /> Customer Message
                </span>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-700 whitespace-pre-wrap">
                  {selectedEnquiry.message || 'No additional message provided.'}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <select
                  value={selectedEnquiry.status}
                  disabled={updatingId === selectedEnquiry.id}
                  onChange={(e) => handleStatusChange(selectedEnquiry, e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white font-bold text-slate-800 text-xs"
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      Status: {st}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${selectedEnquiry.phone}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-black text-white font-bold transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call</span>
                  </a>
                  <a
                    href={buildWhatsAppLink(selectedEnquiry)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {enquiryToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-sm p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-black text-slate-900">Delete Enquiry?</h3>
            <p className="text-xs text-slate-500 mt-1.5">
              Are you sure you want to delete enquiry{' '}
              <strong className="text-slate-800">{enquiryToDelete.reference_no}</strong> from{' '}
              <strong className="text-slate-800">{enquiryToDelete.customer_name}</strong>? This cannot be undone.
            </p>
            <div className="flex items-center justify-center gap-2.5 mt-5">
              <button
                onClick={() => setEnquiryToDelete(null)}
                disabled={deleting}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleting}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
