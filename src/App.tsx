import { useCallback, useState } from 'react'
import PlayerScreen from './components/player/PlayerScreen'
import WindowTitleBar from './components/WindowTitleBar'
import styles from './App.module.css'

function App() {
  const [immersiveMode, setImmersiveMode] = useState(false)

  const handleImmersiveModeChange = useCallback((immersive: boolean) => {
    setImmersiveMode(immersive)
  }, [])

  return (
    <div
      className={`${styles.app} ${immersiveMode ? styles.immersive : ''}`}
      data-window-shell
    >
      <WindowTitleBar compact overlay={immersiveMode} />
      <main className={`${styles.content} ${styles.playerContent}`}>
        <PlayerScreen
          onImmersiveModeChange={handleImmersiveModeChange}
        />
      </main>
    </div>
  )
}

export default App