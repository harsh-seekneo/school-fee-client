import { useEffect } from 'react'
import { useAppDispatch } from '../app/hooks'
import { initializeAuth } from '../features/auth/authSlice'

export default function AuthBootstrap() {
  const dispatch = useAppDispatch()

  useEffect(() => {
    void dispatch(initializeAuth())
  }, [dispatch])

  return null
}
