import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, User, Loader2, ShieldPlus, ShoppingCart, LayoutDashboard } from 'lucide-react';
import useAuthStore from '../../store/useAuthStore';

export default function Signup({ onLoginClick, onSignupSuccess }) {
    const [email, setEmail] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [role] = useState('buyer');

    const { signup, loading, error } = useAuthStore();

    const handleSubmit = async (e) => {
        e.preventDefault();
        const success = await signup(email, username, password, role);
        if (success) onSignupSuccess(email);
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md mx-auto"
        >
            <div className="glass-card p-10">
                <div className="flex justify-center mb-8">
                    <div className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-xl shadow-emerald-500/20">
                        <ShieldPlus className="w-10 h-10 text-white" />
                    </div>
                </div>

                <h2 className="text-3xl font-black text-center mb-2">
                    Registry Registration
                </h2>
                <p className="text-text-light/60 dark:text-text-dark/60 text-center mb-8">
                    Access and acquire premium secured assets.
                </p>



                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-bold mb-2 uppercase tracking-widest text-text-light/40">Username</label>
                        <div className="relative">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-light/40" />
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="input-field !pl-12"
                                placeholder="photog_01"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold mb-2 uppercase tracking-widest text-text-light/40">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-light/40" />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="input-field !pl-12"
                                placeholder="name@company.com"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold mb-2 uppercase tracking-widest text-text-light/40">Master Password</label>
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-light/40" />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="input-field !pl-12"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-xs">
                            {typeof error === 'string' ? error : (
                                <ul className="list-disc list-inside">
                                    {Object.entries(error).map(([field, msgs]) => (
                                        <li key={field}>
                                            <span className="font-bold uppercase">{field}:</span> {Array.isArray(msgs) ? msgs.join(' ') : JSON.stringify(msgs)}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}


                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-primary !bg-emerald-600 hover:!bg-emerald-500 w-full flex items-center justify-center gap-3 py-4 !shadow-emerald-500/20"
                    >
                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Initialize Deployment'}
                    </button>
                </form>

                <div className="mt-8 text-center text-sm">
                    <span className="text-text-light/40 mr-1">Already have an account?</span>
                    <button onClick={onLoginClick} className="text-emerald-500 font-black hover:underline underline-offset-4">Authenticate Here</button>
                </div>
            </div>
        </motion.div>
    );
}
