import { useCallback, useEffect, useMemo, useState } from 'react'
import type { MediaMetadata } from '@shared/media'
import { DEFAULT_LOCALE } from '@shared/i18n'
import { mediaTypeForPath } from '@shared/media'
import Toast from '../Toast'
import { useI18n } from '../../i18n'
import { readPlaybackPreferences, savePlaybackPreferences } from '../../player/playbackPreferences'
import { baseNameFor } from '../../utils/format'
import { isMediaFile, toMediaUrl } from '../../utils/media'
import { summarizeMediaMetadata } from '../../utils/mediaMetadata'
import VideoPlayer from './VideoPlayer'
import styles from './PlayerScreen.module.css'

type PlayerScreenProps = {
  onImmersiveModeChange: (immersive: boolean) => void
}

function PlayerScreen({ onImmersiveModeChange }: PlayerScreenProps) {
  const { t } = useI18n()
  const api = window.tocae
  const [currentMediaPath, setCurrentMediaPath] = useState<string | null>(null)
  const [playbackError, setPlaybackError] = useState<'error.unresolved' | 'error.playback' | null>(null)
  const [updateVersion, setUpdateVersion] = useState<string | null>(null)
  const [playerControlsVisible, setPlayerControlsVisible] = useState(true)
  const [playbackPreferences, setPlaybackPreferences] = useState(readPlaybackPreferences)
  const [mediaMetadataState, setMediaMetadataState] = useState<{
    path: string
    metadata: MediaMetadata
  } | null>(null)
  const [mediaElementMetadataState, setMediaElementMetadataState] = useState<{
    path: string
    metadata: Pick<MediaMetadata, 'duration' | 'width' | 'height'>
  } | null>(null)

  const mediaType = currentMediaPath ? mediaTypeForPath(currentMediaPath) : null
  const mediaMetadata =
    mediaMetadataState?.path === currentMediaPath ? mediaMetadataState.metadata : null
  const mediaElementMetadata =
    mediaElementMetadataState?.path === currentMediaPath
      ? mediaElementMetadataState.metadata
      : null
  const currentMetadata =
    mediaMetadata && mediaElementMetadata
      ? { ...mediaMetadata, ...mediaElementMetadata }
      : mediaMetadata
  const mediaTitle = mediaMetadata?.title || (currentMediaPath ? baseNameFor(currentMediaPath) : '')
  const mediaSubtitle =
    currentMetadata && mediaType
      ? summarizeMediaMetadata(mediaType, currentMetadata, DEFAULT_LOCALE)
      : ''

  useEffect(() => {
    if (!api || !currentMediaPath) return
    let active = true
    void api
      .getMediaMetadata(currentMediaPath)
      .then((metadata) => {
        if (active) setMediaMetadataState({ path: currentMediaPath, metadata })
      })
      .catch((error: unknown) => {
        console.error(`Could not load player metadata for "${currentMediaPath}"`, error)
      })
    return () => {
      active = false
    }
  }, [api, currentMediaPath])

  useEffect(() => {
    if (!api) return
    return api.onCommand((command) => {
      switch (command.type) {
        case 'play-media':
          if (command.paths[0]) {
            setPlaybackError(null)
            setCurrentMediaPath(command.paths[0])
          }
          break
        case 'update-available':
          setUpdateVersion(command.version)
          break
      }
    })
  }, [api])

  useEffect(() => {
    if (api) api.notifyRendererReady()
  }, [api])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target instanceof HTMLSelectElement) return
      if (target instanceof HTMLInputElement && target.type !== 'range') return

      if (
        (event.ctrlKey || event.metaKey) &&
        (event.key === 'o' || event.key === 'O')
      ) {
        event.preventDefault()
        void api?.openMediaDialog()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [api])

  const handleMediaElementMetadata = useCallback(
    (metadata: Pick<MediaMetadata, 'duration' | 'width' | 'height'>) => {
      if (currentMediaPath) {
        setMediaElementMetadataState({ path: currentMediaPath, metadata })
      }
    },
    [currentMediaPath],
  )

  const handleFilesSelected = useCallback(
    (files: File[]) => {
      for (const file of files) {
        if (!isMediaFile(file)) continue
        const filePath = api ? api.getPathForFile(file) : ''
        if (filePath) {
          setPlaybackError(null)
          setCurrentMediaPath(filePath)
          return
        }
      }
      setPlaybackError('error.unresolved')
    },
    [api],
  )

  const handleRepeatCurrentChange = useCallback(
    (repeatCurrent: boolean) => {
      const next = { ...playbackPreferences, repeatCurrent }
      setPlaybackPreferences(next)
      savePlaybackPreferences(next)
    },
    [playbackPreferences],
  )

  const immersiveMode =
    mediaType === 'video' || mediaType === 'image' || mediaType === 'audio'

  useEffect(() => {
    onImmersiveModeChange(immersiveMode)
    return () => onImmersiveModeChange(false)
  }, [immersiveMode, onImmersiveModeChange])

  const errorMessage = playbackError ? t(playbackError) : null
  const title = useMemo(
    () => mediaTitle || t('player.sessionTitle'),
    [mediaTitle, t],
  )

  function handleOpenReleases() {
    void api?.openReleasesPage().catch((error: unknown) => {
      console.error('Could not open the Tocaê releases page', error)
    })
  }

  return (
    <div className={styles.screen}>
      <section
        className={`${styles.workspace} ${immersiveMode ? styles.immersiveMediaWorkspace : ''}`}
      >
        <div className={styles.pageStack}>
          <div className={styles.playbackPage}>
            <header
              className={`${styles.workspaceHeader} ${
                playerControlsVisible ? '' : styles.workspaceHeaderHidden
              }`}
            >
              <div className={styles.mediaHeading}>
                <h1 className={styles.mediaTitle}>{title}</h1>
                {mediaSubtitle && <p className={styles.mediaSubtitle}>{mediaSubtitle}</p>}
              </div>
            </header>

            <div className={styles.layout}>
              <div className={styles.stage}>
                <VideoPlayer
                  source={currentMediaPath ? toMediaUrl(currentMediaPath) : null}
                  filePath={currentMediaPath}
                  mediaType={mediaType}
                  title={title}
                  audioArtwork={mediaMetadata?.coverArt ?? null}
                  onMediaMetadata={handleMediaElementMetadata}
                  immersive={immersiveMode}
                  loopCurrent={playbackPreferences.repeatCurrent}
                  onLoopCurrentChange={handleRepeatCurrentChange}
                  message={errorMessage}
                  onFailed={() => setPlaybackError('error.playback')}
                  onFilesSelected={handleFilesSelected}
                  onControlsVisibilityChange={setPlayerControlsVisible}
                />
              </div>
            </div>
          </div>
        </div>
        {updateVersion && (
          <Toast
            message={t('updates.available', { version: updateVersion })}
            actionLabel={t('updates.viewRelease')}
            actionIcon="external"
            onAction={handleOpenReleases}
            onDismiss={() => setUpdateVersion(null)}
            durationMs={12000}
          />
        )}
      </section>
    </div>
  )
}

export default PlayerScreen
