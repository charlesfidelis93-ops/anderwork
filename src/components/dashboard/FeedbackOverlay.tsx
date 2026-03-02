'use client'

import { motion, AnimatePresence } from 'framer-motion'
import Mascot, { MascotMood } from './Mascot'

interface FeedbackOverlayProps {
    isVisible: boolean
    mood: MascotMood
    message: string
}

export default function FeedbackOverlay({ isVisible, mood, message }: FeedbackOverlayProps) {
    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ opacity: 0, y: 50, scale: 0.8 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 50, scale: 0.8 }}
                    className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
                >
                    <Mascot mood={mood} message={message} />
                </motion.div>
            )}
        </AnimatePresence>
    )
}
