import { useState, useEffect } from 'react'
import { Sun, Moon, Shield, Search, ShoppingCart, User, Menu, X, Bell, LayoutDashboard, Image as ImageIcon, Settings, LogOut, ChevronRight, Lock, Activity, ShieldAlert, CreditCard, Download, Loader2, Plus, Trash2, Eye, Star, DollarSign, MessageSquare, Upload } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Login from './components/auth/Login'
import Signup from './components/auth/Signup'
import OTPVerification from './components/auth/OTPVerification'
import useAuthStore from './store/useAuthStore'
import { marketplace as marketplaceApi } from './services/api'
import AdminConsole from './components/AdminConsole'
import CreatorPortfolio from './components/CreatorPortfolio'

import LandingPage from './components/LandingPage'
import MarketplaceView from './components/MarketplaceView'
import CartView from './components/CartView'
import OrdersView from './components/OrdersView'
import PhotoDetailModal from './components/PhotoDetailModal'
import PaymentSuccessModal from './components/PaymentSuccessModal'

import { CurrencyProvider } from './context/CurrencyContext'

export default function App() {
    const navigate = useNavigate()
    const location = useLocation()
    const [darkMode, setDarkMode] = useState(() => {
        const saved = localStorage.getItem('theme')
        return saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches)
    })

    // Custom view mapper to maintain compatibility with existing logic while using routes
    const view = location.pathname.split('/')[1] || 'landing';
    const setView = (v) => {
        if (v === 'landing') navigate('/');
        else if (v === 'dashboard') navigate('/owner/dashboard');
        else if (v === 'siem') navigate('/admin/dashboard');
        else navigate(`/${v}`);
    };
    const [dashboardTab, setDashboardTab] = useState('overview')
    const [targetEmail, setTargetEmail] = useState('')
    const [portfolioTarget, setPortfolioTarget] = useState(null)
    const [cart, setCart] = useState([])
    const [orders, setOrders] = useState([])
    const [photos, setPhotos] = useState([])
    const [loadingPhotos, setLoadingPhotos] = useState(false)
    const [selectedPhoto, setSelectedPhoto] = useState(null)
    const [ownedPhotos, setOwnedPhotos] = useState([])
    const [isCheckingOut, setIsCheckingOut] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const [isAiSearching, setIsAiSearching] = useState(false)
    const [initialSignupRole, setInitialSignupRole] = useState('buyer')
    const [reviewPhoto, setReviewPhoto] = useState(null)
    const [reviewData, setReviewData] = useState({ rating: 5, comment: '' })
    const [showSuccessModal, setShowSuccessModal] = useState(false)
    const [lastOrder, setLastOrder] = useState(null)

    const loadRazorpayScript = () => {
        return new Promise((resolve) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.async = true;
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        try {
            await marketplaceApi.submitReview({
                photo: reviewPhoto.id,
                rating: parseInt(reviewData.rating),
                comment: reviewData.comment
            });
            alert("Feedback transmitted successfully.");
            setReviewPhoto(null);
            setReviewData({ rating: 5, comment: '' });
            fetchOwnedPhotos();
            fetchPhotos(); // Refresh ratings
        } catch (error) {
            alert(error.response?.data?.error || "Submission failed.");
        }
    };

    const { isAuthenticated, logout, fetchMe, user } = useAuthStore()
    const [notifications, setNotifications] = useState([])

    useEffect(() => {
        if (!isAuthenticated || !user) return;

        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const token = localStorage.getItem('token');
        const wsUrl = `${protocol}//${window.location.hostname}:8000/ws/notifications/${token ? `?token=${token}` : ''}`;
        const socket = new WebSocket(wsUrl);

        socket.onmessage = (event) => {
            const data = JSON.parse(event.data);
            const msgType = data.type || data.message?.type;

            setNotifications(prev => [data, ...prev].slice(0, 5));

            if (msgType === 'payment_success') {
                fetchOwnedPhotos();
            }

            // Auto-refresh stats if on dashboard
            if (view === 'dashboard') fetchPhotos();
        };

        return () => socket.close();
    }, [isAuthenticated, user?.id, view]);

    useEffect(() => {
        fetchMe()
        if (isAuthenticated) {
            fetchOwnedPhotos()
            fetchCart()
        } else {
            // Clear cart when logged out
            setCart([])
        }
    }, [isAuthenticated])

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchPhotos(searchQuery)
        }, 500)
        return () => clearTimeout(timer)
    }, [searchQuery])


    const fetchPhotos = async (search = '') => {
        setLoadingPhotos(true)
        if (search) setIsAiSearching(true)
        try {
            const response = await marketplaceApi.getPhotos({ search })
            const data = Array.isArray(response.data) ? response.data : response.data.results || []
            setPhotos(data)
        } catch (error) {
            console.error("Failed to fetch photos", error)
        } finally {
            setLoadingPhotos(false)
            setTimeout(() => setIsAiSearching(false), 800) // Visual delay for AI feel
        }
    }


    const fetchOwnedPhotos = async () => {
        try {
            const res = await marketplaceApi.getLicenses()
            setOrders(res.data)
            const ownedIds = res.data.map(l => l.photo.id)
            setOwnedPhotos(ownedIds)
        } catch (error) {
            console.error("Failed to fetch collection", error)
        }
    }

    const fetchCart = async () => {
        try {
            const res = await marketplaceApi.getCart()
            // Transform server cart items to match frontend format
            const cartItems = res.data.map(item => ({
                ...item.photo,
                license_type: item.license_type,
                cart_item_id: item.id // Store cart item ID for deletion
            }))
            setCart(cartItems)
        } catch (error) {
            console.error("Failed to fetch cart", error)
            setCart([])
        }
    }

    const handleCheckout = async () => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }

        setIsCheckingOut(true);
        try {
            // Step 1: Initialize Order (Create Razorpay Order on Backend)
            const orderRes = await marketplaceApi.checkout({ items: cart });

            // Handle Simulated Mode
            if (orderRes.data.is_simulated) {
                const { order_id } = orderRes.data;
                const verifyRes = await marketplaceApi.verifyPayment({
                    order_id: order_id,
                    is_simulated: true
                });

                if (verifyRes.data.status === 'SUCCESS_CONFIRMED' || verifyRes.data.message) {
                    setLastOrder(verifyRes.data.order);
                    setShowSuccessModal(true);
                    fetchCart(); // Refresh cart from server (will be empty after purchase)
                    fetchOwnedPhotos();
                }
                return;
            }

            // Real Razorpay Flow
            const scriptLoaded = await loadRazorpayScript();
            if (!scriptLoaded) {
                alert("Security Protocol Error: Failed to load Razorpay library.");
                return;
            }

            // Real Razorpay Flow
            const { razorpay_order_id, total_amount, currency, key_id, order_id } = orderRes.data;

            const options = {
                key: key_id,
                amount: total_amount * 100,
                currency: currency,
                name: "SecureSnap",
                description: "Digital Asset Purchase Registry",
                order_id: razorpay_order_id,
                handler: async (response) => {
                    // Step 2: Verify Payment on Backend
                    setIsCheckingOut(true);
                    try {
                        const verifyRes = await marketplaceApi.verifyPayment({
                            order_id: order_id,
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature
                        });

                        if (verifyRes.data.status === 'SUCCESS_CONFIRMED' || verifyRes.data.message) {
                            setLastOrder(verifyRes.data.order);
                            setShowSuccessModal(true);
                            fetchCart(); // Refresh cart from server (will be empty after purchase)
                            fetchOwnedPhotos();
                        }
                    } catch (err) {
                        console.error("Payment verification failed", err);
                        alert("Cryptographic Verification Failed: Payment signature invalid.");
                    } finally {
                        setIsCheckingOut(false);
                    }
                },
                prefill: {
                    name: user?.username,
                    email: user?.email,
                },
                theme: {
                    color: "#0f172a",
                }
            };

            const rzp = new window.Razorpay(options);
            rzp.open();

        } catch (error) {
            console.error("Checkout failed", error);
            alert(error.response?.data?.error || "Security Violation: Digital handshake failed.");
        } finally {
            setIsCheckingOut(false);
        }
    }


    const handleDownload = async (photoId, title) => {
        try {
            // Step 1: Request Time-Limited Download Token (Signed by Backend)
            const tokenRes = await marketplaceApi.getDownloadToken(photoId);
            const token = tokenRes.data.token;

            // Step 2: Fetch Secure Asset using Token
            const response = await marketplaceApi.downloadPhoto(photoId, token);
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${title.replace(/\s+/g, '_')}_SECURE_ASSET.jpg`);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
            window.URL.revokeObjectURL(url);

            logSecurityEvent('asset_retrieval_success', `User retrieved original file: ${title}`);
        } catch (error) {
            console.error("Download failed", error);

            // Handle Blob error response
            if (error.response && error.response.data instanceof Blob) {
                const reader = new FileReader();
                reader.onload = () => {
                    try {
                        const errorData = JSON.parse(reader.result);
                        alert(`Security Protocol Error: ${errorData.error || 'Access Denied'}`);
                    } catch (e) {
                        alert("Security Violation: Cryptographic signature mismatch or expired token.");
                    }
                };
                reader.readAsText(error.response.data);
            } else {
                alert(error.response?.data?.error || "Security Violation: Access to vault denied. Payment verification required.");
            }
        }
    }

    const logSecurityEvent = (type, desc) => {
        console.log(`[SECURE_LOG] ${type}: ${desc}`);
    }

    const routeToDashboard = (userData) => {
        if (!userData) {
            navigate('/');
            return;
        }

        switch (userData.role) {
            case 'admin':
                navigate('/admin/dashboard');
                break;
            case 'photographer':
                setDashboardTab('overview');
                navigate('/owner/dashboard');
                break;
            case 'buyer':
            default:
                navigate('/marketplace');
                break;
        }
    }

    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark')
            localStorage.setItem('theme', 'dark')
        } else {
            document.documentElement.classList.remove('dark')
            localStorage.setItem('theme', 'light')
        }
    }, [darkMode])

    const addToCart = async (photo, licenseType = 'standard', price = null) => {
        if (!isAuthenticated) {
            alert('Please login to add items to cart')
            return
        }

        // Check if already in cart
        if (cart.find(item => item.id === photo.id && item.license_type === licenseType)) {
            alert('This item is already in your cart')
            return
        }

        try {
            await marketplaceApi.addToCart({
                photo_id: photo.id,
                license_type: licenseType
            })
            // Refresh cart from server
            await fetchCart()
        } catch (error) {
            console.error('Failed to add to cart:', error)
            alert(error.response?.data?.error || 'Failed to add item to cart')
        }
    }

    const removeFromCart = async (photoId) => {
        const cartItem = cart.find(item => item.id === photoId)
        if (!cartItem || !cartItem.cart_item_id) {
            console.error('Cart item not found')
            return
        }

        try {
            await marketplaceApi.removeFromCart(cartItem.cart_item_id)
            // Refresh cart from server
            await fetchCart()
        } catch (error) {
            console.error('Failed to remove from cart:', error)
            alert('Failed to remove item from cart')
        }
    }

    return (
        <CurrencyProvider>
            <div className="min-h-screen bg-background-light dark:bg-background-dark text-text-light dark:text-text-dark transition-colors duration-300">
                <Navbar
                    darkMode={darkMode}
                    setDarkMode={setDarkMode}
                    setView={setView}
                    currentView={view}
                    isAuthenticated={isAuthenticated}
                    user={user}
                    onLogout={logout}
                    onSearchFocus={() => navigate('/marketplace')}
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    isAiSearching={isAiSearching}
                    cart={cart}
                    setDashboardTab={setDashboardTab}
                />

                {/* Real-Time Notification Center */}
                <div className="fixed bottom-8 right-8 z-[200] space-y-4 pointer-events-none">
                    <AnimatePresence>
                        {notifications.map((note, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: 100, scale: 0.9 }}
                                animate={{ opacity: 1, x: 0, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8, x: 50 }}
                                className="pointer-events-auto"
                            >
                                <div className="premium-card !bg-background-dark/95 backdrop-blur-xl p-6 border-primary-dark/30 shadow-2xl flex items-start gap-5 min-w-[360px] max-w-lg !rounded-2xl">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${note.type === 'sale' ? 'bg-emerald-500 text-white' : 'bg-primary-dark text-slate-900'}`}>
                                        {note.type === 'sale' ? <DollarSign className="w-7 h-7" /> : <ShieldAlert className="w-7 h-7" />}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-center mb-1.5">
                                            <h4 className="font-bold text-[10px] uppercase tracking-[0.2em] text-primary-dark">{note.title || 'Security Protocol'}</h4>
                                            <button onClick={() => setNotifications(notifications.filter((_, idx) => idx !== i))}>
                                                <X className="w-4 h-4 text-white/40 hover:text-white transition-colors" />
                                            </button>
                                        </div>
                                        <p className="text-sm font-semibold text-white mb-2 leading-relaxed">{note.body || note.description}</p>
                                        <div className="flex justify-between items-end">
                                            <span className="text-[10px] font-bold text-white/30 uppercase tracking-[0.1em]">Registry Node: {note.device || 'Cloud_Verify'}</span>
                                            {note.amount && <span className="text-emerald-400 font-bold text-sm tracking-tight">+${note.amount}</span>}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>


                <AnimatePresence mode="wait">
                    <motion.div
                        key={location.pathname}
                        initial={{ opacity: 0, scale: 0.99 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.01 }}
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    >
                        <Routes location={location} key={location.pathname}>
                            <Route path="/" element={
                                <LandingPage
                                    isAuthenticated={isAuthenticated}
                                    user={user}
                                    navigate={navigate}
                                    setDashboardTab={setDashboardTab}
                                    setInitialSignupRole={setInitialSignupRole}
                                />
                            } />

                            <Route path="/marketplace" element={
                                <MarketplaceView
                                    user={user}
                                    setView={setView}
                                    setDashboardTab={setDashboardTab}
                                    isAiSearching={isAiSearching}
                                    searchQuery={searchQuery}
                                    setSearchQuery={setSearchQuery}
                                    cart={cart}
                                    loadingPhotos={loadingPhotos}
                                    photos={photos}
                                    onAddToCart={addToCart}
                                    onViewDetail={setSelectedPhoto}
                                    navigate={navigate}
                                />
                            } />

                            <Route path="/portfolio/:username" element={<CreatorPortfolio onBack={() => navigate('/marketplace')} />} />

                            <Route path="/login" element={
                                <div className="pt-32 pb-20 flex items-center justify-center px-4">
                                    <Login
                                        onSignupClick={() => navigate('/signup')}
                                        onSuccess={() => routeToDashboard(user)}
                                    />
                                </div>
                            } />

                            <Route path="/signup" element={
                                <div className="pt-32 pb-20 flex items-center justify-center px-4">
                                    <Signup
                                        initialRole={initialSignupRole}
                                        onLoginClick={() => navigate('/login')}
                                        onSignupSuccess={(email) => {
                                            setTargetEmail(email);
                                            navigate('/otp');
                                        }}
                                    />
                                </div>
                            } />

                            <Route path="/otp" element={
                                <div className="pt-32 pb-20 flex items-center justify-center px-4">
                                    <OTPVerification email={targetEmail} onSuccess={() => routeToDashboard(user)} />
                                </div>
                            } />

                            <Route path="/cart" element={
                                <CartView
                                    setView={setView}
                                    cart={cart}
                                    removeFromCart={removeFromCart}
                                    handleCheckout={handleCheckout}
                                    isCheckingOut={isCheckingOut}
                                />
                            } />

                            <Route path="/orders" element={
                                <OrdersView
                                    setView={setView}
                                    orders={orders}
                                    handleDownload={handleDownload}
                                    setReviewPhoto={setReviewPhoto}
                                />
                            } />

                            <Route path="/admin/dashboard" element={
                                (isAuthenticated && (user?.role === 'admin' || user?.is_staff || user?.is_superuser)) ? (
                                    <AdminConsole user={user} setDashboardTab={setDashboardTab} dashboardTab={dashboardTab} />
                                ) : (
                                    <Navigate to="/" />
                                )
                            } />

                            {/* Fallback */}
                            <Route path="*" element={<Navigate to="/" />} />
                        </Routes>

                    </motion.div>
                </AnimatePresence>

                {/* Photo Detail Modal */}
                <AnimatePresence>
                    {selectedPhoto && (
                        <PhotoDetailModal
                            photo={selectedPhoto}
                            onClose={() => setSelectedPhoto(null)}
                            onAddToCart={addToCart}
                            checkOwnership={(id) => ownedPhotos.includes(id)}
                            cart={cart}
                            removeFromCart={removeFromCart}
                            handleDownload={handleDownload}
                        />
                    )}

                    <PaymentSuccessModal
                        isOpen={showSuccessModal}
                        onClose={() => setShowSuccessModal(false)}
                        order={lastOrder}
                        handleDownload={handleDownload}
                        navigate={navigate}
                    />

                    {reviewPhoto && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-primary-light/90 dark:bg-background-dark/95 backdrop-blur-2xl"
                        >
                            <motion.div
                                initial={{ scale: 0.95, opacity: 0, y: 20 }}
                                animate={{ scale: 1, opacity: 1, y: 0 }}
                                className="bg-white dark:bg-surface-dark w-full max-w-md rounded-[2.5rem] p-10 shadow-2xl border border-white/10 relative overflow-hidden"
                            >
                                <button onClick={() => setReviewPhoto(null)} className="absolute top-8 right-8 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 transition-colors border border-transparent hover:border-slate-200 dark:hover:border-white/10">
                                    <X className="w-5 h-5" />
                                </button>

                                <div className="text-[10px] font-bold uppercase tracking-[0.4em] text-primary-dark mb-2">Registry Intelligence</div>
                                <h3 className="text-3xl font-heading font-bold mb-2 text-primary-light dark:text-white">File Report</h3>
                                <p className="text-sm text-slate-500 mb-10">Asset: <span className="text-primary-light dark:text-primary-dark font-bold">#{reviewPhoto.id.slice(0, 8)}</span></p>

                                <form onSubmit={handleReviewSubmit} className="space-y-8">
                                    <div>
                                        <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 mb-4 text-center">Security Rating Allocation</label>
                                        <div className="flex justify-center gap-3">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <button
                                                    key={star}
                                                    type="button"
                                                    onClick={() => setReviewData({ ...reviewData, rating: star })}
                                                    className={`p-1 transition-all duration-300 ${reviewData.rating >= star ? 'text-amber-500 scale-125' : 'text-slate-200 dark:text-slate-800 transform-none opacity-40 hover:opacity-100'}`}
                                                >
                                                    <Star className={`w-10 h-10 ${reviewData.rating >= star ? 'fill-current' : ''}`} />
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Field Findings</label>
                                        <textarea
                                            className="premium-input h-40 resize-none !px-8 !py-6 text-base"
                                            placeholder="Transmit your field intelligence assessment regarding this asset node..."
                                            value={reviewData.comment}
                                            onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                                            required
                                        />
                                    </div>

                                    <button type="submit" className="btn-premium w-full !h-16 text-sm uppercase tracking-[0.2em]">
                                        Log Transition Registry
                                    </button>
                                </form>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <footer className="border-t border-slate-100 dark:border-white/5 py-24 mt-32 relative overflow-hidden">
                    <div className="max-w-7xl mx-auto px-6 flex flex-col items-center">
                        <div className="flex items-center gap-3 mb-8 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
                            <div className="w-10 h-10 bg-primary-light dark:bg-white rounded-xl flex items-center justify-center">
                                <Shield className="w-5 h-5 text-white dark:text-primary-dark" />
                            </div>
                            <span className="font-heading font-bold text-lg text-primary-light dark:text-white">SecureSnap</span>
                        </div>
                        <p className="text-slate-400 text-sm font-light tracking-wide text-center max-w-md">
                            Advanced Digital Asset Management System.
                            <br />Secured by Quantum-Resistant Cryptography.
                        </p>
                        <p className="mt-8 text-[10px] font-bold text-slate-300 dark:text-slate-600 uppercase tracking-[0.2em]">
                            © 2024 SecureSnap Registry. All rights reserved.
                        </p>
                    </div>
                </footer>

            </div >
        </CurrencyProvider>
    )
}
