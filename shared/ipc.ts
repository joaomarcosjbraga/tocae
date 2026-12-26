import type { MediaMetadata, VideoThumbnail } from './media'
import type { MediaTrack } from './mediaTracks'

export const IPC_CHANNELS = {
  COMMAND: 'app:command',
  MEDIA_PICK: 'media:pick',
  MEDIA_METADATA_GET: 'media:metadata:get',
  MEDIA_VIDEO_THUMBNAIL_GET: 'media:video-thumbnail:get',
  MEDIA_VIDEO_FRAME_CAPTURE: 'media:video-frame:capture',
  MEDIA_TRACKS_GET: 'media:tracks:get',
  MEDIA_TRACK_AUDIO_CREATE: 'media:track-audio:create',
  MEDIA_MOV_PLAYBACK_CREATE: 'media:mov-playback:create',
  MEDIA_MOV_PLAYBACK_CANCEL: 'media:mov-playback:cancel',
  MEDIA_MOV_PLAYBACK_PROGRESS: 'media:mov-playback:progress',
  MEDIA_TRACK_SUBTITLE_EXTRACT: 'media:track-subtitle:extract',
  MEDIA_TRACK_OUTPUT_RELEASE: 'media:track-output:release',
  RELEASES_OPEN: 'releases:open',
  RENDERER_READY: 'renderer:ready',
  WINDOW_MINIMIZE: 'window:minimize',
  WINDOW_TOGGLE_MAXIMIZE: 'window:toggle-maximize',
  WINDOW_CLOSE: 'window:close',
  WINDOW_IS_MAXIMIZED: 'window:is-maximized',
  WINDOW_STATE: 'window:state',
} as const

export type AppCommand =
  | { type: 'play-media'; paths: string[] }
  | { type: 'update-available'; version: string }

export interface MovPlaybackProgress {
  requestId: string
  progress: number
}

export interface TocaeApi {
  onCommand(callback: (command: AppCommand) => void): () => void
  notifyRendererReady(): void
  openMediaDialog(): Promise<void>
  getMediaTracks(filePath: string): Promise<MediaTrack[]>
  cancelMovPlayback(requestId: string): void
  onMovPlaybackProgress(callback: (progress: MovPlaybackProgress) => void): () => void
  createMovPlayback(filePath: string, requestId: string, preserveHdr: boolean): Promise<string>
  createAudioTrackPlayback(
    filePath: string,
    streamIndex: number,
    preserveHdr: boolean,
  ): Promise<string>
  extractSubtitleTrack(filePath: string, streamIndex: number): Promise<string>
  releaseMediaTrackOutput(outputPath: string): Promise<void>
  getMediaMetadata(filePath: string): Promise<MediaMetadata>
  getVideoThumbnail(filePath: string): Promise<VideoThumbnail | null>
  captureVideoFrame(filePath: string, timestamp: number): Promise<boolean>
  openReleasesPage(): Promise<void>
  minimizeWindow(): Promise<void>
  toggleMaximizeWindow(): Promise<void>
  closeWindow(): Promise<void>
  isWindowMaximized(): Promise<boolean>
  onWindowStateChange(callback: (isMaximized: boolean) => void): () => void
  getPathForFile(file: File): string
}
