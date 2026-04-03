import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { userApi, resumeApi } from '../services/api'
import Navbar from '../components/Navbar'
import VideoPlayer from '../components/VideoPlayer'
import AssessmentCard from '../components/AssessmentCard'
import UploadZone from '../components/UploadZone'
import { Share2, Eye, EyeOff, RefreshCw, Loader2, Camera, CheckCircle2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { userApi } from '../services/api'

export default function DashboardPage() {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [uploadState, setUploadState] = useState('idle')
  const [isPublic, setIsPublic] = useState(true)
  const [togglingVisibility, setTogglingVisibility] = useState(false)
  const [photoUrl, setPhotoUrl] = useState(null)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const res = await userApi.getMyProfile()
      setProfile(res.data)
      setIsPublic(res.data.isPublic)
      if (res.data.photoUrl) setPhotoUrl(res.data.photoUrl)
    } finally {
      setLoading(false)
    }
  }

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) return toast.error('Please select an image file')
    if (file.size > 5 * 1024 * 1024) return toast.error('Photo must be under 5MB')

    setUploadingPhoto(true)
    try {
      const formData = new FormData()
      formData.append('photo', file)
      const res = await userApi.uploadPhoto(formData)
      setPhotoUrl(res.data.photoUrl)
      toast.success('Photo uploaded! It will appear in your next ReCast video.')
    } catch (err) {
      toast.error('Photo upload failed')
    } finally {
      setUploadingPhoto(false)
    }
  }

  const toggleVisibility = async () => {
    setTogglingVisibility(true)
    try {
      await userApi.updateVisibility(!isPublic)
      setIsPublic(!isPublic)
      toast.success(isPublic ? 'Profile set to private' : 'Profile is now public')
    } finally {
      setTogglingVisibility(false)
    }
  }

  const copyShareLink = () => {
    const url = `${window.location.origin}/profile/${profile.username}`
    navigator.clipboard.writeText(url)
    toast.success('Link copied to clipboard')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />
      </div>
    )
  }

  const hasAssessment = profile?.latestAssessment != null

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 py-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {hasAssessment ? 'Your ReCast' : 'Upload your resume'}
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              {hasAssessment
                ? `Last updated ${new Date(profile.latestAssessment.createdAt).toLocaleDateString()}`
                : 'Get your personalized career assessment and video'}
            </p>
          </div>

          {hasAssessment && (
            <div className="flex items-center gap-2">
              <button
                onClick={toggleVisibility}
                disabled={togglingVisibility}
                className="btn-secondary !py-2 !px-3 !text-sm gap-1.5"
              >
                {togglingVisibility
                  ? <Loader2 className="w-4 h-4 animate-spin" />
                  : isPublic ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />
                }
                {isPublic ? 'Public' : 'Private'}
              </button>

              {isPublic && (
                <button onClick={copyShareLink} className="btn-secondary !py-2 !px-3 !text-sm">
                  <Share2 className="w-4 h-4" />
                  Share
                </button>
              )}
            </div>
          )}
        </div>

        {/* Photo upload card — always visible, boosts video quality */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="card mb-6 flex items-center gap-5"
        >
          {/* Avatar circle */}
          <div className="relative flex-shrink-0">
            <div className="w-16 h-16 rounded-full bg-brand-50 border-2 border-brand-200 overflow-hidden flex items-center justify-center">
              {photoUrl ? (
                <img src={photoUrl} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <Camera className="w-6 h-6 text-brand-400" />
              )}
            </div>
            {photoUrl && (
              <CheckCircle2 className="w-5 h-5 text-green-500 absolute -bottom-1 -right-1 bg-white rounded-full" />
            )}
          </div>

          {/* Text + upload button */}
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-gray-800 text-sm">
              {photoUrl ? 'Photo added ✓' : 'Add your photo'}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              {photoUrl
                ? 'Your photo will be used to create a talking avatar in your video'
                : 'Upload a clear headshot — we\'ll generate an animated avatar of you explaining your career'}
            </p>
          </div>

          <label className="btn-secondary !py-2 !px-4 !text-sm cursor-pointer flex items-center gap-2 flex-shrink-0">
            {uploadingPhoto ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Camera className="w-4 h-4" />
            )}
            {photoUrl ? 'Change' : 'Upload'}
            <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} disabled={uploadingPhoto} />
          </label>
        </motion.div>

        {!hasAssessment ? (
          /* No assessment yet — show upload */
          <div className="max-w-lg mx-auto">
            <UploadZone uploadState={uploadState} setUploadState={setUploadState} onComplete={fetchProfile} />
            <p className="text-xs text-gray-400 text-center mt-3">PDF only · Max 10MB</p>
          </div>
        ) : (
          /* Has assessment — show video + cards */
          <div className="space-y-6">
            {/* Video */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="card overflow-hidden !p-0"
            >
              <VideoPlayer
                videoUrl={profile.latestAssessment.videoUrl}
                thumbnailUrl={profile.latestAssessment.thumbnailUrl}
                isPaid={profile.isPaid}
              />
            </motion.div>

            {/* Assessment cards */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <AssessmentCard assessment={profile.latestAssessment} />
            </motion.div>

            {/* Re-upload (paid) */}
            {profile.isPaid && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="card border-dashed border-2 border-gray-200 bg-transparent"
              >
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div>
                    <p className="font-medium text-gray-800 flex items-center gap-2">
                      <RefreshCw className="w-4 h-4 text-brand-500" />
                      Update your ReCast
                    </p>
                    <p className="text-sm text-gray-500 mt-0.5">Upload a new resume to regenerate your video</p>
                  </div>
                  <div className="w-full sm:w-64">
                    <UploadZone uploadState={uploadState} setUploadState={setUploadState} onComplete={fetchProfile} />
                  </div>
                </div>
              </motion.div>
            )}

            {!profile.isPaid && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="card bg-gradient-to-br from-brand-50 to-white border-brand-100"
              >
                <p className="font-semibold text-brand-700">Want to update your ReCast?</p>
                <p className="text-sm text-gray-600 mt-1 mb-4">
                  Upgrade to ReCast Pro to re-upload your resume and regenerate your video anytime.
                </p>
                <button className="btn-primary !py-2 !px-4 !text-sm">
                  Upgrade to Pro — $9.99/mo
                </button>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
