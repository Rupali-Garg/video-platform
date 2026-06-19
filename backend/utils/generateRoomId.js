import { customAlphabet } from 'nanoid'

const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789'
const nanoid   = customAlphabet(alphabet, 4)

export const generateRoomId = () => {
  return `${nanoid()}-${nanoid()}-${nanoid()}`
}