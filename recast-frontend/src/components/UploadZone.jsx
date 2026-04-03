import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, FileText, Loader2, CheckCircle2, AlertCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { resumeApi } from '../services/api'
import toast from 'react-hot-toast'

const MAX_SIZE = 10 * 1024 * 1024 // 10MB

export default function UploadZone({ uploadState, setUploadState, onComplete }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [progress, setProgress] = useState(0)
  const [fileName, setFileName] = useState('')
  const [resumeId, setResumeId] = useState(null)

  const processUpload = async (file) => {
    if (!user) {
      // Store file intent and redirect to signup
      sessionStorage.setItem('pendingUpload', 'true')
      navigate('/signup', { state: { file } })
      return
    }

    setFileName(file.name)
    setUploadState('uploading')
    setProgress(0)

    try {
      const res = await resumeApi.upload(file, setProgress)
      setResumeId(res.data.resumeId)
      setUploadState('processing')
      pollForCompletion(res.data.resumeId)
    } catch {
      setUploadState('idle')
    }
  }

  const pollForCompletion = (id) => {
    const interval = setInterval(async () => {
      try {
        const res = await resumeApi.getStatus(id)
        if (res.data.status === 'COMPLETED') {
          clearInterval(interval)
          setUploadState('done')
          setTimeout(() => {
            if (onComplete) {
              onComplete()
              setUploadState('idle')
            } else {
              navigate('/dashboard')
            }
          }, 1200)
        } else if (res.data.status === 'FAILED') {
          clearInterval(interval)
          setUploadState('idle')
          toast.error('Processing failed. Please try again.')
        }
      } catch {
        clearInterval(interval)
        setUploadState('idle')
      }
    }, 3000)
  }

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    if (rejectedFiles.length > 0) {
      const err = rejectedFiles[0].errors[0]
      if (err.code === 'file-too-large') toast.error('File must be under 10MB')
      else if (err.code === 'file-invalid-type') toast.error('Only PDF files are accepted')
      return
    }
    if (acceptedFiles.length > 0) processUpload(acceptedFiles[0])
  }, [user])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxSize: MAX_SIZE,
    maxFiles: 1,
    disabled: uploadState !== 'idle'
  })

  return (
    <AnimatePresence mode="wait">
      {uploadState === 'idle' && (
        <motion.div
          key="dropzone"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          {...getRootProps()}
          className={`
            relative w-full rounded-2xl border-2 border-dashed p-10 text-center cursor-pointer
            transition-all duration-200 outline-none
            ${isDragActive
              ? 'border-brand-400 bg-brand-50 scale-[1.02]'
              : 'border-gray-200 hover:border-brand-300 hover:bg-gray-50'
            }
          `}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center gap-3">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors duration-200 ${isDragActive ? 'bg-brand-100' : 'bg-gray-100'}`}>
              <Upload className={`w-6 h-6 transition-colors duration-200 ${isDragActive ? 'text-brand-500' : 'text-gray-400'}`} />
            </div>
            <div>
              <p className="font-semibold text-gray-800">
                {isDragActive ? 'Drop it here' : 'Drop your resume here'}
              </p>
              <p className="text-sm text-gray-400 mt-1">
                or <span className="text-brand-500 font-medium">browse files</span>
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {uploadState === 'uploading' && (
        <motion.div
          key="uploading"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="w-full rounded-2xl border border-gray-200 bg-white p-8 text-center"
        >
          <div className="flex items-center gap-3 mb-4 justify-center">
            <FileText className="w-5 h-5 text-brand-500" />
            <span className="text-sm font-medium text-gray-700 truncate max-w-[200px]">{fileName}</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
            <motion.div
              className="h-2 bg-gradient-to-r from-brand-400 to-brand-500 rounded-full"
              initial={{ width: '0%' }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <p className="text-xs text-gray-400 mt-3">Uploading… {progress}%</p>
        </motion.div>
      )}

      {uploadState === 'processing' && (
        <motion.div
          key="processing"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="w-full rounded-2xl border border-gray-200 bg-white p-10 text-center"
        >
          <div className="flex justify-center mb-4">
            <div className="relative">
              <div className="w-14 h-14 rounded-2xl bg-brand-50 flex items-center justify-center">
                <Loader2 className="w-6 h-6 text-brand-500 animate-spin" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-brand-400 animate-pulse-slow" />
            </div>
          </div>
          <p className="font-semibold text-gray-900">Analyzing your career…</p>
          <p className="text-sm text-gray-400 mt-1">Parsing resume · Fetching market data · Building your video</p>
          <p className="text-xs text-gray-300 mt-3">This takes about 60–90 seconds</p>
        </motion.div>
      )}

      {uploadState === 'done' && (
        <motion.div
          key="done"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          className="w-full rounded-2xl border border-green-200 bg-green-50 p-10 text-center"
        >
          <div className="flex justify-center mb-4">
            <CheckCircle2 className="w-12 h-12 text-green-500" />
          </div>
          <p className="font-semibold text-gray-900">Your ReCast is ready!</p>
          <p className="text-sm text-gray-500 mt-1">Redirecting to your dashboard…</p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
