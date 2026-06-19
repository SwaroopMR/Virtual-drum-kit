'use client'

import React, { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useSupabase } from '@/components/SupabaseProvider'
import { AntiqueBeatsSynth } from '@/lib/audio/synth'
import Visualizer from '@/components/Visualizer'
import {
  Disc,
  Clock,
  Trash2,
  Edit3,
  Play,
  Square,
  Trophy,
  Loader2,
  Calendar,
  Save,
  ChevronRight,
  Music,
} from 'lucide-react'

interface Recording {
  id: string
  user_id: string
  recording_name: string
  recording_data: { key: string; time: number }[]
  duration: number
  created_at: string
}

interface LeaderboardEntry {
  score: number
  updated_at: string
}

export default function DashboardPage() {
  const { supabase, user, loading: authLoading } = useSupabase()
  const router = useRouter()

  // Synth Reference
  const synthRef = useRef<AntiqueBeatsSynth | null>(null)
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null)

  // Data states
  const [recordings, setRecordings] = useState<Recording[]>([])
  const [leaderboardScore, setLeaderboardScore] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  // Playback states
  const [playingId, setPlayingId] = useState<string | null>(null)
  const playbackTimeouts = useRef<NodeJS.Timeout[]>([])

  // Editing states
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [isUpdating, setIsUpdating] = useState(false)

  // Initialize Synth client-side
  useEffect(() => {
    const synth = new AntiqueBeatsSynth()
    synthRef.current = synth
    return () => {
      playbackTimeouts.current.forEach((t) => clearTimeout(t))
    }
  }, [])

  // Fetch recordings and stats
  useEffect(() => {
    if (authLoading) return
    if (!user) {
      router.push('/login')
      return
    }

    const fetchData = async () => {
      setLoading(true)
      try {
        // Fetch recordings
        const { data: recs, error: recsErr } = await supabase
          .from('recordings')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (recsErr) throw recsErr
        setRecordings(recs || [])

        // Fetch leaderboard score
        const { data: leader, error: leaderErr } = await supabase
          .from('leaderboard')
          .select('score')
          .eq('user_id', user.id)
          .single()

        if (!leaderErr && leader) {
          setLeaderboardScore(leader.score)
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [user, authLoading, router])

  // Playback handlers
  const playRecording = (rec: Recording) => {
    if (playingId) {
      stopPlayback()
    }

    setPlayingId(rec.id)

    // Lazy initialization of AudioContext
    if (synthRef.current) {
      synthRef.current.init()
      setAnalyser(synthRef.current.getAnalyser())
    }

    rec.recording_data.forEach((evt) => {
      const timeout = setTimeout(() => {
        if (synthRef.current) {
          synthRef.current.trigger(evt.key)
        }
      }, evt.time)
      playbackTimeouts.current.push(timeout)
    })

    // Reset when finished
    const maxTime = Math.max(...rec.recording_data.map((e) => e.time))
    const finishTimeout = setTimeout(() => {
      setPlayingId(null)
    }, maxTime + 500)
    playbackTimeouts.current.push(finishTimeout)
  }

  const stopPlayback = () => {
    playbackTimeouts.current.forEach((t) => clearTimeout(t))
    playbackTimeouts.current = []
    setPlayingId(null)
  }

  // Delete recording
  const deleteRecording = async (id: string) => {
    if (!confirm('Are you sure you want to delete this composition from the archives?')) return

    try {
      const { error } = await supabase.from('recordings').delete().eq('id', id)
      if (error) throw error

      setRecordings((prev) => prev.filter((r) => r.id !== id))
      // Update leaderboard standing locally
      const deleted = recordings.find((r) => r.id === id)
      if (deleted && leaderboardScore !== null) {
        // Recalculate score offset
        const countOffset = (recordings.length - 1) * 50
        const durationOffset = recordings
          .filter((r) => r.id !== id)
          .reduce((acc, r) => acc + r.duration, 0)
        setLeaderboardScore(countOffset + Math.floor(durationOffset))
      }
    } catch (err) {
      console.error('Error deleting recording:', err)
      alert('Failed to delete composition.')
    }
  }

  // Rename handlers
  const startEditing = (rec: Recording) => {
    setEditingId(rec.id)
    setEditName(rec.recording_name)
  }

  const saveRename = async (id: string) => {
    if (!editName.trim()) return
    setIsUpdating(true)

    try {
      const { error } = await supabase
        .from('recordings')
        .update({ recording_name: editName })
        .eq('id', id)

      if (error) throw error

      setRecordings((prev) =>
        prev.map((r) => (r.id === id ? { ...r, recording_name: editName } : r))
      )
      setEditingId(null)
    } catch (err) {
      console.error('Error updating recording name:', err)
      alert('Failed to update composition name.')
    } finally {
      setIsUpdating(false)
    }
  }

  // Helper Stats calculations
  const totalDuration = recordings.reduce((acc, curr) => acc + Number(curr.duration), 0)
  const lastPlayed = recordings.length > 0 ? new Date(recordings[0].created_at).toLocaleDateString() : 'N/A'

  if (authLoading || loading) {
    return (
      <div className="flex-grow flex items-center justify-center bg-antique-black py-20">
        <div className="text-center space-y-4">
          <Loader2 className="h-10 w-10 animate-spin text-antique-gold mx-auto" />
          <p className="font-serif text-sm tracking-widest text-antique-gold">
            RETRIEVING COMPOSER JOURNAL...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-grow bg-antique-black py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="font-serif text-3xl sm:text-4xl tracking-[0.2em] text-antique-gold uppercase">
            COMPOSER DASHBOARD
          </h1>
          <p className="text-[10px] tracking-[0.3em] text-ivory/50 uppercase mt-1">
            Historical Records for {user?.email}
          </p>
          <div className="h-[1px] w-24 bg-antique-gold/25 mx-auto mt-3" />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {/* Stat 1 */}
          <div className="relative border border-antique-gold/20 bg-antique-black/40 p-6 rounded-sm">
            <div className="ornate-corner ornate-corner-tl" />
            <div className="ornate-corner ornate-corner-tr" />
            <div className="ornate-corner ornate-corner-bl" />
            <div className="ornate-corner ornate-corner-br" />
            <div className="flex items-center justify-between">
              <span className="text-[10px] tracking-widest text-antique-gold/60 font-serif uppercase">
                Composition Count
              </span>
              <Disc className="h-5 w-5 text-antique-gold" />
            </div>
            <p className="font-serif text-3xl font-bold text-antique-gold mt-2">
              {recordings.length}
            </p>
            <span className="text-[9px] text-ivory/40 block mt-1">Saved wax cylinders</span>
          </div>

          {/* Stat 2 */}
          <div className="relative border border-antique-gold/20 bg-antique-black/40 p-6 rounded-sm">
            <div className="ornate-corner ornate-corner-tl" />
            <div className="ornate-corner ornate-corner-tr" />
            <div className="ornate-corner ornate-corner-bl" />
            <div className="ornate-corner ornate-corner-br" />
            <div className="flex items-center justify-between">
              <span className="text-[10px] tracking-widest text-antique-gold/60 font-serif uppercase">
                Total Runtime
              </span>
              <Clock className="h-5 w-5 text-antique-gold" />
            </div>
            <p className="font-serif text-3xl font-bold text-antique-gold mt-2">
              {totalDuration.toFixed(1)}s
            </p>
            <span className="text-[9px] text-ivory/40 block mt-1">Total recorded seconds</span>
          </div>

          {/* Stat 3 */}
          <div className="relative border border-antique-gold/20 bg-antique-black/40 p-6 rounded-sm">
            <div className="ornate-corner ornate-corner-tl" />
            <div className="ornate-corner ornate-corner-tr" />
            <div className="ornate-corner ornate-corner-bl" />
            <div className="ornate-corner ornate-corner-br" />
            <div className="flex items-center justify-between">
              <span className="text-[10px] tracking-widest text-antique-gold/60 font-serif uppercase">
                Leaderboard Score
              </span>
              <Trophy className="h-5 w-5 text-antique-gold" />
            </div>
            <p className="font-serif text-3xl font-bold text-antique-gold mt-2">
              {leaderboardScore ?? 0}
            </p>
            <span className="text-[9px] text-ivory/40 block mt-1">Standing engagement score</span>
          </div>

          {/* Stat 4 */}
          <div className="relative border border-antique-gold/20 bg-antique-black/40 p-6 rounded-sm">
            <div className="ornate-corner ornate-corner-tl" />
            <div className="ornate-corner ornate-corner-tr" />
            <div className="ornate-corner ornate-corner-bl" />
            <div className="ornate-corner ornate-corner-br" />
            <div className="flex items-center justify-between">
              <span className="text-[10px] tracking-widest text-antique-gold/60 font-serif uppercase">
                Last Recording
              </span>
              <Calendar className="h-5 w-5 text-antique-gold" />
            </div>
            <p className="font-serif text-2xl font-bold text-antique-gold mt-3">
              {lastPlayed}
            </p>
            <span className="text-[9px] text-ivory/40 block mt-1">Latest session logged</span>
          </div>
        </div>

        {/* Oscilloscope Panel for Playbacks */}
        {playingId && (
          <div className="mb-12 max-w-xl mx-auto">
            <div className="text-center mb-2">
              <span className="font-serif text-[10px] tracking-[0.2em] text-antique-gold uppercase animate-pulse">
                PLAYING FROM CYLINDER...
              </span>
            </div>
            <Visualizer analyser={analyser} />
          </div>
        )}

        {/* Wax Cylinder Archive List */}
        <div className="relative border border-antique-gold/25 bg-antique-black p-6 sm:p-8 rounded-sm">
          <div className="ornate-corner ornate-corner-tl" />
          <div className="ornate-corner ornate-corner-tr" />
          <div className="ornate-corner ornate-corner-bl" />
          <div className="ornate-corner ornate-corner-br" />

          <h3 className="font-serif text-xl text-antique-gold tracking-widest uppercase mb-6 flex items-center space-x-2">
            <Music className="h-5 w-5" />
            <span>WAX CYLINDER ARCHIVES</span>
          </h3>

          {recordings.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-antique-gold/15 bg-antique-gold/5 rounded-sm">
              <p className="font-serif text-sm tracking-wider text-antique-gold">
                THE ARCHIVE IS EMPTY
              </p>
              <p className="text-xs text-ivory/50 mt-1">
                Begin your journey in the Drum Studio and commit your first beat to the logs.
              </p>
              <Link
                href="/studio"
                className="inline-block mt-4 border border-antique-gold px-6 py-2.5 text-xs font-serif tracking-widest text-antique-black bg-antique-gold font-bold hover:brightness-110 transition duration-200"
              >
                GO TO STUDIO
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-antique-gold/15">
              {recordings.map((rec) => (
                <div
                  key={rec.id}
                  className="py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition duration-200 hover:bg-antique-gold/[0.02] px-2"
                >
                  <div className="flex-grow space-y-1">
                    {editingId === rec.id ? (
                      <div className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="bg-antique-black border border-antique-gold/50 px-2 py-1 text-sm text-ivory rounded-sm focus:outline-none focus:border-antique-gold"
                        />
                        <button
                          onClick={() => saveRename(rec.id)}
                          disabled={isUpdating}
                          className="p-1.5 bg-antique-gold text-antique-black rounded-sm hover:brightness-110 disabled:opacity-50"
                        >
                          {isUpdating ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Save className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2">
                        <span className="font-serif text-sm text-ivory font-bold hover:text-antique-gold transition duration-200 cursor-pointer" onClick={() => startEditing(rec)}>
                          {rec.recording_name}
                        </span>
                        <button
                          onClick={() => startEditing(rec)}
                          className="text-ivory/40 hover:text-antique-gold transition duration-200"
                        >
                          <Edit3 className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-x-4 text-[10px] text-ivory/55">
                      <span className="flex items-center">
                        <Clock className="h-3 w-3 mr-1 text-antique-gold/70" />
                        Duration: {rec.duration.toFixed(1)}s
                      </span>
                      <span>•</span>
                      <span>Notes: {rec.recording_data.length}</span>
                      <span>•</span>
                      <span>Logged: {new Date(rec.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2.5 self-end sm:self-center">
                    {playingId === rec.id ? (
                      <button
                        onClick={stopPlayback}
                        className="flex items-center space-x-1.5 border border-red-500/50 bg-red-950/20 text-red-400 px-3 py-1.5 text-xs font-serif tracking-widest transition duration-200"
                      >
                        <Square className="h-3 w-3 fill-red-400" />
                        <span>STOP</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => playRecording(rec)}
                        className="flex items-center space-x-1.5 border border-antique-gold/40 text-antique-gold hover:bg-antique-gold/10 px-3 py-1.5 text-xs font-serif tracking-widest transition duration-200"
                      >
                        <Play className="h-3 w-3 fill-current" />
                        <span>REPLAY</span>
                      </button>
                    )}
                    
                    <button
                      onClick={() => deleteRecording(rec.id)}
                      className="p-1.5 border border-antique-gold/15 text-ivory/40 hover:text-red-500 hover:border-red-500/40 rounded-sm transition duration-200"
                      title="Delete composition"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
