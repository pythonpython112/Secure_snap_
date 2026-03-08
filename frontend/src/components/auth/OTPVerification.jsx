import { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Loader2 } from 'lucide-react';
import useAuthStore from '../../store/useAuthStore';

export default function OTPVerification({ email, onSuccess }) {
    const [otp, setOtp] = useState('');
    const { verifyOtp, loading, error } = useAuthStore();

    const handleSubmit = async (e) => {
        e.preventDefault();
        const success = await verifyOtp(email, otp);
        if (success) onSuccess();
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md mx-auto text-center"
        >
            <div className="glass-card p-10">
                <div className="flex justify-center mb-8">
                    <div className="w-16 h-16 bg-primary-light rounded-full flex items-center justify-center shadow-xl">
                        <ShieldCheck className="w-10 h-10 text-white" />
                    </div>
                </div>

                <h2 className="text-3xl font-black mb-2">Verify Identity</h2>
                <p className="text-text-light/60 dark:text-text-dark/60 mb-10">
                    A 6-digit security code was sent to <br />
                    <span className="text-text-light dark:text-text-dark font-bold">{email}</span>
                </p>

                <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="flex justify-center">
                        <input
                            type="text"
                            maxLength="6"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            className="w-full text-center text-4xl font-black tracking-[0.5em] bg-black/5 dark:bg-white/5 border-b-2 border-primary-light focus:outline-none py-4"
                            placeholder="000000"
                            required
                        />
                    </div>

                    {error && <p className="text-red-500 text-sm font-medium">{error}</p>}

                    <button
                        type="submit"
                        disabled={loading || otp.length < 6}
                        className="btn-primary w-full flex items-center justify-center gap-3 py-4"
                    >
                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirm Verification'}
                    </button>

                    <p className="text-xs text-text-light/40">Check your terminal for the OTP code (Development Mode)</p>
                </form>
            </div>
        </motion.div>
    );
}
