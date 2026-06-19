'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSupabase } from '@/components/SupabaseProvider'
import { Mail, Lock, User, Loader2, Sparkles, AlertCircle, CheckCircle } from 'lucide-react'

export default function RegisterPage() {
  const { supabase } = useSupabase()
  const router = useRouter()

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setSuccessMsg(null)
    setIsLoading(true)

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          data: {
            username,
            avatar_url: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(username)}`,
          },
        },
      })

      if (error) throw error

      // Check if session exists immediately (e.g. if auto-confirm is enabled in Supabase local/test environment)
      if (data?.session) {
        setSuccessMsg('Registration completed! Redirecting...')
        setTimeout(() => {
          router.push('/studio')
          router.refresh()
        }, 1500)
      } else {
        setSuccessMsg(
          'A dispatch dispatch link has been sent to your email. Please verify to activate your composer logs.'
        )
        // Clear forms
        setUsername('')
        setEmail('')
        setPassword('')
      }
    } catch (err: unknown) {
      const error = err as { message?: string }
      setErrorMsg(error.message || 'An error occurred during registration.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex-1 flex items-center justify-center py-16 px-4 bg-antique-black relative overflow-hidden">
      {/* Decorative background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.02)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

      {/* Register Card */}
      <div className="relative w-full max-w-md border border-antique-gold bg-antique-black p-8 shadow-[0_10px_40px_rgba(0,0,0,0.8),0_0_20px_rgba(212,175,55,0.05)] rounded-sm">
        
        {/* Corner Filigrees */}
        <div className="ornate-corner ornate-corner-tl" />
        <div className="ornate-corner ornate-corner-tr" />
        <div className="ornate-corner ornate-corner-bl" />
        <div className="ornate-corner ornate-corner-br" />

        {/* Title */}
        <div className="text-center mb-8">
          <h2 className="font-serif text-2xl tracking-[0.2em] text-antique-gold uppercase">
            REGISTER COMPOSER
          </h2>
          <p className="text-[10px] tracking-widest text-ivory/50 uppercase mt-1">
            Establish Secure Archives & Cloud Saves
          </p>
          <div className="h-[1px] w-20 bg-antique-gold/25 mx-auto mt-3" />
        </div>

        {errorMsg && (
          <div className="flex items-center space-x-2 border border-red-500/25 bg-red-950/20 p-3 mb-6 text-xs text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="flex items-center space-x-2 border border-emerald-500/25 bg-emerald-950/20 p-3 mb-6 text-xs text-emerald-400">
            <CheckCircle className="h-4 w-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-5">
          {/* Username input */}
          <div className="space-y-1">
            <label className="block font-serif text-[10px] tracking-wider text-antique-gold/80 uppercase">
              Composer Username
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-antique-gold/50">
                <User className="h-4 w-4" />
              </span>
              <input
                type="text"
                required
                placeholder="e.g. Beethoven99"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-antique-black/50 border border-antique-gold/30 pl-10 pr-4 py-2.5 text-sm text-ivory placeholder:text-ivory/20 focus:border-antique-gold focus:outline-none rounded-sm transition duration-200"
              />
            </div>
          </div>

          {/* Email input */}
          <div className="space-y-1">
            <label className="block font-serif text-[10px] tracking-wider text-antique-gold/80 uppercase">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-antique-gold/50">
                <Mail className="h-4 w-4" />
              </span>
              <input
                type="email"
                required
                placeholder="composer@antiquebeats.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-antique-black/50 border border-antique-gold/30 pl-10 pr-4 py-2.5 text-sm text-ivory placeholder:text-ivory/20 focus:border-antique-gold focus:outline-none rounded-sm transition duration-200"
              />
            </div>
          </div>

          {/* Password input */}
          <div className="space-y-1">
            <label className="block font-serif text-[10px] tracking-wider text-antique-gold/80 uppercase">
              Secure Key (Password)
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-antique-gold/50">
                <Lock className="h-4 w-4" />
              </span>
              <input
                type="password"
                required
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-antique-black/50 border border-antique-gold/30 pl-10 pr-4 py-2.5 text-sm text-ivory placeholder:text-ivory/20 focus:border-antique-gold focus:outline-none rounded-sm transition duration-200"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center items-center space-x-2 bg-gradient-to-r from-antique-gold-dark via-antique-gold to-antique-gold-dark text-antique-black py-3 text-xs font-serif font-bold tracking-widest hover:brightness-110 transition duration-300 shadow-md rounded-sm mt-8 disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>COMMITTING CREDENTIALS...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>REGISTER NOW</span>
              </>
            )}
          </button>
        </form>

        {/* Footer link */}
        <div className="text-center mt-6">
          <p className="text-[10px] tracking-wider text-ivory/50">
            ALREADY COMMITTED ARCHIVES?{' '}
            <Link
              href="/login"
              className="text-antique-gold hover:text-antique-gold-light font-bold transition duration-200 underline"
            >
              SIGN IN HERE
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
