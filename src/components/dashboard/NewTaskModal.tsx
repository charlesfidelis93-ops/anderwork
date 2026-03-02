'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Clock, Sparkles } from 'lucide-react'
import { MascotMood } from './Mascot'

export default function NewTaskModal({
    isOpen,
    onClose,
    onTaskAdded,
    onShowFeedback,
    user,
    taskCount,
    subscription
}: {
    isOpen: boolean,
    onClose: () => void,
    onTaskAdded: () => void,
    onShowFeedback: (mood: MascotMood, message: string) => void,
    user: any,
    taskCount: number,
    subscription: string
}) {
    const [title, setTitle] = useState('')
    const [hour, setHour] = useState('10')
    const [minute, setMinute] = useState('00')
    const [period, setPeriod] = useState<'AM' | 'PM'>('AM')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | React.ReactNode>(null)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!title) return

        const limit = subscription === 'premium' ? Infinity : subscription === 'starter' || subscription === 'active' ? 10 : 1;

        if (taskCount >= limit) {
            setError(
                <div className="text-center space-y-3 p-4 bg-accent/5 rounded-2xl border border-accent/20">
                    <p className="text-foreground font-medium">✨ You've reached your {subscription === 'free' ? 'Starter' : 'Premium'} limit.</p>
                    <a href="/upgrade" className="inline-block text-accent hover:underline font-semibold font-outfit">
                        {subscription === 'free' ? 'Unlock Starter for 10 tasks →' : 'Upgrade to Premium for unlimited flow →'}
                    </a>
                </div>
            )
            return
        }

        setLoading(true)
        setError(null)

        // Construct 24h time for the database
        let h = parseInt(hour)
        if (period === 'PM' && h !== 12) h += 12
        if (period === 'AM' && h === 12) h = 0

        const date = new Date()
        date.setHours(h, parseInt(minute), 0, 0)

        // Validation: Prevent past tasks
        if (date < new Date()) {
            setError("Aander lives in the future. Please set a time that hasn't passed yet.")
            setLoading(false)
            return
        }

        const { error: supabaseError } = await supabase
            .from('tasks')
            .insert({
                user_id: user.id,
                title,
                scheduled_time: date.toISOString(),
            })

        if (supabaseError) {
            setError(supabaseError.message)
        } else {
            onShowFeedback('happy', `"${title}" added to your rhythm!`)
            setTitle('')
            onTaskAdded()
            onClose()
        }
        setLoading(false)
    }

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-6 overflow-hidden">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/80 backdrop-blur-xl"
                    />
                    <motion.div
                        initial={{ opacity: 0, y: "100%" }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: "100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        className="relative w-full max-w-lg bg-card border-x border-t md:border border-border rounded-t-[3rem] md:rounded-[3rem] shadow-[0_-20px_50px_rgba(0,0,0,0.3)] md:shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] overflow-hidden pb-[var(--safe-bottom)] flex flex-col max-h-[92vh]"
                    >
                        {/* Modal Header Accent */}
                        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-accent to-transparent opacity-50" />

                        {/* Handle for mobile drawer */}
                        <div className="md:hidden w-12 h-1.5 bg-white/10 rounded-full mx-auto mt-4 mb-2 shrink-0" />

                        <div className="p-6 md:p-10 space-y-8 md:space-y-10 overflow-y-auto">
                            <div className="flex justify-between items-start">
                                <div className="space-y-1">
                                    <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">New Task</h2>
                                    <p className="text-muted-foreground/60 text-[10px] md:text-sm font-medium italic">"Focus on one thing at a time."</p>
                                </div>
                                <button onClick={onClose} className="p-2 hover:bg-foreground/5 rounded-full transition-colors group">
                                    <X className="w-5 h-5 md:w-6 h-6 text-muted-foreground group-hover:text-foreground" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-10">
                                <div className="space-y-4">
                                    <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-accent whitespace-nowrap">
                                        <Sparkles className="w-4 h-4" />
                                        Task Name
                                    </label>
                                    <input
                                        autoFocus
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        placeholder="Enter your focus..."
                                        className="w-full bg-background border border-border rounded-2xl px-6 py-4 md:py-5 text-lg md:text-xl text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all shadow-inner"
                                    />
                                </div>

                                <div className="space-y-4">
                                    <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-accent whitespace-nowrap">
                                        <Clock className="w-4 h-4" />
                                        Set Time
                                    </label>
                                    <div className="flex items-center gap-4">
                                        <div className="flex-1 bg-background border border-border rounded-2xl p-4 flex flex-col items-center group hover:border-accent/30 transition-colors">
                                            <input
                                                type="text"
                                                value={hour}
                                                onChange={(e) => setHour(e.target.value.replace(/\D/g, '').slice(0, 2))}
                                                className="w-full bg-transparent text-center text-2xl md:text-3xl font-bold text-foreground focus:outline-none"
                                            />
                                            <span className="text-[8px] md:text-[10px] uppercase font-bold text-muted-foreground/40 group-hover:text-accent/60 transition-colors">Hour</span>
                                        </div>
                                        <div className="text-2xl font-bold text-foreground/20">:</div>
                                        <div className="flex-1 bg-background border border-border rounded-2xl p-4 flex flex-col items-center group hover:border-accent/30 transition-colors">
                                            <input
                                                type="text"
                                                value={minute}
                                                onChange={(e) => setMinute(e.target.value.replace(/\D/g, '').slice(0, 2))}
                                                className="w-full bg-transparent text-center text-2xl md:text-3xl font-bold text-foreground focus:outline-none"
                                            />
                                            <span className="text-[8px] md:text-[10px] uppercase font-bold text-muted-foreground/40 group-hover:text-accent/60 transition-colors">Min</span>
                                        </div>
                                        <div className="flex flex-nowrap bg-background border border-border rounded-2xl p-1.5 shrink-0 overflow-x-auto no-scrollbar justify-center">
                                            {['AM', 'PM'].map((p) => (
                                                <button
                                                    key={p}
                                                    type="button"
                                                    onClick={() => setPeriod(p as 'AM' | 'PM')}
                                                    className={`px-8 py-3 rounded-xl text-sm font-black transition-all duration-300 tracking-[0.1em] whitespace-nowrap flex-1 text-center ${period === p
                                                        ? 'bg-accent text-accent-foreground shadow-[0_0_20px_rgba(99,102,241,0.3)] border border-accent/50'
                                                        : 'text-foreground/20 hover:text-foreground/40 border border-transparent'
                                                        }`}
                                                >
                                                    {p}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {error && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="p-5 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-sm font-medium leading-relaxed"
                                    >
                                        {error}
                                    </motion.div>
                                )}

                                <div className="flex flex-nowrap gap-4 pt-4 overflow-x-auto no-scrollbar">
                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className="flex-1 px-8 py-5 text-sm font-bold text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading || !title}
                                        className="flex-[2] bg-accent text-white rounded-2xl font-bold py-5 px-8 shadow-2xl shadow-accent/30 hover:shadow-accent/50 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed group tracking-wide flex items-center justify-center gap-2 uppercase tracking-widest text-[10px] whitespace-nowrap"
                                    >
                                        {loading ? 'Processing...' : (
                                            <>
                                                <span>Add to Schedule</span>
                                                <Sparkles className="w-4 h-4 shrink-0" />
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    )
}
