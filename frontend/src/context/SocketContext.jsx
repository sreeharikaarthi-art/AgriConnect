import { createContext, useContext, useEffect, useState } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from './AuthContext'

const SocketContext = createContext(null)

export const useSocket = () => useContext(SocketContext)

export function SocketProvider({ children }) {
  const [socket, setSocket] = useState(null)
  const [livePrices, setLivePrices] = useState([])
  const { user } = useAuth()

  useEffect(() => {
    const socketUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'
    const s = io(socketUrl, { transports: ['websocket', 'polling'] })
    setSocket(s)

    s.on('connect', () => console.log('🔌 Socket connected'))
    s.emit('subscribe:prices')

    s.on('price:live', (price) => {
      setLivePrices(prev => {
        const updated = [price, ...prev].slice(0, 20)
        return updated
      })
    })

    return () => { s.disconnect() }
  }, [])

  useEffect(() => {
    if (socket && user) {
      socket.emit('join', user._id)
    }
  }, [socket, user])

  return (
    <SocketContext.Provider value={{ socket, livePrices }}>
      {children}
    </SocketContext.Provider>
  )
}
