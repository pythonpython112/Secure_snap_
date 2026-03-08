import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    LayoutDashboard,
    Image as ImageIcon,
    TrendingUp,
    Eye,
    DollarSign,
    Upload,
    ShieldCheck,
    Clock,
    ChevronRight,
    Loader2,
    Plus,
    Lock,
    ShieldAlert,
    ExternalLink,
    Activity,
    X,
    Star,
    Trash2,
    Edit,
    MessageSquare,
    BarChart3,
    BarChart,
    User,
    Settings,
    CreditCard,
    History,
    PieChart,
    AlertCircle,
    Search,
    Shield,
    Globe,
    Filter,
    Calendar
} from 'lucide-react';

import api, { marketplace as marketplaceApi, security as securityApi, users as usersApi } from '../services/api';
import useAuthStore from '../store/useAuthStore';
import { useCurrency } from '../context/CurrencyContext';

export default function OwnerDashboard({ user, onViewPortfolio, activeTab, setActiveTab, isAdminView = false }) {
    const { upgradeToCreator, toggleMfa } = useAuthStore();
    const { formatPrice } = useCurrency();

    const [stats, setStats] = useState(null);
    const [myPhotos, setMyPhotos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedAsset, setSelectedAsset] = useState(null);
    const [editingAsset, setEditingAsset] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [formData, setFormData] = useState({ title: '', price: '', description: '', tags: '', category: '' });
    const [selectedFile, setSelectedFile] = useState(null);
    const [securityLogs, setSecurityLogs] = useState([]);
    const [profileData, setProfileData] = useState({
        username: user?.username || '',
        email: user?.email || '',
        bio: user?.bio || '',
        location: user?.location || '',
    });
    const [isSavingProfile, setIsSavingProfile] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [showWithdrawalModal, setShowWithdrawalModal] = useState(false);
    const [todaysSales, setTodaysSales] = useState(null);
    const [filters, setFilters] = useState({
        date_from: '',
        date_to: '',
        buyer_name: '',
        image_name: '',
        license_type: ''
    });
    const [showFilters, setShowFilters] = useState(false);

    useEffect(() => {
        fetchDashboardData();
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const token = localStorage.getItem('token');
        const ws = new WebSocket(`${protocol}//${window.location.host}/ws/notifications/?token=${token}`);

        ws.onmessage = (e) => {
            const data = JSON.parse(e.data);
            const msgType = data.type || data.message?.type;

            if (['sale', 'review', 'impression', 'upload'].includes(msgType)) {
                fetchDashboardData();
                // Real-time update for today's sales
                if ((user?.role === 'admin' || user?.is_staff || user?.is_superuser) && msgType === 'sale') {
                    marketplaceApi.getTodaySales().then(res => setTodaysSales(res.data)).catch(err => console.error(err));
                }
            }
        };

        if (activeTab === 'security') fetchSecurityLogs();
        if (activeTab === 'settings') {
            setProfileData({
                username: user?.username || '',
                email: user?.email || '',
                bio: user?.bio || '',
                location: user?.location || '',
            });
        }
        return () => ws.close();
    }, [activeTab]);

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            const [statsRes, photosRes] = await Promise.all([
                marketplaceApi.getStats(),
                marketplaceApi.getMyPhotos()
            ]);
            setStats(statsRes.data);
            const data = Array.isArray(photosRes.data) ? photosRes.data : photosRes.data.results || [];
            setMyPhotos(data);

            // Fetch today's sales if admin
            if (user?.role === 'admin' || user?.is_staff || user?.is_superuser) {
                try {
                    const salesRes = await marketplaceApi.getTodaySales();
                    setTodaysSales(salesRes.data);
                } catch (err) {
                    console.error("Today's sales fetch failed:", err);
                }
            }
        } catch (error) {
            console.error("Dashboard error:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchSalesWithFilters = async () => {
        if (!(user?.role === 'admin' || user?.is_staff || user?.is_superuser)) return;

        try {
            // Build query params from filters
            const params = new URLSearchParams();
            if (filters.date_from) params.append('date_from', filters.date_from);
            if (filters.date_to) params.append('date_to', filters.date_to);
            if (filters.buyer_name) params.append('buyer_name', filters.buyer_name);
            if (filters.image_name) params.append('image_name', filters.image_name);
            if (filters.license_type) params.append('license_type', filters.license_type);

            const queryString = params.toString();
            const url = queryString ? `/marketplace/today-sales/?${queryString}` : '/marketplace/today-sales/';

            const salesRes = await api.get(url);
            setTodaysSales(salesRes.data);
        } catch (err) {
            console.error("Sales fetch with filters failed:", err);
        }
    };

    const fetchSecurityLogs = async () => {
        try {
            const res = await securityApi.getLogs();
            setSecurityLogs(res.data);
        } catch (err) {
            console.error("Security sync failed");
        }
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setIsSavingProfile(true);
        try {
            await usersApi.updateProfile(profileData);
            alert("Digital Identity Synchronized.");
        } catch (err) {
            alert("Protocol Handshake Failed.");
        } finally {
            setIsSavingProfile(false);
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!selectedFile || !formData.title || !formData.price) {
            alert("Validation Error: Missing Mandatory Asset Parameters.");
            return;
        }

        setUploading(true);
        const data = new FormData();
        data.append('original_file', selectedFile);
        data.append('title', formData.title);
        data.append('price', formData.price);
        data.append('description', formData.description || '');
        data.append('tags', formData.tags || '');
        data.append('category', formData.category || '');
        data.append('is_encrypted', 'true');

        try {
            await marketplaceApi.uploadPhoto(data);
            setFormData({ title: '', price: '', description: '', tags: '', category: '' });
            setSelectedFile(null);
            fetchDashboardData();
            setActiveTab('assets');
        } catch (error) {
            console.error("Deployment failure:", error);
            alert("Asset Deployment Failure: Integrity Check Failed.");
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Confirm Decommissioning: This asset will be permanently purged from the vault. Proceed?")) return;
        try {
            await marketplaceApi.deletePhoto(id);
            fetchDashboardData();
        } catch (error) {
            alert("Purge Failure.");
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        setUploading(true);
        try {
            const data = new FormData();
            data.append('title', editingAsset.title);
            data.append('price', editingAsset.price);
            data.append('description', editingAsset.description || '');
            data.append('tags', editingAsset.tags || '');
            data.append('category', editingAsset.category || '');

            await marketplaceApi.updatePhoto(editingAsset.id, data);
            setEditingAsset(null);
            fetchDashboardData();
        } catch (error) {
            console.error("Registry update failed:", error);
            alert("Registry Update Failed: Access Denied.");
        } finally {
            setUploading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-background-light dark:bg-background-dark">
                <div className="w-16 h-16 border-4 border-primary-light/10 border-t-primary-light rounded-full animate-spin mb-6" />
                <p className="text-[10px] font-bold tracking-[0.4em] uppercase text-slate-400 dark:text-slate-500 animate-pulse">Initializing Secure Context...</p>
            </div>
        );
    }

    if (!isAdminView && !(user?.role === 'admin' || user?.is_staff || user?.is_superuser)) {
        return (
            <div className="max-w-6xl mx-auto px-8 pt-48 pb-32">
                <div className="premium-card !p-20 !rounded-[4rem] relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary-light/5 to-transparent pointer-none" />

                    <div className="relative z-10 flex flex-col items-center text-center">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            whileInView={{ scale: 1, opacity: 1 }}
                            className="w-24 h-24 bg-primary-light/10 dark:bg-primary-dark/5 rounded-[2.5rem] flex items-center justify-center mb-12 border border-primary-light/20 shadow-2xl shadow-primary-light/10"
                        >
                            <ShieldAlert className="w-10 h-10 text-primary-light dark:text-primary-dark" />
                        </motion.div>

                        <h1 className="text-4xl md:text-6xl font-heading font-black text-primary-light dark:text-white mb-8 uppercase tracking-[0.4em] leading-[1.2]">
                            Initialize <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-light via-slate-400 to-primary-light dark:from-white dark:via-slate-400 dark:to-white">Creator Protocol</span>
                        </h1>

                        <p className="text-[10px] md:text-xs text-slate-500 dark:text-slate-400 max-w-2xl mx-auto mb-16 uppercase tracking-[0.4em] font-bold leading-loose opacity-60">
                            Your current authorization is restricted to SECURE_VIEW_ACCESS. To enable DEPLOYED_ASSET functionality, vault monetization, and high-fidelity binary distribution, you must escalate your permit to a CREATOR_LICENSE.
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-4xl mb-16">
                            {[
                                { icon: <Upload />, label: 'ASSET_DEPLOY', desc: 'Secure binary upload' },
                                { icon: <DollarSign />, label: 'VALUATION_AUTH', desc: 'Custom asset pricing' },
                                { icon: <Activity />, label: 'INTEL_REPORTS', desc: 'Performance telemetry' }
                            ].map((feat, i) => (
                                <div key={i} className="p-8 bg-slate-50 dark:bg-white/5 rounded-3xl border border-slate-100 dark:border-white/5 text-center group hover:border-primary-light/30 transition-all">
                                    <div className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-900 flex items-center justify-center mx-auto mb-6 text-slate-400 group-hover:text-primary-light transition-colors">
                                        {feat.icon}
                                    </div>
                                    <h4 className="text-[9px] font-black uppercase tracking-widest text-primary-light dark:text-white mb-2">{feat.label}</h4>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">{feat.desc}</p>
                                </div>
                            ))}
                        </div>

                        <button
                            onClick={async () => {
                                const success = await upgradeToCreator();
                                if (success) {
                                    setActiveTab('upload');
                                    window.location.reload();
                                }
                            }}
                            className="btn-premium !px-16 !h-20 text-[11px] uppercase tracking-[0.3em] shadow-2xl shadow-primary-light/20"
                        >
                            Authorize Creator License Escape
                        </button>

                        <p className="mt-10 text-[9px] font-black text-slate-400 uppercase tracking-widest opacity-40 italic">
                            Handshake encrypted | Registry broadcast active
                        </p>
                    </div>

                    <Shield className="absolute -bottom-20 -left-20 w-64 h-64 text-slate-200/20 dark:text-white/2 opacity-20 rotate-12" />
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50/30 dark:bg-background-dark/50 pt-24 pb-20">
            <div className="max-w-[1600px] mx-auto px-8">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-8">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                    >
                        <div className="flex items-center gap-2 text-[10px] font-bold text-primary-dark uppercase tracking-[0.4em] mb-2">
                            <Lock className="w-3 h-3" /> Secure Command Center
                        </div>
                        <h1 className="text-5xl font-heading font-bold text-primary-light dark:text-white mb-2 tracking-tighter">Vault Control</h1>
                        <p className="text-slate-500 font-medium tracking-tight">Enterprise asset management & performance registry.</p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-4"
                    >
                        <button
                            onClick={() => setActiveTab('upload')}
                            className="btn-premium group !h-14 !px-8 text-[11px] uppercase tracking-widest"
                        >
                            <Upload className="w-4 h-4 mr-2 transition-transform group-hover:-translate-y-1" /> Deploy Asset
                        </button>
                    </motion.div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
                    {/* Lateral Command Console (Sidebar) */}
                    <div className="xl:col-span-3 space-y-8">
                        <div className="premium-card p-4 !rounded-[2.5rem]">
                            <div className="space-y-1.5">
                                {[
                                    { id: 'overview', icon: LayoutDashboard, label: 'Control Center' },
                                    { id: 'assets', icon: ImageIcon, label: 'Asset Vault' },
                                    { id: 'upload', icon: Upload, label: 'Secure Ingest' },
                                    { id: 'earnings', icon: DollarSign, label: 'Fiscal Registry' },
                                    { id: 'analytics', icon: BarChart3, label: 'Intelligence' },
                                    { id: 'reviews', icon: MessageSquare, label: 'Field Feedback' },
                                    { id: 'security', icon: ShieldCheck, label: 'System Guard' },
                                    { id: 'settings', icon: Settings, label: 'Registry Config' },
                                ].map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => setActiveTab(item.id)}
                                        className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-300 group ${activeTab === item.id
                                            ? 'bg-primary-light dark:bg-primary-dark text-white dark:text-slate-900 shadow-xl'
                                            : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 hover:text-primary-light dark:hover:text-white'
                                            }`}
                                    >
                                        <item.icon className={`w-5 h-5 transition-transform duration-500 ${activeTab === item.id ? 'scale-110' : 'group-hover:scale-110'}`} />
                                        <span className="text-sm font-bold tracking-tight">{item.label}</span>
                                        {activeTab === item.id && (
                                            <motion.div layoutId="nav-pill" className="ml-auto w-1.5 h-6 bg-white dark:bg-slate-900 rounded-full" />
                                        )}
                                    </button>
                                ))}
                            </div>

                            <div className="pt-6 mt-6 border-t border-slate-100 dark:border-white/5 px-2">
                                <button
                                    onClick={onViewPortfolio}
                                    className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-slate-400 hover:text-primary-light dark:hover:text-white transition-all text-sm font-bold group"
                                >
                                    <ExternalLink className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                                    Public Node Profile
                                </button>

                                <div className="mt-6 p-6 rounded-[2rem] bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5 relative overflow-hidden">
                                    <div className="relative z-10 flex flex-col items-center">
                                        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 mb-4">Encryption Logic</p>
                                        <div className="flex items-center gap-3 bg-white dark:bg-slate-900 px-4 py-2 rounded-full shadow-sm border border-slate-100 dark:border-white/10">
                                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                            <span className="text-[10px] font-black text-slate-900 dark:text-white">NODE_ACTIVE</span>
                                        </div>
                                    </div>
                                    <Activity className="absolute -bottom-4 -right-4 w-24 h-24 text-primary-light/5 rotate-12" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Primary Application Interface (Main Content) */}
                    <div className="xl:col-span-9 min-h-[800px]">
                        {activeTab === 'overview' && stats && (
                            <div className="space-y-10">
                                {/* Vital Stats Registry */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                                    <LinkStatCard icon={<TrendingUp />} label="Total Sales" value={stats.total_sales || 0} subValue="+12.4% vs prev week" color="blue" />
                                    <LinkStatCard icon={<DollarSign />} label="Net Earnings" value={formatPrice(stats.total_earnings || 0)} subValue="Available for transition" color="emerald" />
                                    <LinkStatCard icon={<Eye />} label="Asset Cache Hits" value={stats.total_views || 0} subValue="+5.2% traffic growth" color="purple" />
                                    <LinkStatCard icon={<Activity />} label="Ingest Efficiency" value={`${((stats.total_sales / (stats.total_views || 1)) * 100).toFixed(1)}%`} subValue="Optimized conversion" color="indigo" />
                                </div>

                                {/* Operational Intelligence Grid */}
                                <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
                                    <div className="xl:col-span-2 space-y-10">
                                        <RevenueChart data={stats.daily_revenue} />

                                        <div className="premium-card !p-10">
                                            <div className="flex items-center justify-between mb-8">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-white/5 flex items-center justify-center text-slate-400">
                                                        <Clock className="w-5 h-5" />
                                                    </div>
                                                    <h3 className="text-xl font-heading font-bold text-primary-light dark:text-white">Recent Transmission History</h3>
                                                </div>
                                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 py-1 bg-slate-50 dark:bg-white/5 rounded-full">Live_Registry</div>
                                            </div>
                                            <div className="space-y-4">
                                                {(stats.recent_sales || []).length > 0 ? stats.recent_sales.map((sale, i) => (
                                                    <motion.div
                                                        initial={{ opacity: 0, y: 10 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                        transition={{ delay: i * 0.1 }}
                                                        key={i}
                                                        className="flex items-center justify-between p-6 bg-slate-50 dark:bg-white/5 rounded-2xl hover:bg-slate-100 dark:hover:bg-white/10 transition-all cursor-crosshair group"
                                                    >
                                                        <div className="flex items-center gap-5">
                                                            <div className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-white/10 flex items-center justify-center text-primary-dark shadow-sm">
                                                                <DollarSign className="w-5 h-5" />
                                                            </div>
                                                            <div>
                                                                <p className="font-bold text-sm text-primary-light dark:text-white group-hover:text-primary-dark transition-colors">{sale?.photo_title || 'Secure Asset'}</p>
                                                                <p className="text-xs text-slate-400 font-medium">Recipient: <span className="text-slate-500 dark:text-slate-300">@{sale?.buyer || 'ANONYMOUS_AGENT'}</span></p>
                                                            </div>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="font-black text-lg text-emerald-500 tracking-tight">+{formatPrice(sale?.price || 0)}</p>
                                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em]">{sale?.license_type || 'STANDARD_LICENSE'}</p>
                                                        </div>
                                                    </motion.div>
                                                )) : (
                                                    <div className="text-center py-20 opacity-20">
                                                        <Activity className="w-12 h-12 mx-auto mb-4" />
                                                        <p className="text-sm font-bold uppercase tracking-widest">No Transmissions Logged</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-10">
                                        <div className="premium-card p-8 relative overflow-hidden group">
                                            <h3 className="text-lg font-heading font-bold text-primary-light dark:text-white mb-6 relative z-10 flex items-center gap-2">
                                                <TrendingUp className="w-4 h-4 text-primary-dark" /> Top Performance Nodes
                                            </h3>
                                            <div className="space-y-5 relative z-10">
                                                {(stats.top_assets || []).length > 0 ? stats.top_assets.map((asset, i) => (
                                                    <div key={i} className="flex items-center gap-5 p-4 rounded-2xl hover:bg-slate-50 dark:hover:bg-white/5 transition-all">
                                                        <div className="font-heading font-bold text-2xl text-slate-200 dark:text-slate-800 w-8">0{i + 1}</div>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="font-bold text-sm text-primary-light dark:text-white truncate tracking-tight">{asset?.title || 'NODE_UNNAMED'}</p>
                                                            <div className="flex items-center gap-2 mt-0.5">
                                                                <div className="w-1 h-1 rounded-full bg-slate-300" />
                                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{asset?.sales || 0} INGESTS</p>
                                                            </div>
                                                        </div>
                                                        <div className="font-black text-xs text-emerald-500 bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20">{formatPrice(asset?.revenue || 0)}</div>
                                                    </div>
                                                )) : <p className="text-slate-400 text-xs italic opacity-30">No intelligence gathered.</p>}
                                            </div>
                                            <button onClick={() => setActiveTab('assets')} className="w-full mt-8 py-3.5 text-[10px] font-bold uppercase tracking-[0.2em] text-primary-light dark:text-primary-dark border border-primary-light/20 dark:border-primary-dark/20 hover:bg-primary-light/5 dark:hover:bg-primary-dark/5 rounded-2xl transition-all">
                                                Access Full Vault Registry
                                            </button>
                                        </div>

                                        <div className="premium-card p-1 relative overflow-hidden group !bg-primary-light !border-none text-white">
                                            <div className="absolute inset-0 bg-gradient-to-br from-primary-light to-blue-900 opacity-90 transition-transform duration-700 group-hover:scale-105" />
                                            <div className="relative z-10 p-8">
                                                <h3 className="text-2xl font-heading font-bold mb-3 tracking-tight">Deploy Asset</h3>
                                                <p className="text-blue-200 text-sm mb-10 leading-relaxed font-medium">Initialize a new secure deployment node to the enterprise global registry.</p>
                                                <button
                                                    onClick={() => setActiveTab('upload')}
                                                    className="w-full h-14 bg-white text-primary-light rounded-2xl font-bold text-xs uppercase tracking-widest shadow-2xl hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3"
                                                >
                                                    <Upload className="w-4 h-4" /> Initialize Ingest
                                                </button>
                                            </div>
                                            <Shield className="absolute -bottom-10 -right-10 w-48 h-48 text-white/5 -rotate-12" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                        {activeTab === 'overview' && !stats && (
                            <div className="flex flex-col items-center justify-center h-96 text-slate-400">
                                <Loader2 className="w-10 h-10 mb-4 animate-spin text-primary-light" />
                                <p className="font-medium animate-pulse">Synchronizing Dashboard...</p>
                            </div>
                        )}

                        {activeTab === 'earnings' && stats && (
                            <div className="space-y-10">
                                {/* Today's Sales Summary */}
                                {todaysSales && (
                                    <div className="premium-card p-10">
                                        <div className="flex items-center justify-between mb-8">
                                            <div className="flex items-center gap-4">
                                                <div className="w-14 h-14 bg-emerald-500/10 rounded-[1.5rem] flex items-center justify-center text-emerald-500 border border-emerald-500/20">
                                                    <DollarSign className="w-7 h-7" />
                                                </div>
                                                <div>
                                                    <h3 className="text-2xl font-heading font-bold text-primary-light dark:text-white tracking-tight">Today's Sales</h3>
                                                    <p className="text-slate-400 text-sm font-medium">{todaysSales.date}</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-4xl font-black text-emerald-500 tracking-tighter">{formatPrice(todaysSales.todays_revenue)}</p>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{todaysSales.todays_sales_count} Photos Sold</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
                                    <div className="lg:col-span-3">
                                        <RevenueChart data={stats.daily_revenue} />
                                    </div>
                                    <div className="lg:col-span-2 premium-card p-10 relative overflow-hidden">
                                        <div className="relative z-10">
                                            <div className="flex items-center gap-4 mb-10">
                                                <div className="w-14 h-14 bg-emerald-500/10 rounded-[1.5rem] flex items-center justify-center text-emerald-500 border border-emerald-500/20 shadow-xl shadow-emerald-500/10">
                                                    <DollarSign className="w-7 h-7" />
                                                </div>
                                                <div>
                                                    <h3 className="text-2xl font-heading font-bold text-primary-light dark:text-white tracking-tight">Fiscal Registry</h3>
                                                    <p className="text-slate-400 text-sm font-medium">Available capital for transition.</p>
                                                </div>
                                            </div>

                                            <div className="space-y-6">
                                                <div className="p-6 bg-slate-50 dark:bg-white/5 rounded-3xl border border-slate-100 dark:border-white/5 group hover:border-primary-light/30 transition-all">
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-2">Rolling 30-Day Yield</p>
                                                    <div className="flex justify-between items-baseline">
                                                        <span className="text-3xl font-black text-primary-light dark:text-white tracking-tighter">{formatPrice(stats.monthly_revenue)}</span>
                                                        <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-lg">+14.2%</span>
                                                    </div>
                                                </div>
                                                <div className="p-6 bg-slate-900 dark:bg-primary-dark rounded-3xl shadow-2xl shadow-primary-light/20 relative overflow-hidden">
                                                    <p className="text-[10px] font-bold text-white/50 uppercase tracking-[0.2em] mb-2 relative z-10">Lifetime Ingress</p>
                                                    <span className="text-4xl font-black text-white tracking-tighter relative z-10">{formatPrice(stats.total_earnings)}</span>
                                                    <Activity className="absolute -bottom-6 -right-6 w-24 h-24 text-white/10" />
                                                </div>
                                                <button
                                                    onClick={() => setShowWithdrawalModal(true)}
                                                    className="btn-premium w-full !h-16 text-xs uppercase tracking-widest mt-4 group"
                                                >
                                                    Initiate Secure Transition <ChevronRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
                                                </button>
                                                <p className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-loose">
                                                    Registry Sync: <span className="text-slate-500">24h Protocol Standard</span>
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Buyer Purchase Log */}
                                {todaysSales && todaysSales.todays_transactions && todaysSales.todays_transactions.length > 0 && (
                                    <div className="premium-card overflow-hidden">
                                        <div className="p-8 border-b border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-white/2 flex justify-between items-center">
                                            <h3 className="font-bold text-sm tracking-tight flex items-center gap-3 text-primary-light dark:text-white uppercase">
                                                <ShieldCheck className="w-4 h-4 text-emerald-500" /> Today's Verified Purchases
                                            </h3>
                                            <div className="flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Real-Time_Data</span>
                                            </div>
                                        </div>
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-left text-sm border-collapse">
                                                <thead className="bg-slate-50/30 dark:bg-white/1 text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400">
                                                    <tr>
                                                        <th className="px-8 py-5">Buyer Name</th>
                                                        <th className="px-8 py-5">Email</th>
                                                        <th className="px-8 py-5">Image</th>
                                                        <th className="px-8 py-5">License Type</th>
                                                        <th className="px-8 py-5 text-right">Amount</th>
                                                        <th className="px-8 py-5 text-right">Purchase Time</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                                    {todaysSales.todays_transactions.map((transaction) => (
                                                        <tr key={transaction.id} className="hover:bg-slate-50/50 dark:hover:bg-white/2 transition-colors group">
                                                            <td className="px-8 py-6">
                                                                <p className="font-bold text-primary-light dark:text-white group-hover:text-primary-dark transition-colors">{transaction.buyer_name}</p>
                                                            </td>
                                                            <td className="px-8 py-6">
                                                                <p className="text-xs text-slate-500 font-mono">{transaction.buyer_email}</p>
                                                            </td>
                                                            <td className="px-8 py-6">
                                                                <p className="font-bold text-sm text-primary-light dark:text-white">{transaction.image_title}</p>
                                                            </td>
                                                            <td className="px-8 py-6">
                                                                <span className="text-[9px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest bg-blue-500/10 text-blue-500 border border-blue-500/20">
                                                                    {transaction.license_type}
                                                                </span>
                                                            </td>
                                                            <td className="px-8 py-6 text-right">
                                                                <p className="font-black text-lg text-emerald-500">{formatPrice(transaction.amount)}</p>
                                                            </td>
                                                            <td className="px-8 py-6 text-right">
                                                                <div className="flex items-center justify-end gap-2">
                                                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                                                    <p className="text-xs font-bold text-slate-500">{transaction.purchase_time}</p>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}

                                {/* Past Purchase History */}
                                {todaysSales && todaysSales.past_transactions && (
                                    <div className="premium-card overflow-hidden">
                                        <div className="p-8 border-b border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-white/2">
                                            <div className="flex justify-between items-center mb-6">
                                                <h3 className="font-bold text-sm tracking-tight flex items-center gap-3 text-primary-light dark:text-white uppercase">
                                                    <History className="w-4 h-4 text-blue-500" /> Past Purchase History
                                                </h3>
                                                <button
                                                    onClick={() => setShowFilters(!showFilters)}
                                                    className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 transition-all text-xs font-bold uppercase tracking-widest"
                                                >
                                                    <Filter className="w-3 h-3" />
                                                    {showFilters ? 'Hide Filters' : 'Show Filters'}
                                                </button>
                                            </div>

                                            {/* Filter Panel */}
                                            {showFilters && (
                                                <motion.div
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 p-6 bg-white dark:bg-surface-dark rounded-2xl border border-slate-100 dark:border-white/5"
                                                >
                                                    <div>
                                                        <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Date From</label>
                                                        <input
                                                            type="date"
                                                            value={filters.date_from}
                                                            onChange={(e) => setFilters({ ...filters, date_from: e.target.value })}
                                                            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-surface-dark text-sm"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Date To</label>
                                                        <input
                                                            type="date"
                                                            value={filters.date_to}
                                                            onChange={(e) => setFilters({ ...filters, date_to: e.target.value })}
                                                            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-surface-dark text-sm"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Buyer Name</label>
                                                        <input
                                                            type="text"
                                                            value={filters.buyer_name}
                                                            onChange={(e) => setFilters({ ...filters, buyer_name: e.target.value })}
                                                            placeholder="Search buyer..."
                                                            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-surface-dark text-sm"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Image Name</label>
                                                        <input
                                                            type="text"
                                                            value={filters.image_name}
                                                            onChange={(e) => setFilters({ ...filters, image_name: e.target.value })}
                                                            placeholder="Search image..."
                                                            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-surface-dark text-sm"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">License Type</label>
                                                        <select
                                                            value={filters.license_type}
                                                            onChange={(e) => setFilters({ ...filters, license_type: e.target.value })}
                                                            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-surface-dark text-sm"
                                                        >
                                                            <option value="">All Types</option>
                                                            {todaysSales.available_license_types?.map(type => (
                                                                <option key={type.value} value={type.value}>{type.label}</option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                    <div className="md:col-span-3 lg:col-span-5 flex gap-3">
                                                        <button
                                                            onClick={fetchSalesWithFilters}
                                                            className="btn-premium px-6 py-2 text-xs uppercase tracking-widest"
                                                        >
                                                            Apply Filters
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                setFilters({ date_from: '', date_to: '', buyer_name: '', image_name: '', license_type: '' });
                                                                fetchDashboardData();
                                                            }}
                                                            className="px-6 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold uppercase tracking-widest hover:bg-slate-50 dark:hover:bg-white/5 transition-all"
                                                        >
                                                            Clear Filters
                                                        </button>
                                                    </div>
                                                </motion.div>
                                            )}

                                            <div className="flex items-center justify-between mt-6">
                                                <p className="text-xs text-slate-500">
                                                    <span className="font-black text-primary-light dark:text-white">{todaysSales.past_sales_count}</span> total transactions
                                                    <span className="mx-2">•</span>
                                                    <span className="font-black text-emerald-500">{formatPrice(todaysSales.past_revenue)}</span> total revenue
                                                </p>
                                            </div>
                                        </div>

                                        {todaysSales.past_transactions.length > 0 ? (
                                            <div className="overflow-x-auto">
                                                <table className="w-full text-left text-sm border-collapse">
                                                    <thead className="bg-slate-50/30 dark:bg-white/1 text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400">
                                                        <tr>
                                                            <th className="px-8 py-5">Buyer Name</th>
                                                            <th className="px-8 py-5">Email</th>
                                                            <th className="px-8 py-5">Image</th>
                                                            <th className="px-8 py-5">License Type</th>
                                                            <th className="px-8 py-5 text-right">Amount</th>
                                                            <th className="px-8 py-5 text-right">Purchase Date</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                                        {todaysSales.past_transactions.map((transaction) => (
                                                            <tr key={transaction.id} className="hover:bg-slate-50/50 dark:hover:bg-white/2 transition-colors group">
                                                                <td className="px-8 py-6">
                                                                    <p className="font-bold text-primary-light dark:text-white group-hover:text-primary-dark transition-colors">{transaction.buyer_name}</p>
                                                                </td>
                                                                <td className="px-8 py-6">
                                                                    <p className="text-xs text-slate-500 font-mono">{transaction.buyer_email}</p>
                                                                </td>
                                                                <td className="px-8 py-6">
                                                                    <p className="font-bold text-sm text-primary-light dark:text-white">{transaction.image_title}</p>
                                                                </td>
                                                                <td className="px-8 py-6">
                                                                    <span className="text-[9px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest bg-blue-500/10 text-blue-500 border border-blue-500/20">
                                                                        {transaction.license_type}
                                                                    </span>
                                                                </td>
                                                                <td className="px-8 py-6 text-right">
                                                                    <p className="font-black text-lg text-emerald-500">{formatPrice(transaction.amount)}</p>
                                                                </td>
                                                                <td className="px-8 py-6 text-right">
                                                                    <div className="flex flex-col items-end gap-1">
                                                                        <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{transaction.purchase_date}</p>
                                                                        <p className="text-[10px] text-slate-400">{transaction.purchase_time}</p>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        ) : (
                                            <div className="p-16 text-center">
                                                <History className="w-16 h-16 mx-auto mb-4 text-slate-300 dark:text-slate-700" />
                                                <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No Past Transactions Found</p>
                                                <p className="text-xs text-slate-400 mt-2">Try adjusting your filters</p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'reviews' && (
                            <div className="space-y-8">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-2xl font-heading font-bold text-primary-light dark:text-white tracking-tight">Field Intelligence Reports</h3>
                                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-4 py-1.5 bg-slate-50 dark:bg-white/5 rounded-full border border-slate-100 dark:border-white/10">Filtered: All_Assets</div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {myPhotos.map(photo => (
                                        <div key={photo.id} className="premium-card p-8 group hover:border-primary-light/30 transition-all">
                                            <div className="flex items-center gap-4 mb-8">
                                                <div className="w-12 h-12 rounded-2xl overflow-hidden shadow-lg border border-white/10">
                                                    <img src={photo.thumbnail} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={photo.title} />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="font-bold text-lg text-primary-light dark:text-white truncate tracking-tight">{photo.title}</h4>
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Node ID: {photo.id.slice(0, 8)}</p>
                                                </div>
                                            </div>
                                            <div className="space-y-4">
                                                {photo.reviews?.length > 0 ? photo.reviews.map(review => (
                                                    <div key={review.id} className="p-5 bg-slate-50 dark:bg-white/5 rounded-2xl border border-slate-100 dark:border-white/5">
                                                        <div className="flex justify-between items-center mb-3">
                                                            <div className="flex gap-1">
                                                                {[...Array(5)].map((_, i) => (
                                                                    <Star key={i} className={`w-3 h-3 ${i < review.rating ? 'text-primary-dark fill-current' : 'text-slate-200 dark:text-slate-800'}`} />
                                                                ))}
                                                            </div>
                                                            <span className="text-[9px] font-bold text-slate-300 dark:text-slate-600 uppercase tracking-widest font-mono">{new Date(review.created_at).toLocaleDateString()}</span>
                                                        </div>
                                                        <p className="text-sm text-slate-600 dark:text-slate-400 italic leading-relaxed font-medium">"{review.comment}"</p>
                                                        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/5 flex items-center gap-2">
                                                            <div className="w-4 h-4 rounded-full bg-primary-light/10 flex items-center justify-center text-[8px] font-black text-primary-light">@</div>
                                                            <p className="text-[10px] font-black text-primary-light/60 uppercase tracking-widest">{review.user?.username || 'ANON_USER'}</p>
                                                        </div>
                                                    </div>
                                                )) : (
                                                    <div className="text-center py-6 opacity-30 italic">
                                                        <MessageSquare className="w-8 h-8 mx-auto mb-2 text-slate-200" />
                                                        <p className="text-xs font-bold uppercase tracking-widest">No Feedback Logged</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {activeTab === 'security' && (
                            <div className="space-y-10">
                                <div className="premium-card p-12">
                                    <div className="flex flex-col md:flex-row items-center gap-8 mb-12">
                                        <div className="w-20 h-20 bg-primary-light/5 dark:bg-primary-dark/5 rounded-[2rem] flex items-center justify-center text-primary-light dark:text-primary-dark border border-primary-light/10 shadow-2xl shadow-primary-light/10">
                                            <Lock className="w-10 h-10" />
                                        </div>
                                        <div className="text-center md:text-left">
                                            <h3 className="text-3xl font-heading font-black text-primary-light dark:text-white tracking-tight">System Guard Control</h3>
                                            <p className="text-slate-500 font-medium">Coordinate your multi-factor authorization & access protocols.</p>
                                        </div>
                                    </div>

                                    <div className="p-8 bg-slate-50 dark:bg-white/5 rounded-[2.5rem] border border-slate-100 dark:border-white/5 flex flex-col md:flex-row items-center justify-between gap-6 group hover:border-primary-light/30 transition-all">
                                        <div className="flex items-center gap-6">
                                            <div className="w-14 h-14 bg-white dark:bg-slate-900 rounded-2xl flex items-center justify-center shadow-sm border border-slate-100 dark:border-white/10">
                                                <ShieldCheck className={`w-7 h-7 ${user?.is_mfa_enabled ? 'text-emerald-500' : 'text-slate-300'}`} />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-lg text-primary-light dark:text-white tracking-tight">Email Handshake Protocol</h4>
                                                <p className="text-xs text-slate-400 font-medium uppercase tracking-[0.1em]">ENCRYPTED_AUTH_LAYER_01</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => toggleMfa(!user?.is_mfa_enabled)}
                                            className={`h-12 px-10 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all duration-500 ${user?.is_mfa_enabled
                                                ? 'bg-emerald-500 text-white shadow-xl shadow-emerald-500/20'
                                                : 'bg-primary-light/10 text-primary-light border border-primary-light/20 hover:bg-primary-light/20'}`}
                                        >
                                            {user?.is_mfa_enabled ? 'Protocol_Active' : 'Initiate_Shield'}
                                        </button>
                                    </div>
                                </div>

                                <div className="premium-card overflow-hidden">
                                    <div className="p-8 border-b border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-white/2 flex justify-between items-center">
                                        <h3 className="font-bold text-sm tracking-tight flex items-center gap-3 text-primary-light dark:text-white uppercase">
                                            <History className="w-4 h-4 text-primary-dark" /> Deep Security Registry
                                        </h3>
                                        <div className="flex items-center gap-2">
                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Read_Only_Node</span>
                                        </div>
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-sm border-collapse">
                                            <thead className="bg-slate-50/30 dark:bg-white/1 text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400">
                                                <tr>
                                                    <th className="px-8 py-5">Event_Classification</th>
                                                    <th className="px-8 py-5">Origin_Node</th>
                                                    <th className="px-8 py-5 text-right">Severity_Index</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                                {securityLogs.length > 0 ? securityLogs.map((log) => (
                                                    <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-white/2 transition-colors group">
                                                        <td className="px-8 py-6">
                                                            <p className="font-bold text-primary-light dark:text-white mb-1 group-hover:text-primary-dark transition-colors">{log.description}</p>
                                                            <p className="text-[10px] font-mono text-slate-400">{new Date(log.timestamp).toLocaleString().toUpperCase()}</p>
                                                        </td>
                                                        <td className="px-8 py-6">
                                                            <div className="flex items-center gap-2">
                                                                <div className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                                                                <code className="text-[10px] text-slate-500">{log.ip_address || '0.0.0.0'}</code>
                                                            </div>
                                                        </td>
                                                        <td className="px-8 py-6 text-right">
                                                            <span className={`text-[9px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest border ${log.severity === 'critical'
                                                                ? 'bg-red-500/10 text-red-500 border-red-500/20'
                                                                : 'bg-primary-light/5 text-primary-light border-primary-light/10'}`}>
                                                                {log.severity || 'STANDARD'}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                )) : (
                                                    <tr>
                                                        <td colSpan="3" className="px-8 py-24 text-center">
                                                            <div className="flex flex-col items-center opacity-20">
                                                                <ShieldCheck className="w-16 h-16 mb-4" />
                                                                <p className="text-xs font-bold uppercase tracking-[0.3em]">No Intelligence Anomalies Detected</p>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'analytics' && stats && (
                            <div className="space-y-10">
                                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                                    <div className="lg:col-span-3 space-y-8">
                                        <RevenueChart data={stats.daily_revenue} />

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            <div className="premium-card p-10">
                                                <h3 className="text-xl font-heading font-black text-primary-light dark:text-white mb-8 flex items-center gap-3">
                                                    <Globe className="w-5 h-5 text-primary-dark" /> Network_Reach
                                                </h3>
                                                <div className="space-y-6">
                                                    <div className="flex justify-between items-center bg-slate-50 dark:bg-white/5 p-5 rounded-2xl border border-slate-100 dark:border-white/5">
                                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Impressions</span>
                                                        <span className="text-xl font-black text-primary-light dark:text-white">{stats.total_views || 0}</span>
                                                    </div>
                                                    <div className="flex justify-between items-center bg-slate-50 dark:bg-white/5 p-5 rounded-2xl border border-slate-100 dark:border-white/5">
                                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Unique Visitors</span>
                                                        <span className="text-xl font-black text-primary-light dark:text-white">{stats.unique_visitors || 0}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="premium-card p-10">
                                                <h3 className="text-xl font-heading font-black text-primary-light dark:text-white mb-8 flex items-center gap-3">
                                                    <TrendingUp className="w-5 h-5 text-emerald-500" /> Conversion_Logic
                                                </h3>
                                                <div className="flex flex-col items-center justify-center h-full pb-10">
                                                    <div className="relative w-32 h-32 flex items-center justify-center">
                                                        <svg className="w-full h-full -rotate-90">
                                                            <circle cx="64" cy="64" r="58" fill="none" stroke="currentColor" strokeWidth="8" className="text-slate-100 dark:text-white/5" />
                                                            <circle
                                                                cx="64" cy="64" r="58" fill="none" stroke="currentColor" strokeWidth="8"
                                                                strokeDasharray={364.4}
                                                                strokeDashoffset={364.4 - (364.4 * ((stats.total_sales / (stats.total_views || 1)) * 5))}
                                                                className="text-emerald-500"
                                                            />
                                                        </svg>
                                                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                                                            <span className="text-2xl font-black text-primary-light dark:text-white">
                                                                {((stats.total_sales / (stats.total_views || 1)) * 100).toFixed(1)}%
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-6">Average Conversion Efficiency</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-8">
                                        <div className="premium-card p-8 bg-primary-light !border-none text-white relative overflow-hidden group">
                                            <div className="relative z-10">
                                                <p className="text-[10px] font-bold text-white/50 uppercase tracking-[0.3em] mb-4">Operational Status</p>
                                                <h4 className="text-4xl font-black tracking-tighter mb-2">99.8%</h4>
                                                <p className="text-xs font-medium text-white/60 mb-8">Node uptime within nominal parameters.</p>
                                                <div className="p-4 bg-white/10 rounded-2xl border border-white/10 flex items-center gap-4">
                                                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                                    <span className="text-[10px] font-black uppercase tracking-widest">Protocol Sync: ACTIVE</span>
                                                </div>
                                            </div>
                                            <Shield className="absolute -bottom-10 -right-10 w-48 h-48 text-white/5 -rotate-12 group-hover:rotate-0 transition-transform duration-1000" />
                                        </div>

                                        <div className="premium-card p-8">
                                            <h3 className="text-sm font-black text-primary-light dark:text-white uppercase tracking-widest mb-6">Asset Distribution</h3>
                                            <div className="space-y-4">
                                                {(stats.category_distribution || []).length > 0 ? (
                                                    stats.category_distribution.map((dist, i) => {
                                                        const total = stats.category_distribution.reduce((acc, curr) => acc + curr.count, 0) || 1;
                                                        const percentage = ((dist.count / total) * 100).toFixed(1);
                                                        const colors = ['bg-primary-dark', 'bg-emerald-500', 'bg-blue-500', 'bg-purple-500', 'bg-amber-500'];
                                                        return (
                                                            <div key={dist.category || i} className="space-y-2">
                                                                <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                                                    <span>{dist.category || 'Unclassified'}</span>
                                                                    <span>{percentage}%</span>
                                                                </div>
                                                                <div className="h-1.5 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                                                    <motion.div
                                                                        initial={{ width: 0 }}
                                                                        animate={{ width: `${percentage}%` }}
                                                                        transition={{ delay: i * 0.1 }}
                                                                        className={`h-full ${colors[i % colors.length]}`}
                                                                    />
                                                                </div>
                                                            </div>
                                                        );
                                                    })
                                                ) : (
                                                    <div className="text-center py-8 opacity-40">
                                                        <p className="text-[10px] font-bold uppercase tracking-widest">No Intelligence Data Available</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'settings' && (
                            <div className="max-w-5xl mx-auto space-y-10">
                                <div className="premium-card p-12">
                                    <div className="flex items-center gap-4 mb-12">
                                        <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-2xl">
                                            <User className="w-7 h-7" />
                                        </div>
                                        <h3 className="text-3xl font-heading font-black text-primary-light dark:text-white tracking-tight">Identity Registry</h3>
                                    </div>

                                    <form onSubmit={handleProfileUpdate} className="space-y-8">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                            <div className="space-y-3">
                                                <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 block px-2">Public_Codename</label>
                                                <input
                                                    type="text"
                                                    className="premium-input !h-16 !px-8"
                                                    value={profileData.username}
                                                    onChange={e => setProfileData({ ...profileData, username: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-3">
                                                <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 block px-2">Secure_Comm_Link</label>
                                                <input
                                                    type="email"
                                                    className="premium-input !h-16 !px-8 opacity-50 cursor-not-allowed bg-slate-50/50"
                                                    value={profileData.email}
                                                    disabled
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 block px-2">Intel_Briefing (Bio)</label>
                                            <textarea
                                                className="premium-input !h-40 !py-6 !px-8 resize-none"
                                                value={profileData.bio}
                                                onChange={e => setProfileData({ ...profileData, bio: e.target.value })}
                                                placeholder="Define your operational focus and artistic philosophy..."
                                            />
                                        </div>
                                        <div className="flex justify-end mt-4">
                                            <button type="submit" disabled={isSavingProfile} className="btn-premium group !h-16 !px-12 text-[11px] uppercase tracking-widest">
                                                {isSavingProfile ? <Loader2 className="w-4 h-4 animate-spin mr-3" /> : <ShieldCheck className="w-4 h-4 mr-3 transition-transform group-hover:scale-110" />}
                                                Commit Registry Entry
                                            </button>
                                        </div>
                                    </form>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                    <div className="premium-card p-10 group hover:border-emerald-500/30 transition-all">
                                        <h3 className="text-lg font-heading font-bold text-primary-light dark:text-white mb-8 flex items-center gap-3 tracking-tight">
                                            <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-500">
                                                <CreditCard className="w-5 h-5" />
                                            </div>
                                            Fiscal Clearing Endpoint
                                        </h3>
                                        <div className="space-y-6">
                                            <div className="p-6 bg-slate-50 dark:bg-white/5 rounded-2xl border border-slate-100 dark:border-white/5">
                                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2">Verified Destination</p>
                                                <p className="font-mono text-sm tracking-[0.2em] text-primary-light dark:text-white">**** **** **** 4421</p>
                                            </div>
                                            <button className="w-full h-12 rounded-2xl border border-slate-200 dark:border-white/10 text-[10px] font-bold uppercase tracking-widest text-slate-500 hover:text-primary-light dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/5 transition-all">
                                                Rotate Linked Node
                                            </button>
                                        </div>
                                    </div>
                                    <div className="premium-card p-10 group hover:border-primary-dark/30 transition-all">
                                        <h3 className="text-lg font-heading font-bold text-primary-light dark:text-white mb-8 flex items-center gap-3 tracking-tight">
                                            <div className="p-2 bg-primary-dark/10 rounded-xl text-primary-dark">
                                                <Lock className="w-5 h-5" />
                                            </div>
                                            Master Seed Rotation
                                        </h3>
                                        <div className="space-y-6">
                                            <p className="text-xs text-slate-400 font-medium leading-relaxed">Regular rotation of your primary encryption key is recommended for maximum vault integrity.</p>
                                            <button className="w-full h-12 rounded-2xl border border-slate-200 dark:border-white/10 text-[10px] font-bold uppercase tracking-widest text-slate-500 hover:text-primary-dark dark:hover:text-primary-dark hover:bg-primary-dark/5 transition-all">
                                                Initiate Rotation Handshake
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}


                        {activeTab === 'assets' && (
                            <div className="space-y-10">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                    <div>
                                        <h3 className="text-3xl font-heading font-black text-primary-light dark:text-white tracking-tight">Vault Registry</h3>
                                        <p className="text-slate-400 font-medium mt-1">Total operational nodes: <span className="text-primary-dark font-bold">{myPhotos.length}</span></p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="relative">
                                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                            <input
                                                type="text"
                                                placeholder="Query Registry..."
                                                className="premium-input !h-12 !pl-12 !pr-6 !w-64 !text-[11px] uppercase tracking-wider"
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                            />
                                        </div>
                                        <button className="w-12 h-12 rounded-2xl border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-500 hover:bg-slate-50 dark:hover:bg-white/5 transition-all">
                                            <Plus className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>

                                {myPhotos.filter(p => p.title.toLowerCase().includes(searchQuery.toLowerCase())).length > 0 ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-8">
                                        {myPhotos.filter(p => p.title.toLowerCase().includes(searchQuery.toLowerCase())).map(photo => (
                                            <AssetCard
                                                key={photo.id}
                                                photo={photo}
                                                onEdit={() => setEditingAsset(photo)}
                                                onDelete={() => handleDelete(photo.id)}
                                                onViewAnalytics={() => setSelectedAsset(photo)}
                                            />
                                        ))}
                                    </div>
                                ) : (
                                    <div className="premium-card py-32 flex flex-col items-center justify-center text-center">
                                        <div className="w-20 h-20 bg-slate-50 dark:bg-white/5 rounded-[2rem] flex items-center justify-center text-slate-200 dark:text-slate-800 mb-6">
                                            <ShieldAlert className="w-10 h-10" />
                                        </div>
                                        <h4 className="text-xl font-heading font-bold text-primary-light dark:text-white mb-2">No Assets Detected</h4>
                                        <p className="text-slate-400 text-sm max-w-xs mx-auto mb-8 font-medium italic">The vault registry search query returned zero matching nodes or the vault is currently empty.</p>
                                        <button onClick={() => setActiveTab('upload')} className="btn-premium !h-14 !px-10 text-[10px] uppercase tracking-widest">
                                            Initialize Ingest
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}

                        {editingAsset && (
                            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="absolute inset-0 bg-slate-900/40 dark:bg-black/80 backdrop-blur-md"
                                    onClick={() => setEditingAsset(null)}
                                />
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    className="bg-white dark:bg-surface-dark p-12 rounded-[3rem] w-full max-w-2xl relative z-10 shadow-2xl border border-white/10"
                                >
                                    <div className="flex items-center gap-4 mb-10">
                                        <div className="w-14 h-14 rounded-2xl bg-primary-light/10 flex items-center justify-center text-primary-light border border-primary-light/20">
                                            <Edit className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h3 className="text-3xl font-heading font-black text-primary-light dark:text-white tracking-tight">Edit Asset Protocol</h3>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Registry Modification Interface</p>
                                        </div>
                                    </div>

                                    <form onSubmit={handleUpdate} className="space-y-8">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-2">Asset_Codename</label>
                                                <input
                                                    type="text"
                                                    className="premium-input !h-14"
                                                    value={editingAsset.title}
                                                    onChange={e => setEditingAsset({ ...editingAsset, title: e.target.value })}
                                                    placeholder="Title"
                                                    required
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-2">Valuation_Index ($)</label>
                                                <input
                                                    type="number"
                                                    className="premium-input !h-14"
                                                    value={editingAsset.price}
                                                    onChange={e => setEditingAsset({ ...editingAsset, price: e.target.value })}
                                                    placeholder="Price"
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-2">Intelligence_Briefing</label>
                                            <textarea
                                                className="premium-input !h-32 !py-4"
                                                value={editingAsset.description}
                                                onChange={e => setEditingAsset({ ...editingAsset, description: e.target.value })}
                                                placeholder="Description"
                                            />
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-2">Classification_Tags</label>
                                                <input
                                                    type="text"
                                                    className="premium-input !h-14"
                                                    value={editingAsset.tags}
                                                    onChange={e => setEditingAsset({ ...editingAsset, tags: e.target.value })}
                                                    placeholder="Tags (comma separated)"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 px-2">System_Category</label>
                                                <input
                                                    type="text"
                                                    className="premium-input !h-14"
                                                    value={editingAsset.category}
                                                    onChange={e => setEditingAsset({ ...editingAsset, category: e.target.value })}
                                                    placeholder="Category"
                                                />
                                            </div>
                                        </div>

                                        <div className="flex gap-4 pt-6">
                                            <button
                                                type="button"
                                                onClick={() => setEditingAsset(null)}
                                                className="flex-1 h-16 rounded-2xl border border-slate-200 dark:border-white/10 font-bold text-[11px] uppercase tracking-widest hover:bg-slate-50 dark:hover:bg-white/5 transition-all"
                                            >
                                                Abort Changes
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={uploading}
                                                className="flex-1 btn-premium h-16 text-[11px] uppercase tracking-widest shadow-2xl shadow-primary-light/20"
                                            >
                                                {uploading ? (
                                                    <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Encrypting...</>
                                                ) : (
                                                    "Commit Protocol Changes"
                                                )}
                                            </button>
                                        </div>
                                    </form>
                                </motion.div>
                            </div>
                        )}

                        {activeTab === 'upload' && (
                            <div className="max-w-4xl mx-auto space-y-10">
                                <div className="premium-card p-12">
                                    <div className="flex flex-col md:flex-row items-center gap-8 mb-12">
                                        <div className="w-20 h-20 bg-primary-light/5 dark:bg-primary-dark/5 rounded-[2rem] flex items-center justify-center text-primary-light dark:text-primary-dark border border-primary-light/10 shadow-2xl shadow-primary-light/10">
                                            <Upload className="w-10 h-10" />
                                        </div>
                                        <div className="text-center md:text-left">
                                            <h3 className="text-3xl font-heading font-black text-primary-light dark:text-white tracking-tight">Secure Asset Ingest</h3>
                                            <p className="text-slate-500 font-medium">Deploy high-fdelity assets to the global encrypted network.</p>
                                        </div>
                                    </div>

                                    <form onSubmit={handleUpload} className="space-y-10">
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 block px-2">Source_Binary</label>
                                            <div
                                                onClick={() => document.getElementById('file-upload').click()}
                                                className={`relative border-2 border-dashed rounded-[2.5rem] transition-all duration-500 overflow-hidden cursor-pointer group ${selectedFile ? 'border-emerald-500 bg-emerald-500/5' : 'border-slate-200 dark:border-white/10 hover:border-primary-light/50'
                                                    }`}
                                            >
                                                <input
                                                    type="file"
                                                    id="file-upload"
                                                    className="hidden"
                                                    onChange={e => setSelectedFile(e.target.files[0])}
                                                    accept="image/*"
                                                />
                                                <div className="flex flex-col items-center justify-center py-20">
                                                    {selectedFile ? (
                                                        <div className="text-center">
                                                            <div className="w-20 h-20 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-500 mb-6 mx-auto group-hover:scale-110 transition-all">
                                                                <ShieldCheck className="w-10 h-10" />
                                                            </div>
                                                            <p className="text-lg font-bold text-primary-light dark:text-white tracking-tight mb-1">{selectedFile.name}</p>
                                                            <p className="text-xs text-slate-400 font-medium">BINARY_WEIGHT: {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                                                        </div>
                                                    ) : (
                                                        <div className="text-center">
                                                            <div className="w-16 h-16 bg-slate-50 dark:bg-white/5 rounded-2xl flex items-center justify-center text-slate-400 mb-6 mx-auto group-hover:scale-110 group-hover:bg-primary-light/10 group-hover:text-primary-light transition-all">
                                                                <ImageIcon className="w-8 h-8" />
                                                            </div>
                                                            <p className="text-lg font-bold text-primary-light dark:text-white tracking-tight mb-1">Select Secure Binary</p>
                                                            <p className="text-xs text-slate-400 font-medium">PNG, JPG, RAW up to 50MB</p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                            <div className="space-y-3">
                                                <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 block px-2">Asset_Codename</label>
                                                <input
                                                    type="text"
                                                    required
                                                    className="premium-input !h-16 !px-8"
                                                    placeholder="e.g. CORE_SYSTEM_V1"
                                                    value={formData.title}
                                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-3">
                                                <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 block px-2">Classification_Tag</label>
                                                <select
                                                    className="premium-input !h-16 !px-8 appearance-none cursor-pointer"
                                                    value={formData.category}
                                                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                                                >
                                                    <option value="">SELECT_CLASSIFICATION</option>
                                                    <option value="landscape">LANDSCAPE_SURVEY</option>
                                                    <option value="portrait">INDIVIDUAL_INTEL</option>
                                                    <option value="architecture">STRUCTURAL_SCAN</option>
                                                    <option value="nature">BIOMETRIC_DATA</option>
                                                    <option value="tech">SYSTEM_ARCHITECTURE</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                            <div className="space-y-3">
                                                <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 block px-2">Licensing_Protocol</label>
                                                <select
                                                    className="premium-input !h-16 !px-8 appearance-none cursor-pointer"
                                                    value={formData.license_type || 'Standard'}
                                                    onChange={e => setFormData({ ...formData, license_type: e.target.value })}
                                                >
                                                    <option value="Standard">STANDARD_DEPLOYMENT</option>
                                                    <option value="Extended">EXTENDED_AUTHORIZATION</option>
                                                    <option value="Exclusive">EXCLUSIVE_CONTROL</option>
                                                </select>
                                            </div>
                                            <div className="space-y-3">
                                                <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 block px-2">Valuation_Index (USD)</label>
                                                <div className="relative">
                                                    <span className="absolute left-8 top-1/2 -translate-y-1/2 font-black text-slate-400">$</span>
                                                    <input
                                                        type="number"
                                                        required
                                                        className="premium-input !h-16 !pl-14 !pr-8"
                                                        placeholder="0.00"
                                                        value={formData.price}
                                                        onChange={e => setFormData({ ...formData, price: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-3">
                                            <label className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400 block px-2">Intelligence_Briefing</label>
                                            <textarea
                                                className="premium-input !h-40 !py-6 !px-8 resize-none"
                                                placeholder="Provide detailed context for the field agents..."
                                                value={formData.description}
                                                onChange={e => setFormData({ ...formData, description: e.target.value })}
                                            />
                                        </div>

                                        <div className="flex justify-end pt-6">
                                            <button
                                                type="submit"
                                                disabled={uploading}
                                                className="btn-premium group !h-18 !px-16 text-[12px] uppercase tracking-[0.2em] shadow-2xl shadow-primary-light/30"
                                            >
                                                {uploading ? (
                                                    <><Loader2 className="w-5 h-5 animate-spin mr-3" /> Encrypting...</>
                                                ) : (
                                                    <><ShieldCheck className="w-5 h-5 mr-3 transition-transform group-hover:scale-110" /> Commit Deployment</>
                                                )}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        )}

                    </div>
                </div>

                {/* Asset Analytics Modal */}
                {selectedAsset && (
                    <AnalyticsModal asset={selectedAsset} onClose={() => setSelectedAsset(null)} />
                )}

                {/* Withdrawal Modal */}
                {showWithdrawalModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="absolute inset-0 bg-slate-900/40 dark:bg-black/80 backdrop-blur-md"
                            onClick={() => setShowWithdrawalModal(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            className="bg-white dark:bg-surface-dark p-12 rounded-[3rem] w-full max-w-2xl relative z-10 shadow-2xl border border-white/10"
                        >
                            <div className="flex items-center gap-4 mb-10">
                                <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 border border-emerald-500/20">
                                    <DollarSign className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="text-3xl font-heading font-black text-primary-light dark:text-white tracking-tight">Secure Transition Request</h3>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Capital Withdrawal Protocol</p>
                                </div>
                            </div>

                            <div className="space-y-8">
                                <div className="p-8 bg-slate-50 dark:bg-white/5 rounded-3xl border border-slate-100 dark:border-white/5">
                                    <div className="flex justify-between items-center mb-4">
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Available Balance</span>
                                        <span className="text-3xl font-black text-emerald-500">{formatPrice(stats?.total_earnings || 0)}</span>
                                    </div>
                                    <div className="h-1 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                        <div className="h-full bg-emerald-500 w-full"></div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="p-6 bg-slate-50 dark:bg-white/5 rounded-2xl border border-slate-100 dark:border-white/5">
                                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2">Destination Account</p>
                                        <p className="font-mono text-sm tracking-[0.2em] text-primary-light dark:text-white">**** **** **** 4421</p>
                                    </div>

                                    <div className="p-6 bg-primary-light/5 dark:bg-primary-dark/5 rounded-2xl border border-primary-light/20">
                                        <div className="flex items-start gap-3">
                                            <ShieldCheck className="w-5 h-5 text-primary-light dark:text-primary-dark flex-shrink-0 mt-0.5" />
                                            <div>
                                                <p className="text-xs font-bold text-primary-light dark:text-primary-dark mb-1">Protocol Standard: 24-48h</p>
                                                <p className="text-[10px] text-slate-500 leading-relaxed">Funds will be transferred to your verified account within 24-48 hours following security verification and compliance checks.</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-4 pt-6">
                                    <button
                                        onClick={() => setShowWithdrawalModal(false)}
                                        className="flex-1 h-16 rounded-2xl border border-slate-200 dark:border-white/10 font-bold text-[11px] uppercase tracking-widest hover:bg-slate-50 dark:hover:bg-white/5 transition-all"
                                    >
                                        Cancel Request
                                    </button>
                                    <button
                                        onClick={() => {
                                            alert('Withdrawal request submitted. Funds will be transferred within 24-48 hours.');
                                            setShowWithdrawalModal(false);
                                        }}
                                        className="flex-1 btn-premium h-16 text-[11px] uppercase tracking-widest shadow-2xl shadow-emerald-500/20"
                                    >
                                        Confirm Transition
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </div>
        </div>
    );
}

function RevenueChart({ data }) {
    const { formatPrice } = useCurrency();
    const rawData = data || [];
    const chartData = rawData.length > 0 ? rawData : Array(7).fill({ revenue: 0 });
    const parsedData = chartData.map((d, i) => {
        const rev = typeof d === 'object' ? d.revenue : d;
        return {
            revenue: parseFloat(rev) || 0,
            date: d.date ? new Date(d.date) : new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000)
        };
    });

    const maxVal = Math.max(...parsedData.map(d => d.revenue), 100);

    return (
        <div className="premium-card p-10">
            <div className="flex justify-between items-center mb-10">
                <div>
                    <h3 className="text-xl font-heading font-black text-primary-light dark:text-white flex items-center gap-3">
                        <Activity className="w-5 h-5 text-primary-dark" /> Revenue_Pulse
                    </h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Live Financial Telemetry</p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Live</span>
                </div>
            </div>
            <div className="h-64 flex items-end justify-between gap-4">
                {parsedData.map((day, i) => {
                    const heightPct = (day.revenue / maxVal) * 100;
                    const displayHeight = heightPct < 5 ? 5 : heightPct;
                    return (
                        <div key={i} className="flex-1 flex flex-col items-center gap-4 group">
                            <div className="relative w-full h-full flex items-end justify-center">
                                <motion.div
                                    initial={{ height: 0 }}
                                    animate={{ height: `${displayHeight}%` }}
                                    transition={{ duration: 1, delay: i * 0.1, ease: [0.23, 1, 0.32, 1] }}
                                    className="w-full bg-gradient-to-t from-primary-light/40 to-primary-light/10 group-hover:from-primary-light/60 group-hover:to-primary-light/30 transition-all rounded-2xl relative"
                                >
                                    <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-primary-light text-white text-[10px] font-black px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0 shadow-xl shadow-primary-light/20">
                                        {formatPrice(day.revenue)}
                                    </div>
                                </motion.div>
                            </div>
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">
                                {day.date.toLocaleDateString('en-US', { weekday: 'short' })}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

function LinkStatCard({ icon, label, value, subValue, color }) {
    const colorMap = {
        blue: 'from-blue-500/10 to-transparent text-blue-500',
        emerald: 'from-emerald-500/10 to-transparent text-emerald-500',
        purple: 'from-purple-500/10 to-transparent text-purple-500',
        indigo: 'from-indigo-500/10 to-transparent text-indigo-500'
    };
    const activeColor = colorMap[color] || colorMap.blue;

    return (
        <div className="premium-card p-8 group hover:-translate-y-1 transition-all">
            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${activeColor} border border-white/10 flex items-center justify-center mb-6 shadow-2xl transition-transform group-hover:scale-110`}>
                {icon}
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-2">{label}</p>
            <h4 className="text-3xl font-heading font-black text-primary-light dark:text-white tracking-tighter mb-4">{value}</h4>
            {subValue && (
                <p className="text-[10px] font-bold text-slate-500 flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> {subValue}
                </p>
            )}
        </div>
    );
}

function StatCard({ icon, label, value, color }) {
    const colors = {
        primary: 'text-primary-light',
        emerald: 'text-emerald-500',
        blue: 'text-blue-500',
        purple: 'text-purple-500'
    };
    return (
        <div className="premium-card p-6 flex items-center gap-6 group hover:border-primary-light/30 transition-all">
            <div className={`w-16 h-16 rounded-[1.5rem] bg-slate-50 dark:bg-white/5 flex items-center justify-center ${colors[color]} group-hover:scale-110 transition-transform`}>
                {icon}
            </div>
            <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{label}</p>
                <p className="text-2xl font-black text-primary-light dark:text-white tracking-tight">{value}</p>
            </div>
        </div>
    );
}

function AssetCard({ photo, onViewAnalytics, onEdit, onDelete }) {
    const { formatPrice } = useCurrency();
    return (
        <div className="premium-card overflow-hidden group border-none !p-0">
            <div className="aspect-[4/5] relative overflow-hidden bg-slate-100 dark:bg-white/5">
                <img
                    src={photo.thumbnail}
                    className={`w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110 ${photo.is_archived ? 'opacity-40 grayscale' : ''}`}
                    alt={photo.title}
                />

                {/* Overlay Controls */}
                <div className="absolute inset-0 bg-gradient-to-t from-primary-light/90 via-primary-light/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 p-8 flex flex-col justify-end">
                    <motion.div initial={{ y: 20 }} whileInView={{ y: 0 }} className="space-y-3">
                        <button
                            onClick={onViewAnalytics}
                            className="w-full h-12 bg-white text-primary-light rounded-xl font-bold text-[11px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-50 transition-colors shadow-2xl"
                        >
                            <Activity className="w-4 h-4" /> Intelligence Report
                        </button>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={onEdit}
                                className="h-12 bg-white/20 backdrop-blur-md text-white rounded-xl font-bold text-[11px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-white/30 transition-colors"
                            >
                                <Edit className="w-4 h-4" /> Edit
                            </button>
                            <button
                                onClick={() => onDelete(photo.id)}
                                className="h-12 bg-red-500/20 backdrop-blur-md text-red-100 rounded-xl font-bold text-[11px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-red-500/40 transition-colors"
                            >
                                <Trash2 className="w-4 h-4" /> Purge
                            </button>
                        </div>
                    </motion.div>
                </div>

                {/* Status Badges */}
                <div className="absolute top-6 left-6 flex flex-col gap-2">
                    {photo.is_archived && (
                        <div className="bg-amber-500/90 backdrop-blur-xl text-white px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-[0.2em] flex items-center gap-2 border border-white/10 animate-pulse">
                            <Activity className="w-3 h-3" /> Exclusive_Archived
                        </div>
                    )}
                    {photo.is_encrypted && (
                        <div className="bg-black/60 backdrop-blur-xl text-white px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-[0.2em] flex items-center gap-2 border border-white/10">
                            <Lock className="w-3 h-3 text-emerald-400" /> Binary_Secure
                        </div>
                    )}
                    <div className="bg-primary-light/80 backdrop-blur-xl text-white px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-[0.2em] flex items-center gap-2 border border-white/10">
                        <ShieldCheck className="w-3 h-3" /> Verifed
                    </div>
                </div>
            </div>

            <div className="p-8">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h3 className="font-heading font-black text-xl text-primary-light dark:text-white tracking-tight truncate max-w-[180px]">{photo.title}</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{photo.category || "Unclassified"}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-lg font-black text-primary-dark">{formatPrice(photo.price)}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mt-1">{photo.sales_count || 0} Units Sold</p>
                    </div>
                </div>

                {/* Performance Meter */}
                <div className="space-y-2">
                    <div className="flex justify-between text-[9px] font-black text-slate-400 uppercase tracking-widest">
                        <span>Market_Strength</span>
                        <span>{Math.min(100, (photo.sales_count || 0) * 5)}%</span>
                    </div>
                    <div className="h-1 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(100, (photo.sales_count || 0) * 5)}%` }}
                            className="h-full bg-primary-dark"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

function AnalyticsModal({ asset, onClose }) {
    const { formatPrice } = useCurrency();
    if (!asset) return null;
    const totalRevenue = (asset.price * (asset.sales_count || 0)).toFixed(2);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-slate-900/40 dark:bg-black/80 backdrop-blur-md" onClick={onClose} />
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="bg-white dark:bg-surface-dark w-full max-w-5xl rounded-[3rem] overflow-hidden shadow-2xl relative z-10 flex flex-col md:flex-row max-h-[90vh] border border-white/10"
            >
                <div className="w-full md:w-5/12 relative bg-slate-100 dark:bg-[#050505] flex items-center justify-center p-12">
                    <div className="relative group">
                        <div className="absolute -inset-4 bg-primary-light/20 blur-3xl opacity-50 rounded-full" />
                        <img src={asset.thumbnail} className="relative w-full h-auto rounded-[2rem] shadow-2xl border border-white/20 transform hover:scale-105 transition-transform duration-700" alt={asset.title} />
                    </div>
                    <div className="absolute bottom-10 left-10 flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center text-white">
                            <Lock className="w-5 h-5 text-emerald-400" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-white/50 uppercase tracking-widest">Protocol_ID</p>
                            <p className="text-xs font-bold text-white tracking-tighter">{asset.id}</p>
                        </div>
                    </div>
                </div>

                <div className="w-full md:w-7/12 p-12 overflow-y-auto custom-scrollbar">
                    <div className="flex justify-between items-start mb-12">
                        <div>
                            <div className="flex items-center gap-2 text-primary-dark text-[10px] font-black uppercase tracking-[0.4em] mb-3">
                                <Activity className="w-3 h-3" /> Intel_Report_V2.0
                            </div>
                            <h2 className="text-4xl font-heading font-black text-primary-light dark:text-white tracking-tight">{asset.title}</h2>
                        </div>
                        <button onClick={onClose} className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-white/5 flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all">
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    <div className="grid grid-cols-2 gap-8 mb-12">
                        <div className="premium-card !p-8 border-none !bg-emerald-500/5 dark:!bg-emerald-500/10">
                            <p className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest mb-3">Gross_Revenue</p>
                            <div className="flex items-baseline gap-2">
                                <span className="text-4xl font-black text-emerald-600 dark:text-emerald-400 tracking-tighter">{formatPrice(totalRevenue)}</span>
                                <span className="text-xs font-bold text-emerald-600/50">USD</span>
                            </div>
                        </div>
                        <div className="premium-card !p-8 border-none !bg-primary-light/5 dark:!bg-primary-light/10">
                            <p className="text-[10px] font-black text-primary-light dark:text-primary-dark uppercase tracking-widest mb-3">Sales_Velocity</p>
                            <div className="flex items-baseline gap-2">
                                <span className="text-4xl font-black text-primary-light dark:text-primary-dark tracking-tighter">{asset.sales_count || 0}</span>
                                <span className="text-xs font-bold text-primary-light/50">Units</span>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6 mb-12">
                        <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 border border-blue-500/20">
                                    <Eye className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Network_Reach</p>
                                    <p className="text-lg font-black text-primary-light dark:text-white">Impressions</p>
                                </div>
                            </div>
                            <span className="text-2xl font-black text-primary-light dark:text-white tracking-tighter">{asset.views_count || 0}</span>
                        </div>

                        <div className="flex items-center justify-between p-6 rounded-3xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-500 border border-purple-500/20">
                                    <TrendingUp className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Conversion_Metric</p>
                                    <p className="text-lg font-black text-primary-light dark:text-white">Success Rate</p>
                                </div>
                            </div>
                            <span className="text-2xl font-black text-primary-light dark:text-white tracking-tighter">
                                {((asset.sales_count || 0) > 0 && (asset.views_count || 0) > 0)
                                    ? (((asset.sales_count || 0) / (asset.views_count || 1)) * 100).toFixed(1)
                                    : '0.0'}%
                            </span>
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <button onClick={onClose} className="flex-1 h-16 rounded-[1.5rem] bg-primary-light text-white font-black text-xs uppercase tracking-[0.2em] hover:bg-primary-dark transition-all shadow-2xl shadow-primary-light/30">
                            Acknowledge Intel
                        </button>
                        <button className="w-16 h-16 rounded-[1.5rem] border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 transition-all">
                            <ExternalLink className="w-6 h-6" />
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
