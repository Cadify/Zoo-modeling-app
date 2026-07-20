import { sendMenuAction } from '@src/menu/channels'
import type { ZooMenuItemConstructorOptions } from '@src/menu/roles'
import type { BrowserWindow } from 'electron'

export const cadifyRole = (
  mainWindow: BrowserWindow
): ZooMenuItemConstructorOptions => {
  return {
    label: 'Cadify',
    submenu: [
      {
        label: 'Construct Masskette',
        id: 'Cadify.Construct masskette',
        click: sendMenuAction(mainWindow, 'Cadify.Construct masskette'),
      },
      {
        label: 'Collect X-Direction Stations',
        id: 'Cadify.Collect X-direction stations',
        click: sendMenuAction(
          mainWindow,
          'Cadify.Collect X-direction stations'
        ),
      },
      {
        label: 'Collect Y-Direction Stations',
        id: 'Cadify.Collect Y-direction stations',
        click: sendMenuAction(
          mainWindow,
          'Cadify.Collect Y-direction stations'
        ),
      },
      {
        label: 'Collect Z-Direction Stations',
        id: 'Cadify.Collect Z-direction stations',
        click: sendMenuAction(
          mainWindow,
          'Cadify.Collect Z-direction stations'
        ),
      },
    ],
  }
}
