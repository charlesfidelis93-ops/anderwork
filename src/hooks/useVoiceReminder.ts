'use client'

import { useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { speakTask } from '@/lib/voice/engine'

export function useVoiceReminder(user: any, profile: any, tasks: any[]) {
    const lastCheckedRef = useRef<number>(Date.now())

    useEffect(() => {
        const subscription = profile?.subscription_status || 'free'
        const isPaid = ['active', 'starter', 'premium'].includes(subscription)
        const isPremium = ['active', 'premium'].includes(subscription)

        if (!user || !profile || !profile.voice_mode_enabled || !isPaid) return

        const sentReminders = new Set<string>() // Track sent reminders to avoid repeating within a minute

        // Request notification permission if premium
        if (isPremium && Notification.permission === 'default') {
            Notification.requestPermission()
        }

        const notify = (title: string, body: string) => {
            if (isPremium && Notification.permission === 'granted') {
                new Notification(title, {
                    body,
                    icon: '/icons/icon-192x192.png',
                    badge: '/icons/icon-192x192.png'
                })
            }
        }

        const interval = setInterval(async () => {
            const now = new Date().getTime()

            // Check all tasks for today
            for (const task of tasks) {
                if (task.is_completed) continue

                const taskTime = new Date(task.scheduled_time).getTime()
                const diffMinutes = Math.floor((taskTime - now) / (1000 * 60))

                // Multi-stage early reminders (Premium Only)
                const stages = [30, 20, 10, 5]
                if (isPremium && stages.includes(diffMinutes)) {
                    const key = `${task.id}-${diffMinutes}`
                    if (!sentReminders.has(key)) {
                        const message = `${diffMinutes} minutes remaining for your task: ${task.title}`
                        speakTask(message, profile.tone_preference, profile, diffMinutes)
                        notify('Task Approaching', message)
                        sentReminders.add(key)
                    }
                }

                // Exact time reminder (Starter & Premium)
                if (now >= taskTime && !task.reminder_sent) {
                    const message = `It is time for: ${task.title}. Step into your flow.`
                    // Starter always gets 'calm' tone
                    const tone = isPremium ? profile.tone_preference : 'calm'
                    speakTask(message, tone, profile, 0)
                    notify('Task Start', message)

                    await supabase
                        .from('tasks')
                        .update({ reminder_sent: true })
                        .eq('id', task.id)
                }
            }
        }, 15000) // 15s check for higher precision

        return () => clearInterval(interval)
    }, [user?.id, profile?.voice_mode_enabled, profile?.subscription_status, tasks, profile?.tone_preference])
}
