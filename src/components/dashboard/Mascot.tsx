'use client'

import { motion } from 'framer-motion'
import { Brain, Zap } from 'lucide-react'

export type MascotMood = 'neutral' | 'happy' | 'sad' | 'thinking'

interface MascotProps {
    mood: MascotMood
    message?: string
}

export default function Mascot({ mood, message }: MascotProps) {
    const variants = {
        neutral: {
            scale: [1, 1.05, 1],
            transition: { repeat: Infinity, duration: 4, ease: "easeInOut" as const }
        },
        happy: {
            scale: [1, 1.2, 1],
            rotate: [0, 5, -5, 0],
            filter: ["drop-shadow(0 0 0px var(--accent))", "drop-shadow(0 0 20px var(--accent))", "drop-shadow(0 0 0px var(--accent))"],
            transition: { repeat: Infinity, duration: 1.5 }
        },
        sad: {
            scale: [1, 0.9, 1],
            opacity: 0.6,
            transition: { duration: 2 }
        },
        thinking: {
            scale: [1, 1.1, 1],
            transition: { repeat: Infinity, duration: 1, ease: "easeInOut" as const }
        }
    }

    return (
        <div className="flex flex-col items-center gap-6">
            {message && (
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative px-8 py-4 bg-card/30 border border-border backdrop-blur-2xl rounded-[1.5rem] shadow-2xl text-center max-w-[280px]"
                >
                    {/* Speech Bubble Tail */}
                    <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-card border-l border-t border-border rotate-45" />
                    <span className="relative z-10 text-foreground/90 text-sm font-medium tracking-tight leading-relaxed">
                        {message}
                    </span>
                </motion.div>
            )}
        </div>
    )
}
