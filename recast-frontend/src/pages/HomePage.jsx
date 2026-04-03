import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import UploadZone from '../components/UploadZone'
import Navbar from '../components/Navbar'
import { Sparkles, TrendingUp, Video, Users } from 'lucide-react'

const stats = [
  { label: 'Careers ReCast', value: '12,400+' },
  { label: 'Industries Covered', value: '80+' },
  { label: 'Avg. Clarity Score', value: '94%' }
]

const features = [
  {
    icon: Sparkles,
    title: 'AI-Powered Assessment',
    desc: 'Honest analysis of your career trajectory — including which roles are at risk and where the market is heading.'
  },
  {
    icon: Video,
    title: 'Personal Career Video',
    desc: 'A 60-second animated video summarizing your professional story and recommended next move. Shareable anywhere.'
  },
  {
    icon: TrendingUp,
    title: 'Market Intelligence',
    desc: 'Real job market data, BLS projections, and demand signals combined to map your best path forward.'
  },
  {
    icon: Users,
    title: 'Public Career Profile',
    desc: 'Your video lives on ReCast. Let recruiters find you — or keep it private. You control it.'
  }
]

export default function HomePage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [uploadState, setUploadState] = useState('idle') // idle | uploading | processing | done

  useEffect(() => {
    if (user && uploadState === 'idle') {
      navigate('/dashboard')
    }
  }, [user])

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 pt-8 pb-24">

        {/* Logo mark */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-6"
        >
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shadow-lg shadow-brand-500/30">
              <span className="text-white font-bold text-lg">R</span>
            </div>
            <span className="text-2xl font-bold text-gray-900 tracking-tight">ReCast</span>
          </div>
        </motion.div>

        {/* Headline */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-center mb-3"
        >
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 tracking-tight leading-tight">
            Your career,{' '}
            <span className="bg-gradient-to-r from-brand-500 to-brand-400 bg-clip-text text-transparent">
              reimagined.
            </span>
          </h1>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-gray-500 text-lg text-center max-w-md mb-10"
        >
          Upload your resume. Get an honest AI assessment and a personal career video — in minutes.
        </motion.p>

        {/* Upload Zone */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="w-full max-w-lg"
        >
          <UploadZone uploadState={uploadState} setUploadState={setUploadState} />
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-4 text-xs text-gray-400"
        >
          PDF only · Max 10MB · Your data is never sold
        </motion.p>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="flex gap-10 mt-14"
        >
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-xl font-bold text-gray-900">{s.value}</div>
              <div className="text-xs text-gray-400 mt-0.5">{s.label}</div>
            </div>
          ))}
        </motion.div>
      </main>

      {/* Features */}
      <section className="bg-gray-50 border-t border-gray-100 py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-12">
            More than a resume scanner
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card hover:shadow-md transition-shadow duration-200">
                <div className="w-10 h-10 rounded-lg bg-brand-50 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-brand-500" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="py-6 text-center text-xs text-gray-400 border-t border-gray-100">
        © {new Date().getFullYear()} ReCast · Built for humans navigating a changing world
      </footer>
    </div>
  )
}
