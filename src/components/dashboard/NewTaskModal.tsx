'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'

export default function NewTaskModal({
    isOpen,
    onClose,
    onTaskAdded,
    user,
    taskCount,
    isPremium
}: {
    isOpen: boolean,
    onClose: () => void,
    onTaskAdded: () => void,
    user: any,
    taskCount: number,
    isPremium: boolean
}) {
    const [title, setTitle] = useState('')
    const [time, setTime] = useState('10:00')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!title) return

        if (!isPremium && taskCount >= 5) {
            setError('You’ve reached the 5-task limit. Upgrade for unlimited focus.')
            return
        }

        setLoading(true)
        setError(null)

        // Construct scheduled_time for today
        const date = new Date()
        const [hours, minutes] = time.split(':')
        date.setHours(parseInt(hours), parseInt(minutes), 0, 0)

        const { error } = await supabase
            .from('tasks')
            .insert({
                user_id: user.id,
                title,
                scheduled_time: date.toISOString(),
            })

        if (error) {
            setError(error.message)
        } else {
            setTitle('')
            onTaskAdded()
            onClose()
        }
        setLoading(false)
    }

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-background/80 backdrop-blur-sm">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="w-full max-w-md bg-card p-8 rounded-3xl border border-border shadow-2xl space-y-8"
                    >
                        <div className="flex justify-between items-center">
                            <h2 className="text-2xl font-semibold">New Task</h2>
                            <button onClick={onClose} className="p-2 text-muted-foreground hover:bg-muted rounded-full">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">What’s on your mind?</label>
                                    <input
                                        autoFocus
                                        className="w-full p-4 text-lg rounded-2xl border border-input bg-background outline-none focus:ring-2 focus:ring-accent"
                                        placeholder="Task title..."
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">At what time?</label>
                                    <input
                                        type="time"
                                        className="w-full p-4 text-xl rounded-2xl border border-input bg-background outline-none focus:ring-2 focus:ring-accent"
                                        value={time}
                                        onChange={(e) => setTime(e.target.value)}
                                    />
                                </div>
                            </div>

                            {error && <p className="text-red-500 text-sm">{error}</p>}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 bg-accent text-accent-foreground rounded-2xl font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
                            >
                                {loading ? 'Adding...' : 'Add Task'}
                            </button>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    )
}
