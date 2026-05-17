import { useState, useEffect } from 'react';
import axios from 'axios';
import './index.css';

const API = 'http://localhost:5000/api';

function App() {
  const [activeTab, setActiveTab] = useState('login');
  const [user, setUser] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(false);
  const [requestLoading, setRequestLoading] = useState(false);

  // Admin: pending requests & all tenants
  const [pendingRequests, setPendingRequests] = useState([]);
  const [allTenants, setAllTenants] = useState([]);
  const [adminTab, setAdminTab] = useState('requests');

  // Complaints
  const [myComplaints, setMyComplaints] = useState([]);
  const [allComplaints, setAllComplaints] = useState([]);
  const [showComplaintForm, setShowComplaintForm] = useState(false);
  const [complaintData, setComplaintData] = useState({ category: 'maintenance', title: '', description: '' });
  const [complaintLoading, setComplaintLoading] = useState(false);

  // Notices
  const [notices, setNotices] = useState([]);
  const [showNoticeForm, setShowNoticeForm] = useState(false);
  const [noticeData, setNoticeData] = useState({ title: '', content: '', priority: 'normal' });
  const [noticeLoading, setNoticeLoading] = useState(false);

  // Payments
  const [myPayments, setMyPayments] = useState([]);
  const [allPayments, setAllPayments] = useState([]);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [showPaymentHistory, setShowPaymentHistory] = useState(false);

  // Login State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Register State
  const [registerData, setRegisterData] = useState({ name: '', email: '', password: '', phone: '', role: 'tenant' });
  const [registerLoading, setRegisterLoading] = useState(false);
  const [registerError, setRegisterError] = useState('');
  const [registerSuccess, setRegisterSuccess] = useState('');

  // Add/Edit Room State (Admin)
  const [showRoomForm, setShowRoomForm] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [newRoom, setNewRoom] = useState({ roomNo: '', type: 'double', capacity: 2, rentPerMonth: 8500, floor: '', description: '' });

  // ─── helpers ──────────────────────────────────────────────
  const token = () => localStorage.getItem('token');
  const headers = () => ({ Authorization: `Bearer ${token()}` });

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  useEffect(() => {
    if (user) {
      fetchRooms();
      fetchNotices();
      if (user.role === 'tenant') {
        fetchMyRequests();
        fetchMyComplaints();
        fetchMyPayments();
      } else {
        fetchPendingRequests();
        fetchAllComplaints();
        fetchAllTenants();
        fetchAllPayments();
      }
    }
  }, [user]);

  // ─── fetch functions ───────────────────────────────────────
  const fetchRooms = async () => {
    setLoadingRooms(true);
    try {
      const res = await axios.get(`${API}/rooms`, { headers: headers() });
      setRooms(res.data);
    } catch (err) { console.error(err); }
    finally { setLoadingRooms(false); }
  };

  const fetchMyRequests = async () => {
    try {
      const res = await axios.get(`${API}/room-requests/my-requests`, { headers: headers() });
      setMyRequests(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchPendingRequests = async () => {
    try {
      const res = await axios.get(`${API}/room-requests`, { headers: headers() });
      setPendingRequests(res.data.filter(r => r.status === 'pending'));
    } catch (err) { console.error(err); }
  };

  const fetchMyComplaints = async () => {
    try {
      const res = await axios.get(`${API}/complaints/my-complaints`, { headers: headers() });
      setMyComplaints(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchAllComplaints = async () => {
    try {
      const res = await axios.get(`${API}/complaints`, { headers: headers() });
      setAllComplaints(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchNotices = async () => {
    try {
      const res = await axios.get(`${API}/notices`, { headers: headers() });
      setNotices(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchMyPayments = async () => {
    try {
      const res = await axios.get(`${API}/payments/my-payments`, { headers: headers() });
      setMyPayments(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchAllPayments = async () => {
    try {
      const res = await axios.get(`${API}/payments`, { headers: headers() });
      setAllPayments(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchAllTenants = async () => {
    try {
      const res = await axios.get(`${API}/auth/tenants`, { headers: headers() });
      setAllTenants(res.data);
    } catch (err) { console.error(err); }
  };

  // ─── payment ───────────────────────────────────────────────
  const handlePayment = async (amount) => {
    if (!window.confirm(`Confirm payment of ₹${amount.toLocaleString()} for this month?`)) return;
    setPaymentLoading(true);
    try {
      const res = await axios.post(`${API}/payments/pay`, {}, { headers: headers() });
      alert(`✅ ${res.data.message}\nTransaction ID: ${res.data.payment.transactionId}`);
      fetchMyPayments();
    } catch (err) {
      alert('❌ ' + (err.response?.data?.message || 'Payment failed'));
    } finally {
      setPaymentLoading(false);
    }
  };

  // ─── vacate room ───────────────────────────────────────────
  const handleVacate = async () => {
    if (!window.confirm('Are you sure you want to vacate your room? This cannot be undone.')) return;
    try {
      await axios.post(`${API}/payments/vacate`, {}, { headers: headers() });
      alert('✅ Room vacated successfully.');
      fetchMyRequests();
      fetchRooms();
    } catch (err) {
      alert('❌ ' + (err.response?.data?.message || 'Failed to vacate room'));
    }
  };

  // ─── complaints ────────────────────────────────────────────
  const submitComplaint = async () => {
    if (!complaintData.title || !complaintData.description) {
      alert('Please fill in all fields'); return;
    }
    setComplaintLoading(true);
    try {
      await axios.post(`${API}/complaints`, complaintData, { headers: headers() });
      alert('✅ Complaint submitted!');
      setShowComplaintForm(false);
      setComplaintData({ category: 'maintenance', title: '', description: '' });
      fetchMyComplaints();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit complaint');
    } finally { setComplaintLoading(false); }
  };

  const updateComplaintStatus = async (id, status, adminNote) => {
    try {
      await axios.put(`${API}/complaints/${id}/status`, { status, adminNote }, { headers: headers() });
      fetchAllComplaints();
    } catch (err) { alert('Failed to update complaint'); }
  };

  // ─── notices ───────────────────────────────────────────────
  const submitNotice = async () => {
    if (!noticeData.title || !noticeData.content) {
      alert('Please fill in all fields'); return;
    }
    setNoticeLoading(true);
    try {
      await axios.post(`${API}/notices`, noticeData, { headers: headers() });
      alert('✅ Notice posted!');
      setShowNoticeForm(false);
      setNoticeData({ title: '', content: '', priority: 'normal' });
      fetchNotices();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to post notice');
    } finally { setNoticeLoading(false); }
  };

  const deleteNotice = async (id) => {
    if (!window.confirm('Delete this notice?')) return;
    try {
      await axios.delete(`${API}/notices/${id}`, { headers: headers() });
      fetchNotices();
    } catch (err) { alert('Failed to delete notice'); }
  };

  // ─── room requests ─────────────────────────────────────────
  const approveRequest = async (requestId) => {
    if (!window.confirm('Approve this request?')) return;
    try {
      await axios.put(`${API}/room-requests/${requestId}/approve`, {}, { headers: headers() });
      alert('✅ Request Approved!');
      fetchPendingRequests();
      fetchRooms();
      fetchAllTenants();
    } catch (err) {
      alert('❌ ' + (err.response?.data?.message || err.message));
    }
  };

  const rejectRequest = async (requestId) => {
    if (!window.confirm('Reject this request?')) return;
    try {
      await axios.put(`${API}/room-requests/${requestId}/reject`, {}, { headers: headers() });
      alert('✅ Request Rejected!');
      fetchPendingRequests();
    } catch (err) {
      alert('❌ ' + (err.response?.data?.message || err.message));
    }
  };

  const requestRoom = async (roomId) => {
    setRequestLoading(true);
    try {
      await axios.post(`${API}/room-requests`, { roomId }, { headers: headers() });
      alert('✅ Room request submitted successfully!');
      fetchMyRequests();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to request room');
    } finally { setRequestLoading(false); }
  };

  // ─── rooms (admin) ─────────────────────────────────────────
  const saveRoom = async (e) => {
    e.preventDefault();
    try {
      if (editingRoom) {
        await axios.put(`${API}/rooms/${editingRoom._id}`, newRoom, { headers: headers() });
      } else {
        await axios.post(`${API}/rooms`, newRoom, { headers: headers() });
      }
      alert('✅ Room saved!');
      setShowRoomForm(false);
      setEditingRoom(null);
      setNewRoom({ roomNo: '', type: 'double', capacity: 2, rentPerMonth: 8500, floor: '', description: '' });
      fetchRooms();
    } catch (err) { alert(err.response?.data?.message || 'Failed to save room'); }
  };

  const deleteRoom = async (roomId) => {
    if (!window.confirm('Delete this room?')) return;
    try {
      await axios.delete(`${API}/rooms/${roomId}`, { headers: headers() });
      alert('✅ Room deleted!');
      fetchRooms();
    } catch (err) { alert('Failed to delete room'); }
  };

  const editRoom = (room) => {
    setEditingRoom(room);
    setNewRoom({ roomNo: room.roomNo, type: room.type, capacity: room.capacity, rentPerMonth: room.rentPerMonth, floor: room.floor, description: room.description || '' });
    setShowRoomForm(true);
  };

  // ─── auth ──────────────────────────────────────────────────
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError('');
    try {
      const res = await axios.post(`${API}/auth/login`, { email: loginEmail, password: loginPassword });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data));
      setUser(res.data);
    } catch (err) {
      setLoginError(err.response?.data?.message || 'Invalid email or password');
    } finally { setLoginLoading(false); }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegisterLoading(true);
    setRegisterError('');
    setRegisterSuccess('');
    try {
      await axios.post(`${API}/auth/register`, registerData);
      setRegisterSuccess('Account created! Please login.');
      setRegisterData({ name: '', email: '', password: '', phone: '', role: 'tenant' });
      setActiveTab('login');
    } catch (err) {
      setRegisterError(err.response?.data?.message || 'Registration failed');
    } finally { setRegisterLoading(false); }
  };

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    setMyRequests([]);
    setMyComplaints([]);
    setMyPayments([]);
    setNotices([]);
  };

  // ══════════════════════════════════════════════════════════
  //  NOTICE BANNER (shown on both dashboards)
  // ══════════════════════════════════════════════════════════
  const NoticeBanner = () => {
    if (notices.length === 0) return null;
    const priorityStyle = {
      urgent:    'bg-red-50 border-red-400 text-red-800',
      important: 'bg-yellow-50 border-yellow-400 text-yellow-800',
      normal:    'bg-blue-50 border-blue-300 text-blue-800'
    };
    const priorityIcon = { urgent: '🚨', important: '⚠️', normal: '📢' };
    return (
      <div className="mb-6 space-y-2">
        {notices.slice(0, 3).map(n => (
          <div key={n._id} className={`border-l-4 rounded-xl p-4 ${priorityStyle[n.priority]}`}>
            <div className="flex justify-between items-start">
              <div>
                <p className="font-semibold text-sm">{priorityIcon[n.priority]} {n.title}</p>
                <p className="text-sm mt-1 opacity-80">{n.content}</p>
                <p className="text-xs mt-1 opacity-60">Posted by {n.adminId?.name} • {new Date(n.createdAt).toLocaleDateString('en-IN')}</p>
              </div>
              {user?.role !== 'tenant' && (
                <button onClick={() => deleteNotice(n._id)} className="text-xs opacity-50 hover:opacity-100 ml-4">✕</button>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  // ══════════════════════════════════════════════════════════
  //  TENANT DASHBOARD
  // ══════════════════════════════════════════════════════════
  const TenantDashboard = () => {
    const approvedReq = myRequests.find(r => r.status === 'approved');
    const rent = approvedReq?.roomId?.rentPerMonth || 0;
    const hasActiveRequest = myRequests.some(r => r.status === 'pending' || r.status === 'approved');
    const currentMonthPaid = myPayments.some(p => {
      const now = new Date();
      const month = now.toLocaleString('en-IN', { month: 'long', year: 'numeric' });
      return p.month === month && p.status === 'paid';
    });

    return (
      <div className="p-6 max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Tenant Dashboard</h1>
            <p className="text-gray-500 mt-1">Welcome back, {user?.name}</p>
          </div>
          <button onClick={handleLogout} className="px-6 py-2 bg-red-600 text-white rounded-2xl hover:bg-red-700">Logout</button>
        </div>

        {/* Notice Banner */}
        <NoticeBanner />

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          {/* My Room */}
          <div className="bg-white p-6 rounded-3xl shadow">
            <h3 className="text-sm font-medium text-gray-500 mb-3">My Room</h3>
            {approvedReq ? (
              <>
                <p className="text-2xl font-bold text-green-600">Room {approvedReq.roomId?.roomNo}</p>
                <p className="text-sm text-gray-500 mt-1">{approvedReq.roomId?.type?.toUpperCase()} • Floor {approvedReq.roomId?.floor}</p>
                <button
                  onClick={handleVacate}
                  className="mt-4 w-full py-2 bg-red-100 text-red-700 rounded-xl text-sm hover:bg-red-200 font-medium"
                >
                  🚪 Vacate Room
                </button>
              </>
            ) : (
              <p className="text-2xl font-bold text-gray-400">Not Allocated</p>
            )}
          </div>

          {/* Payment */}
          <div className="bg-white p-6 rounded-3xl shadow">
            <h3 className="text-sm font-medium text-gray-500 mb-3">Monthly Rent</h3>
            {rent > 0 ? (
              <>
                <p className="text-2xl font-bold text-orange-600">₹ {rent.toLocaleString()}</p>
                {currentMonthPaid ? (
                  <div className="mt-4">
                    <span className="inline-block px-4 py-2 bg-green-100 text-green-700 rounded-xl text-sm font-medium">✅ Paid this month</span>
                  </div>
                ) : (
                  <button
                    onClick={() => handlePayment(rent)}
                    disabled={paymentLoading}
                    className="mt-4 w-full py-2 bg-orange-600 text-white rounded-xl text-sm hover:bg-orange-700 disabled:opacity-70"
                  >
                    {paymentLoading ? 'Processing...' : '💳 Pay Now'}
                  </button>
                )}
                <button
                  onClick={() => setShowPaymentHistory(true)}
                  className="mt-2 w-full py-2 bg-gray-100 text-gray-600 rounded-xl text-sm hover:bg-gray-200"
                >
                  View Payment History
                </button>
              </>
            ) : (
              <p className="text-2xl font-bold text-gray-400">No dues</p>
            )}
          </div>

          {/* Complaints */}
          <div className="bg-white p-6 rounded-3xl shadow">
            <h3 className="text-sm font-medium text-gray-500 mb-3">My Complaints</h3>
            <p className="text-2xl font-bold text-red-600">{myComplaints.filter(c => c.status !== 'resolved').length} open</p>
            <p className="text-sm text-gray-400">{myComplaints.length} total</p>
            <button
              onClick={() => setShowComplaintForm(true)}
              className="mt-4 w-full py-2 bg-red-600 text-white rounded-xl text-sm hover:bg-red-700"
            >
              + Raise Complaint
            </button>
          </div>
        </div>

        {/* Payment History Modal */}
        {showPaymentHistory && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl p-8 w-full max-w-lg shadow-2xl max-h-[80vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Payment History</h2>
                <button onClick={() => setShowPaymentHistory(false)} className="text-gray-400 hover:text-gray-600 text-2xl">✕</button>
              </div>
              {myPayments.length === 0 ? (
                <p className="text-gray-500">No payments made yet.</p>
              ) : (
                <div className="space-y-3">
                  {myPayments.map(p => (
                    <div key={p._id} className="border rounded-2xl p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-semibold">₹ {p.amount.toLocaleString()}</p>
                          <p className="text-sm text-gray-500">{p.month} • Room {p.roomId?.roomNo}</p>
                          <p className="text-xs text-gray-400 mt-1">TXN: {p.transactionId}</p>
                        </div>
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">✓ Paid</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Complaint Form Modal */}
        {showComplaintForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl p-8 w-full max-w-lg shadow-2xl">
              <h2 className="text-2xl font-bold mb-6">Raise a Complaint</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <select value={complaintData.category} onChange={e => setComplaintData({...complaintData, category: e.target.value})} className="w-full px-4 py-3 border rounded-xl">
                    <option value="maintenance">🔧 Maintenance</option>
                    <option value="noise">🔊 Noise</option>
                    <option value="cleanliness">🧹 Cleanliness</option>
                    <option value="security">🔒 Security</option>
                    <option value="other">📝 Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Title</label>
                  <input type="text" value={complaintData.title} onChange={e => setComplaintData({...complaintData, title: e.target.value})} placeholder="Brief summary" className="w-full px-4 py-3 border rounded-xl" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <textarea value={complaintData.description} onChange={e => setComplaintData({...complaintData, description: e.target.value})} placeholder="Describe the issue..." className="w-full px-4 py-3 border rounded-xl" rows="4" />
                </div>
              </div>
              <div className="flex gap-4 mt-6">
                <button onClick={submitComplaint} disabled={complaintLoading} className="flex-1 py-3 bg-red-600 text-white rounded-2xl font-medium hover:bg-red-700 disabled:opacity-70">
                  {complaintLoading ? 'Submitting...' : 'Submit'}
                </button>
                <button onClick={() => { setShowComplaintForm(false); setComplaintData({ category: 'maintenance', title: '', description: '' }); }} className="flex-1 py-3 bg-gray-200 text-gray-700 rounded-2xl">Cancel</button>
              </div>
            </div>
          </div>
        )}

        {/* My Complaints */}
        {myComplaints.length > 0 && (
          <div className="bg-white rounded-3xl shadow p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">My Complaints</h2>
            <div className="space-y-3">
              {myComplaints.map(c => (
                <div key={c._id} className="border rounded-2xl p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium">{c.title}</p>
                      <p className="text-sm text-gray-500 mt-1 capitalize">{c.category} • {new Date(c.createdAt).toLocaleDateString('en-IN')}</p>
                      <p className="text-sm text-gray-600 mt-1">{c.description}</p>
                      {c.adminNote && <p className="text-sm text-blue-600 mt-1 italic">Admin note: {c.adminNote}</p>}
                    </div>
                    <span className={`ml-4 px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                      c.status === 'open' ? 'bg-red-100 text-red-700' :
                      c.status === 'in_progress' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-green-100 text-green-700'
                    }`}>{c.status === 'in_progress' ? 'IN PROGRESS' : c.status.toUpperCase()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* My Room Requests */}
        {myRequests.length > 0 && (
          <div className="bg-white rounded-3xl shadow p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">My Room Requests</h2>
            <div className="space-y-3">
              {myRequests.map(req => (
                <div key={req._id} className="border rounded-2xl p-4 flex justify-between items-center">
                  <div>
                    <p className="font-medium">Room {req.roomId?.roomNo ?? 'Deleted'}</p>
                    <p className="text-sm text-gray-500">{req.roomId?.type ?? '—'} • ₹{req.roomId?.rentPerMonth ?? '?'}/month</p>
                  </div>
                  <span className={`px-4 py-1 rounded-full text-sm font-medium ${
                    req.status === 'pending'  ? 'bg-yellow-100 text-yellow-700' :
                    req.status === 'approved' ? 'bg-green-100 text-green-700' :
                    req.status === 'vacated'  ? 'bg-gray-100 text-gray-600' :
                    'bg-red-100 text-red-700'
                  }`}>{req.status.toUpperCase()}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Available Rooms */}
        <div className="bg-white rounded-3xl shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Available Rooms</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {rooms.map((room) => {
              const hasActive = myRequests.some(r => r.status === 'pending' || r.status === 'approved');
              return (
                <div key={room._id} className="border rounded-3xl p-5 hover:shadow-lg transition-all">
                  <div className="flex justify-between items-start">
                    <h3 className="text-xl font-bold">Room {room.roomNo}</h3>
                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                      room.status === 'occupied'    ? 'bg-red-100 text-red-700' :
                      room.status === 'maintenance' ? 'bg-yellow-100 text-yellow-700' :
                      room.currentOccupants > 0     ? 'bg-blue-100 text-blue-700' :
                                                      'bg-green-100 text-green-700'
                    }`}>{room.currentOccupants > 0 && room.status !== 'occupied' ? `${room.currentOccupants}/${room.capacity} FILLED` : room.status.toUpperCase()}</span>
                  </div>
                  <p className="text-gray-600 mt-2">{room.type.toUpperCase()} • Capacity: {room.capacity}</p>
                  <p className="text-2xl font-semibold mt-4">₹ {room.rentPerMonth}/month</p>
                  <p className="text-sm text-gray-400 mt-1">{room.floor ? `Floor: ${room.floor}` : ''}</p>
                  <button
                    onClick={() => requestRoom(room._id)}
                    disabled={hasActive || requestLoading}
                    className={`mt-5 w-full py-2.5 rounded-2xl font-medium transition text-sm ${
                      hasActive ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                  >
                    {hasActive
                      ? (myRequests.some(r => r.status === 'approved') ? '✓ Room Assigned' : 'Request Pending')
                      : requestLoading ? 'Requesting...' : 'Request This Room'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // ══════════════════════════════════════════════════════════
  //  ADMIN DASHBOARD
  // ══════════════════════════════════════════════════════════
  const AdminDashboard = () => (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">{user.role === 'admin' ? 'Admin' : 'Warden'} Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome, {user.name}</p>
        </div>
        <button onClick={handleLogout} className="px-6 py-2 bg-red-600 text-white rounded-2xl hover:bg-red-700">Logout</button>
      </div>

      {/* Notice Banner */}
      <NoticeBanner />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-2xl shadow p-5 text-center">
          <p className="text-3xl font-bold text-blue-600">{rooms.length}</p>
          <p className="text-sm text-gray-500 mt-1">Total Rooms</p>
        </div>
        <div className="bg-white rounded-2xl shadow p-5 text-center">
          <p className="text-3xl font-bold text-green-600">{rooms.filter(r => r.status === 'available').length}</p>
          <p className="text-sm text-gray-500 mt-1">Available</p>
        </div>
        <div className="bg-white rounded-2xl shadow p-5 text-center">
          <p className="text-3xl font-bold text-yellow-600">{pendingRequests.length}</p>
          <p className="text-sm text-gray-500 mt-1">Pending Requests</p>
        </div>
        <div className="bg-white rounded-2xl shadow p-5 text-center">
          <p className="text-3xl font-bold text-red-600">{allComplaints.filter(c => c.status === 'open').length}</p>
          <p className="text-sm text-gray-500 mt-1">Open Complaints</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-8 bg-white rounded-2xl shadow p-2 w-fit">
        {['requests', 'complaints', 'tenants', 'payments', 'notices', ...(user.role === 'admin' ? ['rooms'] : [])].map(tab => (
          <button key={tab} onClick={() => setAdminTab(tab)}
            className={`px-5 py-2 rounded-xl font-medium capitalize transition text-sm ${adminTab === tab ? 'bg-blue-600 text-white' : 'text-gray-500 hover:bg-gray-100'}`}>
            {tab === 'requests'   ? `📋 Requests${pendingRequests.length > 0 ? ` (${pendingRequests.length})` : ''}` :
             tab === 'complaints' ? `🔔 Complaints${allComplaints.filter(c=>c.status==='open').length > 0 ? ` (${allComplaints.filter(c=>c.status==='open').length})` : ''}` :
             tab === 'tenants'    ? '👥 Tenants' :
             tab === 'payments'   ? '💳 Payments' :
             tab === 'notices'    ? `📢 Notices${notices.length > 0 ? ` (${notices.length})` : ''}` :
                                    '🏠 Rooms'}
          </button>
        ))}
      </div>

      {/* ── REQUESTS TAB ── */}
      {adminTab === 'requests' && (
        <div className="bg-white rounded-3xl shadow p-8 mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold">Pending Room Requests</h2>
            <span className="bg-yellow-100 text-yellow-700 px-4 py-1 rounded-full text-sm">{pendingRequests.length} pending</span>
          </div>
          {pendingRequests.length === 0 ? (
            <p className="text-gray-500">No pending requests at the moment.</p>
          ) : pendingRequests.map(req => (
            <div key={req._id} className="border rounded-2xl p-6 mb-4 hover:shadow-md transition-all">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-lg font-bold">Room {req.roomId?.roomNo ?? 'Deleted'} <span className="text-sm font-normal text-gray-500">{req.roomId?.type?.toUpperCase()} • ₹{req.roomId?.rentPerMonth}/month</span></p>
                  <div className="grid grid-cols-2 gap-1 text-sm text-gray-600 mt-2">
                    <p>👤 {req.tenantId?.name}</p>
                    <p>📧 {req.tenantId?.email}</p>
                    <p>📞 {req.tenantId?.phone}</p>
                    <p>🕐 {new Date(req.createdAt).toLocaleDateString('en-IN')}</p>
                  </div>
                </div>
                <div className="flex gap-3 ml-6">
                  <button onClick={() => approveRequest(req._id)} className="px-5 py-2 bg-green-600 text-white rounded-2xl hover:bg-green-700 text-sm font-medium">✓ Approve</button>
                  <button onClick={() => rejectRequest(req._id)} className="px-5 py-2 bg-red-600 text-white rounded-2xl hover:bg-red-700 text-sm font-medium">✗ Reject</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── COMPLAINTS TAB ── */}
      {adminTab === 'complaints' && (
        <div className="bg-white rounded-3xl shadow p-8 mb-8">
          <h2 className="text-2xl font-semibold mb-6">All Complaints</h2>
          {allComplaints.length === 0 ? (
            <p className="text-gray-500">No complaints filed yet.</p>
          ) : allComplaints.map(c => (
            <div key={c._id} className="border rounded-2xl p-6 mb-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <p className="font-bold">{c.title}</p>
                    <span className={`px-3 py-0.5 rounded-full text-xs font-medium capitalize ${
                      c.status === 'open' ? 'bg-red-100 text-red-700' :
                      c.status === 'in_progress' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-green-100 text-green-700'}`}>{c.status === 'in_progress' ? 'In Progress' : c.status}</span>
                  </div>
                  <p className="text-sm text-gray-500 capitalize mb-1">{c.category} • Room {c.roomId?.roomNo ?? 'N/A'} • {new Date(c.createdAt).toLocaleDateString('en-IN')}</p>
                  <p className="text-sm text-gray-600 mb-1">👤 {c.tenantId?.name} • 📞 {c.tenantId?.phone}</p>
                  <p className="text-sm text-gray-700">{c.description}</p>
                  {c.adminNote && <p className="text-sm text-blue-600 mt-1 italic">Note: {c.adminNote}</p>}
                </div>
                <div className="ml-6 flex flex-col gap-2 min-w-fit">
                  {c.status !== 'resolved' ? (
                    <>
                      {c.status === 'open' && (
                        <button onClick={() => updateComplaintStatus(c._id, 'in_progress', c.adminNote)} className="px-4 py-1.5 bg-yellow-500 text-white rounded-xl text-sm hover:bg-yellow-600">Mark In Progress</button>
                      )}
                      <button onClick={() => { const note = window.prompt('Add a note (optional):') ?? ''; updateComplaintStatus(c._id, 'resolved', note); }} className="px-4 py-1.5 bg-green-600 text-white rounded-xl text-sm hover:bg-green-700">Mark Resolved</button>
                    </>
                  ) : (
                    <span className="px-4 py-1.5 bg-green-100 text-green-700 rounded-xl text-sm text-center">✓ Resolved</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── TENANTS TAB ── */}
      {adminTab === 'tenants' && (
        <div className="bg-white rounded-3xl shadow p-8 mb-8">
          <h2 className="text-2xl font-semibold mb-6">All Tenants ({allTenants.length})</h2>
          {allTenants.length === 0 ? <p className="text-gray-500">No tenants registered yet.</p> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-gray-500">
                    <th className="pb-3 pr-4">Name</th>
                    <th className="pb-3 pr-4">Email</th>
                    <th className="pb-3 pr-4">Phone</th>
                    <th className="pb-3 pr-4">College</th>
                    <th className="pb-3 pr-4">Room</th>
                    <th className="pb-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {allTenants.map(t => (
                    <tr key={t._id} className="border-b hover:bg-gray-50">
                      <td className="py-4 pr-4 font-medium">{t.name}</td>
                      <td className="py-4 pr-4 text-gray-600">{t.email}</td>
                      <td className="py-4 pr-4 text-gray-600">{t.phone}</td>
                      <td className="py-4 pr-4 text-gray-600">{t.college || '—'}</td>
                      <td className="py-4 pr-4">{t.roomId ? <span className="font-medium text-green-700">Room {t.roomId.roomNo}</span> : <span className="text-gray-400">Not assigned</span>}</td>
                      <td className="py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${t.roomId ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{t.roomId ? 'Assigned' : 'Unassigned'}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── PAYMENTS TAB ── */}
      {adminTab === 'payments' && (
        <div className="bg-white rounded-3xl shadow p-8 mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold">All Payments</h2>
            <div className="text-right">
              <p className="text-2xl font-bold text-green-600">₹ {allPayments.reduce((sum, p) => sum + p.amount, 0).toLocaleString()}</p>
              <p className="text-sm text-gray-500">Total collected</p>
            </div>
          </div>
          {allPayments.length === 0 ? <p className="text-gray-500">No payments recorded yet.</p> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-gray-500">
                    <th className="pb-3 pr-4">Tenant</th>
                    <th className="pb-3 pr-4">Room</th>
                    <th className="pb-3 pr-4">Month</th>
                    <th className="pb-3 pr-4">Amount</th>
                    <th className="pb-3 pr-4">Transaction ID</th>
                    <th className="pb-3">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {allPayments.map(p => (
                    <tr key={p._id} className="border-b hover:bg-gray-50">
                      <td className="py-3 pr-4 font-medium">{p.tenantId?.name}</td>
                      <td className="py-3 pr-4">Room {p.roomId?.roomNo}</td>
                      <td className="py-3 pr-4">{p.month}</td>
                      <td className="py-3 pr-4 font-medium text-green-700">₹ {p.amount.toLocaleString()}</td>
                      <td className="py-3 pr-4 text-xs text-gray-500 font-mono">{p.transactionId}</td>
                      <td className="py-3 text-gray-500">{new Date(p.createdAt).toLocaleDateString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── NOTICES TAB ── */}
      {adminTab === 'notices' && (
        <div className="bg-white rounded-3xl shadow p-8 mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold">Notice Board</h2>
            <button onClick={() => setShowNoticeForm(true)} className="px-6 py-2 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 text-sm font-medium">+ Post Notice</button>
          </div>

          {/* Notice Form */}
          {showNoticeForm && (
            <div className="bg-gray-50 rounded-2xl p-6 mb-6">
              <h3 className="font-semibold mb-4">New Notice</h3>
              <div className="space-y-3">
                <input type="text" value={noticeData.title} onChange={e => setNoticeData({...noticeData, title: e.target.value})} placeholder="Notice title" className="w-full px-4 py-3 border rounded-xl" />
                <textarea value={noticeData.content} onChange={e => setNoticeData({...noticeData, content: e.target.value})} placeholder="Notice content..." className="w-full px-4 py-3 border rounded-xl" rows="3" />
                <select value={noticeData.priority} onChange={e => setNoticeData({...noticeData, priority: e.target.value})} className="w-full px-4 py-3 border rounded-xl">
                  <option value="normal">📢 Normal</option>
                  <option value="important">⚠️ Important</option>
                  <option value="urgent">🚨 Urgent</option>
                </select>
              </div>
              <div className="flex gap-3 mt-4">
                <button onClick={submitNotice} disabled={noticeLoading} className="flex-1 py-2.5 bg-blue-600 text-white rounded-2xl font-medium hover:bg-blue-700 disabled:opacity-70">
                  {noticeLoading ? 'Posting...' : 'Post Notice'}
                </button>
                <button onClick={() => { setShowNoticeForm(false); setNoticeData({ title: '', content: '', priority: 'normal' }); }} className="flex-1 py-2.5 bg-gray-200 text-gray-700 rounded-2xl">Cancel</button>
              </div>
            </div>
          )}

          {notices.length === 0 ? <p className="text-gray-500">No notices posted yet.</p> : (
            <div className="space-y-4">
              {notices.map(n => {
                const style = { urgent: 'bg-red-50 border-red-300', important: 'bg-yellow-50 border-yellow-300', normal: 'bg-blue-50 border-blue-200' }[n.priority];
                const icon  = { urgent: '🚨', important: '⚠️', normal: '📢' }[n.priority];
                return (
                  <div key={n._id} className={`border rounded-2xl p-5 ${style}`}>
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold">{icon} {n.title}</p>
                        <p className="text-sm text-gray-600 mt-1">{n.content}</p>
                        <p className="text-xs text-gray-400 mt-2">{new Date(n.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                      </div>
                      <button onClick={() => deleteNotice(n._id)} className="ml-4 px-3 py-1 bg-white border rounded-xl text-sm text-red-600 hover:bg-red-50">Delete</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── ROOMS TAB (admin only) ── */}
      {adminTab === 'rooms' && user.role === 'admin' && (
        <div className="bg-white rounded-3xl shadow p-8">
          <div className="flex justify-between mb-6">
            <h2 className="text-2xl font-semibold">All Rooms</h2>
            <button onClick={() => { setEditingRoom(null); setNewRoom({ roomNo: '', type: 'double', capacity: 2, rentPerMonth: 8500, floor: '', description: '' }); setShowRoomForm(true); }} className="px-6 py-2 bg-green-600 text-white rounded-2xl hover:bg-green-700 text-sm">+ Add New Room</button>
          </div>
          {showRoomForm && (
            <form onSubmit={saveRoom} className="bg-gray-50 p-6 rounded-2xl mb-8">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm mb-1">Room Number</label><input type="text" value={newRoom.roomNo} onChange={e => setNewRoom({...newRoom, roomNo: e.target.value})} className="w-full px-4 py-3 border rounded-xl" required /></div>
                <div><label className="block text-sm mb-1">Type</label><select value={newRoom.type} onChange={e => setNewRoom({...newRoom, type: e.target.value})} className="w-full px-4 py-3 border rounded-xl"><option value="single">Single</option><option value="double">Double</option><option value="triple">Triple</option></select></div>
                <div><label className="block text-sm mb-1">Capacity</label><input type="number" value={newRoom.capacity} onChange={e => setNewRoom({...newRoom, capacity: Number(e.target.value)})} className="w-full px-4 py-3 border rounded-xl" required /></div>
                <div><label className="block text-sm mb-1">Rent/Month (₹)</label><input type="number" value={newRoom.rentPerMonth} onChange={e => setNewRoom({...newRoom, rentPerMonth: Number(e.target.value)})} className="w-full px-4 py-3 border rounded-xl" required /></div>
                <div className="col-span-2"><label className="block text-sm mb-1">Floor</label><input type="text" value={newRoom.floor} onChange={e => setNewRoom({...newRoom, floor: e.target.value})} className="w-full px-4 py-3 border rounded-xl" required /></div>
                <div className="col-span-2"><label className="block text-sm mb-1">Description</label><textarea value={newRoom.description} onChange={e => setNewRoom({...newRoom, description: e.target.value})} className="w-full px-4 py-3 border rounded-xl" rows="2" /></div>
              </div>
              <div className="flex gap-4 mt-6">
                <button type="submit" className="flex-1 py-3 bg-green-600 text-white rounded-2xl hover:bg-green-700">{editingRoom ? 'Update Room' : 'Add Room'}</button>
                <button type="button" onClick={() => { setShowRoomForm(false); setEditingRoom(null); }} className="flex-1 py-3 bg-gray-500 text-white rounded-2xl">Cancel</button>
              </div>
            </form>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rooms.map(room => (
              <div key={room._id} className="border rounded-3xl p-6">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-xl font-bold">Room {room.roomNo}</h3>
                  <span className={`px-3 py-1 text-xs font-medium rounded-full ${room.status === 'available' ? 'bg-green-100 text-green-700' : room.status === 'occupied' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>{room.status.toUpperCase()}</span>
                </div>
                <p className="text-gray-600">{room.type.toUpperCase()} • {room.currentOccupants}/{room.capacity} occupants</p>
                <p className="text-2xl font-semibold mt-2">₹ {room.rentPerMonth}/month</p>
                <p className="text-sm text-gray-500 mt-1">Floor: {room.floor}</p>
                <div className="mt-5 flex gap-3">
                  <button onClick={() => editRoom(room)} className="flex-1 py-2 bg-yellow-500 text-white rounded-2xl text-sm">Edit</button>
                  <button onClick={() => deleteRoom(room._id)} className="flex-1 py-2 bg-red-600 text-white rounded-2xl text-sm">Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  // ══════════════════════════════════════════════════════════
  //  MAIN RENDER
  // ══════════════════════════════════════════════════════════
  if (user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm border-b px-8 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold">Smart Hostel / PG</h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-600 text-sm">{user.name} ({user.role})</span>
            <button onClick={handleLogout} className="px-5 py-2 bg-red-600 text-white rounded-2xl hover:bg-red-700 text-sm">Logout</button>
          </div>
        </nav>
        {user.role === 'tenant' ? <TenantDashboard /> : <AdminDashboard />}
      </div>
    );
  }

  // Login / Register
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center p-8">
      <div className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800">Smart Hostel</h1>
          <p className="text-gray-500">PG Management System</p>
        </div>
        <div className="flex border-b mb-8">
          <button onClick={() => setActiveTab('login')} className={`flex-1 py-3 font-medium ${activeTab === 'login' ? 'border-b-4 border-blue-600 text-blue-600' : 'text-gray-500'}`}>Login</button>
          <button onClick={() => setActiveTab('register')} className={`flex-1 py-3 font-medium ${activeTab === 'register' ? 'border-b-4 border-blue-600 text-blue-600' : 'text-gray-500'}`}>Register</button>
        </div>
        {activeTab === 'login' && (
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input type="email" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-2xl" placeholder="admin@smarthostel.com" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <input type="password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} className="w-full px-4 py-3 border border-gray-300 rounded-2xl" placeholder="••••••" required />
            </div>
            {loginError && <p className="text-red-600 text-center text-sm">{loginError}</p>}
            <button type="submit" disabled={loginLoading} className="w-full py-4 bg-blue-600 text-white rounded-2xl font-semibold hover:bg-blue-700 disabled:opacity-70">
              {loginLoading ? 'Logging in...' : 'Login'}
            </button>
          </form>
        )}
        {activeTab === 'register' && (
          <form onSubmit={handleRegister} className="space-y-5">
            {[['Full Name','text','name','Inchara'],['Email','email','email','your@email.com'],['Phone','tel','phone','9876543210']].map(([label, type, key, ph]) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
                <input type={type} value={registerData[key]} onChange={e => setRegisterData({...registerData, [key]: e.target.value})} className="w-full px-4 py-3 border border-gray-300 rounded-2xl" placeholder={ph} required />
              </div>
            ))}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <input type="password" value={registerData.password} onChange={e => setRegisterData({...registerData, password: e.target.value})} className="w-full px-4 py-3 border border-gray-300 rounded-2xl" placeholder="Min 6 characters" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
              <select value={registerData.role} onChange={e => setRegisterData({...registerData, role: e.target.value})} className="w-full px-4 py-3 border border-gray-300 rounded-2xl">
                <option value="tenant">Tenant</option>
                <option value="warden">Warden</option>
              </select>
            </div>
            {registerError && <p className="text-red-600 text-center text-sm">{registerError}</p>}
            {registerSuccess && <p className="text-green-600 text-center text-sm">{registerSuccess}</p>}
            <button type="submit" disabled={registerLoading} className="w-full py-4 bg-green-600 text-white rounded-2xl font-semibold hover:bg-green-700 disabled:opacity-70">
              {registerLoading ? 'Creating...' : 'Register'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default App;
