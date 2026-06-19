'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabase } from '@/components/SupabaseProvider'
import { User, Mail, ShieldAlert, Loader2, Save, KeyRound, Sparkles, CheckCircle } from 'lucide-react'

export default function ProfilePage() {
  const { supabase, user, loading: authLoading } = useSupabase()
  const router = useRouter()

  // Profile data states
  const [username, setUsername] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  
  // Password change states
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  // UI States
  const [profileLoading, setProfileLoading] = useState(false)
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [profileStatus, setProfileStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [passwordStatus, setPasswordStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (authLoading) return
    if (!user) {
      router.push('/login')
      return
    }

    const loadProfile = async () => {
      try {
        const { data, error } = await supabase
          .from('users')
          .select('username, avatar_url')
          .eq('id', user.id)
          .single()

        if (error) throw error
        if (data) {
          setUsername(data.username || '')
          setAvatarUrl(data.avatar_url || '')
        }
      } catch (err) {
        console.error('Error loading profile:', err)
      }
    }

    loadProfile()
  }, [user, authLoading, router, supabase])

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setProfileLoading(true)
    setProfileStatus('idle')
    setErrorMsg('')

    try {
      const { error } = await supabase
        .from('users')
        .update({
          username,
          avatar_url: avatarUrl,
        })
        .eq('id', user.id)

      if (error) throw error

      setProfileStatus('success')
      router.refresh()
    } catch (err: unknown) {
      const error = err as { message?: string }
      console.error('Error updating profile:', err)
      setProfileStatus('error')
      setErrorMsg(error.message || 'Failed to update profile settings.')
    } finally {
      setProfileLoading(false)
    }
  }

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newPassword !== confirmPassword) {
      alert('Passwords do not match.')
      return
    }

    setPasswordLoading(true)
    setPasswordStatus('idle')

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      })

      if (error) throw error

      setPasswordStatus('success')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err: unknown) {
      const error = err as { message?: string }
      console.error('Error updating password:', err)
      setPasswordStatus('error')
      setErrorMsg(error.message || 'Failed to update secure key.')
    } finally {
      setPasswordLoading(false)
    }
  }

  if (authLoading) {
    return (
      <div className="flex-grow flex items-center justify-center bg-antique-black py-20">
        <div className="text-center space-y-4">
          <Loader2 className="h-10 w-10 animate-spin text-antique-gold mx-auto" />
          <p className="font-serif text-sm tracking-widest text-antique-gold">
            RETRIEVING PROFILE SETTINGS...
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
          <h1 className="font-serif text-3xl sm:text-4xl tracking-[0.2em] text-antique-gold uppercase">
            COMPOSER PROFILE
          </h1>
          <p className="text-[10px] tracking-[0.3em] text-ivory/50 uppercase mt-1">
            Manage your credentials and personal engravings
          </p>
          <div className="h-[1px] w-24 bg-antique-gold/25 mx-auto mt-3" />
        </div>

        {/* Two Columns Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Profile Details Column */}
          <div className="relative border border-antique-gold bg-antique-black p-6 sm:p-8 rounded-sm shadow-md">
            <div className="ornate-corner ornate-corner-tl" />
            <div className="ornate-corner ornate-corner-tr" />
            <div className="ornate-corner ornate-corner-bl" />
            <div className="ornate-corner ornate-corner-br" />

            <h3 className="font-serif text-lg text-antique-gold tracking-widest uppercase mb-6 flex items-center space-x-2 border-b border-antique-gold/15 pb-3">
              <User className="h-4 w-4" />
              <span>COMPOSER LOGS</span>
            </h3>

            {profileStatus === 'success' && (
              <div className="flex items-center space-x-2 border border-emerald-500/25 bg-emerald-950/20 p-3 mb-6 text-xs text-emerald-400">
                <CheckCircle className="h-4 w-4 shrink-0" />
                <span>Profile updated successfully!</span>
              </div>
            )}

            {profileStatus === 'error' && errorMsg && (
              <div className="flex items-center space-x-2 border border-red-500/25 bg-red-950/20 p-3 mb-6 text-xs text-red-400">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="block font-serif text-[10px] tracking-wider text-antique-gold/60 uppercase mb-1">
                  Email ID
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-ivory/30">
                    <Mail className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    disabled
                    value={user?.email || ''}
                    className="w-full bg-antique-black/20 border border-antique-gold/10 pl-10 pr-4 py-2.5 text-sm text-ivory/50 rounded-sm cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <label className="block font-serif text-[10px] tracking-wider text-antique-gold/80 uppercase mb-1">
                  Composer Alias
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-antique-black border border-antique-gold/30 px-3 py-2.5 text-sm text-ivory focus:border-antique-gold focus:outline-none rounded-sm transition duration-200"
                />
              </div>

              <div>
                <label className="block font-serif text-[10px] tracking-wider text-antique-gold/80 uppercase mb-1">
                  Avatar Artwork URL
                </label>
                <input
                  type="text"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  className="w-full bg-antique-black border border-antique-gold/30 px-3 py-2.5 text-sm text-ivory focus:border-antique-gold focus:outline-none rounded-sm transition duration-200"
                />
              </div>

              <div className="flex justify-center pt-2">
                <img
                  src={avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${username}`}
                  alt="Composer Avatar"
                  className="h-16 w-16 rounded-full border border-antique-gold/30 p-1 bg-antique-black/40 shadow-inner"
                />
              </div>

              <button
                type="submit"
                disabled={profileLoading}
                className="w-full flex justify-center items-center space-x-2 bg-gradient-to-r from-antique-gold-dark via-antique-gold to-antique-gold-dark text-antique-black py-3 text-xs font-serif font-bold tracking-widest hover:brightness-110 transition duration-300 shadow-md rounded-sm mt-4 disabled:opacity-50"
              >
                {profileLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>SAVING ENTRIES...</span>
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    <span>SAVE PROFILE</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Secure Key Column */}
          <div className="relative border border-antique-gold bg-antique-black p-6 sm:p-8 rounded-sm shadow-md">
            <div className="ornate-corner ornate-corner-tl" />
            <div className="ornate-corner ornate-corner-tr" />
            <div className="ornate-corner ornate-corner-bl" />
            <div className="ornate-corner ornate-corner-br" />

            <h3 className="font-serif text-lg text-antique-gold tracking-widest uppercase mb-6 flex items-center space-x-2 border-b border-antique-gold/15 pb-3">
              <KeyRound className="h-4 w-4" />
              <span>KEY SECURITY</span>
            </h3>

            {passwordStatus === 'success' && (
              <div className="flex items-center space-x-2 border border-emerald-500/25 bg-emerald-950/20 p-3 mb-6 text-xs text-emerald-400">
                <CheckCircle className="h-4 w-4 shrink-0" />
                <span>Secure key successfully updated!</span>
              </div>
            )}

            {passwordStatus === 'error' && errorMsg && (
              <div className="flex items-center space-x-2 border border-red-500/25 bg-red-950/20 p-3 mb-6 text-xs text-red-400">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div>
                <label className="block font-serif text-[10px] tracking-wider text-antique-gold/80 uppercase mb-1">
                  New Secure Key
                </label>
                <input
                  type="password"
                  required
                  placeholder="Minimum 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-antique-black border border-antique-gold/30 px-3 py-2.5 text-sm text-ivory focus:border-antique-gold focus:outline-none rounded-sm transition duration-200"
                />
              </div>

              <div>
                <label className="block font-serif text-[10px] tracking-wider text-antique-gold/80 uppercase mb-1">
                  Confirm Secure Key
                </label>
                <input
                  type="password"
                  required
                  placeholder="Repeat new secure key"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-antique-black border border-antique-gold/30 px-3 py-2.5 text-sm text-ivory focus:border-antique-gold focus:outline-none rounded-sm transition duration-200"
                />
              </div>

              <button
                type="submit"
                disabled={passwordLoading}
                className="w-full flex justify-center items-center space-x-2 bg-gradient-to-r from-antique-gold-dark via-antique-gold to-antique-gold-dark text-antique-black py-3 text-xs font-serif font-bold tracking-widest hover:brightness-110 transition duration-300 shadow-md rounded-sm mt-4 disabled:opacity-50"
              >
                {passwordLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>updating secure key...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>UPDATE SECURE KEY</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
