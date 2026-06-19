export const formatTime = (date) => {
  return new Date(date).toLocaleTimeString([], {
    hour: '2-digit', minute: '2-digit'
  })
}

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString([], {
    year: 'numeric', month: 'short', day: 'numeric'
  })
}

export const getInitials = (name = '') => {
  return name.split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}