import Link from 'next/link'
import { Sparkles, Music, Disc, Trophy, Keyboard, Volume2 } from 'lucide-react'

export default function Home() {
  return (
    <div className="relative min-h-screen flex flex-col justify-center overflow-hidden">
      {/* Decorative background engravings */}
      <div className="absolute top-20 left-10 w-96 h-96 border border-antique-gold/5 rounded-full pointer-events-none select-none" />
      <div className="absolute bottom-20 right-10 w-96 h-96 border border-antique-gold/5 rounded-full pointer-events-none select-none" />

      {/* Hero Section */}
      <section className="relative z-10 flex flex-col items-center justify-center text-center py-20 px-6 max-w-5xl mx-auto flex-grow">
        
        {/* Small badge */}
        <div className="inline-flex items-center space-x-1.5 border border-antique-gold/30 bg-antique-gold/5 px-4 py-1.5 text-xs font-serif tracking-[0.2em] text-antique-gold mb-6 uppercase shadow-inner">
          <Sparkles className="h-3 w-3" />
          <span>The Guild of Digital Luthier Presents</span>
        </div>

        {/* Title */}
        <h1 className="font-serif text-5xl sm:text-7xl font-extrabold tracking-wider leading-none mb-4 uppercase">
          <span className="gold-gradient-text">ANTIQUE BEATS</span>
        </h1>

        {/* Subtitle */}
        <p className="font-serif text-lg sm:text-2xl tracking-widest text-ivory/80 max-w-2xl mb-10 italic uppercase border-b border-t border-antique-gold/15 py-3">
          Experience Rhythm Through Time
        </p>

        {/* Description */}
        <p className="max-w-xl text-sm sm:text-base leading-relaxed text-ivory/60 tracking-wider mb-12">
          Step into a luxury piano and drum studio from the Victorian era. Play 26 custom-synthesized historical percussion cylinders in real-time, record your mechanical sequences, and claim your place on the global standings.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-6 justify-center w-full max-w-md">
          <Link
            href="/studio"
            className="flex-1 text-center bg-gradient-to-r from-antique-gold-dark via-antique-gold to-antique-gold-dark text-antique-black font-serif text-sm font-bold tracking-widest py-4 px-8 rounded-sm hover:shadow-[0_0_30px_rgba(212,175,55,0.4)] hover:brightness-110 transition duration-300 shadow-[0_5px_15px_rgba(0,0,0,0.5)] border border-antique-gold-light/20"
          >
            START PLAYING
          </Link>
          <Link
            href="/register"
            className="flex-1 text-center border border-antique-gold/50 text-antique-gold font-serif text-sm tracking-widest py-4 px-8 rounded-sm hover:bg-antique-gold/10 hover:border-antique-gold transition duration-300"
          >
            CREATE ARCHIVE
          </Link>
        </div>
      </section>

      {/* Feature Showcase Grid */}
      <section className="relative z-10 border-t border-antique-gold/15 bg-[#0A0A0A] py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-serif text-2xl sm:text-4xl text-antique-gold tracking-widest uppercase">
              CRAFTED FEATURES
            </h2>
            <div className="flex items-center justify-center space-x-3 mt-2">
              <div className="h-[1px] w-8 bg-antique-gold/40" />
              <span className="text-antique-gold text-xs">♦</span>
              <div className="h-[1px] w-8 bg-antique-gold/40" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="relative border border-antique-gold/20 bg-antique-black/50 p-8 rounded-sm shadow-md hover:border-antique-gold/40 transition duration-300">
              <div className="ornate-corner ornate-corner-tl" />
              <div className="ornate-corner ornate-corner-tr" />
              <div className="ornate-corner ornate-corner-bl" />
              <div className="ornate-corner ornate-corner-br" />
              <div className="text-antique-gold mb-4">
                <Keyboard className="h-8 w-8" />
              </div>
              <h3 className="font-serif text-lg text-antique-gold tracking-wider uppercase mb-2">
                A-Z Keyboard Resonator
              </h3>
              <p className="text-xs text-ivory/60 leading-relaxed tracking-wide">
                Every alphabet key from A to Z triggers a unique, distinct acoustic or electronic texture. Supports low-latency simultaneous playback.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="relative border border-antique-gold/20 bg-antique-black/50 p-8 rounded-sm shadow-md hover:border-antique-gold/40 transition duration-300">
              <div className="ornate-corner ornate-corner-tl" />
              <div className="ornate-corner ornate-corner-tr" />
              <div className="ornate-corner ornate-corner-bl" />
              <div className="ornate-corner ornate-corner-br" />
              <div className="text-antique-gold mb-4">
                <Disc className="h-8 w-8" />
              </div>
              <h3 className="font-serif text-lg text-antique-gold tracking-wider uppercase mb-2">
                Wax Cylinder Recording
              </h3>
              <p className="text-xs text-ivory/60 leading-relaxed tracking-wide">
                Record your musical runs, replay them to audit your tempo, and store them securely in the cloud under your profile.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="relative border border-antique-gold/20 bg-antique-black/50 p-8 rounded-sm shadow-md hover:border-antique-gold/40 transition duration-300">
              <div className="ornate-corner ornate-corner-tl" />
              <div className="ornate-corner ornate-corner-tr" />
              <div className="ornate-corner ornate-corner-bl" />
              <div className="ornate-corner ornate-corner-br" />
              <div className="text-antique-gold mb-4">
                <Trophy className="h-8 w-8" />
              </div>
              <h3 className="font-serif text-lg text-antique-gold tracking-wider uppercase mb-2">
                Acoustic Leaderboard
              </h3>
              <p className="text-xs text-ivory/60 leading-relaxed tracking-wide">
                Earn score based on your productivity and sequence length. Rank among top composers globally on the Victorian board.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
