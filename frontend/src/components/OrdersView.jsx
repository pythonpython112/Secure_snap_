import { Download, MessageSquare, User, Lock, ExternalLink, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

const OrdersView = ({ setView, orders, handleDownload, setReviewPhoto }) => (
    <div className="pt-32 pb-24 px-6 md:px-12 max-w-6xl mx-auto min-h-screen">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
            <div>
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/5 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold uppercase tracking-[0.2em] mb-4 border border-emerald-500/10">
                    <ShieldCheck className="w-4 h-4" /> Secure Ownership Registry
                </div>
                <h2 className="text-5xl font-heading font-bold tracking-tight text-primary-light dark:text-white">Active Assets</h2>
            </div>

            <p className="text-slate-500 dark:text-slate-400 font-light max-w-sm text-right hidden lg:block">
                All licensed assets listed here are cryptographically verified
                and available for immediate retrieval from the secure vault.
            </p>
        </div>

        <div className="space-y-8">
            {orders.length > 0 ? (
                orders.map((license, i) => (
                    <motion.div
                        key={license.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="premium-card !rounded-[2.5rem] p-8 flex flex-col lg:flex-row items-center gap-10 border-none relative overflow-hidden group"
                    >
                        {/* Status Glow Background */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-[60px] rounded-full" />

                        <div className="w-full lg:w-48 h-48 rounded-[2rem] bg-slate-100 dark:bg-white/5 overflow-hidden flex-shrink-0 relative border border-slate-200/50 dark:border-white/5 group">
                            <img src={license.photo.thumbnail || license.photo.image} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                                <Download className="w-10 h-10 text-white animate-bounce" />
                            </div>
                        </div>

                        <div className="flex-1 w-full text-center lg:text-left">
                            <div className="flex flex-col lg:flex-row lg:items-center gap-4 mb-4">
                                <h3 className="text-3xl font-heading font-bold text-primary-light dark:text-white">{license.photo.title}</h3>
                                <div className="inline-flex mx-auto lg:mx-0 items-center gap-2 px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase tracking-widest border border-emerald-500/10">
                                    <Lock className="w-3 h-3" /> SECURE_OWNERSHIP
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                                <div className="space-y-1">
                                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Verification Token</div>
                                    <div className="text-xs font-mono bg-slate-50 dark:bg-white/5 p-2 rounded-lg text-slate-500 dark:text-slate-400 truncate border border-slate-100 dark:border-white/5 group-hover:border-primary-dark/30 transition-colors">
                                        {license.verification_token}
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Creator</div>
                                    <div className="text-sm font-semibold text-slate-700 dark:text-slate-300">@{license.photo.author_name}</div>
                                </div>
                            </div>

                            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                                License Type: {
                                    license.license_type === 'exclusive' ? 'Exclusive Buyout Ownership' :
                                        license.license_type === 'extended' ? 'Extended Enterprise Infrastructure' :
                                            'Standard Professional Ingest'
                                }
                            </p>
                        </div>

                        <div className="flex flex-row lg:flex-col gap-4 w-full lg:w-auto">
                            <button
                                onClick={() => handleDownload(license.photo.id, license.photo.title)}
                                className="btn-premium flex-1 lg:w-48 !py-5 flex items-center justify-center gap-3 shadow-xl shadow-primary-light/10"
                            >
                                <Download className="w-5 h-5" />
                                <span>Vault Retrieval</span>
                            </button>
                            <button
                                onClick={() => setReviewPhoto(license.photo)}
                                className="flex-1 lg:w-48 py-5 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 transition-all font-bold text-sm rounded-2xl flex items-center justify-center gap-3 text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-white/5"
                            >
                                <MessageSquare className="w-5 h-5" />
                                <span>Feedback Node</span>
                            </button>
                        </div>
                    </motion.div>
                ))
            ) : (
                <div className="text-center py-32 rounded-[3.5rem] bg-slate-50/50 dark:bg-white/5 border-2 border-dashed border-slate-200 dark:border-white/10">
                    <div className="w-24 h-24 bg-white dark:bg-white/5 rounded-full flex items-center justify-center mx-auto mb-8 shadow-premium">
                        <User className="w-10 h-10 text-slate-300 opacity-30" />
                    </div>
                    <h3 className="text-2xl font-bold text-primary-light dark:text-white mb-3">No Active Node Licenses</h3>
                    <p className="text-slate-500 font-light mb-12 max-w-sm mx-auto">Your registry is currently empty. Explore the marketplace to acquire verified digital assets.</p>
                    <button
                        onClick={() => setView('marketplace')}
                        className="btn-premium px-12"
                    >
                        Browse Registry
                    </button>
                </div>
            )}
        </div>
    </div>
);

export default OrdersView;
