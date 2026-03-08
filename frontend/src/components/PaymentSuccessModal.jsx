import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Download, ArrowRight, Printer, Share2, ShieldCheck, CreditCard, Clock } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';

const PaymentSuccessModal = ({ isOpen, onClose, order, handleDownload, navigate }) => {
    const { formatPrice } = useCurrency();

    if (!isOpen || !order) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[250] flex items-center justify-center p-4 md:p-8"
            >
                {/* Backdrop with extreme blur and premium color */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 bg-[#050510]/95 backdrop-blur-[40px]"
                    onClick={onClose}
                />

                <motion.div
                    initial={{ scale: 0.9, y: 30, opacity: 0 }}
                    animate={{ scale: 1, y: 0, opacity: 1 }}
                    exit={{ scale: 0.9, y: 30, opacity: 0 }}
                    transition={{ type: "spring", damping: 25, stiffness: 300 }}
                    className="bg-white dark:bg-[#0A0A1F] w-full max-w-2xl rounded-[3rem] overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] relative z-10 border border-white/5"
                >
                    {/* Success Header with Glow */}
                    <div className="relative pt-16 pb-12 overflow-hidden bg-gradient-to-b from-emerald-500/10 to-transparent">
                        <motion.div
                            initial={{ scale: 0, rotate: -20 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ delay: 0.2, type: "spring", bounce: 0.5 }}
                            className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-[0_0_50px_rgba(16,185,129,0.4)] mb-8"
                        >
                            <CheckCircle2 className="w-12 h-12 text-white" />
                        </motion.div>

                        <div className="text-center px-10 relative z-10">
                            <motion.h2
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                className="text-4xl font-heading font-black tracking-tight text-slate-800 dark:text-white mb-3"
                            >
                                Authorization Confirmed
                            </motion.h2>
                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.4 }}
                                className="text-slate-500 dark:text-emerald-400 font-bold uppercase tracking-[0.3em] text-[10px]"
                            >
                                Digital Handshake Successful • Secure Vault Unlocked
                            </motion.p>
                        </div>

                        {/* Animated background particles */}
                        <div className="absolute inset-0 pointer-events-none opacity-20">
                            <div className="absolute top-1/2 left-1/4 w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                            <div className="absolute top-1/3 right-1/4 w-1 h-1 bg-emerald-300 rounded-full animate-pulse" />
                        </div>
                    </div>

                    <div className="px-8 md:px-12 pb-12 space-y-8">
                        {/* Receipt Container */}
                        <div className="bg-slate-50 dark:bg-white/5 rounded-[2rem] p-8 border border-slate-100 dark:border-white/5 relative">
                            <div className="grid grid-cols-2 gap-y-6">
                                <div>
                                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1 flex items-center gap-2">
                                        <ShieldCheck className="w-3 h-3 text-emerald-500" /> Registry Node ID
                                    </p>
                                    <p className="font-mono text-xs font-bold text-slate-700 dark:text-emerald-400">
                                        {order.id.split('-')[0].toUpperCase()}_{order.id.split('-')[4]?.toUpperCase()}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1 flex items-center justify-end gap-2">
                                        <Clock className="w-3 h-3" /> Timestamp
                                    </p>
                                    <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                                        {new Date().toLocaleTimeString()} • {new Date().toLocaleDateString()}
                                    </p>
                                </div>
                                <div className="col-span-2 pt-4 border-t border-slate-200/50 dark:border-white/5">
                                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3">Asset Allocation Summary</p>
                                    <div className="space-y-3">
                                        {order.items?.map((item, idx) => (
                                            <div key={idx} className="flex justify-between items-center bg-white dark:bg-black/20 p-3 rounded-xl border border-slate-100 dark:border-white/5">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                                                        <ShieldCheck className="w-4 h-4 text-emerald-500" />
                                                    </div>
                                                    <span className="text-sm font-bold text-slate-700 dark:text-slate-200 truncate max-w-[200px]">{item.photo.title}</span>
                                                </div>
                                                <span className="text-xs font-mono font-black text-emerald-500">{formatPrice(item.price)}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="col-span-2 pt-6 flex justify-between items-end border-t border-slate-200/50 dark:border-white/5">
                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Authorization Total</p>
                                        <p className="text-4xl font-heading font-black text-slate-900 dark:text-white tracking-tighter">
                                            {formatPrice(order.total_amount)}
                                        </p>
                                    </div>
                                    <div className="bg-emerald-500/10 text-emerald-500 px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-[0.2em] border border-emerald-500/20 flex items-center gap-2">
                                        <CreditCard className="w-4 h-4" /> Paid Protected
                                    </div>
                                </div>
                            </div>

                            {/* Decorative "Paid" stamp */}
                            <div className="absolute top-4 right-4 rotate-12 opacity-10 pointer-events-none">
                                <div className="border-4 border-emerald-500 px-4 py-1 rounded-lg text-emerald-500 font-heading font-black text-4xl leading-none">PAID</div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <button
                                onClick={() => {
                                    onClose();
                                    navigate('/orders');
                                }}
                                className="w-full py-5 bg-emerald-500 text-white rounded-2xl font-bold text-sm tracking-[0.2em] uppercase flex items-center justify-center gap-3 shadow-[0_20px_40px_-10px_rgba(16,185,129,0.3)] transition-all hover:scale-[1.02] active:scale-[0.98]"
                            >
                                <Download className="w-5 h-5" /> Start Asset Retrieval
                            </button>
                            <button
                                onClick={onClose}
                                className="w-full py-5 bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 rounded-2xl font-bold text-sm tracking-[0.2em] uppercase flex items-center justify-center gap-3 transition-all hover:bg-slate-200 dark:hover:bg-white/10 active:scale-[0.98]"
                            >
                                <ArrowRight className="w-5 h-5" /> Return to Base
                            </button>
                        </div>

                        {/* Utility Row */}
                        <div className="flex justify-center gap-8 pt-4">
                            <button className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-emerald-500 transition-colors">
                                <Printer className="w-3.5 h-3.5" /> Output Receipt
                            </button>
                            <button className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-emerald-500 transition-colors">
                                <Share2 className="w-3.5 h-3.5" /> Transmit Metadata
                            </button>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default PaymentSuccessModal;
