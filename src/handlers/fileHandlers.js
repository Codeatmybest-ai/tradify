
import { dialog } from 'electron'
import { promises as fs } from 'fs'

export default function setupFileHandlers() {
  return {
    'dialog:openFile': async (event, filters) => {
      const result = await dialog.showOpenDialog({
        properties: ['openFile', 'multiSelections'],
        filters: filters || [
          { name: 'Trading Files', extensions: ['csv', 'tlg'] },
          { name: 'All Files', extensions: ['*'] }
        ]
      })
      
      return result
    },

    'file:read': async (event, filePath) => {
      try {
        const content = await fs.readFile(filePath, 'utf8')
        return { success: true, content }
      } catch (error) {
        return { success: false, error: error.message }
      }
    }
  }
}
