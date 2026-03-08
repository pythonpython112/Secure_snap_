import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { LayoutDashboard, Shield, Users, Database, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import SIEMDashboard from './SIEMDashboard';
import OwnerDashboard from './PhotographerDashboard';

const AdminConsole = ({ user, setDashboardTab, dashboardTab, initialTab = 'security' }) => {
    const location = useLocation();
    const [activeSection, setActiveSection] = useState(initialTab);

    const sections = [
        { id: 'security', name: 'Security & Intelligence', icon: Shield, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
        { id: 'users', name: 'Identity Control', icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10' },
        { id: 'assets', name: 'Asset Management', icon: Database, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    ];

    useEffect(() => {
        if (location.state?.tab) {
            setActiveSection(location.state.tab);
        } else if (dashboardTab && dashboardTab !== 'overview') {
            // If we have a shared dashboard tab (like 'upload'), use it
            setActiveSection('assets');
        } else if (initialTab) {
            setActiveSection(initialTab);
        }
    }, [location.state, initialTab, dashboardTab]);

    return (
        <div className="pt-28 min-h-screen bg-slate-50 dark:bg-background-dark">
            <div className="max-w-[1600px] mx-auto px-6">
                {/* Header Navigation */}
                <div className="flex items-center gap-8 mb-12 bg-white dark:bg-white/5 p-4 rounded-3xl border border-slate-200 dark:border-white/10 shadow-premium">
                    <div className="flex-1 flex gap-2">
                        {sections.map(section => (
                            <button
                                key={section.id}
                                onClick={() => setActiveSection(section.id)}
                                className={`flex items-center gap-3 px-6 py-3 rounded-2xl font-bold text-sm transition-all ${activeSection === section.id
                                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xl scale-105'
                                    : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5'
                                    }`}
                            >
                                <section.icon className={`w-4 h-4 ${activeSection === section.id ? '' : section.color}`} />
                                {section.name}
                            </button>
                        ))}
                    </div>

                    <div className="px-6 py-2 rounded-xl bg-emerald-500/10 text-emerald-500 text-[10px] font-black uppercase tracking-[0.2em] border border-emerald-500/20">
                        Admin_Auth_Level: 2
                    </div>
                </div>

                {/* Content Area */}
                <motion.div
                    key={activeSection}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                >
                    {activeSection === 'security' && <SIEMDashboard initialTab="overview" />}
                    {activeSection === 'users' && <SIEMDashboard initialTab="users" />}
                    {activeSection === 'assets' && (
                        <div>
                            <div className="flex items-center justify-between mb-8 px-4">
                                <div>
                                    <h2 className="text-4xl font-heading font-black dark:text-white">Central Asset Vault</h2>
                                    <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-[10px] mt-2">Platform-Wide Media Management</p>
                                </div>
                            </div>
                            <OwnerDashboard
                                user={user}
                                isAdminView={true}
                                activeTab={dashboardTab || 'overview'}
                                setActiveTab={setDashboardTab}
                            />
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
};

export default AdminConsole;
