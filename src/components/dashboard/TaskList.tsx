'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, Circle, Clock, Trash2, Info, Timer } from 'lucide-react'
import { MascotMood } from './Mascot'

function Countdown({ targetDate }: { targetDate: string }) {
    const [timeLeft, setTimeLeft] = useState('')

    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date().getTime()
            const target = new Date(targetDate).getTime()
            const diff = target - now

            if (diff <= 0) {
                setTimeLeft('Due now')
                clearInterval(interval)
                return
            }

            const h = Math.floor(diff / (1000 * 60 * 60))
            const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
            const s = Math.floor((diff % (1000 * 60)) / 1000)

            let timeStr = ''
            if (h > 0) timeStr += `${h}h `
            if (m > 0 || h > 0) timeStr += `${m}m `
            timeStr += `${s}s`

            setTimeLeft(timeStr)
        }, 1000)

        return () => clearInterval(interval)
    }, [targetDate])

    return (
        <span className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-accent bg-accent/5 px-2 py-1 rounded-lg">
            <Timer className="w-3 h-3" />
            {timeLeft}
        </span>
    )
}

export default function TaskList({
    user,
    profile,
    tasks,
    onRefresh,
    onShowFeedback
}: {
    user: any,
    profile: any,
    tasks: any[],
    onRefresh: () => void,
    onShowFeedback: (mood: MascotMood, message: string) => void
}) {
    const toggleTask = async (task: any) => {
        const isCompleting = !task.is_completed

        // Restriction: Cannot complete until time is reached
        if (isCompleting && new Date(task.scheduled_time) > new Date()) {
            onShowFeedback('neutral', "Focus on the present. You can complete this once its time arrives.")
            return
        }

        const { error } = await supabase
            .from('tasks')
            .update({ is_completed: isCompleting })
            .eq('id', task.id)

        if (!error) {
            if (isCompleting) {
                const cheers = ["Nicely done!", "You're on fire!", "Momentum built!", "Focus maintained!", "Ander is proud!"]
                onShowFeedback('happy', cheers[Math.floor(Math.random() * cheers.length)])
            }
            onRefresh()
        } else {
            onShowFeedback('sad', error.message)
        }
    }

    const deleteTask = async (id: string) => {
        const { error } = await supabase
            .from('tasks')
            .delete()
            .eq('id', id)

        if (!error) {
            onRefresh()
        }
    }

    const completedCount = tasks.filter(t => t.is_completed).length
    const progress = tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0

    // Task Grouping Logic
    const now = new Date()
    const missedTasks = tasks.filter(t => !t.is_completed && new Date(t.scheduled_time) < now)
    const activeTasks = tasks.filter(t => !t.is_completed && new Date(t.scheduled_time) >= now)
    const completedTasks = tasks.filter(t => t.is_completed)

    const TaskCard = ({ task, state }: { task: any, state: 'active' | 'missed' | 'completed' }) => {
        const isMissed = state === 'missed'
        const isCompleted = state === 'completed'

        return (
            <motion.div
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`group flex items-center gap-4 md:gap-6 p-5 md:p-6 rounded-[2rem] border transition-all duration-300 ${isCompleted
                    ? 'bg-card/30 border-transparent opacity-40 scale-[0.98]'
                    : isMissed
                        ? 'bg-red-500/[0.03] border-red-500/20 shadow-[0_0_20px_rgba(239,68,68,0.05)]'
                        : 'bg-card/50 border-border hover:border-accent/30 hover:bg-card/80 hover:shadow-2xl shadow-accent/5'
                    }`}
            >
                <button
                    onClick={() => toggleTask(task)}
                    className={`${isMissed ? 'text-red-400' : 'text-accent'} shrink-0 hover:scale-125 transition-transform active:scale-95 p-1`}
                >
                    {isCompleted ? (
                        <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center border border-accent/40">
                            <CheckCircle2 className="w-4 h-4 text-accent" />
                        </div>
                    ) : (
                        <Circle className="w-7 h-7 stroke-[1.5]" />
                    )}
                </button>
                <div className="flex-1 min-w-0">
                    <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-3">
                        <h4 className={`text-base md:text-lg font-bold truncate tracking-tight ${isCompleted ? 'line-through text-muted-foreground' : 'text-foreground/90'}`}>
                            {task.title}
                        </h4>
                        {isMissed && (
                            <span className="w-fit text-[10px] font-black uppercase tracking-[0.1em] text-red-400 border border-red-400/20 px-2 py-0.5 rounded-full">
                                Missed
                            </span>
                        )}
                    </div>
                    <div className="relative overflow-hidden pt-2">
                        <div className="flex flex-nowrap items-center gap-3 md:gap-4 overflow-x-auto no-scrollbar pb-4 -mb-4 snap-x">
                            <span className="flex items-center gap-1.5 text-[10px] md:text-xs font-bold text-foreground/30 uppercase tracking-widest whitespace-nowrap snap-start shrink-0">
                                <Clock className="w-3.5 h-3.5" />
                                {new Date(task.scheduled_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            {state === 'active' && (
                                <div className="snap-start shrink-0">
                                    <Countdown targetDate={task.scheduled_time} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                <button
                    onClick={() => deleteTask(task.id)}
                    className="md:opacity-0 group-hover:opacity-100 p-3 text-foreground/10 hover:text-red-400 transition-all hover:bg-red-400/10 rounded-2xl"
                >
                    <Trash2 className="w-4 h-4" />
                </button>
            </motion.div>
        )
    }

    return (
        <div className="space-y-12 pb-32 md:pb-20">
            {/* Neural Progress Section */}
            <section className="flex flex-nowrap items-center gap-6 md:gap-10 bg-card/60 backdrop-blur-xl p-8 md:p-10 rounded-[3rem] border border-border shadow-2xl relative overflow-x-auto no-scrollbar group">
                <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                <div className="relative w-28 h-28">
                    <svg className="w-full h-full transform -rotate-90">
                        <circle
                            cx="56" cy="56" r="48"
                            stroke="currentColor" strokeWidth="8" fill="transparent"
                            className="text-foreground/5"
                        />
                        <motion.circle
                            cx="56" cy="56" r="48"
                            stroke="currentColor" strokeWidth="8" fill="transparent"
                            strokeDasharray="301.6"
                            initial={{ strokeDashoffset: 301.6 }}
                            animate={{ strokeDashoffset: 301.6 - (301.6 * progress) / 100 }}
                            transition={{ duration: 1.5, ease: "circOut" }}
                            className="text-accent"
                            strokeLinecap="round"
                        />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-2xl font-bold font-outfit text-foreground">{Math.round(progress)}%</span>
                        <span className="text-[8px] uppercase tracking-widest text-accent/60 font-black">Progress</span>
                    </div>
                </div>
                <div className="space-y-1 relative z-10">
                    <h2 className="text-2xl font-bold tracking-tight text-foreground/90">Daily Progress</h2>
                    <p className="text-muted-foreground text-sm font-medium">
                        <span className="text-accent">{completedCount}</span> of {tasks.length} tasks completed
                    </p>
                </div>
            </section>

            {/* Instruction Tip */}
            {tasks.length > 0 && completedCount === 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-4 p-5 bg-accent/5 rounded-[1.5rem] border border-accent/20 text-accent/80 text-sm font-semibold shadow-inner"
                >
                    <div className="p-2 bg-accent/10 rounded-xl">
                        <Info className="w-5 h-5 shrink-0 animate-pulse" />
                    </div>
                    Your Tip: Tap the circle to complete a task and stay on track.
                </motion.div>
            )}

            <div className="space-y-8">
                {/* Up Next */}
                <section className="space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground/50 px-1 whitespace-nowrap">Up Next</h3>
                    {activeTasks.length > 0 ? (
                        <div className="space-y-3">
                            <AnimatePresence mode="popLayout">
                                {activeTasks.map(t => <TaskCard key={t.id} task={t} state="active" />)}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <p className="text-xs text-muted-foreground/60 italic px-1">Nothing currently in flow.</p>
                    )}
                </section>

                {/* Missed Tasks */}
                {missedTasks.length > 0 && (
                    <section className="space-y-4">
                        <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-red-400/50 px-1">Missed</h3>
                        <div className="space-y-3">
                            <AnimatePresence mode="popLayout">
                                {missedTasks.map(t => <TaskCard key={t.id} task={t} state="missed" />)}
                            </AnimatePresence>
                        </div>
                    </section>
                )}

                {/* Completed Tasks */}
                {completedTasks.length > 0 && (
                    <section className="space-y-4">
                        <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-accent/50 px-1">Completed</h3>
                        <div className="space-y-3">
                            <AnimatePresence mode="popLayout">
                                {completedTasks.map(t => <TaskCard key={t.id} task={t} state="completed" />)}
                            </AnimatePresence>
                        </div>
                    </section>
                )}

                {tasks.length === 0 && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-20 text-muted-foreground italic border-2 border-dashed border-border rounded-[2.5rem]"
                    >
                        Nothing scheduled yet. Take a breath.
                    </motion.div>
                )}
            </div>
        </div>
    )
}
