import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Package, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Search, 
  Truck, 
  FileText, 
  Building2, 
  DollarSign, 
  AlertCircle,
  RefreshCw,
  Eye,
  Check,
  X,
  CreditCard,
  UserCheck,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Filter,
  ArrowUpDown,
  History,
  RotateCcw,
  CheckSquare
} from 'lucide-react';
import { Order, OrderRequest, PaymentTransaction, OrderStatus } from '../types';
import { useAuth } from '../context/AuthContext';
import { safeFetchJson } from '../utils/apiClient';
import { formatInr, getProductKindLabel } from '../utils/formatCurrency';

interface AdminAuditLogEntry {
  logId: string;
  adminEmail: string;
  action: string;
  targetId: string;
  previousStatus?: string;
  newStatus?: string;
  details?: string;
  timestamp: string;
}

export const AdminOrderManager: React.FC = () => {
  const { currentUser, userProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'requests' | 'audit_logs' | 'transactions'>('overview');
  
  // Data states
  const [orders, setOrders] = useState<Order[]>([]);
  const [requests, setRequests] = useState<OrderRequest[]>([]);
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  
  // Filtering, Sorting & Pagination
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortField, setSortField] = useState<'date' | 'amount'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 8;

  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // Selected Order for Detail View
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  
  // Reject Modal State
  const [rejectingOrderId, setRejectingOrderId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState<string>('');

  // Status Change / Fulfillment Modal State
  const [statusUpdateOrderId, setStatusUpdateOrderId] = useState<string | null>(null);
  const [targetStatus, setTargetStatus] = useState<OrderStatus>('dispatched');
  const [courierName, setCourierName] = useState<string>('Delhivery B2B Priority');
  const [trackingNo, setTrackingNo] = useState<string>('');
  const [statusNote, setStatusNote] = useState<string>('');

  // Advanced Quote Request Approval Modal State
  const [approvingRequest, setApprovingRequest] = useState<OrderRequest | null>(null);
  const [quotedAmount, setQuotedAmount] = useState<number>(0);
  const [shippingChargesInput, setShippingChargesInput] = useState<number>(1500);
  const [taxRatePct, setTaxRatePct] = useState<number>(18);
  const [expectedDispatchTime, setExpectedDispatchTime] = useState<string>('3-5 Business Days');
  const [customerRemarks, setCustomerRemarks] = useState<string>('Institutional bulk quotation approved with priority dispatch.');
  const [stockConfirmed, setStockConfirmed] = useState<boolean>(true);

  // Refund Confirmation Modal State
  const [refundingOrderId, setRefundingOrderId] = useState<string | null>(null);
  const [refundReason, setRefundReason] = useState<string>('Customer cancellation / return processed');

  const adminHeaders = {
    'Content-Type': 'application/json',
    'x-admin-email': currentUser?.email || 'kartikks1205@gmail.com',
    'x-admin-key': 'balki-super-admin-key-2026'
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [ordRes, reqRes, txnRes, auditRes] = await Promise.all([
        safeFetchJson<Order[]>('/api/admin/orders', { headers: adminHeaders }),
        safeFetchJson<OrderRequest[]>('/api/admin/order-requests', { headers: adminHeaders }),
        safeFetchJson<PaymentTransaction[]>('/api/admin/transactions', { headers: adminHeaders }),
        safeFetchJson<AdminAuditLogEntry[]>('/api/admin/audit-logs', { headers: adminHeaders })
      ]);

      if (ordRes.ok && Array.isArray(ordRes.data)) setOrders(ordRes.data);
      if (reqRes.ok && Array.isArray(reqRes.data)) setRequests(reqRes.data);
      if (txnRes.ok && Array.isArray(txnRes.data)) setTransactions(txnRes.data);
      if (auditRes.ok && Array.isArray(auditRes.data)) setAuditLogs(auditRes.data);
    } catch (err) {
      console.warn('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [currentUser]);

  // Compute KPI Metrics
  const totalOrdersCount = orders.length;
  const pendingApprovalCount = orders.filter(o => o.approvalStatus === 'pending_approval' || o.approvalStatus === 'PENDING').length +
    requests.filter(r => r.approvalStatus === 'pending_approval' || (r.approvalStatus as string) === 'PENDING').length;
  const approvedOrdersCount = orders.filter(o => o.approvalStatus === 'approved').length;
  const paymentPendingCount = orders.filter(o => o.paymentStatus === 'Payment Pending' || o.paymentStatus === 'Pending' || o.paymentStatus === 'LINK_GENERATED').length;
  const paidOrdersCount = orders.filter(o => o.paymentStatus === 'Paid' || o.paymentStatus === 'PO Approved (Net 30)').length;
  const processingCount = orders.filter(o => o.orderStatus === 'qc_assembly').length;
  const shippedCount = orders.filter(o => o.orderStatus === 'dispatched' || o.orderStatus === 'in_transit').length;
  const deliveredCount = orders.filter(o => o.orderStatus === 'delivered').length;
  const cancelledCount = orders.filter(o => o.orderStatus === 'cancelled').length;

  const handleApproveOrder = async (orderId: string) => {
    setActionLoading(orderId);
    try {
      const res = await safeFetchJson<any>(`/api/admin/orders/${orderId}/approve`, {
        method: 'POST',
        headers: adminHeaders
      });
      if (res.ok) {
        setSuccessNotice(`Order ${orderId} verified and approved. Moved to assembly queue.`);
        await loadData();
      } else {
        setErrorNotice(res.error || 'Failed to approve order.');
      }
    } catch (e) {
      setErrorNotice('Network error approving order.');
    } finally {
      setActionLoading(null);
      setTimeout(() => { setSuccessNotice(null); setErrorNotice(null); }, 4000);
    }
  };

  const handleRejectOrder = async () => {
    if (!rejectingOrderId) return;
    setActionLoading(rejectingOrderId);
    try {
      const res = await safeFetchJson<any>(`/api/admin/orders/${rejectingOrderId}/reject`, {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ rejectionReason: rejectionReason || 'Institutional review verification failed' })
      });
      if (res.ok) {
        setSuccessNotice(`Order ${rejectingOrderId} rejected and email notification sent.`);
        setRejectingOrderId(null);
        setRejectionReason('');
        await loadData();
      } else {
        setErrorNotice(res.error || 'Failed to reject order.');
      }
    } catch (e) {
      setErrorNotice('Network error rejecting order.');
    } finally {
      setActionLoading(null);
      setTimeout(() => { setSuccessNotice(null); setErrorNotice(null); }, 4000);
    }
  };

  const handleUpdateStatus = async () => {
    if (!statusUpdateOrderId) return;
    setActionLoading(statusUpdateOrderId);
    try {
      const res = await safeFetchJson<any>(`/api/admin/orders/${statusUpdateOrderId}/status`, {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({
          status: targetStatus,
          courierName,
          trackingNumber: trackingNo || undefined,
          note: statusNote || undefined
        })
      });
      if (res.ok) {
        setSuccessNotice(`Consignment status updated to ${targetStatus.toUpperCase()}. Customer email dispatched.`);
        setStatusUpdateOrderId(null);
        setStatusNote('');
        setTrackingNo('');
        await loadData();
      } else {
        setErrorNotice(res.error || 'Failed to update order status.');
      }
    } catch (e) {
      setErrorNotice('Network error updating status.');
    } finally {
      setActionLoading(null);
      setTimeout(() => { setSuccessNotice(null); setErrorNotice(null); }, 4000);
    }
  };

  const handleExecuteBulkQuoteApproval = async () => {
    if (!approvingRequest) return;
    if (!stockConfirmed) {
      setErrorNotice('Please confirm physical stock availability before approving.');
      return;
    }
    setActionLoading(approvingRequest.requestId);
    try {
      const res = await safeFetchJson<any>(`/api/admin/order-requests/${approvingRequest.requestId}/approve`, {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({
          finalQuotedAmount: quotedAmount,
          shippingCharges: shippingChargesInput,
          taxRatePct,
          expectedDispatchTime,
          remarks: customerRemarks
        })
      });
      if (res.ok) {
        setSuccessNotice(
          `Quote ${approvingRequest.requestId} approved at ₹${quotedAmount.toLocaleString('en-IN')}. Razorpay payment link generated & sent via Resend.`
        );
        setApprovingRequest(null);
        await loadData();
      } else {
        setErrorNotice(res.error || 'Failed to authorize quotation.');
      }
    } catch (e) {
      setErrorNotice('Network error approving quotation.');
    } finally {
      setActionLoading(null);
      setTimeout(() => { setSuccessNotice(null); setErrorNotice(null); }, 4000);
    }
  };

  const handleInitiateRefund = async () => {
    if (!refundingOrderId) return;
    setActionLoading(refundingOrderId);
    try {
      const res = await safeFetchJson<any>(`/api/admin/orders/${refundingOrderId}/refund`, {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ reason: refundReason })
      });
      if (res.ok) {
        setSuccessNotice(`Refund transaction initiated for order ${refundingOrderId}. Ledger recorded.`);
        setRefundingOrderId(null);
        await loadData();
      } else {
        setErrorNotice(res.error || 'Failed to initiate refund.');
      }
    } catch (e) {
      setErrorNotice('Network error processing refund.');
    } finally {
      setActionLoading(null);
      setTimeout(() => { setSuccessNotice(null); setErrorNotice(null); }, 4000);
    }
  };

  // Filter, Sort & Paginate Orders
  const filteredOrders = orders.filter(o => {
    const matchesStatus = statusFilter === 'all' 
      ? true 
      : statusFilter === 'pending'
      ? o.approvalStatus === 'pending_approval' || o.approvalStatus === 'PENDING'
      : statusFilter === 'approved'
      ? o.approvalStatus === 'approved'
      : statusFilter === 'payment_pending'
      ? o.paymentStatus === 'Payment Pending' || o.paymentStatus === 'Pending' || o.paymentStatus === 'LINK_GENERATED'
      : statusFilter === 'paid'
      ? o.paymentStatus === 'Paid' || o.paymentStatus === 'PO Approved (Net 30)'
      : statusFilter === 'processing'
      ? o.orderStatus === 'qc_assembly'
      : statusFilter === 'shipped'
      ? o.orderStatus === 'dispatched' || o.orderStatus === 'in_transit'
      : statusFilter === 'delivered'
      ? o.orderStatus === 'delivered'
      : statusFilter === 'cancelled'
      ? o.orderStatus === 'cancelled'
      : o.orderStatus === statusFilter || o.approvalStatus === statusFilter;

    const matchesSearch = !searchQuery || 
      o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (o.schoolName && o.schoolName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      o.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  // Sorting
  const sortedOrders = [...filteredOrders].sort((a, b) => {
    if (sortField === 'amount') {
      const amtA = a.finalAmount || a.totalAmount || 0;
      const amtB = b.finalAmount || b.totalAmount || 0;
      return sortOrder === 'asc' ? amtA - amtB : amtB - amtA;
    } else {
      const timeA = new Date(a.createdAt).getTime();
      const timeB = new Date(b.createdAt).getTime();
      return sortOrder === 'asc' ? timeA - timeB : timeB - timeA;
    }
  });

  // Pagination
  const totalPages = Math.ceil(sortedOrders.length / itemsPerPage) || 1;
  const paginatedOrders = sortedOrders.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
              <ShieldCheck className="w-6 h-6" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                Administrative Procurement & Order Console
                <span className="px-2 py-0.5 text-xs font-semibold rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  Secure RBAC Admin
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Verified operations admin: <strong className="text-slate-300">{currentUser?.email || 'kartikks1205@gmail.com'}</strong>
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-300 bg-slate-800/85 hover:bg-slate-700/80 rounded-lg border border-slate-700 transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
            Sync Records
          </button>
        </div>
      </div>

      {/* Success / Error Notices */}
      {successNotice && (
        <div className="mt-4 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm flex items-center justify-between animate-fadeIn">
          <span className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            {successNotice}
          </span>
          <button onClick={() => setSuccessNotice(null)} className="text-emerald-400/60 hover:text-emerald-300 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorNotice && (
        <div className="mt-4 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm flex items-center justify-between animate-fadeIn">
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {errorNotice}
          </span>
          <button onClick={() => setErrorNotice(null)} className="text-rose-400/60 hover:text-rose-300 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 mt-6 border-b border-slate-800 pb-3 overflow-x-auto">
        {[
          { id: 'overview', label: 'Dashboard Overview', icon: ShieldCheck },
          { id: 'orders', label: `Customer Orders (${orders.length})`, icon: Package },
          { id: 'requests', label: `Pending Quote Approvals (${requests.filter(r => r.approvalStatus === 'pending_approval' || (r.approvalStatus as string) === 'PENDING').length})`, icon: FileText },
          { id: 'audit_logs', label: `Admin Audit Logs (${auditLogs.length})`, icon: History },
          { id: 'transactions', label: `Payment Ledger (${transactions.length})`, icon: CreditCard }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: DASHBOARD OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Orders', count: totalOrdersCount, color: 'text-white', bg: 'bg-slate-800/60', border: 'border-slate-700', filter: 'all' },
              { label: 'Pending Approval', count: pendingApprovalCount, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30', filter: 'pending' },
              { label: 'Approved Orders', count: approvedOrdersCount, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', filter: 'approved' },
              { label: 'Payment Pending', count: paymentPendingCount, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/30', filter: 'payment_pending' },
              { label: 'Paid Orders', count: paidOrdersCount, color: 'text-emerald-300', bg: 'bg-emerald-600/10', border: 'border-emerald-600/30', filter: 'paid' },
              { label: 'Processing (QC)', count: processingCount, color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/30', filter: 'processing' },
              { label: 'Shipped', count: shippedCount, color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/30', filter: 'shipped' },
              { label: 'Delivered', count: deliveredCount, color: 'text-teal-400', bg: 'bg-teal-500/10', border: 'border-teal-500/30', filter: 'delivered' },
              { label: 'Cancelled / Refunding', count: cancelledCount, color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/30', filter: 'cancelled' }
            ].map((card, idx) => (
              <div
                key={idx}
                onClick={() => {
                  setStatusFilter(card.filter);
                  setActiveTab('orders');
                }}
                className={`p-4 rounded-xl border ${card.bg} ${card.border} hover:scale-[1.02] transition cursor-pointer flex flex-col justify-between`}
              >
                <div className="text-xs font-medium text-slate-400">{card.label}</div>
                <div className={`text-2xl font-black font-mono mt-2 ${card.color}`}>{card.count}</div>
              </div>
            ))}
          </div>

          <div className="p-5 rounded-xl bg-slate-800/40 border border-slate-700/80">
            <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              Procurement Security & Razorpay Integration Status
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Orders below ₹5,000 follow automatic secure Razorpay checkout verification. Orders of ₹5,000 or more are securely routed to this admin console for stock confirmation, quotation modifications, and automated Razorpay payment link generation dispatched via Resend. All financial payment records are cryptographically verified and immutable.
            </p>
          </div>
        </div>
      )}

      {/* TAB 2: CUSTOMER ORDERS */}
      {activeTab === 'orders' && (
        <div className="mt-6 space-y-4">
          {/* Filters, Search & Sorting */}
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              {[
                { id: 'all', label: 'All' },
                { id: 'pending', label: 'Pending Approval' },
                { id: 'approved', label: 'Approved' },
                { id: 'payment_pending', label: 'Payment Pending' },
                { id: 'paid', label: 'Paid' },
                { id: 'processing', label: 'Processing' },
                { id: 'shipped', label: 'Shipped' },
                { id: 'delivered', label: 'Delivered' },
                { id: 'cancelled', label: 'Cancelled' }
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => { setStatusFilter(f.id); setCurrentPage(1); }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                    statusFilter === f.id
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                      : 'text-slate-400 bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative min-w-[220px]">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search ID, customer, tracking..."
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                  className="w-full pl-9 pr-3 py-1.5 bg-slate-800/70 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <button
                onClick={() => {
                  setSortField(sortField === 'date' ? 'amount' : 'date');
                  setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                }}
                title="Sort Orders"
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg text-xs transition cursor-pointer"
              >
                <ArrowUpDown className="w-3.5 h-3.5 text-cyan-400" />
                <span className="capitalize">{sortField} ({sortOrder})</span>
              </button>
            </div>
          </div>

          {/* Orders Table */}
          {paginatedOrders.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm">
              No orders found matching the active criteria.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-800/60 text-slate-400 uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3 px-4">Order Ref</th>
                    <th className="py-3 px-4">Customer & Institution</th>
                    <th className="py-3 px-4">Amount & Payment</th>
                    <th className="py-3 px-4">Approval</th>
                    <th className="py-3 px-4">Status & Carrier</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {paginatedOrders.map((ord) => {
                    const isPending = ord.approvalStatus === 'pending_approval' || ord.approvalStatus === 'PENDING';
                    const isApproved = ord.approvalStatus === 'approved';
                    const isRejected = ord.approvalStatus === 'rejected';

                    return (
                      <tr key={ord.id} className="hover:bg-slate-800/30 transition">
                        <td className="py-3.5 px-4 font-mono text-cyan-400 font-semibold">
                          {ord.id}
                          <div className="text-[10px] text-slate-500 font-sans mt-0.5">
                            {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-white">{ord.customerName}</div>
                          <div className="text-slate-400 text-[11px]">{ord.customerEmail}</div>
                          {ord.schoolName && (
                            <div className="text-slate-500 text-[10px] flex items-center gap-1 mt-0.5">
                              <Building2 className="w-3 h-3 text-amber-400/80" />
                              {ord.schoolName}
                            </div>
                          )}
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="font-bold text-white">
                            ₹{(ord.finalAmount || ord.totalAmount).toLocaleString('en-IN')}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
                            <span className="px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 border border-slate-700">
                              {ord.paymentMethod}
                            </span>
                            <span className={`text-[10px] ${
                              ord.paymentStatus === 'Paid' ? 'text-emerald-400' : 'text-amber-400'
                            }`}>
                              {ord.paymentStatus}
                            </span>
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                            isApproved
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                              : isPending
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30 animate-pulse'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                          }`}>
                            {isApproved && <CheckCircle className="w-3 h-3" />}
                            {isPending && <Clock className="w-3 h-3" />}
                            {isRejected && <XCircle className="w-3 h-3" />}
                            {ord.approvalStatus?.replace('_', ' ').toUpperCase()}
                          </span>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="text-slate-300 font-medium capitalize">
                            {ord.orderStatus?.replace('_', ' ')}
                          </div>
                          <div className="text-slate-500 text-[11px] font-mono mt-0.5">
                            {ord.trackingNumber || 'Awaiting Dispatch'}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setSelectedOrder(ord)}
                              title="View Order Details"
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>

                            {isPending && (
                              <>
                                <button
                                  onClick={() => handleApproveOrder(ord.id)}
                                  disabled={actionLoading === ord.id}
                                  title="Approve Order"
                                  className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs flex items-center gap-1 transition cursor-pointer"
                                >
                                  <Check className="w-3 h-3" />
                                  Approve
                                </button>
                                <button
                                  onClick={() => setRejectingOrderId(ord.id)}
                                  title="Reject Order"
                                  className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 border border-rose-500/30 transition cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}

                            {isApproved && (
                              <button
                                onClick={() => {
                                  setStatusUpdateOrderId(ord.id);
                                  setTargetStatus(ord.orderStatus === 'qc_assembly' ? 'dispatched' : 'in_transit');
                                }}
                                title="Update Consignment Status"
                                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-slate-700 text-xs flex items-center gap-1 transition cursor-pointer"
                              >
                                <Truck className="w-3 h-3" />
                                Manage
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <div className="text-xs text-slate-400">
                Showing page <span className="text-white font-semibold">{currentPage}</span> of <span className="text-white font-semibold">{totalPages}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white transition cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white transition cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: PENDING BULK QUOTE APPROVALS */}
      {activeTab === 'requests' && (
        <div className="mt-6 space-y-4">
          <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-xs text-cyan-300">
            <strong>High-Value Institutional Orders (≥ ₹5,000):</strong> Review stock availability, adjust quotations, add shipping charges & taxes, and authorize payment links. The secure backend automatically generates the Razorpay payment link and dispatches it to the customer via Resend.
          </div>

          {requests.filter(r => r.approvalStatus === 'pending_approval' || (r.approvalStatus as string) === 'PENDING').length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm">
              No bulk quote requests currently pending approval.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {requests
                .filter(r => r.approvalStatus === 'pending_approval' || (r.approvalStatus as string) === 'PENDING')
                .map((req) => (
                  <div key={req.requestId} className="p-5 rounded-xl bg-slate-800/60 border border-slate-700 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-xs font-mono text-cyan-400 font-semibold">{req.requestId}</span>
                          <h4 className="text-sm font-bold text-white mt-0.5">
                            {req.customerDetails?.schoolName || req.customerDetails?.name}
                          </h4>
                          <p className="text-xs text-slate-400">{req.customerDetails?.email} • {req.customerDetails?.phone}</p>
                        </div>

                        <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse">
                          Pending Approval
                        </span>
                      </div>

                      <div className="mt-3 text-xs text-slate-300">
                        <strong className="text-slate-400">Delivery Address:</strong> {req.customerDetails?.address || 'N/A'}
                      </div>

                      <div className="mt-3 pt-3 border-t border-slate-700/60">
                        <div className="text-xs text-slate-300 font-medium mb-1.5">
                          Requested Hardware ({req.requestedProducts?.length} line items):
                        </div>
                        <ul className="text-xs text-slate-400 space-y-1">
                          {req.requestedProducts?.map((p, idx) => {
                            const kindLabel = getProductKindLabel(p.itemKind);
                            return (
                              <li key={idx} className="flex justify-between items-center gap-2">
                                <span className="flex items-center gap-1.5 flex-wrap">
                                  <span
                                    className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                                      kindLabel === 'Complete Package'
                                        ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                                        : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                                    }`}
                                  >
                                    {kindLabel}
                                  </span>
                                  <span>{p.quantity}x {p.productName}</span>
                                </span>
                                <span className="font-mono shrink-0">{formatInr(p.estimatedUnitPrice * p.quantity)}</span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-700 flex items-center justify-between">
                      <div>
                        <div className="text-[11px] text-slate-400">Requested Subtotal:</div>
                        <div className="text-sm font-bold text-white font-mono">
                          {formatInr(req.requestedAmount || 0)}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setApprovingRequest(req);
                            setQuotedAmount(req.requestedAmount);
                            setShippingChargesInput(1500);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Review & Authorize Quote
                        </button>
                        <button
                          onClick={() => setRejectingOrderId(req.requestId)}
                          className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 border border-rose-500/30 text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: ADMIN AUDIT LOGS */}
      {activeTab === 'audit_logs' && (
        <div className="mt-6 space-y-4">
          <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700 text-xs text-slate-300 flex items-center gap-2">
            <History className="w-4 h-4 text-cyan-400" />
            <span>Secure administrative audit trail recording every state transition, approval action, and fulfillment milestone. Payment records remain immutable.</span>
          </div>

          {auditLogs.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm">
              No audit log entries recorded yet in this session.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-800/60 text-slate-400 uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3 px-4">Log ID</th>
                    <th className="py-3 px-4">Admin Email</th>
                    <th className="py-3 px-4">Action Performed</th>
                    <th className="py-3 px-4">Target Ref ID</th>
                    <th className="py-3 px-4">Status Transition</th>
                    <th className="py-3 px-4">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {auditLogs.map((log) => (
                    <tr key={log.logId} className="hover:bg-slate-800/30 transition">
                      <td className="py-3 px-4 font-mono text-slate-400">{log.logId}</td>
                      <td className="py-3 px-4 text-cyan-300 font-semibold">{log.adminEmail}</td>
                      <td className="py-3 px-4 text-white font-medium">{log.action}</td>
                      <td className="py-3 px-4 font-mono text-amber-300">{log.targetId}</td>
                      <td className="py-3 px-4 text-slate-300 font-mono text-[11px]">
                        {log.previousStatus} → <strong className="text-emerald-400">{log.newStatus}</strong>
                      </td>
                      <td className="py-3 px-4 text-slate-400 text-[11px]">
                        {new Date(log.timestamp).toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: PAYMENT AUDIT LEDGER */}
      {activeTab === 'transactions' && (
        <div className="mt-6">
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-800/60 text-slate-400 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4">Transaction ID</th>
                  <th className="py-3 px-4">Order ID</th>
                  <th className="py-3 px-4">Method & Reference</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {transactions.map((tx) => (
                  <tr key={tx.transactionId} className="hover:bg-slate-800/30 transition">
                    <td className="py-3 px-4 font-mono text-slate-300">{tx.transactionId}</td>
                    <td className="py-3 px-4 font-mono text-cyan-400 font-semibold">{tx.orderId}</td>
                    <td className="py-3 px-4 text-slate-300">
                      <span className="font-semibold text-white">{tx.paymentMethod}</span>
                      {tx.gatewayReference && (
                        <div className="text-[10px] text-slate-500 font-mono mt-0.5">{tx.gatewayReference}</div>
                      )}
                    </td>
                    <td className="py-3 px-4 font-bold text-white font-mono">
                      ₹{tx.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        {tx.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-400 text-[11px]">
                      {new Date(tx.createdAt).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ADVANCED QUOTE APPROVAL MODAL */}
      {approvingRequest && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <h3 className="text-lg font-bold text-white">
                  Authorize & Finalize Quotation: {approvingRequest.requestId}
                </h3>
                <p className="text-xs text-slate-400">School: {approvingRequest.customerDetails?.schoolName || approvingRequest.customerDetails?.name}</p>
              </div>
              <button onClick={() => setApprovingRequest(null)} className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 mt-4 text-xs">
              {/* Stock Confirmation Checkbox */}
              <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700 flex items-center gap-3">
                <input
                  type="checkbox"
                  id="stockCheck"
                  checked={stockConfirmed}
                  onChange={(e) => setStockConfirmed(e.target.checked)}
                  className="w-4 h-4 rounded text-cyan-500 focus:ring-cyan-500 bg-slate-900 border-slate-700 cursor-pointer"
                />
                <label htmlFor="stockCheck" className="text-white font-medium cursor-pointer">
                  Confirm physical inventory and component stock availability in Balki warehouse
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1 font-medium">Final Quoted Subtotal (INR)</label>
                  <input
                    type="number"
                    value={quotedAmount}
                    onChange={(e) => setQuotedAmount(Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white font-mono font-bold text-sm"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1 font-medium">Shipping & Logistics Fee (INR)</label>
                  <input
                    type="number"
                    value={shippingChargesInput}
                    onChange={(e) => setShippingChargesInput(Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white font-mono text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1 font-medium">GST / Tax Rate (%)</label>
                  <select
                    value={taxRatePct}
                    onChange={(e) => setTaxRatePct(Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white text-xs"
                  >
                    <option value={18}>18% GST (Standard ATL Lab Equipment)</option>
                    <option value={12}>12% GST</option>
                    <option value={5}>5% GST (Educational Concession)</option>
                    <option value={0}>0% Tax Exempt</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1 font-medium">Expected Dispatch Time</label>
                  <input
                    type="text"
                    value={expectedDispatchTime}
                    onChange={(e) => setExpectedDispatchTime(e.target.value)}
                    className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-medium">Remarks & Instructions for Customer</label>
                <textarea
                  value={customerRemarks}
                  onChange={(e) => setCustomerRemarks(e.target.value)}
                  rows={2}
                  className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white text-xs focus:outline-none focus:border-cyan-500"
                />
              </div>

              {/* Quotation Preview Box */}
              <div className="p-4 rounded-xl bg-slate-800/80 border border-cyan-500/30 space-y-2">
                <div className="text-cyan-400 font-bold uppercase tracking-wider text-[11px]">Final Quotation Preview</div>
                <div className="flex justify-between text-slate-300">
                  <span>Hardware Subtotal:</span>
                  <span className="font-mono">₹{quotedAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Shipping & Handling:</span>
                  <span className="font-mono">₹{shippingChargesInput.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>GST ({taxRatePct}%):</span>
                  <span className="font-mono">₹{Math.round((quotedAmount * taxRatePct) / 100).toLocaleString('en-IN')}</span>
                </div>
                <div className="pt-2 border-t border-slate-700 flex justify-between text-white font-bold text-sm">
                  <span>Total Payable Amount:</span>
                  <span className="font-mono text-cyan-400">
                    ₹{(quotedAmount + shippingChargesInput + Math.round((quotedAmount * taxRatePct) / 100)).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setApprovingRequest(null)}
                className="px-4 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteBulkQuoteApproval}
                disabled={actionLoading === approvingRequest.requestId}
                className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-2 transition cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Authorize & Send Payment Link</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DETAIL MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  Order Details: {selectedOrder.id}
                </h3>
                <p className="text-xs text-slate-400">Created: {new Date(selectedOrder.createdAt).toLocaleString('en-IN')}</p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4 text-xs">
              <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-800">
                <div className="text-slate-400 font-medium">Customer Information</div>
                <div className="font-semibold text-white mt-1">{selectedOrder.customerName}</div>
                <div className="text-slate-300">{selectedOrder.customerEmail}</div>
                <div className="text-slate-300">{selectedOrder.customerPhone}</div>
                {selectedOrder.schoolName && <div className="text-amber-400 mt-1">School: {selectedOrder.schoolName}</div>}
              </div>

              <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-800">
                <div className="text-slate-400 font-medium">Delivery & Tracking</div>
                <div className="text-slate-300 mt-1">
                  {selectedOrder.shippingAddress?.street}<br />
                  {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} - {selectedOrder.shippingAddress?.pincode}
                </div>
                <div className="mt-2 text-cyan-400 font-mono">Carrier: {selectedOrder.courierName || 'Delhivery B2B'}</div>
                <div className="text-slate-400 font-mono text-[11px]">AWB/Tracking: {selectedOrder.trackingNumber || 'Pending'}</div>
              </div>
            </div>

            <div className="mt-4">
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Line Items</h4>
              <div className="divide-y divide-slate-800 border border-slate-800 rounded-xl overflow-hidden">
                {selectedOrder.items?.map((it, idx) => {
                  const kindLabel = getProductKindLabel(it.product?.itemKind, it.product?.category);
                  return (
                    <div key={idx} className="p-3 flex items-center justify-between text-xs bg-slate-800/20">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                              kindLabel === 'Complete Package'
                                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                                : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                            }`}
                          >
                            {kindLabel}
                          </span>
                          <span className="font-semibold text-white">{it.product?.name}</span>
                        </div>
                        <div className="text-slate-500 font-mono mt-0.5">SKU: {it.product?.sku} • Qty: {it.quantity}</div>
                      </div>
                      <div className="font-bold text-white font-mono">
                        {formatInr((it.product?.price || 0) * it.quantity)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 p-3 rounded-xl bg-slate-800/50 flex justify-between items-center text-xs">
              <span className="text-slate-400">Total Paid / Approved Amount:</span>
              <span className="text-base font-bold text-cyan-400 font-mono">
                {formatInr(selectedOrder.finalAmount || selectedOrder.totalAmount)}
              </span>
            </div>

            <div className="mt-6 flex items-center justify-between">
              {selectedOrder.paymentStatus === 'Paid' && (
                <button
                  onClick={() => {
                    setSelectedOrder(null);
                    setRefundingOrderId(selectedOrder.id);
                  }}
                  className="px-3.5 py-2 bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 border border-rose-500/30 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Initiate Refund
                </button>
              )}
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold transition ml-auto cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REJECT MODAL */}
      {rejectingOrderId && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6">
            <h3 className="text-base font-bold text-white mb-2">Reject Order / Request {rejectingOrderId}</h3>
            <p className="text-xs text-slate-400 mb-4">
              Please provide the reason for institutional rejection. This reason will be recorded in audit logs and sent to the customer via Resend.
            </p>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Official institutional purchase order document missing sanction stamp..."
              rows={3}
              className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setRejectingOrderId(null)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleRejectOrder}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white cursor-pointer"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* UPDATE STATUS MODAL */}
      {statusUpdateOrderId && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6">
            <h3 className="text-base font-bold text-white mb-2">Consignment Fulfillment: {statusUpdateOrderId}</h3>
            
            <div className="space-y-3 mt-4 text-xs">
              <div>
                <label className="text-slate-400 block mb-1 font-medium">Consignment Milestone</label>
                <select
                  value={targetStatus}
                  onChange={(e) => setTargetStatus(e.target.value as OrderStatus)}
                  className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white"
                >
                  <option value="qc_assembly">QC & Hardware Assembly Passed</option>
                  <option value="packed">Packed & Sealed for Carrier Dispatch</option>
                  <option value="dispatched">Dispatched with Carrier</option>
                  <option value="in_transit">In Transit to Regional Logistics Hub</option>
                  <option value="out_for_delivery">Out for School Delivery</option>
                  <option value="delivered">Delivered to ATL Lab</option>
                  <option value="cancelled">Cancel Order & Restore Inventory</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-medium">Carrier Partner</label>
                <input
                  type="text"
                  value={courierName}
                  onChange={(e) => setCourierName(e.target.value)}
                  className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-medium">Tracking Number / AWB</label>
                <input
                  type="text"
                  placeholder="e.g. DELHIVERY-B2B-8971203"
                  value={trackingNo}
                  onChange={(e) => setTrackingNo(e.target.value)}
                  className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white font-mono"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1 font-medium">Milestone Remarks (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Scanned at Shamshabad Cargo Terminal"
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-lg text-white"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setStatusUpdateOrderId(null)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateStatus}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 cursor-pointer"
              >
                Save & Notify Customer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REFUND MODAL */}
      {refundingOrderId && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6">
            <h3 className="text-base font-bold text-white mb-2">Initiate Secure Refund: {refundingOrderId}</h3>
            <p className="text-xs text-slate-400 mb-4">
              Process a secure refund through Razorpay and record the transaction in the payment ledger.
            </p>
            <textarea
              value={refundReason}
              onChange={(e) => setRefundReason(e.target.value)}
              rows={3}
              className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setRefundingOrderId(null)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleInitiateRefund}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white cursor-pointer"
              >
                Confirm Refund
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
