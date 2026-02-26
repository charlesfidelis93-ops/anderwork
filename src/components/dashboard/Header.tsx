'use client'

import { motion } from 'framer-motion'

export default function Header({ profile }: { profile: any }) {
    const getTimeGreeting = () => {
        const hour = new Date().getHours()
        if (hour < 12) return "Good morning"
        if (hour < 17) return "Good afternoon"
        return "Good evening"
    }

    const name = profile?.email?.split('@')[0] || 'there'
    const capitalizedName = name.charAt(0).toUpperCase() + name.slice(1)

    return (
        <header className="space-y-2">
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-muted-foreground text-lg font-medium"
            >
                {getTimeGreeting()}, {capitalizedName}.
            </motion.div>
            <motion.h1
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-4xl font-semibold tracking-tight"
            >
                What matters today?
            </motion.h1>
        </header>
    )
}
