import DrumKit from '@/components/DrumKit'

export default function StudioPage() {
  return (
    <div className="flex-1 bg-antique-black relative overflow-hidden py-8">
      {/* Page Title Header */}
      <div className="text-center mb-6">
        <h1 className="font-serif text-3xl sm:text-4xl tracking-[0.25em] text-antique-gold uppercase">
          THE RESONATOR STUDIO
        </h1>
        <p className="text-[10px] tracking-[0.3em] text-ivory/50 uppercase mt-1">
          Acoustic Resonance Cylinders A - Z
        </p>
        
        {/* Ornate separator line */}
        <div className="flex items-center justify-center space-x-3 mt-3">
          <div className="h-[1px] w-24 bg-gradient-to-r from-transparent to-antique-gold/30" />
          <span className="text-antique-gold text-xs">❦</span>
          <div className="h-[1px] w-24 bg-gradient-to-l from-transparent to-antique-gold/30" />
        </div>
      </div>

      <DrumKit />
    </div>
  )
}
