'use client'

import React, { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { AntiqueBeatsSynth, DRUM_MAP } from '@/lib/audio/synth'
import DrumPad from '@/components/DrumPad'
import Visualizer from '@/components/Visualizer'
import { useSupabase } from '@/components/SupabaseProvider'
import { Volume2, VolumeX, Radio, Square, Play, Trash2, Save, Sparkles, Loader2 } from 'lucide-react'

export default function DrumKit() {
  const { supabase, user } = useSupabase()
  const router = useRouter()

  // Synth Reference
  const synthRef = useRef<AntiqueBeatsSynth | null>(null)
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null)

  // Audio settings states
  const [volume, setVolume] = useState(0.8)
  const [isMuted, setIsMuted] = useState(false)
  const [synthInitialized, setSynthInitialized] = useState(false)

  // Active visual pads tracking
  const [activeKeys, setActiveKeys] = useState<Record<string, boolean>>({})

  // Recording Studio states
  const [recordingState, setRecordingState] = useState<'idle' | 'recording' | 'playing'>('idle')
  const [recordedEvents, setRecordedEvents] = useState<{ key: string; time: number }[]>([])
  const recordingStartTime = useRef<number>(0)
  const playbackTimeouts = useRef<NodeJS.Timeout[]>([])

  // Modal / Saving states
  const [isSaveOpen, setIsSaveOpen] = useState(false)
  const [recordingName, setRecordingName] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle')

  // Initialize Synth
  useEffect(() => {
    const synth = new AntiqueBeatsSynth()
    synth.setVolume(volume)
    synth.setMute(isMuted)
    synthRef.current = synth
    
    return () => {
      // Clear timeouts on unmount
      playbackTimeouts.current.forEach((t) => clearTimeout(t))
    }
  }, [])

  // Propagate volume changes
  useEffect(() => {
    if (synthRef.current) {
      synthRef.current.setVolume(volume)
    }
  }, [volume])

  // Propagate mute changes
  useEffect(() => {
    if (synthRef.current) {
      synthRef.current.setMute(isMuted)
    }
  }, [isMuted])

  // Event handler for triggering a key
  const triggerKey = (key: string) => {
    const upperKey = key.toUpperCase()
    if (!DRUM_MAP[upperKey]) return

    // Lazy init context on first user hit
    if (synthRef.current) {
      synthRef.current.trigger(upperKey)
      if (!synthInitialized) {
        setSynthInitialized(true)
        setAnalyser(synthRef.current.getAnalyser())
      }
    }

    // Trigger visual pad glow
    setActiveKeys((prev) => ({ ...prev, [upperKey]: true }))
    setTimeout(() => {
      setActiveKeys((prev) => ({ ...prev, [upperKey]: false }))
    }, 120)

    // Capture event if recording
    if (recordingState === 'recording') {
      const offset = performance.now() - recordingStartTime.current
      setRecordedEvents((prev) => [...prev, { key: upperKey, time: offset }])
    }
  }

  // Handle Keyboard Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if typing in fields
      const target = e.target as HTMLElement
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return
      }

      if (e.repeat) return // Prevent spam on hold
      
      const key = e.key.toUpperCase()
      if (DRUM_MAP[key]) {
        e.preventDefault()
        triggerKey(key)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [recordingState, synthInitialized])

  // --- RECORDING METHODS ---

  const startRecording = () => {
    // Clear timeouts just in case
    playbackTimeouts.current.forEach((t) => clearTimeout(t))
    
    setRecordedEvents([])
    recordingStartTime.current = performance.now()
    setRecordingState('recording')
  }

  const stopRecording = () => {
    setRecordingState('idle')
  }

  const playRecording = () => {
    if (recordedEvents.length === 0) return
    setRecordingState('playing')

    // Playback loop
    recordedEvents.forEach((evt) => {
      const timeout = setTimeout(() => {
        if (synthRef.current) {
          synthRef.current.trigger(evt.key)
          // Set visual trigger
          setActiveKeys((prev) => ({ ...prev, [evt.key]: true }))
          setTimeout(() => {
            setActiveKeys((prev) => ({ ...prev, [evt.key]: false }))
          }, 120)
        }
      }, evt.time)
      
      playbackTimeouts.current.push(timeout)
    })

    // Reset state to idle after last event
    const duration = Math.max(...recordedEvents.map((e) => e.time))
    const finishTimeout = setTimeout(() => {
      setRecordingState('idle')
    }, duration + 500)
    
    playbackTimeouts.current.push(finishTimeout)
  }

  const stopPlayback = () => {
    playbackTimeouts.current.forEach((t) => clearTimeout(t))
    playbackTimeouts.current = []
    // Clear all visuals
    setActiveKeys({})
    setRecordingState('idle')
  }

  const clearRecording = () => {
    stopPlayback()
    setRecordedEvents([])
  }

  const handleSaveRecording = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    if (!recordingName.trim() || recordedEvents.length === 0) return

    setIsSaving(true)
    setSaveStatus('idle')

    try {
      const maxTime = Math.max(...recordedEvents.map((e) => e.time))
      const durationSeconds = Number((maxTime / 1000).toFixed(2))

      const { error } = await supabase.from('recordings').insert({
        user_id: user.id,
        recording_name: recordingName,
        recording_data: recordedEvents,
        duration: durationSeconds,
      })

      if (error) throw error

      setSaveStatus('success')
      setRecordedEvents([])
      setRecordingName('')
      setTimeout(() => {
        setIsSaveOpen(false)
        setSaveStatus('idle')
      }, 1500)
    } catch (err) {
      console.error('Error saving recording:', err)
      setSaveStatus('error')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      {/* Ornate Deck Frame */}
      <div className="polished-wood p-6 sm:p-8 rounded-lg relative">
        {/* Frame filigrees */}
        <div className="absolute top-2 left-2 text-antique-gold font-serif text-xs opacity-60">MODEL AB-1926</div>
        <div className="absolute top-2 right-2 text-antique-gold font-serif text-xs opacity-60">GUILD CRAFTED</div>

        {/* Top Control Panel */}
        <div className="flex flex-col lg:flex-row justify-between items-center gap-6 border-b border-antique-gold/25 pb-6 mb-8">
          
          {/* Master Volume Console */}
          <div className="flex items-center space-x-4 bg-antique-black/50 px-4 py-2 border border-antique-gold/15 rounded-sm">
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="text-antique-gold hover:text-antique-gold-light transition duration-200"
            >
              {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </button>
            <div className="flex flex-col">
              <span className="text-[9px] tracking-widest text-antique-gold/60 font-serif">MASTER GAIN</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  setVolume(parseFloat(e.target.value))
                  if (isMuted) setIsMuted(false)
                }}
                className="w-32 accent-antique-gold bg-antique-black border border-antique-gold/20 h-1.5 rounded-lg appearance-none cursor-pointer"
              />
            </div>
            <span className="font-serif text-xs text-antique-gold min-w-[30px] text-right">
              {isMuted ? 'MUTE' : `${Math.round(volume * 100)}%`}
            </span>
          </div>

          {/* Oscilloscope Visualizer */}
          <div className="w-full lg:max-w-md">
            <Visualizer analyser={analyser} />
          </div>

          {/* Recording Studio Console */}
          <div className="flex flex-wrap gap-3 bg-antique-black/60 px-5 py-3 border border-antique-gold/20 shadow-md items-center">
            <span className="text-[10px] tracking-wider font-serif text-antique-gold block mr-2 border-r border-antique-gold/20 pr-4">
              STUDIO DECK
            </span>
            
            {recordingState === 'recording' ? (
              <button
                onClick={stopRecording}
                className="flex items-center space-x-1.5 bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-sm text-xs font-serif tracking-widest transition duration-200 animate-pulse"
              >
                <Square className="h-3.5 w-3.5 fill-white" />
                <span>STOP REC ({recordedEvents.length})</span>
              </button>
            ) : (
              <button
                disabled={recordingState === 'playing'}
                onClick={startRecording}
                className="flex items-center space-x-1.5 bg-antique-black hover:bg-antique-gold hover:text-antique-black border border-antique-gold/40 text-antique-gold px-3 py-1.5 rounded-sm text-xs font-serif tracking-widest transition duration-200 disabled:opacity-30"
              >
                <Radio className="h-3.5 w-3.5" />
                <span>RECORD</span>
              </button>
            )}

            {recordingState === 'playing' ? (
              <button
                onClick={stopPlayback}
                className="flex items-center space-x-1.5 bg-antique-gold text-antique-black px-3 py-1.5 rounded-sm text-xs font-serif tracking-widest transition duration-200"
              >
                <Square className="h-3.5 w-3.5 fill-antique-black" />
                <span>STOP PLAY</span>
              </button>
            ) : (
              <button
                disabled={recordedEvents.length === 0 || recordingState === 'recording'}
                onClick={playRecording}
                className="flex items-center space-x-1.5 border border-antique-gold/40 text-antique-gold hover:bg-antique-gold/15 px-3 py-1.5 rounded-sm text-xs font-serif tracking-widest transition duration-200 disabled:opacity-30 disabled:hover:bg-transparent"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>REPLAY</span>
              </button>
            )}

            <button
              disabled={recordedEvents.length === 0 || recordingState !== 'idle'}
              onClick={clearRecording}
              className="p-1.5 border border-antique-gold/20 text-antique-gold/60 hover:text-red-500 hover:border-red-500/40 rounded-sm transition duration-200 disabled:opacity-30"
              title="Clear recording memory"
            >
              <Trash2 className="h-4 w-4" />
            </button>

            {recordedEvents.length > 0 && recordingState === 'idle' && (
              <button
                onClick={() => {
                  if (user) {
                    setIsSaveOpen(true)
                  } else {
                    alert('Please Sign In to save your beats to the cloud.')
                    router.push('/login')
                  }
                }}
                className="flex items-center space-x-1.5 bg-gradient-to-r from-antique-gold-dark to-antique-gold text-antique-black px-4 py-1.5 rounded-sm text-xs font-serif tracking-widest transition duration-200 shadow-md font-medium"
              >
                <Save className="h-3.5 w-3.5" />
                <span>SAVE</span>
              </button>
            )}
          </div>
        </div>

        {/* Informative Instructions */}
        {!synthInitialized && (
          <div className="text-center mb-8 p-3 bg-antique-gold/5 border border-antique-gold/15 max-w-xl mx-auto rounded-sm">
            <p className="text-xs font-serif tracking-wider text-antique-gold flex justify-center items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 animate-spin" />
              Press any key A-Z or click a drum pad to engage the acoustic resonator cylinders.
            </p>
          </div>
        )}

        {/* 26-Key Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
          {Object.entries(DRUM_MAP).map(([k, item]) => (
            <DrumPad
              key={k}
              letter={k}
              name={item.name}
              category={item.category}
              isActive={!!activeKeys[k]}
              onClick={() => triggerKey(k)}
            />
          ))}
        </div>
      </div>

      {/* Save Modal */}
      {isSaveOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4">
          <div className="relative w-full max-w-md bg-antique-black border border-antique-gold p-6 shadow-[0_0_50px_rgba(212,175,55,0.25)] rounded-sm">
            <div className="ornate-corner ornate-corner-tl" />
            <div className="ornate-corner ornate-corner-tr" />
            <div className="ornate-corner ornate-corner-bl" />
            <div className="ornate-corner ornate-corner-br" />

            <h3 className="font-serif text-lg text-antique-gold tracking-widest text-center mb-4">
              ARCHIVE RECORDING
            </h3>

            {saveStatus === 'success' ? (
              <div className="text-center py-6 space-y-2">
                <span className="inline-block text-emerald-500 font-serif text-sm tracking-widest">
                  BEAT ARCHIVED SUCCESSFULLY!
                </span>
                <p className="text-xs text-ivory/60">Your masterpiece has been securely saved in the archives.</p>
              </div>
            ) : saveStatus === 'error' ? (
              <div className="text-center py-6 space-y-2">
                <span className="inline-block text-red-500 font-serif text-sm tracking-widest">
                  ARCHIVING FAILED
                </span>
                <p className="text-xs text-ivory/60">An error occurred while saving. Please try again.</p>
                <button
                  onClick={() => setSaveStatus('idle')}
                  className="mt-4 border border-antique-gold/40 text-antique-gold px-4 py-2 text-xs font-serif"
                >
                  TRY AGAIN
                </button>
              </div>
            ) : (
              <form onSubmit={handleSaveRecording} className="space-y-4">
                <div>
                  <label className="block font-serif text-xs text-antique-gold/80 tracking-wider mb-1">
                    BEAT NAME
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Victorian Waltz, Clockwork Groove"
                    value={recordingName}
                    onChange={(e) => setRecordingName(e.target.value)}
                    className="w-full bg-antique-black border border-antique-gold/30 px-3 py-2 text-sm text-ivory placeholder:text-ivory/30 focus:border-antique-gold focus:outline-none rounded-sm"
                  />
                </div>

                <div className="text-xs text-ivory/60 leading-relaxed font-sans space-y-1">
                  <p>• Total notes recorded: {recordedEvents.length}</p>
                  <p>
                    • Est. duration:{' '}
                    {(Math.max(...recordedEvents.map((e) => e.time)) / 1000).toFixed(2)}s
                  </p>
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setIsSaveOpen(false)
                      setRecordingName('')
                    }}
                    className="border border-antique-gold/30 px-4 py-2 text-xs font-serif text-antique-gold/70 hover:text-antique-gold transition duration-200"
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving || !recordingName.trim()}
                    className="bg-gradient-to-r from-antique-gold-dark to-antique-gold text-antique-black px-6 py-2 text-xs font-serif font-bold tracking-widest hover:brightness-110 transition duration-200 flex items-center space-x-1.5 disabled:opacity-50"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>SAVING...</span>
                      </>
                    ) : (
                      <span>SAVE TO ARCHIVE</span>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
