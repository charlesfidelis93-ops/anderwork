'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, Circle, Clock, Trash2 } from 'lucide-react'

export default function TaskList({ user, profile, tasks, onRefresh }: { user: any, profile: any, tasks: any[], onRefresh: () => void }) {
    const toggleTask = async (task: any) => {
        const { error } = await supabase
            .from('tasks')
            .update({ is_completed: !task.is_completed })
            .eq('id', task.id)

        if (!error) {
            onRefresh()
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

    return (
        <div className="space-y-10">
            {/* Progress Section */}
            <section className="flex items-center gap-8 bg-card p-8 rounded-3xl border border-border shadow-sm">
                <div className="relative w-24 h-24">
                    <svg className="w-full h-full transform -rotate-90">
                        <circle
                            cx="48"
                            cy="48"
                            r="40"
                            stroke="currentColor"
                            strokeWidth="8"
                            fill="transparent"
                            className="text-muted/10"
                        />
                        <motion.circle
                            cx="48"
                            cy="48"
                            r="40"
                            stroke="currentColor"
                            strokeWidth="8"
                            fill="transparent"
                            strokeDasharray="251.2"
                            initial={{ strokeDashoffset: 251.2 }}
                            animate={{ strokeDashoffset: 251.2 - (251.2 * progress) / 100 }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            className="text-accent"
                            strokeLinecap="round"
                        />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center font-medium text-lg">
                        {Math.round(progress)}%
                    </div>
                </div>
                <div className="space-y-1">
                    <h2 className="text-xl font-medium">Daily Momentum</h2>
                    <p className="text-muted-foreground">
                        {completedCount} of {tasks.length} tasks completed
                    </p>
                </div>
            </section>

            {/* Tasks Section */}
            <section className="space-y-4">
                <div className="flex justify-between items-center">
                    <h3 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Tasks</h3>
                    {profile?.subscription_status === 'free' && tasks.length >= 5 && (
                        <span className="text-xs bg-accent/10 text-accent px-2 py-1 rounded-full">Free Limit Reached</span>
                    )}
                </div>

                <AnimatePresence mode="popLayout">
                    {tasks.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-center py-12 text-muted-foreground italic"
                        >
                            Nothing scheduled yet. Take a breath.
                        </motion.div>
                    ) : (
                        tasks.map((task) => (
                            <motion.div
                                key={task.id}
                                layout
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className={`group flex items-center gap-4 p-5 rounded-2xl border transition-all ${task.is_completed ? 'bg-muted/30 border-transparent opacity-60' : 'bg-card border-border hover:shadow-md'
                                    }`}
                            >
                                <button onClick={() => toggleTask(task)} className="text-accent shrink-0">
                                    {task.is_completed ? (
                                        <CheckCircle2 className="w-6 h-6" />
                                    ) : (
                                        <Circle className="w-6 h-6" />
                                    )}
                                </button>
                                <div className="flex-1 min-w-0">
                                    <h4 className={`font-medium truncate ${task.is_completed ? 'line-through text-muted-foreground' : ''}`}>
                                        {task.title}
                                    </h4>
                                    <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                                        <span className="flex items-center gap-1">
                                            <Clock className="w-3 h-3" />
                                            {new Date(task.scheduled_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => deleteTask(task.id)}
                                    className="opacity-0 group-hover:opacity-100 p-2 text-muted-foreground hover:text-red-500 transition-all"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </motion.div>
                        ))
                    )}
                </AnimatePresence>
            </section>
        </div>
    )
}
