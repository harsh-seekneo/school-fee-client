import React, { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import NoPermission from './NoPermission'

const ForbiddenListener: React.FC = () => {
  const [forbidden, setForbidden] = useState(false)
  const location = useLocation()

  // ✅ 403 event listener — setState callback mein hai, direct nahi
  useEffect(() => {
    const handler = () => setForbidden(true)
    window.addEventListener('app:forbidden', handler)
    return () => window.removeEventListener('app:forbidden', handler)
  }, [])

  // ✅ Route change — useEffect NAHI, directly forbidden ko
  // location ke saath derive karo — forbidden sirf tab true rahe
  // jab current path wahi ho jahan 403 aaya tha

  // Forbidden path track karo
  const [forbiddenPath, setForbiddenPath] = useState<string | null>(null)

  // 403 event pe current path save karo
  useEffect(() => {
    const handler = () => {
      setForbiddenPath(location.pathname)  // ✅ path save karo
      setForbidden(true)
    }
    window.addEventListener('app:forbidden', handler)
    return () => window.removeEventListener('app:forbidden', handler)
  }, [location.pathname])

  // ✅ Derived — agar path change ho gaya to forbidden false
  const isForbidden = forbidden && forbiddenPath === location.pathname

  if (!isForbidden) return null

  return (
    <div className="fixed inset-0 z-40 bg-white flex items-center justify-center">
      <NoPermission
        showBackButton={true}
        onBack={() => setForbidden(false)}
      />
    </div>
  )
}

export default ForbiddenListener