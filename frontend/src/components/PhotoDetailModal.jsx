import { useState } from 'react'
import { motion } from 'framer-motion'
import { X, Star, Eye, Lock, Download, Trash2, ShoppingCart } from 'lucide-react'
import { useCurrency } from '../context/CurrencyContext'

const PhotoDetailModal = ({ photo, onClose, onAddToCart, checkOwnership, cart, removeFromCart, handleDownload }) => {
    const { formatPrice, currency } = useCurrency();

    const isOwned = checkOwnership(photo.id);
    const isInCart = cart.find(item => item.id === photo.id);

    const [selectedLicense, setSelectedLicense] = useState('standard');
    const licenseTypes = [
        { id: 'standard', name: 'Standard Professional', multiplier: 1, desc: 'Single user, marketing & social media' },
        { id: 'extended', name: 'Extended Enterprise', multiplier: 2.5, desc: 'Multi-seat, resale & high-volume' },
        { id: 'exclusive', name: 'Exclusive Buyout', multiplier: 10, desc: 'Full ownership, asset removed from registry' }
    ];

    const currentMultiplier = licenseTypes.find(l => l.id === selectedLicense).multiplier;
    const currentPrice = photo.price * currentMultiplier;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-12"
        >
            <div className="absolute inset-0 bg-primary-light/95 dark:bg-background-dark/98 backdrop-blur-2xl" onClick={onClose} />

            <motion.div
                initial={{ scale: 0.9, y: 40, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.9, y: 40, opacity: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="bg-white dark:bg-surface-dark w-full max-w-[1400px] rounded-[3rem] overflow-hidden shadow-[0_50px_100px_-12px_rgba(0,0,0,0.5)] relative z-10 flex flex-col lg:flex-row h-full max-h-[90vh] border border-white/10"
            >
                <button
                    onClick={onClose}
                    className="absolute top-8 right-8 p-4 rounded-2xl bg-black/5 hover:bg-black/10 dark:bg-white/5 dark:hover:bg-white/10 text-primary-light dark:text-white z-20 backdrop-blur-xl transition-all border border-white/10"
                >
                    <X className="w-6 h-6" />
                </button>

                {/* Image Section */}
                <div className="w-full lg:w-[65%] bg-slate-50 dark:bg-black/20 flex items-center justify-center relative overflow-hidden p-8 lg:p-12 border-r border-slate-100 dark:border-white/5">
                    <div className="relative group w-full h-full flex items-center justify-center">
                        <img
                            src={photo.preview || photo.thumbnail || photo.image}
                            className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl"
                            alt={photo.title}
                        />
                        <div className="absolute bottom-8 left-8 flex gap-3">
                            <span className="px-4 py-2 rounded-xl bg-white/10 backdrop-blur-2xl text-white text-[10px] font-bold uppercase tracking-[0.2em] border border-white/10">
                                Registry_Preview
                            </span>
                            {photo.is_encrypted && (
                                <span className="px-4 py-2 rounded-xl bg-emerald-500/20 backdrop-blur-2xl text-emerald-400 text-[10px] font-bold uppercase tracking-[0.2em] border border-emerald-500/20 flex items-center gap-2">
                                    <Lock className="w-3.5 h-3.5" /> Encrypted Node
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Info Section */}
                <div className="w-full lg:w-[35%] p-10 lg:p-14 overflow-y-auto bg-white dark:bg-surface-dark flex flex-col">
                    <div className="space-y-10 flex-1">
                        <div className="space-y-4">
                            <div className="text-[10px] font-bold uppercase tracking-[0.4em] text-primary-dark">Digital Asset Identity</div>
                            <h2 className="text-5xl font-heading font-bold tracking-tight leading-[1.1] text-primary-light dark:text-white">{photo.title}</h2>

                            <div className="flex items-center gap-4 pt-4">
                                <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-sm font-bold border border-slate-200 dark:border-white/10 text-slate-400">
                                    {photo.author_name?.[0]?.toUpperCase() || 'A'}
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Verified Origin</p>
                                    <p className="font-bold text-slate-700 dark:text-slate-200">@{photo.author_name || 'Redacted'}</p>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-4 bg-slate-50 dark:bg-white/5 p-4 rounded-2xl border border-slate-100 dark:border-white/5">
                            <div className="flex text-amber-500">
                                {[...Array(5)].map((_, i) => (
                                    <Star key={i} className={`w-4 h-4 ${i < Math.round(photo.average_rating || 5) ? 'fill-current' : 'text-slate-300 dark:text-slate-700'}`} />
                                ))}
                            </div>
                            <div className="h-6 w-[1px] bg-slate-200 dark:bg-white/10" />
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">({photo.reviews?.length || 0} Reports)</span>
                            <div className="h-6 w-[1px] bg-slate-200 dark:bg-white/10" />
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2"><Eye className="w-4 h-4" /> {photo.views_count || 0}</span>
                        </div>

                        <div className="space-y-4">
                            <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400">License Selection</div>
                            <div className="space-y-3">
                                {licenseTypes.map((lib) => (
                                    <button
                                        key={lib.id}
                                        onClick={() => setSelectedLicense(lib.id)}
                                        disabled={isOwned}
                                        className={`w-full p-5 rounded-2xl text-left border-2 transition-all flex items-center justify-between group relative overflow-hidden ${selectedLicense === lib.id
                                            ? 'border-primary-light dark:border-primary-dark bg-primary-light/5 dark:bg-primary-dark/5'
                                            : 'border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-white/5'}`}
                                    >
                                        <div className="relative z-10">
                                            <div className="flex items-center gap-3 mb-1">
                                                <div className={`w-2 h-2 rounded-full ${selectedLicense === lib.id ? 'bg-primary-light dark:bg-primary-dark shadow-[0_0_8px_rgba(0,186,255,0.8)]' : 'bg-slate-300 dark:bg-slate-600'}`} />
                                                <span className={`text-xs font-black uppercase tracking-widest ${selectedLicense === lib.id ? 'text-primary-light dark:text-primary-dark' : 'text-slate-500 dark:text-slate-400'}`}>
                                                    {lib.name}
                                                </span>
                                            </div>
                                            <p className="text-[10px] text-slate-400 font-medium">{lib.desc}</p>
                                        </div>
                                        <div className="relative z-10 text-right">
                                            <div className={`font-mono text-sm font-black ${selectedLicense === lib.id ? 'text-primary-light dark:text-primary-dark' : 'text-slate-600 dark:text-slate-400'}`}>
                                                {formatPrice(photo.price * lib.multiplier)}
                                            </div>
                                            {lib.multiplier > 1 && (
                                                <div className="text-[9px] font-bold text-slate-400 mt-1">{lib.multiplier}x Rate</div>
                                            )}
                                        </div>
                                        {selectedLicense === lib.id && (
                                            <div className="absolute inset-0 bg-primary-light/5 dark:bg-primary-dark/5 animate-pulse" />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="flex items-end justify-between">
                                <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 mb-2">Acquisition Cost</div>
                                <div className="text-right">
                                    <p className="text-6xl font-heading font-bold text-primary-light dark:text-white tracking-tighter">{formatPrice(currentPrice)}</p>
                                    {currency !== 'INR' && (
                                        <p className="text-sm font-bold text-slate-400 mt-2">(Approx. ₹{currentPrice.toFixed(2)})</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="pt-10 mt-10 border-t border-slate-100 dark:border-white/10">
                        <button
                            onClick={() => {
                                if (isOwned) {
                                    handleDownload(photo.id, photo.title);
                                    return;
                                }
                                if (isInCart) {
                                    removeFromCart(photo.id);
                                } else {
                                    onAddToCart(photo, selectedLicense, currentPrice);
                                }
                                onClose();
                            }}

                            className={`w-full h-20 text-lg flex items-center justify-center gap-4 group rounded-2xl font-bold transition-all shadow-2xl ${isOwned
                                ? 'bg-emerald-500 text-white shadow-emerald-500/20'
                                : isInCart
                                    ? 'bg-red-50 dark:bg-red-500/10 text-red-500 border border-red-500/20'
                                    : 'btn-premium'
                                }`}
                        >
                            {isOwned ? (
                                <><Download className="w-6 h-6 animate-bounce" /> Retrieve from Vault</>
                            ) : isInCart ? (
                                <><Trash2 className="w-6 h-6" /> Discard from Queue</>
                            ) : (
                                <><ShoppingCart className="w-6 h-6" /> Authorize Ingest</>
                            )}
                        </button>

                        <p className="text-center text-[9px] font-bold text-slate-400 mt-6 uppercase tracking-[0.3em]">
                            {isOwned ? 'SECURE_TRANSIT_ESTABLISHED' : 'Encryption Handshake Sec-V2 required'}
                        </p>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
};

export default PhotoDetailModal;
