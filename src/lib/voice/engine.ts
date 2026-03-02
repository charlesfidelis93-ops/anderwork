import { supabase } from '@/lib/supabase'

type Tone = 'encouraging' | 'calm' | 'direct'

export const speakTask = async (title: string, tone: Tone = 'calm', profile?: any, milestone?: number) => {
    if (typeof window === 'undefined') return

    // Premium Feature: Play custom voice sample ONLY for the 30-minute reminder if enabled
    if (profile?.use_cloned_voice && profile?.voice_sample_path && milestone === 30) {
        try {
            const { data } = supabase.storage
                .from('voice-samples')
                .getPublicUrl(profile.voice_sample_path)

            if (data?.publicUrl) {
                const audio = new Audio(data.publicUrl)
                audio.play()

                // Wait for sample to finish or just play AI voice after a short delay
                // Playing AI voice after 2 seconds for a "duo" effect
                setTimeout(() => {
                    playAIVoice(title, tone)
                }, 2500)
                return
            }
        } catch (err) {
            console.error("Custom voice playback failed:", err)
        }
    }

    playAIVoice(title, tone)
}

const playAIVoice = (title: string, tone: Tone) => {
    const scripts = {
        encouraging: `You’ve got this. It’s time for your task: ${title}.`,
        calm: `Gently now — your task begins: ${title}.`,
        direct: `It’s time for: ${title}.`
    }

    const message = scripts[tone] || scripts.calm
    const utterance = new SpeechSynthesisUtterance(message)

    // Natural-ish voice selection
    const voices = window.speechSynthesis.getVoices()
    const preferredVoice = voices.find(v => v.lang.startsWith('en') && v.name.includes('Google')) || voices[0]

    if (preferredVoice) utterance.voice = preferredVoice

    utterance.pitch = tone === 'encouraging' ? 1.1 : 1.0
    utterance.rate = tone === 'calm' ? 0.9 : 1.0

    window.speechSynthesis.speak(utterance)
}
