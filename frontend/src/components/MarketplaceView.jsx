import { motion } from 'framer-motion';
import { Search, ShoppingCart, Upload, Loader2, Eye, Plus, Star, Lock, Filter } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';

const MarketplaceView = ({
    user,
    setView,
    setDashboardTab,
    isAiSearching,
    searchQuery,
    setSearchQuery,
    cart,
    loadingPhotos,
    photos,
    onAddToCart,
    onViewDetail,
    navigate
}) => {
    const { formatPrice, currency } = useCurrency();
    return (
        <div className="pt-32 pb-24 px-6 md:px-12 max-w-[1920px] mx-auto min-h-screen">
            {/* Header & Controls */}
            <div className="flex flex-col 2xl:flex-row justify-between items-start 2xl:items-center mb-16 gap-12">
                <div className="max-w-3xl">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-light/5 dark:bg-primary-dark/10 text-primary-light dark:text-primary-dark text-[10px] font-bold uppercase tracking-[0.2em] mb-4 border border-primary-light/10">
                        <Filter className="w-3 h-3" /> Intelligent Asset Discovery
                    </div>
                    <h2 className="text-5xl md:text-6xl font-heading font-bold mb-6 tracking-tight text-primary-light dark:text-white">
                        Verified Digital Nodes
                    </h2>
                    <p className="text-xl text-slate-500 dark:text-slate-400 font-light leading-relaxed">
                        Explore an elite collection of high-fidelity assets. Every transaction is
                        permanently recorded via our secure enterprise ledger.
                    </p>
                </div>

                <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-6 w-full 2xl:w-auto">
                    {/* Refined Search Bar */}
                    <div className="relative flex-1 2xl:w-[500px] group">
                        <Search className={`absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors duration-300 ${isAiSearching ? 'text-primary-dark animate-pulse' : 'text-slate-400 group-focus-within:text-primary-light dark:group-focus-within:text-primary-dark'}`} />
                        <input
                            type="text"
                            placeholder="Search by keyword, tag, or security level..."
                            className="premium-input pl-16 pr-6 h-16 bg-slate-50 dark:bg-white/5 border-slate-200/50 dark:border-white/5 focus:ring-primary-light/5 dark:focus:ring-primary-dark/5 text-lg"
                            value={searchQuery || ''}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        {isAiSearching && (
                            <div className="absolute right-6 top-1/2 -translate-y-1/2 flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-primary-dark animate-ping" />
                                <span className="text-[10px] font-bold text-primary-dark uppercase tracking-widest hidden sm:inline">Indexing Handshake</span>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setView('cart')}
                            className="h-16 px-8 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl hover:bg-slate-50 dark:hover:bg-white/10 transition-all relative group shadow-premium flex items-center gap-3 text-slate-700 dark:text-slate-300 font-semibold"
                        >
                            <ShoppingCart className="w-5 h-5 group-hover:scale-110 transition-transform" />
                            <span>Checkout</span>
                            {cart.length > 0 && (
                                <span className="flex items-center justify-center min-w-[24px] h-6 px-1.5 bg-primary-light dark:bg-primary-dark text-white dark:text-slate-900 text-[10px] font-bold rounded-full">
                                    {cart.length}
                                </span>
                            )}
                        </button>

                        {user?.role === 'admin' && (
                            <button
                                onClick={() => {
                                    setDashboardTab('upload');
                                    navigate('/admin/dashboard');
                                }}
                                className="btn-premium h-16 px-10 flex items-center gap-3"
                            >
                                <Upload className="w-5 h-5" />
                                <span>Publish Asset</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Categories / Tags */}
            <div className="flex gap-4 mb-16 overflow-x-auto pb-4 scrollbar-hide no-transition">
                {['All Assets', 'Cybersecurity', 'Architectural', 'Nature', 'Professional', 'Encrypted', 'Legacy'].map((tag) => (
                    <button
                        key={tag}
                        onClick={() => tag === 'All Assets' ? setSearchQuery('') : setSearchQuery(tag)}
                        className={`px-8 py-3 rounded-2xl text-[10px] font-bold uppercase tracking-[0.2em] transition-all whitespace-nowrap border-2 ${(searchQuery === tag || (tag === 'All Assets' && !searchQuery))
                            ? 'bg-primary-light dark:bg-white text-white dark:text-primary-light border-primary-light dark:border-white shadow-xl translate-y-[-2px]'
                            : 'bg-white dark:bg-white/5 text-slate-500 dark:text-slate-400 border-slate-100 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/10'
                            }`}
                    >
                        {tag}
                    </button>
                ))}
            </div>

            {loadingPhotos ? (
                <div className="flex flex-col items-center justify-center py-48">
                    <Loader2 className="w-12 h-12 animate-spin text-primary-dark mb-8 opacity-50" />
                    <p className="text-slate-400 font-bold uppercase tracking-[0.3em] text-xs">Awaiting Data Synchronisation</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-10">
                    {photos.length > 0 ? photos.map((photo, i) => (
                        <motion.div
                            key={photo.id}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                            className="premium-card group flex flex-col h-full !rounded-[2.5rem] overflow-hidden"
                        >
                            {/* Image Container */}
                            <div
                                className="aspect-[4/5] overflow-hidden relative bg-slate-100 dark:bg-white/5 cursor-pointer"
                                onClick={() => onViewDetail(photo)}
                            >
                                <img
                                    src={photo.image}
                                    alt={photo.title}
                                    className="w-full h-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-110"
                                    loading="lazy"
                                />

                                {/* Overlay Gradient */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                                {/* Hover Actions */}
                                <div className="absolute inset-x-8 bottom-8 translate-y-4 group-hover:translate-y-0 transition-all duration-500 flex items-center justify-between opacity-0 group-hover:opacity-100">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onViewDetail(photo); }}
                                        className="p-4 bg-white/10 backdrop-blur-2xl rounded-2xl text-white hover:bg-white/20 transition-all border border-white/20"
                                    >
                                        <Eye className="w-6 h-6" />
                                    </button>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onAddToCart(photo);
                                        }}
                                        className={`flex items-center gap-3 px-6 py-4 rounded-2xl font-bold text-xs backdrop-blur-2xl transition-all shadow-2xl border ${cart.find(item => item.id === photo.id)
                                            ? 'bg-red-500/80 text-white border-red-500/20'
                                            : 'bg-primary-dark/80 text-slate-900 border-white/20'
                                            }`}
                                    >
                                        {cart.find(item => item.id === photo.id) ? (
                                            <>Cancel Queue</>
                                        ) : (
                                            <>
                                                <Plus className="w-5 h-5" /> Ingest Asset
                                            </>
                                        )}
                                    </button>
                                </div>

                                {/* Security Badge */}
                                <div className="absolute top-6 left-6">
                                    {photo.is_encrypted && (
                                        <div className="p-2 rounded-xl bg-black/40 backdrop-blur-xl border border-white/20" title="Encrypted Payload">
                                            <Lock className="w-4 h-4 text-emerald-400" />
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Metadata Section */}
                            <div className="p-8 flex flex-col flex-1">
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="font-heading font-bold text-xl text-primary-light dark:text-white truncate pr-4 group-hover:text-primary-dark transition-colors duration-300">
                                        {photo.title}
                                    </h3>
                                    <div className="flex items-center gap-1.5 bg-amber-500/10 dark:bg-amber-500/5 text-amber-500 px-2 py-1 rounded-lg text-[10px] font-black tracking-widest uppercase">
                                        <Star className="w-3 h-3 fill-current" /> {photo.average_rating || '5.0'}
                                    </div>
                                </div>

                                <div className="mt-auto pt-6 border-t border-slate-100 dark:border-white/5 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-xs font-bold text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-white/5">
                                            {photo.author_name?.[0] || 'A'}
                                        </div>
                                        <div>
                                            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Creator</div>
                                            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">@{photo.author_name}</div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Authorization</div>
                                        <div className="font-heading font-bold text-2xl text-primary-light dark:text-white">{formatPrice(photo.price)}</div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )) : (
                        <div className="col-span-full py-48 text-center rounded-[3rem] bg-slate-50/50 dark:bg-white/5 border-2 border-dashed border-slate-200 dark:border-white/5">
                            <div className="w-24 h-24 bg-white dark:bg-white/5 rounded-full flex items-center justify-center mx-auto mb-8 shadow-premium">
                                <Search className="w-10 h-10 text-slate-300" />
                            </div>
                            <h3 className="text-2xl font-bold text-primary-light dark:text-white mb-3 tracking-tight">Zero Registry Matches</h3>
                            <p className="text-slate-500 font-light max-w-sm mx-auto">Modify your security parameters or search queries to detect available nodes.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default MarketplaceView;
