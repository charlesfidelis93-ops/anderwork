'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { CheckCircle2, Timer, Sparkles, Mic, Calendar, ShieldCheck, ArrowRight } from 'lucide-react'
import Mascot from '@/components/dashboard/Mascot'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-6 py-8 max-w-6xl mx-auto">
        <div className="text-2xl font-bold tracking-tight">Anderwork</div>
        <div className="flex items-center gap-8">
          <Link href="/auth/login" className="text-sm font-medium hover:text-accent transition-colors">
            Log In
          </Link>
          <Link
            href="/auth/login"
            className="px-5 py-2.5 bg-accent text-accent-foreground rounded-full text-sm font-medium shadow-sm hover:opacity-90 transition-opacity"
          >
            Start Free
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-6xl mx-auto px-6 pt-20 pb-32 text-center space-y-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight max-w-4xl mx-auto leading-tight">
            Organize your day with <span className="text-accent italic">clarity</span>, calmness, and <span className="text-accent italic">focus</span>.
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto font-light">
            A personalised, voice-powered task manager designed for Nigerian students, creators, and professionals.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link
            href="/auth/login"
            className="w-full sm:w-auto px-8 py-4 bg-accent text-accent-foreground rounded-full text-lg font-semibold shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
          >
            Get Started <ArrowRight className="w-5 h-5" />
          </Link>
          <p className="text-sm text-muted-foreground italic">Join 1,000+ Nigerian professionals.</p>
        </motion.div>

        {/* Feature Preview (Static Mock) */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="max-w-5xl mx-auto mt-24 p-8 md:p-12 bg-white/[0.01] rounded-[3rem] border border-white/5 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-accent to-transparent opacity-30" />
          <div className="flex flex-col md:flex-row gap-16 items-center">
            <div className="flex-1 space-y-8 text-left">
              <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center text-accent border border-accent/20">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-4xl font-black text-white leading-tight">Your day. Your way.</h3>
              <p className="text-xl text-white/40 leading-relaxed font-medium">
                Anderwork helps you stay on track with reminders that fit your style. Whether you need a gentle push or a direct prompt, we've got you covered.
              </p>

              <div className="flex flex-col items-start gap-4 pt-4 border-t border-white/5">
                <p className="text-xs font-black uppercase tracking-[0.2em] text-accent">Pulse of Excellence</p>
                <blockquote className="text-2xl font-bold text-white italic leading-tight">
                  “Your flow is our mission.”
                </blockquote>
              </div>
            </div>

            <div className="flex-1 w-full relative">
              {/* Product Shot */}
              <div className="relative z-10 space-y-6">
                <div className="bg-white/[0.03] backdrop-blur-3xl rounded-[2.5rem] border border-white/10 p-8 shadow-2xl relative overflow-hidden group/card">
                  <div className="flex flex-nowrap items-center justify-between gap-4 mb-6 overflow-x-auto no-scrollbar">
                    <div className="flex flex-nowrap items-center gap-2 px-3 py-1 bg-accent/20 rounded-full border border-accent/30 shrink-0">
                      <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                      <span className="text-[10px] uppercase font-black tracking-widest text-white/90 whitespace-nowrap">In Focus Mode</span>
                    </div>
                    <div className="flex flex-nowrap items-center gap-1.5 text-[10px] font-mono font-bold text-accent bg-accent/5 px-2 py-1 rounded-lg shrink-0">
                      <Timer className="w-4 h-4" />
                      <span className="whitespace-nowrap">1h 24m 10s</span>
                    </div>
                  </div>
                  <h4 className="text-2xl font-black text-white leading-tight mb-6">Finalize Branding Strategy</h4>
                  <div className="flex items-center justify-between pt-6 border-t border-white/5">
                    <div className="flex flex-nowrap items-center gap-3 shrink-0">
                      <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-accent">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-bold text-white/40 uppercase tracking-widest whitespace-nowrap">Complete Task</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-center -mt-12 scale-110">
                  <Mascot mood="happy" />
                </div>
              </div>
              {/* Glow */}
              <div className="absolute inset-0 bg-accent/10 blur-[120px] rounded-full" />
            </div>
          </div>
        </motion.div>
      </main>

      {/* Features Grid */}
      <section className="bg-card/50 border-t border-border py-32 px-6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-12">
          <div className="space-y-4">
            <Calendar className="w-10 h-10 text-accent" />
            <h4 className="text-xl font-bold">Smart Rollover</h4>
            <p className="text-muted-foreground leading-relaxed">
              Yesterday's incomplete tasks automatically find their way into today's schedule. No stress, just progress.
            </p>
          </div>
          <div className="space-y-4">
            <ShieldCheck className="w-10 h-10 text-accent" />
            <h4 className="text-xl font-bold">Privacy First</h4>
            <p className="text-muted-foreground leading-relaxed">
              Your focus is sacred. We never sell your data. Secure hosting in Nigeria's favourite cloud environment.
            </p>
          </div>
          <div className="space-y-4">
            <Sparkles className="w-10 h-10 text-accent" />
            <h4 className="text-xl font-bold">Premium Rhythm</h4>
            <p className="text-muted-foreground leading-relaxed">
              For just ₦1,500/month, unlock unlimited tasks, voice reminders, and background alerts.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto px-6 py-12 text-center text-sm text-muted-foreground">
        <p>© {new Date().getFullYear()} Anderwork. Made with care in Nigeria.</p>
      </footer>
    </div>
  )
}
