import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, Loader2, ShieldCheck } from 'lucide-react';
import useAuthStore from '../../store/useAuthStore';

export default function Login({ onSignupClick, onSuccess }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [otp, setOtp] = useState('');
    const [mfaRequired, setMfaRequired] = useState(false);
    const { login, verifyMfa, loading, error } = useAuthStore();

    const handleSubmit = async (e) => {
        e.preventDefault();
        const result = await login(email, password);
        if (result.success) {
            onSuccess();
        } else if (result.mfa_required) {
            setMfaRequired(true);
        }
    };

    const handleMfaSubmit = async (e) => {
        e.preventDefault();
        const success = await verifyMfa(email, otp);
        if (success) onSuccess();
    };

    if (mfaRequired) {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-[480px] mx-auto"
            >
                <div className="premium-card !p-12 !rounded-[3rem]">
                    <div className="flex justify-center mb-10">
                        <div className="w-20 h-20 bg-emerald-500/10 dark:bg-emerald-500/5 rounded-[2.5rem] flex items-center justify-center text-emerald-500 border border-emerald-500/20 shadow-2xl shadow-emerald-500/10">
                            <ShieldCheck className="w-10 h-10" />
                        </div>
                    </div>

                    <h2 className="text-xl font-black text-center mb-4 uppercase tracking-[0.5em] text-primary-light dark:text-white leading-relaxed">Identity Handshake</h2>
                    <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 text-center mb-12 uppercase tracking-[0.35em] opacity-60">Handshake code required to authorize secure session transition.</p>

                    <form onSubmit={handleMfaSubmit} className="space-y-8">
                        <div className="space-y-3">
                            <label className="block text-[9px] font-black uppercase tracking-[0.4em] text-slate-400 px-2">Verification_Seed</label>
                            <input
                                type="text"
                                maxLength="6"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                className="premium-input !h-20 text-center text-4xl tracking-[1em] font-black !rounded-[2rem]"
                                placeholder="000000"
                                required
                            />
                        </div>

                        {error && <p className="text-red-500 text-[10px] font-black uppercase tracking-widest text-center">{error}</p>}

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-premium w-full !h-20 text-[11px] uppercase tracking-[0.3em] !rounded-[2rem] shadow-2xl shadow-emerald-500/10 !bg-emerald-500 !text-white"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirm Protocol'}
                        </button>

                        <button
                            type="button"
                            onClick={() => setMfaRequired(false)}
                            className="w-full text-center text-[9px] font-black text-slate-400 hover:text-primary-light uppercase tracking-[0.4em] transition-all"
                        >
                            Abort MFA Handshake
                        </button>
                    </form>
                </div>
            </motion.div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-[480px] mx-auto"
        >
            <div className="premium-card !p-12 !rounded-[3rem]">
                <div className="flex justify-center mb-10">
                    <div className="w-20 h-20 bg-primary-light/5 dark:bg-white/5 rounded-[2.5rem] flex items-center justify-center text-primary-light dark:text-primary-dark border border-primary-light/10 shadow-2xl shadow-primary-light/5">
                        <ShieldCheck className="w-10 h-10" />
                    </div>
                </div>

                <h2 className="text-xl font-black text-center mb-4 uppercase tracking-[0.5em] text-primary-light dark:text-white leading-relaxed">Secure Access</h2>
                <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 text-center mb-12 uppercase tracking-[0.35em] opacity-60">Authorize your credential payload to enter the marketplace vault.</p>

                <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="space-y-3">
                        <label className="block text-[9px] font-black uppercase tracking-[0.4em] text-slate-400 px-2">Access_Identifier</label>
                        <div className="relative group">
                            <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-primary-light transition-colors" />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="premium-input !h-16 !pl-16 !rounded-[1.5rem]"
                                placeholder="name@enterprise.com"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-3">
                        <label className="block text-[9px] font-black uppercase tracking-[0.4em] text-slate-400 px-2">Encryption_Secret</label>
                        <div className="relative group">
                            <Lock className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-primary-light transition-colors" />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="premium-input !h-16 !pl-16 !rounded-[1.5rem]"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                    </div>

                    {error && <p className="text-red-500 text-[10px] font-black uppercase tracking-widest text-center">{error}</p>}

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-premium w-full !h-16 text-[11px] uppercase tracking-[0.3em] !rounded-[1.5rem] shadow-2xl shadow-primary-light/10"
                    >
                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Authorize Session'}
                    </button>
                </form>

                <div className="mt-12 text-center pt-8 border-t border-slate-100 dark:border-white/5">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.4em] mb-4">Registry Presence: Absent</p>
                    <button onClick={onSignupClick} className="text-[10px] text-primary-light dark:text-primary-dark font-black uppercase tracking-[0.3em] hover:scale-105 transition-transform inline-block">Initialize Enterprise Account</button>
                </div>
            </div>
        </motion.div>
    );
}
