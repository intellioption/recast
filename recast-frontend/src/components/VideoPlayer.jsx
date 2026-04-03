import { useState, useRef } from 'react'
import { Play, Lock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

export default function VideoPlayer({ videoUrl, thumbnailUrl, isPaid }) {
  const [playing, setPlaying] = useState(false)
  const videoRef = useRef(null)

  if (!videoUrl) {
    return (
      <div className="aspect-video bg-gray-100 flex items-center justify-center">
        <p className="text-sm text-gray-400">Video generating…</p>
      </div>
    )
  }

  // Free users: blur after 10s — handled server-side by returning a watermarked preview
  const handlePlay = () => {
    setPlaying(true)
    videoRef.current?.play()
  }

  return (
    <div className="relative aspect-video bg-black group">
      <video
        ref={videoRef}
        src={videoUrl}
        poster={thumbnailUrl}
        className="w-full h-full object-cover"
        controls={playing}
        onEnded={() => setPlaying(false)}
      />

      {!playing && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={handlePlay}
          className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 group-hover:bg-black/50 transition-colors"
        >
          <div className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center shadow-xl hover:scale-105 transition-transform">
            <Play className="w-6 h-6 text-brand-600 ml-1" fill="currentColor" />
          </div>
          <p className="text-white text-sm font-medium mt-3 drop-shadow">Play your ReCast</p>
        </motion.button>
      )}

      {!isPaid && (
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-white text-sm">
            <Lock className="w-4 h-4" />
            <span>Preview — upgrade to unlock full video</span>
          </div>
          <Link to="/dashboard" className="text-xs bg-brand-500 text-white px-3 py-1.5 rounded-lg font-medium hover:bg-brand-600 transition-colors">
            Upgrade
          </Link>
        </div>
      )}
    </div>
  )
}
