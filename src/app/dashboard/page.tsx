'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useVoiceReminder } from '@/hooks/useVoiceReminder'
import Header from '@/components/dashboard/Header'
import TaskList from '@/components/dashboard/TaskList'
import NewTaskModal from '@/components/dashboard/NewTaskModal'
import PremiumStats from '@/components/dashboard/PremiumStats'
import FeedbackOverlay from '@/components/dashboard/FeedbackOverlay'
import FocusCard from '@/components/dashboard/FocusCard'
import { MascotMood } from '@/components/dashboard/Mascot'
import VoiceLab from '@/components/dashboard/VoiceLab'
import { Plus, LayoutDashboard, BrainCircuit } from 'lucide-react'
import MobileNav from '@/components/dashboard/MobileNav'
import { useRef } from 'react'

export default function DashboardPage() {
    const [user, setUser] = useState<any>(null)
    const [profile, setProfile] = useState<any>(null)
    const [tasks, setTasks] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const statsRef = useRef<HTMLDivElement>(null)

    // Feedback state
    const [feedback, setFeedback] = useState<{ visible: boolean, mood: MascotMood, message: string }>({
        visible: false,
        mood: 'neutral',
        message: ''
    })

    const router = useRouter()

    useVoiceReminder(user, profile, tasks)

    useEffect(() => {
        checkUser()
    }, [router])

    const showFeedback = (mood: MascotMood, message: string) => {
        setFeedback({ visible: true, mood, message })
        setTimeout(() => setFeedback(f => ({ ...f, visible: false })), 3000)
    }

    const checkUser = async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
            router.push('/auth/login')
            return
        }
        setUser(user)

        // Fetch User Profile
        let { data: profile } = await supabase
            .from('users')
            .select('*')
            .eq('id', user.id)
            .single()

        // Loophole Fix: Check for subscription expiry
        if (profile?.subscription_expiry && new Date(profile.subscription_expiry) < new Date()) {
            profile.subscription_status = 'free'
        }

        setProfile(profile)

        // Loophole Fix: Redirect to onboarding if not completed
        if (profile && !profile.onboarding_completed) {
            router.push('/onboarding')
            return
        }

        fetchTasks()
    }

    const fetchTasks = async () => {
        const today = new Date()
        today.setHours(0, 0, 0, 0)

        const { data, error } = await supabase
            .from('tasks')
            .select('*')
            .gte('scheduled_time', today.toISOString())
            .order('scheduled_time', { ascending: true })

        if (error) {
            console.error('Fetch tasks error:', error)
            setLoading(false)
            return
        }

        if (data) {
            setTasks(data)

            // Check for missed tasks to nudge user
            const missedCount = data.filter(t => !t.is_completed && new Date(t.scheduled_time) < new Date()).length
            if (missedCount > 0 && Math.random() > 0.8) { // Chance-based nudge
                showFeedback('sad', `Aander noticed ${missedCount} tasks were missed. Let's refocus.`)
            }
        }
        setLoading(false)
    }

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-background">
            <div className="w-8 h-8 rounded-full border-2 border-accent border-t-transparent animate-spin" />
        </div>
    )

    const subscription = profile?.subscription_status || 'free'
    const isPaid = ['active', 'starter', 'premium'].includes(subscription)
    const nextTask = tasks.find(t => !t.is_completed && new Date(t.scheduled_time) >= new Date())

    return (
        <main className="min-h-screen bg-background text-foreground relative overflow-hidden selection:bg-accent/30">
            {/* Neural Background Mesh */}
            <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-accent/10 rounded-full blur-[160px] animate-pulse" />
                <div className="absolute bottom-[-10%] left-[-5%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[140px]" />
                <div className="absolute top-[30%] left-[20%] w-[1px] h-[40%] bg-gradient-to-b from-transparent via-accent/20 to-transparent" />
            </div>

            <div className="relative z-10 max-w-5xl mx-auto px-4 md:px-6 py-8 md:py-12 pb-40 md:pb-12 pt-[calc(2rem+var(--safe-top))]">
                <Header profile={profile} />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-10 mt-8 md:mt-12">
                    {/* Neural Processing Center */}
                    <div className="lg:col-span-8 space-y-8 md:space-y-10">
                        {nextTask ? (
                            <FocusCard task={nextTask} onRefresh={fetchTasks} />
                        ) : (
                            <div className="p-10 md:p-16 border border-accent/20 rounded-[2.5rem] md:rounded-[3rem] bg-white/[0.02] backdrop-blur-md flex flex-col items-center justify-center text-center space-y-6 shadow-2xl relative overflow-hidden group">
                                <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent pointer-events-none" />
                                <div className="p-4 bg-accent/10 rounded-full ring-1 ring-accent/30 group-hover:scale-110 transition-transform duration-500">
                                    <BrainCircuit className="w-10 h-10 md:w-12 md:h-12 text-accent" />
                                </div>
                                <div className="space-y-2 relative z-10">
                                    <h3 className="text-xl md:text-2xl font-bold tracking-tight text-foreground/90">All Clear</h3>
                                    <p className="text-muted-foreground text-xs md:text-sm max-w-xs">Aander is ready to handle your next task. Add one to get started.</p>
                                </div>
                            </div>
                        )}

                        <div className="space-y-6">
                            <div className="flex items-center gap-3 px-1 md:px-2">
                                <div className="w-1 h-3 md:h-4 bg-accent rounded-full animate-pulse" />
                                <h2 className="text-[10px] md:text-xs font-black uppercase tracking-[0.3em] md:tracking-[0.4em] text-accent/50 whitespace-nowrap">Your Schedule</h2>
                            </div>
                            <TaskList
                                user={user}
                                profile={profile}
                                tasks={tasks}
                                onRefresh={fetchTasks}
                                onShowFeedback={showFeedback}
                            />
                        </div>
                    </div>

                    {/* Insights Side Panel */}
                    <div className="lg:col-span-4 space-y-6 md:space-y-8" ref={statsRef}>
                        <PremiumStats tasks={tasks} profile={profile} />

                        <VoiceLab profile={profile} onRefresh={checkUser} />

                        <div className="bg-card/40 border border-border rounded-[2.5rem] p-8 shadow-sm space-y-4">
                            <h3 className="font-black text-[10px] uppercase tracking-widest text-foreground/20 whitespace-nowrap">Daily Tip</h3>
                            <div className="text-sm md:text-xs leading-relaxed text-foreground/60 font-medium italic">
                                "The key to flow is not doing more, but being more aware of what you do."
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <FeedbackOverlay
                isVisible={feedback.visible}
                mood={feedback.mood}
                message={feedback.message}
            />

            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsModalOpen(true)}
                className="hidden lg:flex fixed bottom-10 right-10 w-20 h-20 bg-accent text-white rounded-[2rem] shadow-[0_20px_50px_rgba(99,102,241,0.4)] items-center justify-center hover:opacity-90 transition-all z-50 group border border-white/20"
            >
                <Plus className="w-10 h-10 group-hover:rotate-90 transition-transform duration-500" />
            </motion.button>

            <MobileNav
                onAddClick={() => setIsModalOpen(true)}
                onStatsClick={() => statsRef.current?.scrollIntoView({ behavior: 'smooth' })}
            />

            <NewTaskModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onTaskAdded={fetchTasks}
                onShowFeedback={showFeedback}
                user={user}
                taskCount={tasks.length}
                subscription={subscription}
            />
        </main>
    )
}
