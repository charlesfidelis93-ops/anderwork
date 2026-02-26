'use client'

import { useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { speakTask } from '@/lib/voice/engine'

export function useVoiceReminder(user: any, profile: any, tasks: any[]) {
    const lastCheckedRef = useRef<number>(Date.now())

    useEffect(() => {
        if (!user || !profile || !profile.voice_mode_enabled) return

        const interval = setInterval(() => {
            const now = new Date()
            const nowMinutes = now.getHours() * 60 + now.getMinutes()

            tasks.forEach(async (task) => {
                if (task.is_completed || task.reminder_sent) return

                const taskDate = new Date(task.scheduled_time)
                const taskMinutes = taskDate.getHours() * 60 + taskDate.getMinutes()

                // If current time is past or at scheduled time
                if (nowMinutes >= taskMinutes) {
                    // Trigger voice
                    speakTask(task.title, profile.tone_preference)

                    // Mark as sent in DB
                    await supabase
                        .from('tasks')
                        .update({ reminder_sent: true })
                        .eq('id', task.id)
                }
            })
        }, 30000) // Check every 30 seconds

        return () => clearInterval(interval)
    }, [user, profile, tasks])
}
