import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Star, Grid, Image as ImageIcon, Loader2, ArrowLeft, Mail } from 'lucide-react';
import { marketplace } from '../services/api';
import { useParams } from 'react-router-dom';

export default function CreatorPortfolio({ onBack }) {
    const { username } = useParams();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPortfolio();
    }, [username]);

    const fetchPortfolio = async () => {
        try {
            const res = await marketplace.getCreatorPortfolio(username);
            setData(res.data);
        } catch (error) {
            console.error("Failed to load portfolio", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <div className="min-h-screen flex flex-col items-center justify-center">
            <Loader2 className="w-12 h-12 animate-spin text-primary-light mb-4" />
            <p className="text-text-light/40 font-bold tracking-widest uppercase">Curating Portfolio...</p>
        </div>
    );

    if (!data) return (
        <div className="min-h-screen flex flex-col items-center justify-center">
            <p className="text-xl font-bold">Creator not found.</p>
            <button onClick={onBack} className="mt-4 text-primary-light font-bold">Go Back</button>
        </div>
    );

    const { creator, stats, portfolio } = data;

    return (
        <div className="min-h-screen bg-background-light dark:bg-background-dark text-text-light dark:text-text-dark pb-20">
            {/* Hero Section */}
            <div className="relative h-80 bg-gradient-to-b from-black/5 to-transparent dark:from-white/5">
                <button
                    onClick={onBack}
                    className="absolute top-8 left-8 p-3 rounded-full bg-white/10 backdrop-blur-md hover:bg-white/20 transition-all z-10"
                >
                    <ArrowLeft className="w-6 h-6" />
                </button>

                <div className="absolute -bottom-16 left-0 right-0 max-w-7xl mx-auto px-4 flex items-end justify-between">
                    <div className="flex items-end gap-6">
                        <div className="w-32 h-32 rounded-3xl bg-primary-light shadow-2xl shadow-primary-light/30 flex items-center justify-center text-4xl font-black text-white relative border-4 border-background-light dark:border-background-dark">
                            {creator.username[0].toUpperCase()}
                            {creator.is_verified && (
                                <div className="absolute -bottom-2 -right-2 bg-blue-500 text-white p-1.5 rounded-full border-4 border-background-light dark:border-background-dark">
                                    <ShieldCheck className="w-5 h-5" />
                                </div>
                            )}
                        </div>
                        <div className="mb-4">
                            <h1 className="text-4xl font-black tracking-tight flex items-center gap-3">
                                {creator.username}
                                <span className="px-3 py-1 rounded-full bg-primary-light/10 text-primary-light text-xs font-bold uppercase tracking-widest border border-primary-light/20">
                                    Verified_Enterprise_Portfolio
                                </span>
                            </h1>
                            <p className="text-lg opacity-60 font-medium max-w-xl mt-2">{creator.bio}</p>
                        </div>
                    </div>

                    <div className="flex gap-4 mb-4">
                        <button className="btn-primary flex items-center gap-2">
                            <Mail className="w-4 h-4" /> Contact Creator
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 mt-24">
                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16">
                    <StatCard label="Reputation Score" value={stats.reputation_score} icon={<Star className="w-4 h-4" />} />
                    <StatCard label="Total Assets" value={stats.total_assets} icon={<ImageIcon className="w-4 h-4" />} />
                    <StatCard label="Total Sales" value={stats.total_sales} icon={<ShieldCheck className="w-4 h-4" />} />
                    <StatCard label="Views" value={stats.total_views} icon={<Grid className="w-4 h-4" />} />
                </div>

                {/* Portfolio Grid */}
                <div>
                    <h2 className="text-2xl font-black mb-8 flex items-center gap-3">
                        <Grid className="w-6 h-6 text-primary-light" />
                        Curated Collection
                    </h2>

                    {portfolio.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {portfolio.map((photo, index) => (
                                <motion.div
                                    key={photo.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className="group relative aspect-[4/5] rounded-3xl overflow-hidden bg-black/5 dark:bg-white/5 cursor-pointer"
                                >
                                    <img
                                        src={photo.image}
                                        alt={photo.title}
                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                    />
                                    <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/80 via-black/40 to-transparent text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                        <h3 className="font-bold text-lg leading-tight mb-1">{photo.title}</h3>
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm opacity-80 font-mono">${photo.price}</span>
                                            {photo.is_encrypted && (
                                                <span className="bg-primary-light/20 border border-primary-light/50 px-2 py-0.5 rounded text-[10px] font-bold uppercase">
                                                    Encrypted
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-20 opacity-40">
                            <ImageIcon className="w-16 h-16 mx-auto mb-4" />
                            <p className="font-bold uppercase tracking-widest">No public assets found</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function StatCard({ label, value, icon }) {
    return (
        <div className="p-6 rounded-2xl bg-white dark:bg-surface-dark border border-black/5 dark:border-white/5 shadow-sm">
            <div className="flex items-center gap-2 mb-2 opacity-40 text-xs font-black uppercase tracking-widest">
                {icon} {label}
            </div>
            <div className="text-3xl font-black tracking-tight">{value}</div>
        </div>
    );
}
