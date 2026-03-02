'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mic, Square, Play, Trash2, CheckCircle2, Wand2, Info } from 'lucide-react'
import { supabase } from '@/lib/supabase'

export default function VoiceLab({ profile, onRefresh }: { profile: any, onRefresh: () => void }) {
    const [isRecording, setIsRecording] = useState(false)
    const [audioUrl, setAudioUrl] = useState<string | null>(null)
    const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
    const [uploading, setUploading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const mediaRecorder = useRef<MediaRecorder | null>(null)
    const audioChunks = useRef<Blob[]>([])

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
            mediaRecorder.current = new MediaRecorder(stream)
            audioChunks.current = []

            mediaRecorder.current.ondataavailable = (event) => {
                audioChunks.current.push(event.data)
            }

            mediaRecorder.current.onstop = () => {
                const blob = new Blob(audioChunks.current, { type: 'audio/wav' })
                setAudioBlob(blob)
                setAudioUrl(URL.createObjectURL(blob))
            }

            mediaRecorder.current.start()
            setIsRecording(true)
            setError(null)
        } catch (err) {
            setError("Microphone access denied. Please enable it to record your voice.")
        }
    }

    const stopRecording = () => {
        if (mediaRecorder.current && isRecording) {
            mediaRecorder.current.stop()
            setIsRecording(false)
            mediaRecorder.current.stream.getTracks().forEach(track => track.stop())
        }
    }

    const handleUpload = async () => {
        if (!audioBlob || !profile) return

        // Loophole Fix: Limit file size to 5MB
        const MAX_SIZE = 5 * 1024 * 1024 // 5MB
        if (audioBlob.size > MAX_SIZE) {
            setError("Voice sample is too large. Please record a shorter clip (max 5MB).")
            return
        }

        setUploading(true)
        setError(null)

        try {
            const fileName = `${profile.id}/sample-${Date.now()}.wav`

            // Upload to Supabase Storage (bucket: voice-samples)
            const { data, error: uploadError } = await supabase.storage
                .from('voice-samples')
                .upload(fileName, audioBlob, { upsert: true })

            if (uploadError) throw uploadError

            // Update user profile
            const { error: updateError } = await supabase
                .from('users')
                .update({
                    voice_sample_path: fileName,
                    use_cloned_voice: true
                })
                .eq('id', profile.id)

            if (updateError) throw updateError

            onRefresh()
            setAudioUrl(null)
            setAudioBlob(null)
        } catch (err: any) {
            setError(err.message || "Failed to upload voice sample.")
        } finally {
            setUploading(false)
        }
    }

    const isPremium = ['active', 'premium'].includes(profile?.subscription_status)

    if (!isPremium) return (
        <div className="p-8 bg-card/40 backdrop-blur-3xl rounded-[2.5rem] border border-border space-y-6 text-center shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-accent/10 blur-[60px] rounded-full" />
            <div className="p-4 bg-accent/10 w-fit mx-auto rounded-full ring-1 ring-accent/20">
                <Wand2 className="w-8 h-8 text-accent" />
            </div>
            <div className="space-y-2">
                <h3 className="text-xl font-bold text-foreground/90">Voice Cloning Lab</h3>
                <p className="text-muted-foreground text-sm max-w-xs mx-auto">
                    Clone your voice for the ultimate personalized flow. This feature is reserved for our Premium members.
                </p>
            </div>
            <a
                href="/upgrade"
                className="inline-flex items-center justify-center px-6 py-4 bg-accent text-accent-foreground rounded-[1.5rem] font-black text-[10px] uppercase tracking-[0.15em] shadow-xl hover:scale-[1.03] active:scale-[0.98] transition-all whitespace-nowrap group-hover:bg-accent/90"
            >
                Unlock Premium
                <Wand2 className="w-3.5 h-3.5 ml-2.5 opacity-70 group-hover:translate-x-0.5 transition-transform" />
            </a>
        </div>
    )

    return (
        <section className="p-8 bg-card/40 backdrop-blur-3xl rounded-[2.5rem] border border-border space-y-8 shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

            <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-accent/10 flex items-center justify-center text-accent border border-accent/20">
                        <Mic className="w-5 h-5 shadow-[0_0_10px_rgba(99,102,241,0.3)]" />
                    </div>
                    <div className="space-y-0.5">
                        <h3 className="font-bold text-sm text-foreground/90">Voice Lab</h3>
                        <p className="text-[10px] uppercase tracking-widest text-accent/60 font-black">Beta Feature</p>
                    </div>
                </div>
                {profile.voice_sample_path && (
                    <div className="flex flex-nowrap items-center gap-2 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full shrink-0">
                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                        <span className="text-[10px] font-black text-green-500 tracking-wider whitespace-nowrap">SAMPLE ACTIVE</span>
                    </div>
                )}
            </div>

            <div className="space-y-6 relative z-10">
                {!audioUrl ? (
                    <div className="space-y-4">
                        <div className="p-5 bg-background/50 rounded-2xl border border-border/50 text-center space-y-3">
                            <p className="text-xs text-muted-foreground font-medium italic">
                                "Ready to flow. I am focused, I am calm, and my time is my own. Let's begin today's mission together."
                            </p>
                            <div className="flex items-center justify-center gap-1 text-[9px] text-accent/60 font-black uppercase tracking-widest">
                                <Info className="w-3 h-3" /> Read this script naturally
                            </div>
                        </div>

                        <div className="flex flex-col items-center gap-4">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={isRecording ? stopRecording : startRecording}
                                className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${isRecording
                                    ? 'bg-red-500 shadow-[0_0_30px_rgba(239,68,68,0.4)] animate-pulse'
                                    : 'bg-accent shadow-[0_0_30px_rgba(99,102,241,0.4)]'
                                    }`}
                            >
                                {isRecording ? <Square className="fill-white text-white w-6 h-6" /> : <Mic className="text-white w-8 h-8" />}
                            </motion.button>
                            <span className={`text-[10px] font-black uppercase tracking-widest ${isRecording ? 'text-red-400' : 'text-accent/60'}`}>
                                {isRecording ? 'Recording Sample...' : 'Tap to Record'}
                            </span>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div className="flex items-center justify-center gap-4">
                            <audio src={audioUrl} controls className="w-full h-10 rounded-full bg-background" />
                            <button
                                onClick={() => setAudioUrl(null)}
                                className="p-3 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-xl transition-colors shrink-0"
                            >
                                <Trash2 className="w-5 h-5" />
                            </button>
                        </div>

                        <button
                            onClick={handleUpload}
                            disabled={uploading}
                            className="w-full flex items-center justify-center gap-3 px-8 py-4 bg-accent text-accent-foreground rounded-2xl font-black text-sm uppercase tracking-widest shadow-2xl hover:opacity-90 transition-all disabled:opacity-50"
                        >
                            {uploading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>
                                    <CheckCircle2 className="w-5 h-5" />
                                    Save My Voice Sample
                                </>
                            )}
                        </button>
                    </div>
                )}

                {error && (
                    <p className="text-xs text-red-400 font-medium text-center">{error}</p>
                )}

                <div className="pt-2 border-t border-border flex items-center gap-3">
                    <Wand2 className="w-4 h-4 text-accent/40" />
                    <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">
                        Aander uses your sample to generate neural voice profiles. Higher quality recordings result in better flow.
                    </p>
                </div>
            </div>
        </section>
    )
}
