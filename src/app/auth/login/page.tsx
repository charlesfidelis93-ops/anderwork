'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Eye, EyeOff } from 'lucide-react'

export default function LoginPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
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

    const handleGoogleLogin = async () => {
        setLoading(true)
        setError(null)
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${window.location.origin}/auth/callback`,
            },
        })
        if (error) setError(error.message)
        setLoading(false)
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 pt-[calc(1.5rem+var(--safe-top))] pb-[calc(1.5rem+var(--safe-bottom))] bg-[#050505] text-[#F4F4F5] relative overflow-hidden no-tap">
            {/* Neural Background Mesh */}
            <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-accent/10 rounded-full blur-[160px] animate-pulse" />
                <div className="absolute bottom-[-10%] left-[-5%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[140px]" />
            </div>

            <div className="relative z-10 w-full max-w-md space-y-12">
                <div className="text-center space-y-4">
                    <h1 className="text-6xl font-black tracking-tighter text-white drop-shadow-2xl">Anderwork</h1>
                    <p className="text-white/40 font-bold uppercase tracking-[0.4em] text-[10px]">Your day. Your voice. Your rhythm.</p>
                </div>

                <div className="bg-white/[0.02] backdrop-blur-3xl p-10 rounded-[3rem] border border-white/5 shadow-2xl space-y-8 relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

                    <button
                        onClick={handleGoogleLogin}
                        disabled={loading}
                        className="w-full py-4 flex items-center justify-center gap-4 bg-[#4285F4] text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:opacity-90 transition-all shadow-[0_10px_40px_-5px_rgba(66,133,244,0.4)] disabled:opacity-50 group/google"
                    >
                        <div className="bg-white p-1.5 rounded-lg flex items-center justify-center shadow-sm group-hover/google:scale-110 transition-transform">
                            <svg className="w-4 h-4" viewBox="0 0 24 24">
                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-1 .67-2.28 1.07-3.71 1.07-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                <path d="M5.84 14.09c-.22-.67-.35-1.39-.35-2.09s.13-1.42.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                            </svg>
                        </div>
                        <span className="relative z-10">Continue with Google</span>
                    </button>

                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t border-white/5"></span>
                        </div>
                        <div className="relative flex justify-center text-[10px] font-black uppercase tracking-widest text-white/20 whitespace-nowrap">
                            <span className="bg-[#0D0D0E] px-4">Neural Entry</span>
                        </div>
                    </div>

                    <div className="space-y-5">
                        <div className="space-y-2">
                            <label className="block text-[10px] font-black uppercase tracking-widest text-white/30 ml-2" htmlFor="email">Email</label>
                            <input
                                id="email"
                                type="email"
                                className="w-full p-4 rounded-2xl border border-white/5 bg-white/[0.03] text-white focus:ring-4 focus:ring-accent/10 focus:border-accent/40 outline-none transition-all placeholder:text-white/10 font-medium shadow-[inset_0_1px_2px_rgba(255,255,255,0.05)] focus:shadow-[0_0_20px_rgba(99,102,241,0.15)]"
                                placeholder="name@neural.path"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="block text-[10px] font-black uppercase tracking-widest text-white/30 ml-2" htmlFor="password">Password</label>
                            <div className="relative group/pass">
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    className="w-full p-4 pr-12 rounded-2xl border border-white/5 bg-white/[0.03] text-white focus:ring-4 focus:ring-accent/10 focus:border-accent/40 outline-none transition-all placeholder:text-white/10 font-medium shadow-[inset_0_1px_2px_rgba(255,255,255,0.05)] focus:shadow-[0_0_20px_rgba(99,102,241,0.15)]"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-white transition-colors p-1"
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                    </div>

                    {error && (
                        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-xs font-bold text-center">
                            {error}
                        </div>
                    )}

                    <div className="flex flex-col gap-4">
                        <button
                            onClick={handleLogin}
                            disabled={loading}
                            className="w-full py-4 bg-accent text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:opacity-90 transition-all shadow-[0_20px_40px_-10px_rgba(99,102,241,0.4)] disabled:opacity-50"
                        >
                            {loading ? 'Processing...' : 'Log In'}
                        </button>
                        <button
                            type="button"
                            onClick={handleSignUp}
                            disabled={loading}
                            className="w-full py-4 bg-white/[0.03] border border-white/10 text-white/60 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-white/5 hover:text-white transition-all disabled:opacity-50 whitespace-nowrap"
                        >
                            Sign Up
                        </button>
                    </div>
                </div>

                <p className="text-center text-[10px] uppercase font-black tracking-widest text-white/20 pt-4">
                    By signing up, you agree to organize your day with intention.
                </p>
            </div>
        </div>
    )
}
