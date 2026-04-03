import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { userApi } from '../services/api'
import VideoPlayer from '../components/VideoPlayer'
import AssessmentCard from '../components/AssessmentCard'
import Navbar from '../components/Navbar'
import { MapPin, Briefcase, GraduationCap, Share2, Lock } from 'lucide-react'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { username } = useParams()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    userApi.getProfile(username)
      .then((res) => setProfile(res.data))
      .catch((err) => {
        if (err.response?.status === 404 || err.response?.status === 403) setNotFound(true)
      })
      .finally(() => setLoading(false))
  }, [username])

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href)
    toast.success('Link copied')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
          <Lock className="w-12 h-12 text-gray-300 mb-4" />
          <h1 className="text-xl font-bold text-gray-900">Profile not found</h1>
          <p className="text-gray-500 text-sm mt-2">This profile is private or doesn't exist.</p>
          <Link to="/" className="btn-primary mt-6">Go to ReCast</Link>
        </div>
      </div>
    )
  }

  const { name, currentTitle, location, education, latestAssessment } = profile

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-3xl mx-auto px-4 py-10">
        {/* Profile header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="card mb-6"
        >
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-brand-500/20">
                {name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">{name}</h1>
                {currentTitle && (
                  <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                    <Briefcase className="w-3.5 h-3.5" />
                    {currentTitle}
                  </p>
                )}
                {location && (
                  <p className="text-sm text-gray-400 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5" />
                    {location}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button onClick={copyLink} className="btn-secondary !py-2 !px-3 !text-sm">
                <Share2 className="w-4 h-4" />
                Share
              </button>
            </div>
          </div>

          {education && (
            <div className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-2 text-sm text-gray-500">
              <GraduationCap className="w-4 h-4 text-gray-400" />
              {education}
            </div>
          )}
        </motion.div>

        {/* Video */}
        {latestAssessment?.videoUrl && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card overflow-hidden !p-0 mb-6"
          >
            <VideoPlayer
              videoUrl={latestAssessment.videoUrl}
              thumbnailUrl={latestAssessment.thumbnailUrl}
              isPaid
            />
          </motion.div>
        )}

        {/* Assessment */}
        {latestAssessment && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <AssessmentCard assessment={latestAssessment} />
          </motion.div>
        )}

        {/* ReCast CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center mt-10 pt-6 border-t border-gray-100"
        >
          <p className="text-sm text-gray-400">Powered by</p>
          <Link to="/" className="inline-flex items-center gap-1.5 mt-1 font-bold text-gray-700 hover:text-brand-600 transition-colors">
            <div className="w-5 h-5 rounded-md bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center">
              <span className="text-white font-bold text-xs">R</span>
            </div>
            ReCast
          </Link>
          <p className="text-xs text-gray-400 mt-1">Upload your resume. Discover your next chapter.</p>
        </motion.div>
      </div>
    </div>
  )
}
