'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSupabase } from '@/components/SupabaseProvider'
import { Music, Trophy, User, LogOut, Menu, X, LogIn, Disc } from 'lucide-react'

export default function Navbar() {
  const { user, signOut } = useSupabase()
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)

  const navItems = [
    { name: 'Drum Studio', href: '/studio', icon: Music },
    { name: 'Leaderboard', href: '/leaderboard', icon: Trophy },
  ]

  // Add items only accessible when logged in
  const authNavItems = user
    ? [
        { name: 'Dashboard', href: '/dashboard', icon: Disc },
        { name: 'Profile', href: '/profile', icon: User },
      ]
    : []

  const allItems = [...navItems, ...authNavItems]

  const isActive = (href: string) => pathname === href

  return (
    <nav className="relative z-50 border-b border-antique-gold/20 bg-antique-black/95 backdrop-blur-md">
      {/* Decorative Top Border Line */}
      <div className="h-0.5 w-full bg-gradient-to-r from-antique-gold-dark via-antique-gold-light to-antique-gold-dark" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between">
          {/* Logo */}
          <div className="flex">
            <Link href="/" className="flex items-center space-x-2 group">
              <span className="font-serif text-2xl font-bold tracking-wider text-antique-gold group-hover:text-antique-gold-light transition duration-300">
                ANTIQUE BEATS
              </span>
            </Link>
          </div>

          {/* Desktop Nav Items */}
          <div className="hidden md:flex items-center space-x-6">
            {allItems.map((item) => {
              const Icon = item.icon
              const active = isActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center space-x-1.5 px-3 py-2 text-sm font-medium tracking-wide transition duration-300 border-b-2 ${
                    active
                      ? 'border-antique-gold text-antique-gold font-bold shadow-[0_4px_12px_rgba(212,175,55,0.1)]'
                      : 'border-transparent text-ivory/70 hover:text-antique-gold hover:border-antique-gold/40'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.name}</span>
                </Link>
              )
            })}

            {/* Auth Buttons */}
            {user ? (
              <button
                onClick={signOut}
                className="ml-4 flex items-center space-x-1.5 border border-antique-gold/40 px-4 py-2 text-xs font-serif tracking-widest text-antique-gold hover:bg-antique-gold hover:text-antique-black transition duration-300 rounded-sm"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>LOGOUT</span>
              </button>
            ) : (
              <Link
                href="/login"
                className="ml-4 flex items-center space-x-1.5 bg-gradient-to-r from-antique-gold-dark to-antique-gold px-5 py-2.5 text-xs font-serif tracking-widest text-antique-black hover:brightness-110 transition duration-300 rounded-sm shadow-[0_4px_15px_rgba(212,175,55,0.25)]"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>SIGN IN</span>
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 text-antique-gold hover:text-antique-gold-light focus:outline-none"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden border-b border-antique-gold/20 bg-antique-black/98 px-2 pt-2 pb-4 space-y-1">
          {allItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center space-x-3 px-4 py-3 rounded-md text-base font-medium transition duration-200 ${
                  active
                    ? 'bg-antique-gold/10 text-antique-gold border-l-2 border-antique-gold'
                    : 'text-ivory/70 hover:bg-antique-gold/5 hover:text-antique-gold'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.name}</span>
              </Link>
            )
          })}
          <div className="pt-4 border-t border-antique-gold/15 mx-4">
            {user ? (
              <button
                onClick={() => {
                  setIsOpen(false)
                  signOut()
                }}
                className="w-full flex justify-center items-center space-x-2 border border-antique-gold/40 px-4 py-3 font-serif tracking-wider text-antique-gold hover:bg-antique-gold hover:text-antique-black transition duration-200"
              >
                <LogOut className="h-4 w-4" />
                <span>LOGOUT</span>
              </button>
            ) : (
              <Link
                href="/login"
                onClick={() => setIsOpen(false)}
                className="w-full flex justify-center items-center space-x-2 bg-antique-gold px-4 py-3 font-serif tracking-wider text-antique-black hover:brightness-110 transition duration-200"
              >
                <LogIn className="h-4 w-4" />
                <span>SIGN IN</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
