import { useEffect } from 'react'
import Scene from './components/Scene'
import UI from './components/UI'
import { resumeAudio } from './lib/audio'

export default function App() {
  // Browsers keep the AudioContext suspended until the first real gesture.
  useEffect(() => {
    const wake = () => resumeAudio()
    window.addEventListener('pointerdown', wake, { once: true })
    window.addEventListener('keydown', wake, { once: true })
    return () => {
      window.removeEventListener('pointerdown', wake)
      window.removeEventListener('keydown', wake)
    }
  }, [])

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[#0a0a0c]">
      <Scene />
      <UI />
    </main>
  )
}
