'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { Sparkles, Mic, Calendar, ShieldCheck, ArrowRight } from 'lucide-react'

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
            Organize your day with <span className="text-accent italic">clarity</span>, calmness, and <span className="text-accent italic">intention</span>.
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
          className="max-w-4xl mx-auto mt-24 p-4 md:p-8 bg-card rounded-[2.5rem] border border-border shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-accent to-transparent opacity-30" />
          <div className="flex flex-col md:flex-row gap-8 items-center text-left">
            <div className="flex-1 space-y-6">
              <div className="w-12 h-12 rounded-2xl bg-accent/10 flex items-center justify-center text-accent">
                <Mic className="w-6 h-6" />
              </div>
              <h3 className="text-3xl font-semibold">Your day. Your voice.</h3>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Anderwork speaks to you in the tone you prefer. Whether you need a gentle push or a
                calm reminder, we're here to keep you in rhythm.
              </p>
              <div className="flex gap-4">
                <span className="px-4 py-2 rounded-full border border-border text-sm font-medium">Encouraging</span>
                <span className="px-4 py-2 rounded-full bg-accent/5 border border-accent/20 text-sm font-medium text-accent">Calm</span>
                <span className="px-4 py-2 rounded-full border border-border text-sm font-medium">Direct</span>
              </div>
            </div>
            <div className="flex-1 w-full bg-background rounded-3xl border border-border p-6 shadow-inner space-y-4">
              <div className="h-4 w-1/2 bg-muted rounded-full opacity-30" />
              <div className="h-16 w-full bg-accent/5 rounded-2xl border border-accent/10 flex items-center px-4 gap-4">
                <div className="w-6 h-6 rounded-full border-2 border-accent" />
                <div className="h-4 w-2/3 bg-foreground/10 rounded-full" />
              </div>
              <div className="h-16 w-full bg-muted/20 rounded-2xl border border-border/50 flex items-center px-4 gap-4">
                <div className="w-6 h-6 rounded-full border-2 border-muted-foreground/30" />
                <div className="h-4 w-1/2 bg-foreground/5 rounded-full" />
              </div>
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
              Yesterday's incomplete tasks automatically find their way into today's timeline. No stress, just progress.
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
        <p>© {new Date().getFullYear()} Anderwork. Made with intention in Nigeria.</p>
      </footer>
    </div>
  )
}
