'use client'

import React from 'react'
import { motion } from 'framer-motion'

interface DrumPadProps {
  letter: string
  name: string
  category: string
  isActive: boolean
  onClick: () => void
}

export default function DrumPad({ letter, name, category, isActive, onClick }: DrumPadProps) {
  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'Electronic':
        return 'text-amber-500/80 border-amber-500/20'
      case 'Experimental':
        return 'text-emerald-500/80 border-emerald-500/20'
      default:
        return 'text-antique-gold/60 border-antique-gold/15'
    }
  }

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`relative flex flex-col items-center justify-between p-4 aspect-square rounded-sm border bg-gradient-to-b from-[#1C1C1C] to-[#121212] select-none text-left cursor-pointer transition-shadow duration-300 group ${
        isActive
          ? 'border-antique-gold shadow-[0_0_20px_rgba(212,175,55,0.4)] bg-gradient-to-b from-[#2a241b] to-[#17130d]'
          : 'border-antique-gold/25 hover:border-antique-gold/50 shadow-[0_4px_10px_rgba(0,0,0,0.4)] hover:shadow-[0_0_15px_rgba(212,175,55,0.15)]'
      }`}
    >
      {/* Decorative Ornate Corner Indicators */}
      <div className="absolute top-1 left-1 w-2 h-2 border-t border-l border-antique-gold/30 group-hover:border-antique-gold transition duration-300" />
      <div className="absolute top-1 right-1 w-2 h-2 border-t border-r border-antique-gold/30 group-hover:border-antique-gold transition duration-300" />
      <div className="absolute bottom-1 left-1 w-2 h-2 border-b border-l border-antique-gold/30 group-hover:border-antique-gold transition duration-300" />
      <div className="absolute bottom-1 right-1 w-2 h-2 border-b border-r border-antique-gold/30 group-hover:border-antique-gold transition duration-300" />

      {/* Top Left Keyboard Key Indication */}
      <div className="w-full flex justify-between items-start">
        <span
          className={`font-serif text-3xl font-bold transition duration-300 ${
            isActive ? 'text-antique-gold-light' : 'text-antique-gold/80 group-hover:text-antique-gold'
          }`}
        >
          {letter}
        </span>
        <span className={`text-[8px] tracking-wider uppercase font-sans ${getCategoryColor(category)}`}>
          {category}
        </span>
      </div>

      {/* Bottom Instrument Label */}
      <div className="w-full mt-4">
        <p
          className={`text-xs font-serif leading-tight font-medium line-clamp-2 transition duration-300 ${
            isActive ? 'text-ivory' : 'text-ivory/80 group-hover:text-ivory'
          }`}
        >
          {name}
        </p>
      </div>

      {/* Inner subtle glow line on active */}
      {isActive && (
        <div className="absolute inset-0.5 border border-antique-gold/20 pointer-events-none rounded-[1px]" />
      )}
    </motion.button>
  )
}
