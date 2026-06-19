import { useState, useRef, useEffect } from 'react'
import { formatTime } from '../utils/helpers'

const ChatPanel = ({ messages, onSend, onClose }) => {
  const [text, setText]   = useState('')
  const bottomRef         = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    if (!text.trim()) return
    onSend(text)
    setText('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="w-80 h-full bg-gray-900 border-l border-gray-800
      flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4
        border-b border-gray-800">
        <h3 className="font-semibold text-white">💬 Chat</h3>
        <button onClick={onClose}
          className="text-gray-400 hover:text-white transition text-xl">
          ✕
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
        {messages.length === 0 && (
          <p className="text-gray-500 text-sm text-center mt-8">
            No messages yet. Say hello! 👋
          </p>
        )}
        {messages.map((msg, i) => (
          <div key={i}
            className={`flex flex-col ${msg.isOwn ? 'items-end' : 'items-start'}`}>
            {!msg.isOwn && (
              <span className="text-xs text-gray-400 mb-1 ml-1">
                {msg.senderName || msg.sender?.name}
              </span>
            )}
            <div className={`max-w-[85%] px-3 py-2 rounded-2xl text-sm
              ${msg.isOwn
                ? 'bg-primary-600 text-white rounded-br-none'
                : 'bg-gray-700 text-gray-100 rounded-bl-none'
              }`}>
              {msg.text}
            </div>
            <span className="text-xs text-gray-500 mt-1">
              {formatTime(msg.timestamp)}
            </span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-800">
        <div className="flex gap-2">
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            rows={1}
            className="flex-1 bg-gray-800 text-white placeholder-gray-500
              rounded-xl px-3 py-2 text-sm resize-none focus:outline-none
              focus:ring-1 focus:ring-primary-500"
          />
          <button onClick={handleSend}
            disabled={!text.trim()}
            className="bg-primary-600 hover:bg-primary-700 disabled:opacity-40
              text-white px-3 py-2 rounded-xl transition text-lg">
            ➤
          </button>
        </div>
      </div>
    </div>
  )
}
export default ChatPanel