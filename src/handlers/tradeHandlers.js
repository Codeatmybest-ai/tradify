


export default function setupTradeHandlers(db) {
  return {
    // Get all trades
    'trades:getAll': async () => {
      return new Promise((resolve, reject) => {
        db.all(`
          SELECT t.*, 
                 COUNT(e.id) as execution_count,
                 SUM(e.quantity) as total_quantity,
                 AVG(e.price) as avg_price
          FROM trades t
          LEFT JOIN executions e ON t.id = e.trade_id
          GROUP BY t.id
          ORDER BY t.entry_date DESC
        `, [], (err, rows) => {
          if (err) reject(err)
          else resolve(rows || [])
        })
      })
    },

    // Get trade by ID
    'trades:getById': async (event, tradeId) => {
      return new Promise((resolve, reject) => {
        db.get(`
          SELECT * FROM trades WHERE id = ?
        `, [tradeId], (err, row) => {
          if (err) reject(err)
          else resolve(row)
        })
      })
    },

    // Get executions for trade
    'trades:getExecutions': async (event, tradeId) => {
      return new Promise((resolve, reject) => {
        db.all(`
          SELECT * FROM executions 
          WHERE trade_id = ? 
          ORDER BY execution_date ASC, execution_time ASC
        `, [tradeId], (err, rows) => {
          if (err) reject(err)
          else resolve(rows || [])
        })
      })
    },

    // Delete trades
    'trades:delete': async (event, tradeIds) => {
      return new Promise((resolve, reject) => {
        const placeholders = tradeIds.map(() => '?').join(',')
        
        db.serialize(() => {
          db.run('BEGIN TRANSACTION')
          
          // Delete executions first
          db.run(`DELETE FROM executions WHERE trade_id IN (${placeholders})`, tradeIds)
          
          // Delete trades
          db.run(`DELETE FROM trades WHERE id IN (${placeholders})`, tradeIds, function(err) {
            if (err) {
              db.run('ROLLBACK')
              reject(err)
            } else {
              db.run('COMMIT')
              resolve({ deletedCount: this.changes })
            }
          })
        })
      })
    },

    // Update trade
    'trades:update': async (event, tradeId, updates) => {
      return new Promise((resolve, reject) => {
        const fields = Object.keys(updates).map(key => `${key} = ?`).join(', ')
        const values = Object.values(updates)
        values.push(tradeId)
        
        db.run(`
          UPDATE trades SET ${fields} WHERE id = ?
        `, values, function(err) {
          if (err) reject(err)
          else resolve({ updated: this.changes > 0 })
        })
      })
    }
  }
}
