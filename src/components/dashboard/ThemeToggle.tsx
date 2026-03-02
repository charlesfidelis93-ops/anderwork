'use client'

import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

export default function ThemeToggle() {
    const { theme, toggleTheme } = useTheme()
    const [mounted, setMounted] = useState(false)

    // Avoid hydration mismatch
    useEffect(() => {
        setMounted(true)
    }, [])

    if (!mounted) return null

    return (
        <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleTheme}
            className="p-2.5 rounded-2xl bg-card/60 border border-border hover:border-accent/40 hover:bg-card transition-all duration-300 shadow-xl backdrop-blur-xl group"
            aria-label="Toggle theme"
        >
            <div className="relative w-5 h-5 flex items-center justify-center">
                {theme === 'dark' ? (
                    <Sun className="w-5 h-5 text-accent drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]" />
                ) : (
                    <Moon className="w-5 h-5 text-accent" />
                )}
            </div>
        </motion.button>
    )
}
