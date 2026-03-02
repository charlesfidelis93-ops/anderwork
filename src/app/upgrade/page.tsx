'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Check, ShieldCheck, Zap, Sparkles, ArrowLeft } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Script from 'next/script'

declare global {
    interface Window {
        PaystackPop: any;
    }
}

export default function UpgradePage() {
    const [loading, setLoading] = useState<string | null>(null)
    const [user, setUser] = useState<any>(null)
    const router = useRouter()

    useEffect(() => {
        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            setUser(user)
        }
        getUser()
    }, [])

    const handlePaystackPayment = (planName: string, amount: number) => {
        if (!user) {
            router.push('/auth/login')
            return
        }

        setLoading(planName)

        const handler = window.PaystackPop.setup({
            key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY,
            email: user.email,
            amount: amount * 100, // Kobo
            currency: 'NGN',
            metadata: {
                user_id: user.id,
                plan: planName.toLowerCase()
            },
            callback: async (response: any) => {
                console.log('Payment successful', response)

                // We show an immediate success UI, but the webhook handles the DB record
                alert(`Transaction successful! Reference: ${response.reference}. Your features are being unlocked...`)

                // Redirect to dashboard where the user will see their new status once verified
                setTimeout(() => {
                    router.push('/dashboard')
                    setLoading(null)
                }, 2000)
            },
            onClose: () => {
                setLoading(null)
            }
        })

        handler.openIframe()
    }

    const tiers = [
        {
            name: "Starter",
            price: 1500,
            description: "Essential focus for the intentional few.",
            features: [
                "Up to 10 active tasks",
                "Daily focus sessions",
                "Calm tone scripts",
                "Standard support"
            ],
            cta: "Choose Starter",
            popular: false
        },
        {
            name: "Premium",
            price: 3000,
            description: "The ultimate rhythm for maximum clarity.",
            features: [
                "Everything in Starter",
                "Unlimited Tasks",
                "Voice Reminders",
                "Voice Cloning Lab",
                "Task Rollover",
                "Background Alerts",
                "Productivity Summary"
            ],
            cta: "Go Premium",
            popular: true
        }
    ]

    return (
        <div className="min-h-screen bg-background p-6 pt-[calc(1.5rem+var(--safe-top))] pb-[calc(1.5rem+var(--safe-bottom))] flex flex-col items-center no-tap">
            <Script src="https://js.paystack.co/v1/inline.js" strategy="lazyOnload" />

            <div className="w-full max-w-4xl">
                <button onClick={() => router.back()} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8">
                    <ArrowLeft className="w-5 h-5" />
                    Back
                </button>

                <div className="text-center space-y-4 mb-16">
                    <h1 className="text-5xl font-bold tracking-tight">Choose your rhythm.</h1>
                    <p className="text-muted-foreground italic text-lg max-w-xl mx-auto">
                        "Invest in your attention. Anderwork is designed to help you live with intentionality."
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-8 mb-16">
                    {tiers.map((tier) => (
                        <div
                            key={tier.name}
                            className={`bg-card rounded-3xl border-2 p-8 shadow-xl relative overflow-hidden flex flex-col ${tier.popular ? 'border-accent ring-4 ring-accent/5' : 'border-border'
                                }`}
                        >
                            {tier.popular && (
                                <div className="absolute top-0 right-0 bg-accent text-accent-foreground px-6 py-2 rounded-bl-2xl font-medium text-sm">
                                    Best Value
                                </div>
                            )}

                            <div className="space-y-8 flex-1">
                                <div>
                                    <h2 className="text-2xl font-bold flex flex-nowrap items-center gap-2 whitespace-nowrap">
                                        {tier.name}
                                        {tier.popular && <Sparkles className="w-6 h-6 text-accent fill-accent/20 shrink-0" />}
                                    </h2>
                                    <p className="text-sm text-muted-foreground mt-1">{tier.description}</p>
                                    <div className="mt-4 flex flex-nowrap items-baseline gap-1 overflow-x-auto no-scrollbar">
                                        <span className="text-4xl font-extrabold whitespace-nowrap">₦{tier.price.toLocaleString()}</span>
                                        <span className="text-muted-foreground whitespace-nowrap">/ month</span>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    {tier.features.map((feature, i) => (
                                        <div key={i} className="flex flex-nowrap gap-4 items-center">
                                            <div className="shrink-0 w-6 h-6 rounded-full bg-accent/10 flex items-center justify-center text-accent">
                                                <Check className="w-4 h-4" />
                                            </div>
                                            <span className="text-sm whitespace-nowrap">{feature}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <button
                                onClick={() => handlePaystackPayment(tier.name, tier.price)}
                                disabled={!!loading}
                                className={`mt-8 w-full py-4 rounded-2xl font-bold text-lg transition-all shadow-lg ${tier.popular
                                    ? 'bg-accent text-accent-foreground hover:opacity-90'
                                    : 'bg-background border border-accent text-accent hover:bg-accent/5'
                                    }`}
                            >
                                {loading === tier.name ? 'Launching...' : tier.cta}
                            </button>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-6 pb-12">
                    <div className="p-6 bg-card rounded-3xl border border-border flex flex-col gap-3">
                        <ShieldCheck className="w-8 h-8 text-accent" />
                        <h4 className="font-medium text-sm">Secure Payment</h4>
                        <p className="text-xs text-muted-foreground">Encryption by Paystack.</p>
                    </div>
                    <div className="p-6 bg-card rounded-3xl border border-border flex flex-col gap-3">
                        <Zap className="w-8 h-8 text-accent" />
                        <h4 className="font-medium text-sm">Instant Access</h4>
                        <p className="text-xs text-muted-foreground">Start focusing immediately.</p>
                    </div>
                    <div className="hidden md:flex p-6 bg-card rounded-3xl border border-border flex-col gap-3">
                        <Sparkles className="w-8 h-8 text-accent" />
                        <h4 className="font-medium text-sm">Premium Calm</h4>
                        <p className="text-xs text-muted-foreground">No distractions, just rhythm.</p>
                    </div>
                </div>
            </div>
        </div>
    )
}
