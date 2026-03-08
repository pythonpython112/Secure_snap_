import { ChevronRight, Trash2, Loader2, ShoppingCart, Lock } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCurrency } from '../context/CurrencyContext';

const CartView = ({ setView, cart, removeFromCart, handleCheckout, isCheckingOut }) => {
    const { formatPrice } = useCurrency();

    return (
        <div className="pt-32 pb-24 px-6 md:px-12 max-w-5xl mx-auto min-h-screen">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-16">
                <div className="flex items-center gap-6">
                    <button
                        onClick={() => setView('marketplace')}
                        className="w-12 h-12 flex items-center justify-center rounded-2xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/10 transition-all shadow-premium"
                    >
                        <ChevronRight className="w-6 h-6 rotate-180" />
                    </button>
                    <div>
                        <h2 className="text-4xl font-heading font-bold tracking-tight text-primary-light dark:text-white mb-1">Queue Handshake</h2>
                        <p className="text-slate-500 dark:text-slate-400 font-light uppercase tracking-[0.2em] text-[10px] font-bold">Awaiting Transaction Authorization</p>
                    </div>
                </div>

                <div className="px-6 py-3 rounded-2xl bg-primary-light/5 dark:bg-primary-dark/10 border border-primary-light/10 text-primary-light dark:text-primary-dark text-xs font-bold uppercase tracking-widest flex items-center gap-3">
                    <Lock className="w-4 h-4" /> Secure Channel Established
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
                <div className="lg:col-span-2 space-y-6">
                    {cart.length > 0 ? (
                        cart.map((item, i) => (
                            <motion.div
                                key={item.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="premium-card !rounded-3xl p-6 flex flex-col sm:flex-row items-center gap-8 border-none"
                            >
                                <div className="w-full sm:w-32 h-32 rounded-2xl bg-slate-100 dark:bg-white/5 overflow-hidden flex-shrink-0 border border-slate-200/50 dark:border-white/5 group relative">
                                    <img src={item.thumbnail || item.image} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                                    <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
                                </div>

                                <div className="flex-1 text-center sm:text-left">
                                    <div className="text-[10px] text-primary-dark font-bold uppercase tracking-widest mb-1">Asset Node: {item.id.slice(0, 8)}</div>
                                    <h3 className="text-2xl font-heading font-bold text-primary-light dark:text-white mb-2">{item.title}</h3>
                                    <p className="text-sm text-slate-500 font-medium uppercase tracking-tighter">
                                        {item.license_type === 'exclusive' ? 'Exclusive Buyout Ownership' :
                                            item.license_type === 'extended' ? 'Extended Enterprise Infrastructure' :
                                                'Standard Professional Ingest'} License
                                    </p>
                                </div>

                                <div className="text-center sm:text-right flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-4 pt-4 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-white/5">
                                    <div className="text-2xl font-heading font-bold text-primary-light dark:text-white">{formatPrice(item.price)}</div>
                                    <button
                                        onClick={() => removeFromCart(item.id)}
                                        className="w-10 h-10 flex items-center justify-center rounded-xl bg-red-50 dark:bg-red-500/10 text-red-500 hover:bg-red-100 dark:hover:bg-red-500/20 transition-all"
                                        title="Discard Request"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </motion.div>
                        ))
                    ) : (
                        <div className="text-center py-24 rounded-[3rem] bg-slate-50/50 dark:bg-white/5 border-2 border-dashed border-slate-200 dark:border-white/10">
                            <div className="w-20 h-20 bg-white dark:bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 shadow-premium">
                                <ShoppingCart className="w-8 h-8 text-slate-300" />
                            </div>
                            <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-xs mb-8">Your deployment queue is empty</p>
                            <button
                                onClick={() => setView('marketplace')}
                                className="btn-premium px-10"
                            >
                                Return to Registry
                            </button>
                        </div>
                    )}
                </div>

                {cart.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="premium-card !bg-primary-light dark:!bg-white p-10 border-none shadow-2xl relative overflow-hidden group"
                    >
                        {/* Decorative Background Icon */}
                        <ShoppingCart className="absolute -bottom-10 -right-10 w-48 h-48 text-white/5 dark:text-black/5 rotate-12 group-hover:rotate-0 transition-transform duration-700" />

                        <div className="relative z-10">
                            <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/60 dark:text-black/40 mb-8 border-b border-white/10 dark:border-black/5 pb-4">
                                Consolidated Ingest Statement
                            </div>

                            <div className="flex justify-between items-center mb-10">
                                <span className="text-lg font-medium text-white/90 dark:text-black/70">Total Authorization</span>
                                <span className="text-4xl font-heading font-bold text-white dark:text-black">
                                    {formatPrice(cart.reduce((sum, item) => sum + parseFloat(item.price), 0))}
                                </span>
                            </div>

                            <button
                                onClick={handleCheckout}
                                disabled={isCheckingOut}
                                className="w-full py-5 bg-white dark:bg-primary-light text-primary-light dark:text-white rounded-2xl font-bold text-lg flex items-center justify-center gap-4 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-2xl disabled:opacity-70"
                            >
                                {isCheckingOut ? (
                                    <>
                                        <Loader2 className="w-6 h-6 animate-spin" />
                                        <span>Verifying Node...</span>
                                    </>
                                ) : (
                                    <>
                                        <Lock className="w-5 h-5" />
                                        <span>Authorize & Deploy</span>
                                    </>
                                )}
                            </button>

                            <p className="mt-8 text-[10px] text-center text-white/40 dark:text-black/30 font-bold uppercase tracking-widest leading-relaxed">
                                Clicking Authorize initiates a cryptographically <br /> signed asset transfer protocol.
                            </p>
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default CartView;
