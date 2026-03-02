'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import Mascot from '@/components/dashboard/Mascot'
import { CheckCircle2, Timer, Sparkles } from 'lucide-react'

export default function OnboardingPage() {
    const [step, setStep] = useState(1)
    const [prefs, setPrefs] = useState({
        tone_preference: 'calm',
        productivity_style: 'steady',
        day_start_time: '08:00',
    })
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const router = useRouter()

    useEffect(() => {
        const checkSession = async () => {
            const { data: { session } } = await supabase.auth.getSession()
            if (!session) {
                router.push('/auth/login')
            }
        }
        checkSession()
    }, [router])

    const nextStep = () => setStep(s => s + 1)
    const prevStep = () => setStep(s => s - 1)

    const handleFinish = async () => {
        setLoading(true)
        setError(null)
        try {
            const { data: { session }, error: sessionError } = await supabase.auth.getSession()
            if (sessionError) throw sessionError

            const user = session?.user
            if (!user) throw new Error("Auth session missing! Please log in again.")

            // Use upsert to create or update the profile in one go
            const { error: upsertError } = await supabase
                .from('users')
                .upsert({
                    id: user.id,
                    email: user.email,
                    onboarding_completed: true,
                    ...prefs,
                })

            if (upsertError) throw upsertError

            router.push('/dashboard')
        } catch (err: any) {
            console.error('Onboarding Error:', err)
            const msg = err.message || JSON.stringify(err)
            setError(msg === '{}' ? "Database error: Table 'users' may be missing. Check your Supabase SQL Editor." : msg)
            setLoading(false)
        }
    }

    const steps = [
        {
            title: "What tone do you prefer?",
            description: "How would you like Anderwork to speak to you?",
            field: "tone_preference",
            options: [
                { id: 'encouraging', label: 'Encouraging', sub: '“You’ve got this.”' },
                { id: 'calm', label: 'Calm', sub: '“Gently now.”' },
                { id: 'direct', label: 'Direct', sub: '“It’s time.”' },
            ]
        },
        {
            title: "What’s your rhythm?",
            description: "Choose a productivity style that fits you.",
            field: "productivity_style",
            options: [
                { id: 'steady', label: 'Steady', sub: 'Methodical and consistent.' },
                { id: 'fast-paced', label: 'Fast-paced', sub: 'Quick moves, high energy.' },
                { id: 'flexible', label: 'Flexible', sub: 'Going with the flow.' },
            ]
        },
        {
            title: "When does your day start?",
            description: "We'll suggest slots based on this.",
            field: "day_start_time",
            type: 'time'
        }
    ]

    const currentStep = steps[step - 1]

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-6 pt-[calc(1.5rem+var(--safe-top))] pb-[calc(1.5rem+var(--safe-bottom))] bg-background overflow-hidden no-tap">
            <div className="w-full max-w-4xl space-y-8 md:space-y-12">
                <div className="flex justify-between items-center px-2">
                    {[1, 2, 3].map(i => (
                        <div key={i} className={`h-1 flex-1 mx-1 rounded-full transition-colors ${i <= step ? 'bg-accent' : 'bg-border'}`} />
                    ))}
                </div>

                <AnimatePresence mode="wait">
                    <motion.div
                        key={step}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-8"
                    >
                        <div className="text-center space-y-3">
                            <h1 className="text-3xl font-medium">{currentStep.title}</h1>
                            <p className="text-muted-foreground">{currentStep.description}</p>
                        </div>

                        {step === 1 ? (
                            <div className="bg-[#18181B] rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-10 border border-white/10 shadow-2xl relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-accent/5 blur-[100px] rounded-full -mr-32 -mt-32" />

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 relative z-10">
                                    <div className="space-y-8">
                                        <div className="w-12 h-12 bg-accent/10 rounded-2xl flex items-center justify-center border border-accent/20">
                                            <svg viewBox="0 0 24 24" className="w-6 h-6 text-accent" fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                                                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                                                <line x1="12" y1="19" x2="12" y2="23" />
                                                <line x1="8" y1="23" x2="16" y2="23" />
                                            </svg>
                                        </div>

                                        <div className="space-y-4">
                                            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">Your day. Your way.</h2>
                                            <p className="text-white/60 text-base md:text-lg leading-relaxed">
                                                Anderwork helps you stay on track with reminders that fit your style. Whether you need a gentle push or a direct prompt, we've got you covered.
                                            </p>
                                        </div>

                                        <div className="relative overflow-hidden group/scroll pt-2">
                                            <div className="flex flex-nowrap gap-3 overflow-x-auto no-scrollbar pb-4 -mb-4 snap-x">
                                                {currentStep.options?.map(opt => (
                                                    <button
                                                        key={opt.id}
                                                        onClick={() => {
                                                            setPrefs({ ...prefs, tone_preference: opt.id })
                                                            nextStep()
                                                        }}
                                                        className={`px-6 py-2.5 rounded-full text-sm font-bold transition-all border whitespace-nowrap shrink-0 snap-center ${prefs.tone_preference === opt.id
                                                            ? 'bg-accent text-white border-accent shadow-lg shadow-accent/20 scale-[1.02]'
                                                            : 'bg-white/5 text-white/40 border-white/5 hover:border-white/10 hover:text-white/60'
                                                            }`}
                                                    >
                                                        {opt.label}
                                                    </button>
                                                ))}
                                            </div>
                                            {/* Edge Fades for scroll indication */}
                                            <div className="absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-[#18181B] to-transparent pointer-events-none opacity-0 group-hover/scroll:opacity-100 transition-opacity" />
                                            <div className="absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#18181B] to-transparent pointer-events-none opacity-0 group-hover/scroll:opacity-100 transition-opacity" />
                                        </div>
                                    </div>

                                    <div className="hidden md:block relative">
                                        {/* Product Shot Mockup */}
                                        <div className="relative z-10 space-y-6">
                                            <div className="bg-white/[0.03] backdrop-blur-3xl rounded-[2rem] border border-white/10 p-6 shadow-2xl relative overflow-hidden group/card scale-95 origin-top translate-y-4">
                                                <div className="flex flex-nowrap items-center justify-between gap-4 mb-4 overflow-x-auto no-scrollbar">
                                                    <div className="flex flex-nowrap items-center gap-2 px-3 py-1 bg-accent/20 rounded-full border border-accent/30 shrink-0">
                                                        <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                                                        <span className="text-[8px] uppercase font-black tracking-widest text-white/90 whitespace-nowrap">In Focus Mode</span>
                                                    </div>
                                                    <div className="flex flex-nowrap items-center gap-1.5 text-[8px] font-mono font-bold text-accent bg-accent/5 px-2 py-1 rounded-lg shrink-0">
                                                        <Timer className="w-3 h-3" />
                                                        <span className="whitespace-nowrap">1h 24m 10s</span>
                                                    </div>
                                                </div>
                                                <h4 className="text-xl font-black text-white leading-tight mb-4">Finalize Branding Strategy</h4>
                                                <div className="flex items-center justify-between pt-4 border-t border-white/5">
                                                    <div className="flex flex-nowrap items-center gap-2 shrink-0">
                                                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-accent">
                                                            <CheckCircle2 className="w-4 h-4" />
                                                        </div>
                                                        <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest whitespace-nowrap">Complete Task</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Selling Quote & Mascot */}
                                            <div className="flex flex-col items-center gap-4 text-center">
                                                <Mascot mood="happy" />
                                                <div className="space-y-1">
                                                    <p className="text-xs font-black uppercase tracking-widest text-accent">Professional Grade</p>
                                                    <blockquote className="text-lg font-bold text-white italic leading-tight">
                                                        “Your flow is our mission.”
                                                    </blockquote>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Background Decor */}
                                        <div className="absolute inset-0 bg-accent/5 blur-[80px] rounded-full transform translate-y-12" />
                                    </div>
                                </div>
                            </div>
                        ) : currentStep.options ? (
                            <div className="grid gap-4">
                                {currentStep.options.map(opt => (
                                    <button
                                        key={opt.id}
                                        onClick={() => {
                                            setPrefs({ ...prefs, [currentStep.field as string]: opt.id })
                                            if (step < 3) nextStep()
                                        }}
                                        className={`p-6 text-left rounded-3xl border transition-all hover:border-accent/30 ${prefs[currentStep.field as keyof typeof prefs] === opt.id
                                            ? 'border-accent bg-accent/10 ring-1 ring-accent shadow-xl shadow-accent/5 text-white'
                                            : 'border-white/5 bg-white/[0.02] text-white/60'
                                            }`}
                                    >
                                        <div className="font-bold text-xl tracking-tight">{opt.label}</div>
                                        <div className="text-sm text-white/40 mt-1 font-medium">{opt.sub}</div>
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <div className="flex justify-center">
                                <input
                                    type="time"
                                    value={prefs.day_start_time}
                                    onChange={(e) => setPrefs({ ...prefs, day_start_time: e.target.value })}
                                    className="p-8 text-5xl font-bold rounded-3xl border border-white/10 bg-white/[0.02] text-white outline-none focus:ring-2 focus:ring-accent appearance-none text-center shadow-2xl"
                                />
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>

                {error && (
                    <p className="text-red-500 text-sm text-center bg-red-50 p-3 rounded-xl border border-red-100">
                        {error}
                    </p>
                )}

                <div className="flex gap-4 pt-4">
                    {step > 1 && (
                        <button
                            onClick={prevStep}
                            className="px-6 py-3 rounded-xl border border-border text-foreground hover:bg-card transition-colors"
                        >
                            Back
                        </button>
                    )}
                    {step === 3 ? (
                        <button
                            onClick={handleFinish}
                            disabled={loading}
                            className="flex-1 py-3 bg-accent text-accent-foreground rounded-xl font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
                        >
                            {loading ? 'Finalizing...' : 'Start My Journey'}
                        </button>
                    ) : step !== 1 && (
                        <button
                            onClick={nextStep}
                            className="flex-1 py-3 bg-accent text-accent-foreground rounded-xl font-medium hover:opacity-90 transition-opacity"
                        >
                            Continue
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}
