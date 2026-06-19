import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { userService } from '../services/userService'
import Input from '../common/Input'
import Button from '../common/Button'
import Avatar from '../common/Avatar'

const ProfilePage = () => {
  const { user }          = useAuth()
  const [name, setName]   = useState(user?.name || '')
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSave = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await userService.updateProfile({ name })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      alert('Update failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <div className="card">
        <div className="flex flex-col items-center mb-8">
          <Avatar name={user?.name} size="lg" className="mb-3" />
          <h2 className="text-xl font-bold">{user?.name}</h2>
          <p className="text-gray-500 text-sm">{user?.email}</p>
        </div>
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <Input
            label="Full Name" name="name" value={name}
            onChange={e => setName(e.target.value)}
          />
          <Input
            label="Email" name="email" value={user?.email}
            disabled type="email"
          />
          <Button type="submit" fullWidth disabled={loading}>
            {saved ? '✅ Saved!' : loading ? 'Saving...' : 'Save Changes'}
          </Button>
        </form>
      </div>
    </div>
  )
}
export default ProfilePage