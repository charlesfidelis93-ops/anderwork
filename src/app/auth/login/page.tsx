'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function LoginPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const router = useRouter()

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        })

        if (error) {
            setError(error.message)
        } else {
            router.push('/dashboard')
        }
        setLoading(false)
    }

    const handleSignUp = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        const { error, data } = await supabase.auth.signUp({
            email,
            password,
        })

        if (error) {
            setError(error.message)
        } else {
            // After signup, we go to onboarding
            router.push('/onboarding')
        }
        setLoading(false)
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-background">
            <div className="w-full max-w-md space-y-8">
                <div className="text-center space-y-2">
                    <h1 className="text-4xl font-bold tracking-tight text-foreground">Anderwork</h1>
                    <p className="text-muted-foreground italic">Your day. Your voice. Your rhythm.</p>
                </div>

                <div className="bg-card p-8 rounded-2xl shadow-sm border border-border space-y-6">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1" htmlFor="email">Email</label>
                            <input
                                id="email"
                                type="email"
                                className="w-full p-3 rounded-xl border border-input bg-background focus:ring-2 focus:ring-accent outline-none transition-all"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1" htmlFor="password">Password</label>
                            <input
                                id="password"
                                type="password"
                                className="w-full p-3 rounded-xl border border-input bg-background focus:ring-2 focus:ring-accent outline-none transition-all"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    {error && <p className="text-red-500 text-sm text-center">{error}</p>}

                    <form onSubmit={handleLogin} className="flex flex-col gap-3">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 bg-accent text-accent-foreground rounded-xl font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
                        >
                            {loading ? 'Processing...' : 'Log In'}
                        </button>
                        <button
                            type="button"
                            onClick={handleSignUp}
                            disabled={loading}
                            className="w-full py-3 bg-background border border-accent text-accent rounded-xl font-medium hover:bg-accent/5 transition-colors disabled:opacity-50"
                        >
                            Create Account
                        </button>
                    </form>
                </div>

                <p className="text-center text-xs text-muted-foreground pt-4">
                    By signing up, you agree to organize your day with intention.
                </p>
            </div>
        </div>
    )
}
