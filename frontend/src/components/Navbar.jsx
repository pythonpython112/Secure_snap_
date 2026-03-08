import { Sun, Moon, Shield, User, Menu, X, LogOut, LayoutDashboard, ShoppingCart, Search, Bell, ChevronDown, Package, ShieldCheck } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useCurrency } from '../context/CurrencyContext'

export default function Navbar({ darkMode, setDarkMode, setView, currentView, isAuthenticated, user, onLogout, searchQuery, setSearchQuery, isAiSearching, onSearchFocus, cart, setDashboardTab }) {
    const navigate = useNavigate()
    const location = useLocation()

    const [isOpen, setIsOpen] = useState(false)
    const [showSearch, setShowSearch] = useState(false)
    const [scrolled, setScrolled] = useState(false)
    const [currencyOpen, setCurrencyOpen] = useState(false)
    const { currency, changeCurrency, symbols } = useCurrency()

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20)
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    useEffect(() => {
        const handleEsc = (e) => {
            if (e.key === 'Escape') setShowSearch(false)
        }
        window.addEventListener('keydown', handleEsc)
        return () => window.removeEventListener('keydown', handleEsc)
    }, [])

    const navLinks = [
        { name: 'Marketplace', path: '/marketplace', icon: Package },
        ...(user?.role === 'admin' || user?.is_staff || user?.is_superuser ? [{ name: 'Security Center', path: '/admin/dashboard', icon: ShieldCheck, state: { tab: 'security' } }] : []),
        ...(user?.role === 'admin' || user?.is_staff || user?.is_superuser ? [{ name: 'Vault Control', path: '/admin/dashboard', icon: LayoutDashboard, state: { tab: 'assets' } }] : []),
        ...(isAuthenticated && (user?.role === 'buyer' || user?.role === 'admin' || !user?.role) ? [{ name: 'My Collection', path: '/orders', icon: Package }] : []),
        { name: 'Enterprise', path: '/', icon: Shield },
    ]

    return (
        <nav
            className={`fixed top-0 w-full z-50 transition-all duration-500 ${scrolled
                ? 'h-20 bg-white/70 dark:bg-background-dark/80 backdrop-blur-2xl border-b border-slate-200/50 dark:border-white/5 shadow-[0_8px_32px_rgba(0,0,0,0.02)]'
                : 'h-24 bg-transparent border-b border-transparent'
                }`}
        >
            <div className="max-w-7xl mx-auto px-8 h-full flex items-center justify-between">
                {/* Brand Identity */}
                <motion.div
                    whileHover={{ scale: 1.02 }}
                    className="flex items-center gap-4 cursor-pointer group"
                    onClick={() => navigate('/')}
                >
                    <div className="relative">
                        <div className="w-12 h-12 bg-primary-light dark:bg-primary-dark rounded-2xl flex items-center justify-center shadow-2xl shadow-primary-light/20 dark:shadow-primary-dark/20 transition-all duration-500 group-hover:rotate-[10deg]">
                            <Shield className="text-white dark:text-slate-900 w-6 h-6" strokeWidth={2.5} />
                        </div>
                        <div className="absolute inset-0 bg-primary-light/20 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="hidden sm:block">
                        <span className="text-2xl font-heading font-bold tracking-tighter text-primary-light dark:text-white flex items-center">
                            SECURE<span className="text-primary-dark ml-1">SNAP</span>
                        </span>
                        <div className="flex items-center gap-1.5 opacity-40">
                            <span className="text-[8px] font-bold tracking-[0.4em] uppercase text-slate-500 dark:text-slate-400">Iconic Registry</span>
                            <div className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                        </div>
                    </div>
                </motion.div>

                {/* Desktop Navigation */}
                <div className="hidden lg:flex items-center gap-1 px-2 py-1.5 bg-slate-100/50 dark:bg-white/5 rounded-[2rem] border border-slate-200/20 dark:border-white/5 backdrop-blur-md">
                    {navLinks.map((link) => (
                        <button
                            key={link.name}
                            onClick={() => {
                                navigate(link.path, { state: link.state });
                                if (link.state?.tab && setDashboardTab) setDashboardTab(link.state.tab);
                            }}
                            className={`px-6 py-2.5 rounded-2xl text-[11px] font-bold uppercase tracking-[0.15em] transition-all duration-300 flex items-center gap-2 group ${location.pathname === link.path && (!link.state || location.state?.tab === link.state?.tab)
                                ? 'bg-white dark:bg-white/10 text-primary-light dark:text-white shadow-premium dark:shadow-none'
                                : 'text-slate-500 dark:text-slate-400 hover:text-primary-light dark:hover:text-white'
                                }`}
                        >
                            <link.icon className={`w-3.5 h-3.5 transition-transform duration-300 ${location.pathname === link.path ? 'scale-110' : 'group-hover:scale-110'}`} />
                            {link.name}
                        </button>
                    ))}
                </div>

                {/* Actions & Utilities */}
                <div className="flex items-center gap-4">
                    {/* Currency Selector */}
                    <div className="relative">
                        <button
                            onClick={() => setCurrencyOpen(!currencyOpen)}
                            className="h-11 px-4 flex items-center gap-2 rounded-2xl hover:bg-slate-100 dark:hover:bg-white/5 transition-all duration-300 text-slate-500 hover:text-primary-light dark:hover:text-white font-bold text-[10px] uppercase tracking-wider border border-transparent hover:border-slate-200 dark:hover:border-white/10"
                        >
                            <span>{currency} {symbols?.[currency]}</span>
                            <ChevronDown className={`w-3 h-3 transition-transform ${currencyOpen ? 'rotate-180' : ''}`} />
                        </button>

                        <AnimatePresence>
                            {currencyOpen && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                    className="absolute top-full right-0 mt-2 py-2 min-w-[140px] bg-white dark:bg-surface-dark rounded-2xl shadow-xl border border-slate-200/60 dark:border-white/10 overflow-hidden z-50 backdrop-blur-xl"
                                >
                                    {['INR', 'USD', 'EUR'].map((c) => (
                                        <button
                                            key={c}
                                            onClick={() => {
                                                changeCurrency(c);
                                                setCurrencyOpen(false);
                                            }}
                                            className={`w-full px-5 py-3 text-left text-[10px] font-bold uppercase tracking-wider hover:bg-slate-50 dark:hover:bg-white/5 transition-colors flex items-center justify-between group ${currency === c ? 'text-primary-light dark:text-white bg-slate-50/50 dark:bg-white/5' : 'text-slate-500 dark:text-slate-400'
                                                }`}
                                        >
                                            <span>{c} {symbols[c]}</span>
                                            {currency === c && <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/50" />}
                                        </button>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Theme Toggle - Minimalist */}
                    <button
                        onClick={() => setDarkMode(!darkMode)}
                        className="w-11 h-11 flex items-center justify-center rounded-2xl hover:bg-slate-100 dark:hover:bg-white/5 transition-all duration-300 text-slate-500 group"
                    >
                        {darkMode
                            ? <Sun className="w-5 h-5 text-amber-500 transition-transform group-hover:rotate-45" />
                            : <Moon className="w-5 h-5 group-hover:-rotate-12 transition-transform" />
                        }
                    </button>

                    {/* Cart Tooltip Style */}
                    <button
                        onClick={() => navigate('/cart')}
                        className="w-11 h-11 flex items-center justify-center rounded-2xl hover:bg-slate-100 dark:hover:bg-white/5 transition-all duration-300 text-slate-500 relative group"
                    >
                        <ShoppingCart className="w-5 h-5 group-hover:scale-110 transition-transform" />
                        <AnimatePresence>
                            {cart?.length > 0 && (
                                <motion.span
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    exit={{ scale: 0 }}
                                    className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-primary-dark text-slate-900 text-[9px] font-black rounded-full flex items-center justify-center border-2 border-white dark:border-background-dark shadow-lg"
                                >
                                    {cart.length}
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </button>

                    <div className="h-6 w-[1.5px] bg-slate-200 dark:bg-white/10 mx-1 hidden sm:block" />

                    {/* Authentication Cluster */}
                    {isAuthenticated ? (
                        <div className="flex items-center gap-4 pl-2">
                            <div className="hidden lg:flex flex-col items-end">
                                <span className="text-xs font-bold text-primary-light dark:text-white leading-none mb-1 tracking-tight">{user?.username}</span>
                                <div className="flex items-center gap-1.5">
                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                                        Verified_{user?.role || 'Member'}
                                    </span>
                                </div>
                            </div>

                            <div className="relative group">
                                <motion.button
                                    whileTap={{ scale: 0.95 }}
                                    className="w-12 h-12 rounded-2xl bg-white dark:bg-white/5 border border-slate-200/60 dark:border-white/10 flex items-center justify-center overflow-hidden shadow-premium dark:shadow-none peer"
                                >
                                    {user?.avatar ? (
                                        <img src={user?.avatar} className="w-full h-full object-cover" alt="Profile" />
                                    ) : (
                                        <span className="font-bold text-primary-light dark:text-primary-dark text-lg">{user?.username?.[0]?.toUpperCase()}</span>
                                    )}
                                </motion.button>

                                {/* Refined Dropdown */}
                                <div className="absolute right-0 top-full pt-4 w-60 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform origin-top-right translate-y-2 group-hover:translate-y-0 z-50">
                                    <div className="bg-white dark:bg-surface-dark border border-slate-200/60 dark:border-white/10 rounded-[2rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] overflow-hidden">
                                        <div className="px-6 py-6 border-b border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-white/5">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Authenticated Entity</p>
                                            <p className="text-sm font-bold truncate text-primary-light dark:text-white">{user?.email}</p>
                                        </div>
                                        <div className="p-3">
                                            {(user?.role === 'admin' || user?.is_staff || user?.is_superuser) && (
                                                <button
                                                    onClick={() => navigate('/admin/dashboard', { state: { tab: 'security' } })}
                                                    className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 hover:text-primary-light dark:hover:text-white transition-all"
                                                >
                                                    <LayoutDashboard className="w-4 h-4" /> Admin Console
                                                </button>
                                            )}
                                            <button
                                                onClick={() => navigate('/orders')}
                                                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 hover:text-primary-light dark:hover:text-white transition-all"
                                            >
                                                <Package className="w-4 h-4" /> My Gallery
                                            </button>
                                            <div className="h-px bg-slate-100 dark:bg-white/5 my-2 mx-3" />
                                            <button
                                                onClick={onLogout}
                                                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all"
                                            >
                                                <LogOut className="w-4 h-4" /> Terminate Session
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center gap-4 pl-2">
                            <button
                                onClick={() => navigate('/login')}
                                className="hidden sm:block text-[11px] font-bold uppercase tracking-widest text-slate-500 hover:text-primary-light dark:hover:text-white transition-colors"
                            >
                                Login
                            </button>
                            <button
                                onClick={() => navigate('/signup')}
                                className="px-8 py-3.5 bg-primary-light dark:bg-primary-dark text-white dark:text-slate-900 text-[11px] font-bold uppercase tracking-[0.2em] rounded-2xl shadow-2xl shadow-primary-light/20 dark:shadow-primary-dark/20 hover:scale-[1.02] active:scale-95 transition-all"
                            >
                                Get Started
                            </button>
                        </div>
                    )}

                    {/* Mobile Menu Button - Iconic */}
                    <button
                        onClick={() => setIsOpen(!isOpen)}
                        className="lg:hidden w-11 h-11 flex items-center justify-center bg-slate-100 dark:bg-white/5 rounded-2xl transition-all"
                    >
                        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>
            </div>

            {/* Mobile Navigation - Reimagined */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -20 }}
                        className="lg:hidden absolute top-full left-4 right-4 mt-4 bg-white dark:bg-surface-dark border border-slate-200/60 dark:border-white/10 rounded-[2.5rem] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.15)] overflow-hidden z-[60]"
                    >
                        <div className="flex flex-col p-8 gap-3">
                            {navLinks.map((link) => (
                                <button
                                    key={link.name}
                                    onClick={() => {
                                        navigate(link.path);
                                        setIsOpen(false);
                                    }}
                                    className={`flex items-center gap-4 p-4 rounded-[1.5rem] text-sm font-bold transition-all ${location.pathname === link.path
                                        ? 'bg-primary-light text-white dark:bg-primary-dark dark:text-slate-900'
                                        : 'bg-slate-50 dark:bg-white/5 text-slate-600 dark:text-slate-400'
                                        }`}
                                >
                                    <link.icon className="w-5 h-5" />
                                    <span className="uppercase tracking-widest text-[10px]">{link.name}</span>
                                </button>
                            ))}
                            <div className="h-px bg-slate-100 dark:bg-white/5 my-4" />
                            {isAuthenticated ? (
                                <button
                                    onClick={onLogout}
                                    className="w-full flex items-center justify-center gap-3 py-5 rounded-[1.5rem] bg-red-50 dark:bg-red-500/10 text-red-500 text-xs font-bold uppercase tracking-widest"
                                >
                                    <LogOut className="w-5 h-5" /> Terminate Session
                                </button>
                            ) : (
                                <div className="grid grid-cols-2 gap-4">
                                    <button
                                        onClick={() => { navigate('/login'); setIsOpen(false); }}
                                        className="py-5 rounded-[1.5rem] bg-slate-50 dark:bg-white/5 text-slate-900 dark:text-white text-xs font-bold uppercase tracking-widest"
                                    >
                                        Login
                                    </button>
                                    <button
                                        onClick={() => { navigate('/signup'); setIsOpen(false); }}
                                        className="py-5 rounded-[1.5rem] bg-primary-light dark:bg-primary-dark text-white dark:text-slate-900 text-xs font-bold uppercase tracking-widest"
                                    >
                                        Register
                                    </button>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    )
}
