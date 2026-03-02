'use client'

import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { Sparkles } from 'lucide-react'
import ThemeToggle from './ThemeToggle'

export default function Header({ profile }: { profile: any }) {
    const getTimeGreeting = () => {
        const hour = new Date().getHours()
        if (hour < 12) return "Good morning"
        if (hour < 17) return "Good afternoon"
        return "Good evening"
    }

    const name = profile?.email?.split('@')[0] || 'there'
    const capitalizedName = name.charAt(0).toUpperCase() + name.slice(1)

    const subscription = profile?.subscription_status || 'free'
    const isPaid = ['active', 'starter', 'premium'].includes(subscription)
    const isPremium = ['active', 'premium'].includes(subscription)
    const tierLabel = subscription === 'starter' ? 'STARTER' : 'PRO'

    const toggleVoice = async () => {
        if (!isPaid) return
        const { error } = await supabase
            .from('users')
            .update({ voice_mode_enabled: !profile.voice_mode_enabled })
            .eq('id', profile.id)

        if (!error) {
            window.location.reload() // Simple refresh to update state
        }
    }

    return (
        <header className="flex flex-nowrap justify-between items-center bg-card/20 backdrop-blur-2xl p-6 rounded-[2.5rem] border border-border shadow-2xl overflow-x-auto no-scrollbar">
            <div className="space-y-1">
                <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex flex-nowrap items-center gap-3 overflow-hidden"
                >
                    <span className="text-foreground/40 text-sm font-bold uppercase tracking-[0.2em] whitespace-nowrap">
                        {getTimeGreeting()}, {capitalizedName}.
                    </span>
                    {isPaid && (
                        <div className="flex flex-nowrap items-center gap-1.5 px-2.5 py-1 bg-accent/10 border border-accent/20 rounded-full shrink-0">
                            <Sparkles className="w-3 h-3 text-accent" />
                            <span className="text-[10px] font-black text-accent tracking-widest whitespace-nowrap">
                                {tierLabel}
                            </span>
                        </div>
                    )}
                </motion.div>
                <motion.h1
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-2xl font-bold tracking-tight text-foreground/90 whitespace-nowrap"
                >
                    Dashboard
                </motion.h1>
            </div>

            <div className="flex items-center gap-4">
                <ThemeToggle />
                <motion.button
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    onClick={toggleVoice}
                    className={`group flex items-center gap-3 px-5 py-3 rounded-2xl border transition-all duration-500 overflow-hidden relative ${profile?.voice_mode_enabled && isPaid
                        ? 'bg-accent/10 border-accent/40 text-accent'
                        : 'bg-white/[0.03] border-white/5 text-white/40 hover:border-white/20'
                        } ${!isPaid ? 'opacity-30 cursor-not-allowed' : 'hover:shadow-2xl shadow-accent/5'}`}
                >
                    {profile?.voice_mode_enabled && isPaid && (
                        <motion.div
                            layoutId="voice-glow"
                            className="absolute inset-0 bg-accent/5 blur-xl group-hover:bg-accent/10 transition-colors"
                        />
                    )}
                    <div className={`relative w-2 h-2 rounded-full transition-all duration-500 ${profile?.voice_mode_enabled && isPaid
                        ? 'bg-accent animate-pulse shadow-[0_0_10px_rgba(99,102,241,1)]'
                        : 'bg-current'
                        }`} />
                    <span className="relative text-xs font-black uppercase tracking-widest whitespace-nowrap">
                        {profile?.voice_mode_enabled && isPaid ? 'Voice Active' : 'Voice Mode'}
                    </span>
                    {!isPaid && <span className="text-[9px] font-black opacity-60 ml-1">LOCKED</span>}
                </motion.button>
            </div>
        </header>
    )
}
