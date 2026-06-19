'use client'

import React, { useEffect, useState } from 'react'
import { useSupabase } from '@/components/SupabaseProvider'
import { Trophy, Medal, Crown, Loader2, Sparkles } from 'lucide-react'

interface LeaderboardRecord {
  score: number
  updated_at: string
  users: {
    username: string
    avatar_url: string
  } | null
}

export default function LeaderboardPage() {
  const { supabase } = useSupabase()

  const [rankings, setRankings] = useState<LeaderboardRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true)
      try {
        const { data, error } = await supabase
          .from('leaderboard')
          .select('score, updated_at, users(username, avatar_url)')
          .order('score', { ascending: false })
          .limit(20)

        if (error) throw error
        
        // Treat result as the defined type
        setRankings((data as unknown as LeaderboardRecord[]) || [])
      } catch (err) {
        console.error('Error fetching leaderboard:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchLeaderboard()
  }, [supabase])

  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="h-5 w-5 text-yellow-500 fill-yellow-500" />
      case 2:
        return <Medal className="h-5 w-5 text-gray-400 fill-gray-400" />
      case 3:
        return <Medal className="h-5 w-5 text-amber-600 fill-amber-600" />
      default:
        return <span className="font-serif text-xs font-bold text-ivory/50">#{rank}</span>
    }
  }

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center bg-antique-black py-20">
        <div className="text-center space-y-4">
          <Loader2 className="h-10 w-10 animate-spin text-antique-gold mx-auto" />
          <p className="font-serif text-sm tracking-widest text-antique-gold">
            RETRIEVING LEADERBOARD STANDINGS...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-grow bg-antique-black py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="font-serif text-3xl sm:text-4xl tracking-[0.25em] text-antique-gold uppercase">
            COMPOSER LEADERBOARD
          </h1>
          <p className="text-[10px] tracking-[0.3em] text-ivory/50 uppercase mt-1">
            Global rankings based on performance activity
          </p>
          <div className="h-[1px] w-24 bg-antique-gold/25 mx-auto mt-3" />
        </div>

        {/* Board Plaque Container */}
        <div className="relative border border-antique-gold bg-antique-black p-6 sm:p-8 rounded-sm shadow-[0_10px_40px_rgba(0,0,0,0.8),0_0_20px_rgba(212,175,55,0.05)]">
          <div className="ornate-corner ornate-corner-tl" />
          <div className="ornate-corner ornate-corner-tr" />
          <div className="ornate-corner ornate-corner-bl" />
          <div className="ornate-corner ornate-corner-br" />

          {/* Heading */}
          <div className="flex justify-between items-center mb-6 border-b border-antique-gold/20 pb-4">
            <span className="font-serif text-xs tracking-widest text-antique-gold uppercase flex items-center">
              <Trophy className="h-4 w-4 mr-2" />
              TOP COMPOSERS
            </span>
            <span className="text-[9px] tracking-wider text-ivory/40">
              * Score = (Compositions × 50) + Runtime(s)
            </span>
          </div>

          {rankings.length === 0 ? (
            <div className="text-center py-12">
              <p className="font-serif text-sm tracking-wider text-antique-gold">
                NO STANDINGS RECORDED YET
              </p>
              <p className="text-xs text-ivory/50 mt-1">
                Be the first to record a beat and establish the standings!
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-antique-gold/15 text-[10px] tracking-widest uppercase font-serif text-antique-gold/60">
                    <th className="py-3 px-4 w-16">Rank</th>
                    <th className="py-3 px-4">Composer</th>
                    <th className="py-3 px-4 text-right">Activity Score</th>
                    <th className="py-3 px-4 text-right">Last Logged</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-antique-gold/10 font-sans text-xs">
                  {rankings.map((entry, idx) => {
                    const username = entry.users?.username || 'Anonymous Composer'
                    const avatar =
                      entry.users?.avatar_url ||
                      `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(username)}`
                    const rank = idx + 1
                    
                    return (
                      <tr
                        key={idx}
                        className={`transition duration-200 hover:bg-antique-gold/[0.02] ${
                          rank === 1
                            ? 'bg-antique-gold/[0.01]'
                            : ''
                        }`}
                      >
                        <td className="py-4 px-4 align-middle">
                          <div className="flex items-center justify-start w-8 h-8">
                            {getRankBadge(rank)}
                          </div>
                        </td>
                        <td className="py-4 px-4 align-middle">
                          <div className="flex items-center space-x-3">
                            <img
                              src={avatar}
                              alt={username}
                              className="h-8 w-8 rounded-full border border-antique-gold/20 p-0.5 bg-antique-black/50"
                            />
                            <span
                              className={`font-serif text-sm ${
                                rank === 1
                                  ? 'text-antique-gold font-bold'
                                  : 'text-ivory'
                              }`}
                            >
                              {username}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-right align-middle font-serif font-bold text-antique-gold text-sm">
                          {entry.score}
                        </td>
                        <td className="py-4 px-4 text-right align-middle text-ivory/50 text-[10px]">
                          {new Date(entry.updated_at).toLocaleDateString()}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
