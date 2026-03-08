import React, { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import {
    PaymentElement,
    Elements,
    useStripe,
    useElements,
} from '@stripe/react-stripe-js';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Lock, ShieldCheck, Loader2, CreditCard } from 'lucide-react';

const CheckoutForm = ({ clientSecret, onCancel, onSuccess }) => {
    const stripe = useStripe();
    const elements = useElements();
    const [errorMessage, setErrorMessage] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!stripe || !elements) return;

        setIsProcessing(true);

        const { error, paymentIntent } = await stripe.confirmPayment({
            elements,
            confirmParams: {
                return_url: `${window.location.origin}/orders`,
            },
            redirect: 'if_required'
        });

        if (error) {
            setErrorMessage(error.message);
            setIsProcessing(false);
        } else if (paymentIntent && paymentIntent.status === 'succeeded') {
            onSuccess(paymentIntent.id);
        } else {
            // Handle other statuses if needed
            setIsProcessing(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <PaymentElement />
            {errorMessage && (
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-bold uppercase tracking-widest">
                    {errorMessage}
                </div>
            )}
            <div className="flex gap-4 pt-4">
                <button
                    type="button"
                    onClick={onCancel}
                    className="flex-1 py-4 bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 rounded-xl font-bold text-sm uppercase tracking-widest border border-slate-200/50 dark:border-white/5"
                >
                    Cancel
                </button>
                <button
                    disabled={!stripe || isProcessing}
                    className="flex-1 py-4 bg-primary-light dark:bg-primary-dark text-white dark:text-slate-900 rounded-xl font-bold text-sm uppercase tracking-widest shadow-xl shadow-primary-light/20 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                    {isProcessing ? (
                        <><Loader2 className="w-4 h-4 animate-spin" /> Verifying...</>
                    ) : (
                        <><Lock className="w-4 h-4" /> Pay Securely</>
                    )}
                </button>
            </div>
        </form>
    );
};

const StripePaymentModal = ({ isOpen, clientSecret, publicKey, onCancel, onSuccess, totalAmount }) => {
    if (!isOpen || !clientSecret || !publicKey) return null;

    const stripePromise = loadStripe(publicKey);

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[300] flex items-center justify-center p-4"
            >
                <div className="absolute inset-0 bg-primary-light/90 dark:bg-[#050510]/95 backdrop-blur-2xl" onClick={onCancel} />

                <motion.div
                    initial={{ scale: 0.95, y: 20, opacity: 0 }}
                    animate={{ scale: 1, y: 0, opacity: 1 }}
                    exit={{ scale: 0.95, y: 20, opacity: 0 }}
                    className="bg-white dark:bg-[#0A0A1F] w-full max-w-md rounded-[2.5rem] p-10 shadow-2xl relative border border-white/5 overflow-hidden"
                >
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-primary-light/10 dark:bg-primary-dark/10 flex items-center justify-center text-primary-light dark:text-primary-dark">
                                <CreditCard className="w-6 h-6" />
                            </div>
                            <button onClick={onCancel} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="text-[10px] font-bold uppercase tracking-[0.4em] text-primary-dark mb-2">Secure Gateway</div>
                        <h3 className="text-3xl font-heading font-black dark:text-white">Complete Ingest</h3>
                        <p className="text-sm text-slate-500 mt-2">Authorization needed for <span className="text-primary-light dark:text-primary-dark font-black">₹{totalAmount}</span></p>
                    </div>

                    <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: 'night' } }}>
                        <CheckoutForm clientSecret={clientSecret} onCancel={onCancel} onSuccess={onSuccess} />
                    </Elements>

                    <div className="mt-8 pt-8 border-t border-slate-100 dark:border-white/5 flex items-center gap-4 text-slate-400">
                        <ShieldCheck className="w-5 h-5 text-emerald-500" />
                        <p className="text-[9px] font-bold uppercase tracking-widest leading-tight">
                            SSL Encrypted • PCI-DSS Compliant Gateway <br />
                            Managed by Stripe Infrastructure Host
                        </p>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default StripePaymentModal;
