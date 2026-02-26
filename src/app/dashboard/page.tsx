'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useVoiceReminder } from '@/hooks/useVoiceReminder'
import Header from '@/components/dashboard/Header'
import TaskList from '@/components/dashboard/TaskList'
import NewTaskModal from '@/components/dashboard/NewTaskModal'
import { Plus } from 'lucide-react'

export default function DashboardPage() {
    const [user, setUser] = useState<any>(null)
    const [profile, setProfile] = useState<any>(null)
    const [tasks, setTasks] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const router = useRouter()

    useVoiceReminder(user, profile, tasks)

    useEffect(() => {
        checkUser()
    }, [router])

    const checkUser = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
            router.push('/auth/login')
            return
        }
        setUser(user)

        const { data: profile } = await supabase
            .from('users')
            .select('*')
            .eq('id', user.id)
            .single()

        setProfile(profile)
        fetchTasks()
    }

    const fetchTasks = async () => {
        const { data } = await supabase
            .from('tasks')
            .select('*')
            .order('scheduled_time', { ascending: true })

        if (data) setTasks(data)
        setLoading(false)
    }

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-background">
            <div className="w-8 h-8 rounded-full border-2 border-accent border-t-transparent animate-spin" />
        </div>
    )

    const isPremium = profile?.subscription_status === 'active'

    return (
        <main className="min-h-screen bg-background pb-24">
            <div className="max-w-2xl mx-auto px-6 pt-12 space-y-12">
                <Header profile={profile} />
                <TaskList user={user} profile={profile} tasks={tasks} onRefresh={fetchTasks} />
            </div>

            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsModalOpen(true)}
                className="fixed bottom-8 right-8 w-16 h-16 bg-accent text-accent-foreground rounded-full shadow-lg flex items-center justify-center hover:opacity-90 transition-opacity"
            >
                <Plus className="w-8 h-8" />
            </motion.button>

            <NewTaskModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onTaskAdded={fetchTasks}
                user={user}
                taskCount={tasks.length}
                isPremium={isPremium}
            />
        </main>
    )
}
