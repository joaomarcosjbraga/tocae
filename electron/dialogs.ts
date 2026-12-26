import { dialog, ipcMain } from 'electron'
import { IPC_CHANNELS } from '@shared/ipc'
import { MEDIA_EXTENSIONS } from '@shared/media'
import { translate } from '@shared/i18n'
import { sendCommand } from './commands'
import { getMainWindow } from './windows'

export async function openMediaDialog(): Promise<void> {
  const window = getMainWindow()
  if (!window) return

  const result = await dialog.showOpenDialog(window, {
    title: translate('dialog.openTitle'),
    properties: ['openFile'],
    filters: [
      { name: translate('dialog.mediaFilter'), extensions: [...MEDIA_EXTENSIONS] },
      { name: translate('dialog.allFilesFilter'), extensions: ['*'] },
    ],
  })

  if (result.canceled || result.filePaths.length === 0) return
  sendCommand({ type: 'play-media', paths: result.filePaths })
}

export function registerDialogIpc(): void {
  ipcMain.handle(IPC_CHANNELS.MEDIA_PICK, () => openMediaDialog())
}
