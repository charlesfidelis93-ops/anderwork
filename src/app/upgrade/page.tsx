'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Check, ShieldCheck, Zap, Sparkles, ArrowLeft } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function UpgradePage() {
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    const handleUpgrade = () => {
        setLoading(true)
        // In a real app, you would initialize Paystack here
        // For this MVP, we show a mock success or redirect
        alert("In a production environment, this would open the Paystack Payment Gateway.")
        setLoading(false)
    }

    const features = [
        { title: "Unlimited Tasks", description: "No more 5-task restrictions." },
        { title: "Voice Reminders", description: "Personalised audio cues for every task." },
        { title: "Task Rollover", description: "Incomplete tasks move to tomorrow automatically." },
        { title: "Background Alerts", description: "Push notifications even when the app is closed." },
        { title: "Productivity Summary", description: "Weekly insights into your rhythm." }
    ]

    return (
        <div className="min-h-screen bg-background p-6 flex flex-col items-center">
            <div className="w-full max-w-2xl">
                <button onClick={() => router.back()} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8">
                    <ArrowLeft className="w-5 h-5" />
                    Back
                </button>

                <div className="text-center space-y-4 mb-12">
                    <h1 className="text-4xl font-bold tracking-tight">Focus on what matters.</h1>
                    <p className="text-muted-foreground italic text-lg line-clamp-2">
                        "Anderwork Premium is built for those who take their time seriously — with calm and intention."
                    </p>
                </div>

                <div className="bg-card rounded-3xl border-2 border-accent p-8 shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 bg-accent text-accent-foreground px-6 py-2 rounded-bl-2xl font-medium text-sm">
                        Most Popular
                    </div>

                    <div className="space-y-8">
                        <div>
                            <h2 className="text-2xl font-bold flex items-center gap-2">
                                Premium Plan
                                <Sparkles className="w-6 h-6 text-accent fill-accent/20" />
                            </h2>
                            <div className="mt-2 flex items-baseline gap-1">
                                <span className="text-4xl font-extrabold uppercase line-clamp-1">₦1,500</span>
                                <span className="text-muted-foreground">/ month</span>
                            </div>
                        </div>

                        <div className="space-y-4">
                            {features.map((f, i) => (
                                <div key={i} className="flex gap-4">
                                    <div className="shrink-0 w-6 h-6 rounded-full bg-accent/10 flex items-center justify-center text-accent">
                                        <Check className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <h3 className="font-medium">{f.title}</h3>
                                        <p className="text-sm text-muted-foreground">{f.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <button
                            onClick={handleUpgrade}
                            disabled={loading}
                            className="w-full py-5 bg-accent text-accent-foreground rounded-2xl font-bold text-xl hover:opacity-90 transition-opacity shadow-lg"
                        >
                            {loading ? 'Processing...' : 'Upgrade Now'}
                        </button>

                        <p className="text-center text-xs text-muted-foreground">
                            Secure payment powered by Paystack. Cancel anytime.
                        </p>
                    </div>
                </div>

                <div className="mt-12 grid grid-cols-2 gap-6 pb-12">
                    <div className="p-6 bg-card rounded-3xl border border-border flex flex-col gap-3">
                        <ShieldCheck className="w-8 h-8 text-accent" />
                        <h4 className="font-medium">Secure Payment</h4>
                        <p className="text-sm text-muted-foreground">Your data is always encrypted and safe.</p>
                    </div>
                    <div className="p-6 bg-card rounded-3xl border border-border flex flex-col gap-3">
                        <Zap className="w-8 h-8 text-accent" />
                        <h4 className="font-medium">Instant Access</h4>
                        <p className="text-sm text-muted-foreground">Features unlock immediately after payment.</p>
                    </div>
                </div>
            </div>
        </div>
    )
}
