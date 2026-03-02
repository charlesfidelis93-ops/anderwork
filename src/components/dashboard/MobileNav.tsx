'use client'

import { motion } from 'framer-motion'
import { LayoutDashboard, Plus, BarChart2, User, Settings } from 'lucide-react'

export default function MobileNav({
    onAddClick,
    onStatsClick,
    activeTab = 'dashboard'
}: {
    onAddClick: () => void,
    onStatsClick: () => void,
    activeTab?: string
}) {
    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 lg:hidden px-6 pb-[calc(1.5rem+var(--safe-bottom))] bg-gradient-to-t from-background via-background/95 to-transparent pt-10 pointer-events-none">
            <div className="max-w-md mx-auto bg-card/80 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-2 flex items-center justify-between shadow-[0_20px_50px_rgba(0,0,0,0.5)] pointer-events-auto">
                <button
                    className={`flex-1 flex flex-col items-center gap-1 p-3 rounded-2xl transition-all ${activeTab === 'dashboard' ? 'text-accent' : 'text-foreground/40'}`}
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                >
                    <LayoutDashboard className="w-6 h-6" />
                    <span className="text-[10px] font-black uppercase tracking-widest whitespace-nowrap">Today</span>
                </button>

                <div className="relative -top-8 px-2">
                    <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={onAddClick}
                        className="w-16 h-16 bg-accent text-white rounded-full shadow-[0_15px_30px_rgba(99,102,241,0.4)] flex items-center justify-center border-4 border-background"
                    >
                        <Plus className="w-8 h-8" />
                    </motion.button>
                </div>

                <button
                    className="flex-1 flex flex-col items-center gap-1 p-3 rounded-2xl text-foreground/40"
                    onClick={onStatsClick}
                >
                    <BarChart2 className="w-6 h-6" />
                    <span className="text-[10px] font-black uppercase tracking-widest whitespace-nowrap">Growth</span>
                </button>
            </div>
        </nav>
    )
}
