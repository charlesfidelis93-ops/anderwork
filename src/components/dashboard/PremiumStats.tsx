'use client'

import { motion } from 'framer-motion'
import { BarChart2, TrendingUp } from 'lucide-react'

export default function PremiumStats({ tasks, profile }: { tasks: any[], profile: any }) {
    const isPremium = ['active', 'premium'].includes(profile?.subscription_status)
    if (!isPremium) return null

    const completedThisWeek = tasks.filter(t => t.is_completed).length
    const totalTasks = tasks.length
    const completionRate = totalTasks > 0 ? Math.round((completedThisWeek / totalTasks) * 100) : 0

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-8 bg-card/40 backdrop-blur-3xl rounded-[2.5rem] border border-border space-y-8 shadow-2xl relative overflow-hidden group"
        >
            <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

            <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-accent/10 flex items-center justify-center text-accent border border-accent/20">
                        <BarChart2 className="w-5 h-5" />
                    </div>
                    <div className="space-y-0.5">
                        <h3 className="font-bold text-sm text-foreground/90 whitespace-nowrap">Your Stats</h3>
                        <p className="text-[10px] uppercase tracking-widest text-foreground/20 font-black whitespace-nowrap">Weekly Progress</p>
                    </div>
                </div>
                <div className="px-3 py-1 bg-accent/10 border border-accent/20 text-accent text-[10px] font-black rounded-full tracking-tighter">
                    {completionRate}% FLOW
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4 relative z-10">
                <div className="space-y-1 p-5 bg-card/60 rounded-3xl border border-border shrink-0">
                    <div className="text-3xl font-black text-accent whitespace-nowrap">{completedThisWeek}</div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-foreground/20 whitespace-nowrap">Completed</div>
                </div>
                <div className="space-y-1 p-5 bg-card/60 rounded-3xl border border-border shrink-0">
                    <div className="text-3xl font-black text-foreground/80 whitespace-nowrap">{totalTasks - completedThisWeek}</div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-foreground/20 whitespace-nowrap">Upcoming</div>
                </div>
            </div>

            <div className="pt-2 border-t border-border relative z-10">
                <p className="text-xs text-foreground/40 leading-relaxed font-medium italic">
                    {completedThisWeek > 0
                        ? "“The secret of getting ahead is getting started.” — Keep flowing!"
                        : "“A journey of a thousand miles begins with a single step.” — Start your first task."}
                </p>
            </div>
        </motion.div>
    )
}
