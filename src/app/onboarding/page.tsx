'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'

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
        <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-background overflow-hidden">
            <div className="w-full max-w-lg space-y-12">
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

                        {currentStep.options ? (
                            <div className="grid gap-4">
                                {currentStep.options.map(opt => (
                                    <button
                                        key={opt.id}
                                        onClick={() => {
                                            setPrefs({ ...prefs, [currentStep.field as string]: opt.id })
                                            if (step < 3) nextStep()
                                        }}
                                        className={`p-6 text-left rounded-2xl border transition-all hover:shadow-md ${prefs[currentStep.field as keyof typeof prefs] === opt.id
                                            ? 'border-accent bg-accent/5 ring-1 ring-accent'
                                            : 'border-border bg-card'
                                            }`}
                                    >
                                        <div className="font-medium text-lg">{opt.label}</div>
                                        <div className="text-sm text-muted-foreground mt-1">{opt.sub}</div>
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <div className="flex justify-center">
                                <input
                                    type="time"
                                    value={prefs.day_start_time}
                                    onChange={(e) => setPrefs({ ...prefs, day_start_time: e.target.value })}
                                    className="p-4 text-4xl font-light rounded-2xl border border-input bg-card outline-none focus:ring-2 focus:ring-accent appearance-none"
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
