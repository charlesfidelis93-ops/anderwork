type Tone = 'encouraging' | 'calm' | 'direct'

export const speakTask = (title: string, tone: Tone = 'calm') => {
    if (typeof window === 'undefined') return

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
