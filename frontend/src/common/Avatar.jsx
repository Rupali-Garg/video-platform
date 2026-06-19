import { getInitials } from '../utils/helpers'

const Avatar = ({ name = '', src = '', size = 'md', className = '' }) => {
  const sizes = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-14 w-14 text-lg',
  }
  if (src) return (
    <img src={src} alt={name}
      className={`${sizes[size]} rounded-full object-cover ${className}`} />
  )
  return (
    <div className={`${sizes[size]} rounded-full bg-primary-600
      flex items-center justify-center text-white font-bold ${className}`}>
      {getInitials(name)}
    </div>
  )
}
export default Avatar