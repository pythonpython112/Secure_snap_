import { motion } from 'framer-motion';
import { Shield, ChevronRight, Lock, Activity, CreditCard, ShieldAlert, ShieldCheck } from 'lucide-react';

const LandingPage = ({ isAuthenticated, user, navigate, setDashboardTab, setInitialSignupRole }) => (
    <div className="pt-32 pb-20 px-4 min-h-screen relative overflow-hidden">
        {/* Futuristic Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
            <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] bg-primary-dark/10 dark:bg-primary-dark/5 rounded-full blur-[160px] animate-pulse" />
            <div className="absolute bottom-[-20%] left-[-10%] w-[900px] h-[900px] bg-secondary-light/10 dark:bg-secondary-dark/5 rounded-full blur-[160px]" />
        </div>

        <section className="max-w-7xl mx-auto text-center relative z-10">
            <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            >
                <div className="inline-flex items-center gap-3 px-8 py-3 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 border border-white/10 dark:border-black/10 text-[9px] font-black uppercase tracking-[0.5em] mb-16 shadow-2xl backdrop-blur-3xl">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Ultra-Sovereign Cryptographic Domain
                </div>

                <h1 className="text-2xl md:text-5xl font-heading font-black tracking-[0.6em] uppercase mb-12 leading-[1.4] text-primary-light dark:text-white">
                    The Iconic Standard for <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-light via-slate-400 to-primary-light dark:from-white dark:via-slate-400 dark:to-white opacity-80">Digital Asset Security</span>
                </h1>

                <p className="text-[10px] md:text-xs text-slate-500 dark:text-slate-400 max-w-3xl mx-auto mb-20 font-bold uppercase tracking-[0.4em] leading-loose opacity-60">
                    Elevate your digital presence with SecureSnap—the visionary marketplace for
                    authenticated media, protected by financial-grade cryptographic protocols.
                </p>

                <div className="flex flex-col sm:flex-row justify-center gap-8 mb-24">
                    <button
                        onClick={() => navigate('/marketplace')}
                        className="btn-premium px-12 text-lg shadow-2xl shadow-primary-light/10 hover:-translate-y-1 transition-all group"
                    >
                        Explore Marketplace
                        <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                    </button>

                    {isAuthenticated && (user?.role === 'admin' || user?.is_staff || user?.is_superuser) && (
                        <button
                            onClick={() => { navigate('/admin/dashboard', { state: { tab: 'security' } }); }}
                            className="px-12 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-bold text-lg shadow-2xl hover:-translate-y-1 transition-all"
                        >
                            Admin Console
                        </button>
                    )}
                </div>

                {/* Trust & Security Indicators */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 max-w-5xl mx-auto border-t border-slate-200 dark:border-white/5 pt-16">
                    <div className="flex flex-col items-center gap-4 group">
                        <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Lock className="w-6 h-6 text-slate-400 group-hover:text-primary-light dark:group-hover:text-primary-dark" />
                        </div>
                        <div className="text-center">
                            <div className="text-xs font-bold uppercase tracking-widest text-slate-900 dark:text-white mb-1">Encrypted</div>
                            <div className="text-[10px] text-slate-500 uppercase tracking-tighter">AES-256 Vault Protocol</div>
                        </div>
                    </div>
                    <div className="flex flex-col items-center gap-4 group">
                        <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Activity className="w-6 h-6 text-slate-400 group-hover:text-primary-light dark:group-hover:text-primary-dark" />
                        </div>
                        <div className="text-center">
                            <div className="text-xs font-bold uppercase tracking-widest text-slate-900 dark:text-white mb-1">Low Latency</div>
                            <div className="text-[10px] text-slate-500 uppercase tracking-tighter">Real-Time Core Updates</div>
                        </div>
                    </div>
                    <div className="flex flex-col items-center gap-4 group">
                        <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <CreditCard className="w-6 h-6 text-slate-400 group-hover:text-primary-light dark:group-hover:text-primary-dark" />
                        </div>
                        <div className="text-center">
                            <div className="text-xs font-bold uppercase tracking-widest text-slate-900 dark:text-white mb-1">Financial Auth</div>
                            <div className="text-[10px] text-slate-500 uppercase tracking-tighter">Secure Handshake API</div>
                        </div>
                    </div>
                    <div className="flex flex-col items-center gap-4 group">
                        <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-white/5 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <ShieldAlert className="w-6 h-6 text-slate-400 group-hover:text-primary-light dark:group-hover:text-primary-dark" />
                        </div>
                        <div className="text-center">
                            <div className="text-xs font-bold uppercase tracking-widest text-slate-900 dark:text-white mb-1">Zero Trust</div>
                            <div className="text-[10px] text-slate-500 uppercase tracking-tighter">Identity Identity Mesh</div>
                        </div>
                    </div>
                </div>
            </motion.div>
        </section>

        {/* Floating Asset Preview - High Fidelity Registry Preview */}
        <div className="mt-32 max-w-7xl mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 h-auto md:h-[500px]">
                {[
                    { url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1000&auto=format&fit=crop', delay: '0s', label: 'GLOBAL_NETWORK_NODE', mt: '' },
                    { url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=1000&auto=format&fit=crop', delay: '1s', label: 'HARDWARE_ENCRYPTION', mt: 'md:mt-24' },
                    { url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=1000&auto=format&fit=crop', delay: '2s', label: 'BIOMETRIC_SURVEY', mt: '' },
                    { url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=1000&auto=format&fit=crop', delay: '3.5s', label: 'STRUCTURAL_INTEL', mt: 'md:mt-24' }
                ].map((asset, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, delay: i * 0.2 }}
                        className={`relative group rounded-[2.5rem] overflow-hidden shadow-2xl bg-slate-900 border border-white/10 ${asset.mt}`}
                    >
                        <div className="absolute inset-0 bg-gradient-to-t from-primary-light/80 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity z-10" />
                        <img
                            src={asset.url}
                            className="w-full h-full object-cover transition-transform duration-[2000ms] group-hover:scale-110 opacity-70 group-hover:opacity-90"
                            alt={asset.label}
                        />
                        <div className="absolute inset-0 flex flex-col justify-end p-8 z-20">
                            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 flex items-center justify-between">
                                <div className="space-y-1">
                                    <div className="text-[9px] font-black text-white/50 uppercase tracking-[0.2em]">{asset.label}</div>
                                    <div className="text-xs font-bold text-white uppercase tracking-widest">Status: Verified</div>
                                </div>
                                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                            </div>
                        </div>
                        <div className="absolute top-6 right-6 z-20 w-10 h-10 rounded-xl bg-black/40 backdrop-blur-xl border border-white/10 flex items-center justify-center">
                            <Lock className="w-4 h-4 text-white/60" />
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    </div>
);

export default LandingPage;
