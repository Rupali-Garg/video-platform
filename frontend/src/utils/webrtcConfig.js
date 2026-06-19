export const rtcConfig = {
  iceServers: [
    // Google's free STUN servers
    // Used to discover your public IP address
    { urls: 'stun:stun.l.google.com:19302'  },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun3.l.google.com:19302' },
  ],
  // How many ICE candidates to gather at once
  iceCandidatePoolSize: 10,
}

// For production, add a TURN server like this:
// TURN is needed when users are behind strict firewalls
// Free option: use Metered.ca or Twilio
//
// {
//   urls:       'turn:your-turn-server.com:3478',
//   username:   'your-username',
//   credential: 'your-password',
// }