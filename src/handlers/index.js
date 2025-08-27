
import tradeHandlers from './tradeHandlers.js'
import importHandlers from './importHandlers.js'
import databaseHandlers from './databaseHandlers.js'
import fileHandlers from './fileHandlers.js'

export default function setupIPCHandlers(db) {
  return {
    ...tradeHandlers(db),
    ...importHandlers(db),
    ...databaseHandlers(db),
    ...fileHandlers()
  }
}
