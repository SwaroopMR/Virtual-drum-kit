import React from 'react'
import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="border-t border-antique-gold/20 bg-antique-black py-12 relative overflow-hidden">
      {/* Decorative filigree effect */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-6 flex items-center justify-center opacity-30 pointer-events-none">
        <svg viewBox="0 0 100 20" className="w-full h-full fill-antique-gold">
          <path d="M10,10 C30,0 40,20 50,10 C60,20 70,0 90,10 C70,12 60,3 50,10 C40,3 30,12 10,10 Z" />
        </svg>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
        <div className="flex flex-col items-center justify-center space-y-4">
          <p className="font-serif text-lg tracking-widest text-antique-gold">
            ANTIQUE BEATS
          </p>
          <p className="max-w-md text-xs font-light leading-relaxed tracking-wider text-ivory/60">
            Fusing the architectural grandeur of Victorian engineering with modern sound synthesis.
            Crafted for the discerning percussionist.
          </p>
          
          {/* Decorative Divider */}
          <div className="flex items-center space-x-4 py-2">
            <div className="h-[1px] w-12 bg-gradient-to-r from-transparent to-antique-gold/40" />
            <span className="text-antique-gold text-[10px] tracking-[0.3em] font-serif">♦ ♦ ♦</span>
            <div className="h-[1px] w-12 bg-gradient-to-l from-transparent to-antique-gold/40" />
          </div>

          <p className="text-[10px] tracking-widest text-ivory/40">
            © {new Date().getFullYear()} Antique Beats. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
