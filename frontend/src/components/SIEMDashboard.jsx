import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    ShieldAlert,
    Activity,
    Terminal,
    Database,
    Network,
    Lock,
    Server,
    RefreshCcw,
    Loader2,
    CheckCircle2,
    AlertTriangle,
    AlertOctagon,
    Cpu,
    Globe,
    UserX,
    FileText,
    Download,
    MessageSquare,
    Trash2,
    Star
} from 'lucide-react';
import { security as securityApi, marketplace as marketplaceApi } from '../services/api';

export default function SIEMDashboard() {
    const [overview, setOverview] = useState(null);
    const [loading, setLoading] = useState(true);
    const [systemHealth, setSystemHealth] = useState(null);
    const [isExporting, setIsExporting] = useState(false);
    const [activeTab, setActiveTab] = useState('threats'); // 'threats', 'moderation'
    const [reviews, setReviews] = useState([]);

    useEffect(() => {
        fetchSecurityData();
        if (activeTab === 'moderation') fetchReviews();

        // WebSocket Connection for SIEM
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const token = localStorage.getItem('token');
        const wsUrl = `${protocol}//${window.location.hostname}:8000/ws/security-feed/${token ? `?token=${token}` : ''}`;
        const socket = new WebSocket(wsUrl);

        socket.onmessage = (event) => {
            const data = JSON.parse(event.data);
            setOverview(prev => {
                if (!prev) return prev;
                return {
                    ...prev,
                    recent_logs: [data, ...(prev.recent_logs || [])].slice(0, 50),
                    total_events_24h: (prev.total_events_24h || 0) + 1,
                    critical_events: data.severity === 'critical' ? (prev.critical_events || 0) + 1 : prev.critical_events
                };
            });
            // If modular review signal, refresh reviews
            if (data.event_type === 'review_submitted' && activeTab === 'moderation') {
                fetchReviews();
            }
            if (data.event_type === 'user_activity' && activeTab === 'users') {
                fetchUserActivity();
            }
        };

        const interval = setInterval(() => {
            fetchSecurityData();
            if (activeTab === 'users') fetchUserActivity();
            if (activeTab === 'moderation') fetchReviews();
        }, 30000); // Background refresh 30s

        // Initial fetch for tab switch
        if (activeTab === 'users') fetchUserActivity();

        return () => {
            clearInterval(interval);
            socket.close();
        };
    }, [activeTab]);

    const fetchSecurityData = async () => {
        try {
            const res = await securityApi.getOverview();
            setOverview(res.data);
            if (res.data.system_health) {
                setSystemHealth(res.data.system_health);
            }
        } catch (error) {
            console.error("SIEM Connection Error:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchReviews = async () => {
        try {
            const res = await marketplaceApi.getAdminReviews();
            setReviews(res.data);
        } catch (err) {
            console.error("Failed to fetch reviews");
        }
    };

    const [userActivity, setUserActivity] = useState([]);
    const fetchUserActivity = async () => {
        try {
            const res = await securityApi.getUserActivity();
            setUserActivity(res.data);
        } catch (err) {
            console.error("Failed to fetch user activity");
        }
    };

    // ... existing handleDeleteReview and handleExportAudit ...

    const handleDeleteReview = async (id) => {
        if (!window.confirm("CONFIRM_ACTION: Delete review from database?")) return;
        try {
            await marketplaceApi.deleteReview(id);
            fetchReviews();
        } catch (err) {
            alert("Action failed.");
        }
    };

    const handleExportAudit = async () => {
        setIsExporting(true);
        try {
            const response = await securityApi.downloadAuditReport();

            // Create Blob link to download
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `SecureSnap_Audit_Report_${new Date().toISOString().split('T')[0]}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();

        } catch (error) {
            console.error("Export failed:", error);
            alert("Failed to generate audit report.");
        } finally {
            setIsExporting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-40">
                <Loader2 className="w-12 h-12 animate-spin text-red-500 mb-4" />
                <p className="text-text-light/40 font-bold tracking-widest uppercase">Initializing Security Intelligence...</p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 pt-24 pb-20">
            {/* SIEM Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center">
                            <ShieldAlert className="w-5 h-5 text-red-500" />
                        </div>
                        <h1 className="text-3xl font-black tracking-tight">SIEM Command Console</h1>
                    </div>
                    <div className="flex gap-4 mt-4">
                        <button
                            onClick={() => setActiveTab('threats')}
                            className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'threats' ? 'bg-primary-light text-white' : 'bg-black/5 dark:bg-white/5 opacity-60'}`}
                        >
                            THREAT_INTEL
                        </button>
                        <button
                            onClick={() => setActiveTab('moderation')}
                            className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'moderation' ? 'bg-primary-light text-white' : 'bg-black/5 dark:bg-white/5 opacity-60'}`}
                        >
                            MODERATION_OPS
                        </button>
                        <button
                            onClick={() => setActiveTab('users')}
                            className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${activeTab === 'users' ? 'bg-primary-light text-white' : 'bg-black/5 dark:bg-white/5 opacity-60'}`}
                        >
                            USER_ACTIVITY
                        </button>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <button
                        onClick={handleExportAudit}
                        disabled={isExporting}
                        className="btn-secondary flex items-center gap-2 !py-2 !px-4"
                    >
                        {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                        Export Audit Report
                    </button>
                    <div className={`px-6 py-3 rounded-2xl border flex items-center gap-4 ${overview?.threat_level === 'HIGH' ? 'bg-red-500/10 border-red-500/20 text-red-500' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'}`}>
                        <div className="relative">
                            <Activity className="w-5 h-5" />
                            <span className="absolute -top-1 -right-1 w-2 h-2 bg-current rounded-full animate-ping" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Global Threat Level</p>
                            <p className="font-black text-xl leading-none">{overview?.threat_level || 'LOW'}_STABLE</p>
                        </div>
                    </div>
                </div>
            </div>

            {activeTab === 'threats' && (
                <>
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
                        {/* System Health Nodes */}
                        <HealthCard icon={<Cpu />} label="CPU Usage" value={systemHealth ? `${systemHealth.cpu}%` : '...'} color="blue" />
                        <HealthCard icon={<Database />} label="Memory Pool" value={systemHealth ? `${systemHealth.memory}%` : '...'} color="purple" />
                        <HealthCard icon={<Server />} label="Uptime" value={systemHealth ? systemHealth.uptime : '...'} color="emerald" />
                        <HealthCard icon={<Network />} label="Node Status" value={systemHealth ? systemHealth.nodes : '...'} color="cyan" />
                    </div>


                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Event Feed */}
                        <div className="lg:col-span-2 space-y-6">
                            <div className="glass-card overflow-hidden border-none ring-1 ring-black/5 dark:ring-white/5">
                                <div className="p-6 border-b border-black/5 dark:border-white/5 flex justify-between items-center bg-black/5 dark:bg-white/5">
                                    <h3 className="font-bold flex items-center gap-2">
                                        <Terminal className="w-4 h-4 text-primary-light" /> Incident Response Feed
                                    </h3>
                                    <span className="text-[10px] font-black px-2 py-1 rounded bg-black/10 dark:bg-white/10 opacity-60">LIVE_STREAM</span>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-black/5 dark:bg-white/5 text-[10px] font-black uppercase tracking-widest opacity-40">
                                            <tr>
                                                <th className="px-6 py-4">Event Payload</th>
                                                <th className="px-6 py-4">Security ID</th>
                                                <th className="px-6 py-4">IP_NODE</th>
                                                <th className="px-6 py-4">Risk</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-black/5 dark:divide-white/5 font-mono">
                                            {overview?.recent_logs?.map((log) => (
                                                <tr key={log.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors group">
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <SeverityIcon severity={log.severity} />
                                                            <div>
                                                                <p className="font-bold text-xs truncate max-w-xs">{log.description}</p>
                                                                <p className="text-[10px] opacity-40">{new Date(log.timestamp).toLocaleTimeString()}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-[10px] font-bold opacity-60">@{log.username || 'ANONYMOUS'}</td>
                                                    <td className="px-6 py-4 text-xs opacity-40">{log.ip_address || '0.0.0.0'}</td>
                                                    <td className="px-6 py-4">
                                                        <span className={`text-[10px] font-black px-2 py-0.5 rounded ${log.severity === 'critical' ? 'bg-red-500/20 text-red-500' : 'bg-primary-light/20 text-primary-light'}`}>
                                                            {log.severity.toUpperCase()}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        {/* Intelligence Analysis */}
                        <div className="space-y-6">
                            <div className="glass-card p-8 border-red-500/20 bg-red-500/5">
                                <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-red-600">
                                    <AlertTriangle className="w-5 h-5" /> Threat Intelligence
                                </h3>
                                <div className="space-y-6">
                                    <div className="flex justify-between items-center p-4 bg-white/50 dark:bg-black/50 rounded-2xl border border-black/5 dark:border-white/5">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-red-500 text-white flex items-center justify-center">
                                                <AlertOctagon className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold opacity-60">CRITICAL_EVENTS_24H</p>
                                                <p className="text-2xl font-black">{overview?.critical_events || 0}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex justify-between items-center p-4 bg-white/50 dark:bg-black/50 rounded-2xl border border-black/5 dark:border-white/5">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-primary-light text-white flex items-center justify-center">
                                                <ShieldAlert className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold opacity-60">TOTAL_RPCS_BLOCKED</p>
                                                <p className="text-2xl font-black">{overview?.total_events_24h || 0}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="glass-card p-8">
                                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                                    Event Distribution
                                </h3>
                                <div className="space-y-4">
                                    {(overview?.event_distribution || []).map((dist, i) => (
                                        <div key={i}>
                                            <div className="flex justify-between text-xs font-bold uppercase mb-1">
                                                <span>{dist.event_type}</span>
                                                <span>{dist.count}</span>
                                            </div>
                                            <div className="w-full h-1 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden">
                                                <div className="h-full bg-primary-light" style={{ width: `${(dist.count / overview.total_events_24h) * 100}%` }} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                        </div>
                    </div>
                </>
            )}

            {activeTab === 'moderation' && (
                <div className="space-y-6">
                    <div className="glass-card overflow-hidden">
                        <div className="p-6 bg-black/5 dark:bg-white/5 flex justify-between items-center">
                            <h3 className="font-bold flex items-center gap-2">
                                <MessageSquare className="w-4 h-4 text-primary-light" /> Asset Feedback Moderation
                            </h3>
                            <span className="text-[10px] font-black opacity-40 uppercase tracking-widest">{reviews.length} UNCLASSIFIED_REPORTS</span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-black/5 dark:bg-white/5 text-[10px] font-black uppercase tracking-widest opacity-40">
                                    <tr>
                                        <th className="px-6 py-4">Asset</th>
                                        <th className="px-6 py-4">Agent</th>
                                        <th className="px-6 py-4">Metrics</th>
                                        <th className="px-6 py-4">Intelligence</th>
                                        <th className="px-6 py-4">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-black/5 dark:divide-white/5">
                                    {reviews.map(review => (
                                        <tr key={review.id} className="hover:bg-black/5 transition-colors group">
                                            <td className="px-6 py-4 font-bold text-xs">{review.photo?.title || 'DELETED_NODE'}</td>
                                            <td className="px-6 py-4 text-xs opacity-60">@{review.user?.username}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex text-yellow-500">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star key={i} className={`w-3 h-3 ${i < review.rating ? 'fill-current' : 'text-gray-300'}`} />
                                                    ))}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-xs italic">"{review.comment}"</td>
                                            <td className="px-6 py-4">
                                                <button
                                                    onClick={() => handleDeleteReview(review.id)}
                                                    className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'users' && (
                <div className="space-y-6">
                    <div className="glass-card overflow-hidden">
                        <div className="p-6 bg-black/5 dark:bg-white/5 flex justify-between items-center">
                            <h3 className="font-bold flex items-center gap-2">
                                <UserX className="w-4 h-4 text-primary-light" /> User Activity Monitor
                            </h3>
                            <span className="text-[10px] font-black opacity-40 uppercase tracking-widest">LIVE_TRACKING</span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-black/5 dark:bg-white/5 text-[10px] font-black uppercase tracking-widest opacity-40">
                                    <tr>
                                        <th className="px-6 py-4">User</th>
                                        <th className="px-6 py-4">Role</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4">Login Time</th>
                                        <th className="px-6 py-4">Logout Time</th>
                                        <th className="px-6 py-4">IP Node</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-black/5 dark:divide-white/5 font-mono">
                                    {userActivity.map(activity => (
                                        <tr key={activity.id} className="hover:bg-black/5 transition-colors group">
                                            <td className="px-6 py-4">
                                                <p className="font-bold text-xs">{activity.email}</p>
                                                <p className="text-[10px] opacity-40">@{activity.username}</p>
                                            </td>
                                            <td className="px-6 py-4 text-xs opacity-60 uppercase">{activity.role}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div className={`w-2 h-2 rounded-full ${activity.status === 'online' ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'}`} />
                                                    <span className={`text-[10px] font-black px-2 py-0.5 rounded ${activity.status === 'online' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-gray-500/10 text-gray-500'}`}>
                                                        {activity.status.toUpperCase()}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-xs opacity-60">{new Date(activity.login_time).toLocaleString()}</td>
                                            <td className="px-6 py-4 text-xs opacity-60">{activity.logout_time ? new Date(activity.logout_time).toLocaleString() : '-'}</td>
                                            <td className="px-6 py-4 text-xs opacity-40">{activity.ip_address || '0.0.0.0'}</td>
                                        </tr>
                                    ))}
                                    {userActivity.length === 0 && (
                                        <tr>
                                            <td colSpan="6" className="px-6 py-10 text-center opacity-30 italic">No activity detected.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function HealthCard({ icon, label, value, color }) {
    const colors = {
        blue: { bg: 'bg-blue-500/10', text: 'text-blue-500' },
        purple: { bg: 'bg-purple-500/10', text: 'text-purple-500' },
        emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-500' },
        cyan: { bg: 'bg-cyan-500/10', text: 'text-cyan-500' },
    };
    const c = colors[color] || colors.blue;

    return (
        <div className="glass-card p-6 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl ${c.bg} flex items-center justify-center ${c.text}`}>
                <div className="w-6 h-6">{icon}</div>
            </div>
            <div>
                <p className="text-xs font-bold opacity-40 uppercase tracking-widest">{label}</p>
                <p className="text-2xl font-black">{value}</p>
            </div>
        </div>
    );
}

function SeverityIcon({ severity }) {
    if (severity === 'critical') return <AlertOctagon className="w-4 h-4 text-red-500" />;
    if (severity === 'warning') return <AlertTriangle className="w-4 h-4 text-amber-500" />;
    return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
}
