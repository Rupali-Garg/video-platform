import { useEffect } from 'react'

const Toast = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const t = setTimeout(onClose, 3000)
    return () => clearTimeout(t)
  }, [onClose])

  const colors = {
    success: 'bg-green-600',
    error:   'bg-red-600',
    info:    'bg-blue-600',
  }
  return (
    <div className={`fixed bottom-6 right-6 z-50 ${colors[type]}
      text-white px-6 py-3 rounded-xl shadow-xl animate-bounce`}>
      {message}
    </div>
  )
}
export default Toast