'use client'

import { motion } from 'framer-motion'
import { Timer, ArrowRight, CheckCircle2, Clock } from 'lucide-react'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

function Countdown({ targetDate }: { targetDate: string }) {
    const [timeLeft, setTimeLeft] = useState('')

    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date().getTime()
            const target = new Date(targetDate).getTime()
            const diff = target - now

            if (diff <= 0) {
                setTimeLeft('Focus Time')
                clearInterval(interval)
                return
            }

            const h = Math.floor(diff / (1000 * 60 * 60))
            const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
            const s = Math.floor((diff % (1000 * 60)) / 1000)

            setTimeLeft(`${h}h ${m}m ${s}s`)
        }, 1000)

        return () => clearInterval(interval)
    }, [targetDate])

    return (
        <div className="flex items-center gap-2 px-4 py-2 bg-accent/20 rounded-xl border border-accent/30 shrink-0">
            <Timer className="w-4 h-4 text-accent" />
            <span className="text-sm font-black font-mono text-white tracking-wider">{timeLeft}</span>
        </div>
    )
}

export default function FocusCard({
    task,
    onRefresh
}: {
    task: any,
    onRefresh: () => void
}) {
    const [timeLeft, setTimeLeft] = useState('')

    useEffect(() => {
        if (!task) return

        const updateTimer = () => {
            const now = new Date().getTime()
            const target = new Date(task.scheduled_time).getTime()
            const diff = target - now

            if (diff <= 0) {
                setTimeLeft('Focus Time')
                return
            }

            const h = Math.floor(diff / (1000 * 60 * 60))
            const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
            const s = Math.floor((diff % (1000 * 60)) / 1000)

            setTimeLeft(`${h}h ${m}m ${s}s`)
        }

        updateTimer()
        const interval = setInterval(updateTimer, 1000)
        return () => clearInterval(interval)
    }, [task])

    const completeTask = async () => {
        if (!task) return

        // Time restriction logic handled in TaskList but repeated here for safety
        if (new Date(task.scheduled_time) > new Date()) {
            return
        }

        const { error } = await supabase
            .from('tasks')
            .update({ is_completed: true })
            .eq('id', task.id)

        if (!error) onRefresh()
    }

    if (!task) return null

    const canComplete = new Date(task.scheduled_time) <= new Date()

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative group overflow-hidden rounded-[3rem] bg-gradient-to-br from-accent/40 via-accent/20 to-transparent p-[1px] shadow-2xl shadow-accent/20"
        >
            <div className="bg-card/80 backdrop-blur-2xl rounded-[2.9rem] p-10 h-full flex flex-col justify-between border border-border/50 relative overflow-hidden">
                {/* Internal Glow */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-accent/10 blur-[100px] rounded-full -mr-20 -mt-20" />

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 md:gap-12">
                    <div className="space-y-6 flex-1 min-w-0">
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5 px-3 py-1 bg-background/20 rounded-full border border-border shrink-0">
                                <span className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse" />
                                <span className="text-[10px] uppercase font-black tracking-widest text-foreground/90 whitespace-nowrap">Current Task</span>
                            </div>
                            <span className="text-[10px] md:text-xs font-black uppercase tracking-[0.2em] text-foreground/40 whitespace-nowrap">Coming Up</span>
                        </div>
                        <h2 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tighter text-foreground leading-[0.9] break-words">
                            {task.title}
                        </h2>
                        <div className="flex items-center gap-4 md:gap-6 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
                            <div className="flex items-center gap-2 px-4 py-2 bg-background/20 rounded-xl border border-border shrink-0">
                                <Clock className="w-4 h-4 text-foreground/40" />
                                <span className="text-sm font-bold text-foreground/90 tracking-tight">
                                    {new Date(task.scheduled_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                            <Countdown targetDate={task.scheduled_time} />
                        </div>
                    </div>

                    <div className="shrink-0">
                        <motion.button
                            whileHover={canComplete ? { scale: 1.05, boxShadow: "0 20px 40px -10px rgba(99, 102, 241, 0.4)" } : {}}
                            whileTap={canComplete ? { scale: 0.95 } : {}}
                            onClick={completeTask}
                            disabled={!canComplete}
                            className={`w-full md:w-auto flex items-center justify-center gap-3 px-8 py-5 md:py-4 rounded-2xl font-black transition-all text-sm tracking-widest uppercase ${canComplete
                                ? 'bg-accent text-accent-foreground shadow-2xl'
                                : 'bg-foreground/5 text-foreground/20 cursor-not-allowed border border-border'
                                }`}
                        >
                            <CheckCircle2 className="w-5 h-5" />
                            {canComplete ? 'Complete Task' : 'Time-Locked'}
                        </motion.button>
                    </div>
                </div>

                {/* Neural Pattern Decor */}
                <div className="absolute right-0 bottom-0 opacity-[0.03] transform translate-x-1/4 translate-y-1/4">
                    <svg width="400" height="400" viewBox="0 0 400 400">
                        <circle cx="200" cy="200" r="100" fill="none" stroke="white" strokeWidth="1" />
                        <circle cx="200" cy="200" r="150" fill="none" stroke="white" strokeWidth="1" />
                        <circle cx="200" cy="200" r="200" fill="none" stroke="white" strokeWidth="1" />
                    </svg>
                </div>
            </div>
        </motion.div>
    )
}
