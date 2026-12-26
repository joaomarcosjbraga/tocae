import { contextBridge, ipcRenderer, webUtils } from 'electron'
import type { IpcRendererEvent } from 'electron'
import { IPC_CHANNELS } from '@shared/ipc'
import type {
  AppCommand,
  MovPlaybackProgress,
  TocaeApi,
} from '@shared/ipc'
import type { MediaMetadata, VideoThumbnail } from '@shared/media'
import type { MediaTrack } from '@shared/mediaTracks'

const api: TocaeApi = {
  onCommand(callback) {
    const listener = (_event: IpcRendererEvent, command: AppCommand) => callback(command)
    ipcRenderer.on(IPC_CHANNELS.COMMAND, listener)
    return () => ipcRenderer.off(IPC_CHANNELS.COMMAND, listener)
  },
  notifyRendererReady: () => ipcRenderer.send(IPC_CHANNELS.RENDERER_READY),
  openMediaDialog: () => ipcRenderer.invoke(IPC_CHANNELS.MEDIA_PICK),
  getMediaTracks: (filePath: string) =>
    ipcRenderer.invoke(IPC_CHANNELS.MEDIA_TRACKS_GET, filePath) as Promise<MediaTrack[]>,
  createMovPlayback: (filePath: string, requestId: string, preserveHdr: boolean) =>
    ipcRenderer.invoke(
      IPC_CHANNELS.MEDIA_MOV_PLAYBACK_CREATE,
      filePath,
      requestId,
      preserveHdr,
    ) as Promise<string>,
  cancelMovPlayback: (requestId: string) => {
    ipcRenderer.send(IPC_CHANNELS.MEDIA_MOV_PLAYBACK_CANCEL, requestId)
  },
  onMovPlaybackProgress(callback) {
    const listener = (_event: IpcRendererEvent, progress: MovPlaybackProgress) => callback(progress)
    ipcRenderer.on(IPC_CHANNELS.MEDIA_MOV_PLAYBACK_PROGRESS, listener)
    return () => ipcRenderer.off(IPC_CHANNELS.MEDIA_MOV_PLAYBACK_PROGRESS, listener)
  },
  createAudioTrackPlayback: (filePath: string, streamIndex: number, preserveHdr: boolean) =>
    ipcRenderer.invoke(
      IPC_CHANNELS.MEDIA_TRACK_AUDIO_CREATE,
      filePath,
      streamIndex,
      preserveHdr,
    ) as Promise<string>,
  extractSubtitleTrack: (filePath: string, streamIndex: number) =>
    ipcRenderer.invoke(
      IPC_CHANNELS.MEDIA_TRACK_SUBTITLE_EXTRACT,
      filePath,
      streamIndex,
    ) as Promise<string>,
  releaseMediaTrackOutput: (outputPath: string) =>
    ipcRenderer.invoke(IPC_CHANNELS.MEDIA_TRACK_OUTPUT_RELEASE, outputPath),
  getMediaMetadata: (filePath: string) =>
    ipcRenderer.invoke(IPC_CHANNELS.MEDIA_METADATA_GET, filePath) as Promise<MediaMetadata>,
  getVideoThumbnail: (filePath: string) =>
    ipcRenderer.invoke(
      IPC_CHANNELS.MEDIA_VIDEO_THUMBNAIL_GET,
      filePath,
    ) as Promise<VideoThumbnail | null>,
  captureVideoFrame: (filePath: string, timestamp: number) =>
    ipcRenderer.invoke(IPC_CHANNELS.MEDIA_VIDEO_FRAME_CAPTURE, filePath, timestamp) as Promise<boolean>,
  openReleasesPage: () => ipcRenderer.invoke(IPC_CHANNELS.RELEASES_OPEN),
  minimizeWindow: () => ipcRenderer.invoke(IPC_CHANNELS.WINDOW_MINIMIZE),
  toggleMaximizeWindow: () => ipcRenderer.invoke(IPC_CHANNELS.WINDOW_TOGGLE_MAXIMIZE),
  closeWindow: () => ipcRenderer.invoke(IPC_CHANNELS.WINDOW_CLOSE),
  isWindowMaximized: () => ipcRenderer.invoke(IPC_CHANNELS.WINDOW_IS_MAXIMIZED),
  onWindowStateChange(callback) {
    const listener = (_event: IpcRendererEvent, isMaximized: boolean) => callback(isMaximized)
    ipcRenderer.on(IPC_CHANNELS.WINDOW_STATE, listener)
    return () => ipcRenderer.off(IPC_CHANNELS.WINDOW_STATE, listener)
  },
  getPathForFile: (file: File) => webUtils.getPathForFile(file),
}

contextBridge.exposeInMainWorld('tocae', api)
