
import { parseInteractiveBrokers } from '../utils/brokers/InteractiveBrokers/index.js'

export default function setupImportHandlers(db) {
  return {
    // Import trades from file content
    'import:parseTrades': async (event, { content, filename, fileType }) => {
      try {
        const result = await parseInteractiveBrokers(content, filename, fileType)
        return result
      } catch (error) {
        throw new Error(`Import parsing failed: ${error.message}`)
      }
    },

    // Save imported trades to database
    'import:saveTrades': async (event, { trades, executions, importSession }) => {
      return new Promise((resolve, reject) => {
        db.serialize(() => {
          db.run('BEGIN TRANSACTION')

          try {
            // Insert import session
            db.run(`
              INSERT INTO import_sessions (filename, file_type, import_date, trades_count, status)
              VALUES (?, ?, ?, ?, ?)
            `, [
              importSession.filename,
              importSession.fileType,
              importSession.importDate,
              importSession.tradesCount,
              'completed'
            ], function(err) {
              if (err) throw err

              const sessionId = this.lastID

              // Insert trades
              const tradeStmt = db.prepare(`
                INSERT INTO trades (
                  id, symbol, entry_date, entry_time, close_date, close_time,
                  quantity, entry_price, exit_price, pnl, commission,
                  side, status, asset_class, currency, import_session_id
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
              `)

              trades.forEach(trade => {
                tradeStmt.run([
                  trade.id, trade.symbol, trade.entryDate, trade.entryTime,
                  trade.closeDate, trade.closeTime, trade.quantity,
                  trade.entryPrice, trade.exitPrice, trade.pnl, trade.commission,
                  trade.side, trade.status, trade.assetClass, trade.currency, sessionId
                ])
              })
              tradeStmt.finalize()

              // Insert executions
              const execStmt = db.prepare(`
                INSERT INTO executions (
                  id, trade_id, ib_trade_id, execution_date, execution_time,
                  quantity, price, commission, position_effect, buy_sell,
                  exchange, currency
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
              `)

              executions.forEach(exec => {
                execStmt.run([
                  exec.id, exec.tradeId, exec.ibTradeId, exec.executionDate,
                  exec.executionTime, exec.quantity, exec.price, exec.commission,
                  exec.positionEffect, exec.buySell, exec.exchange, exec.currency
                ])
              })
              execStmt.finalize()

              db.run('COMMIT')
              resolve({
                success: true,
                sessionId,
                tradesImported: trades.length,
                executionsImported: executions.length
              })
            })
          } catch (error) {
            db.run('ROLLBACK')
            reject(error)
          }
        })
      })
    },

    // Get import history
    'import:getHistory': async () => {
      return new Promise((resolve, reject) => {
        db.all(`
          SELECT 
            id,
            filename,
            file_type,
            import_date,
            trades_count,
            status,
            file_size,
            file_hash,
            symbols_processed,
            total_executions,
            duplicates_skipped,
            errors_count
          FROM import_sessions
          ORDER BY import_date DESC
          LIMIT 50
        `, [], (err, rows) => {
          if (err) reject(err)
          else resolve(rows || [])
        })
      })
    },

    // Store import session details
    'import:storeSession': async (event, sessionData) => {
      return new Promise((resolve, reject) => {
        db.run(`
          INSERT INTO import_sessions (
            filename, file_type, import_date, trades_count, status,
            file_size, file_hash, symbols_processed, total_executions,
            duplicates_skipped, errors_count
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          sessionData.filename,
          sessionData.fileType,
          sessionData.importDate || new Date().toISOString(),
          sessionData.tradesCount || 0,
          sessionData.status || 'completed',
          sessionData.fileSize || 0,
          sessionData.fileHash || '',
          JSON.stringify(sessionData.symbols || []),
          sessionData.totalExecutions || 0,
          sessionData.duplicatesSkipped || 0,
          sessionData.errorsCount || 0
        ], function(err) {
          if (err) reject(err)
          else resolve({ sessionId: this.lastID, success: true })
        })
      })
    }
  }
}