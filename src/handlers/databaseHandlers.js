

export default function setupDatabaseHandlers(db) {
  return {
    // Initialize database schema
    'db:initialize': async () => {
      return new Promise((resolve, reject) => {
        db.serialize(() => {
          // Users table
          db.run(`
            CREATE TABLE IF NOT EXISTS users (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              username TEXT UNIQUE NOT NULL,
              email TEXT,
              base_currency TEXT DEFAULT 'USD',
              display_currency TEXT DEFAULT 'USD',
              theme TEXT DEFAULT 'dark',
              created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
          `)

          // Create default user if not exists
          db.run(`
            INSERT OR IGNORE INTO users (id, username, email) 
            VALUES (1, 'default', 'user@trackingjournal.com')
          `, (err) => {
            if (err) reject(err)
            else resolve({ success: true })
          })
        })
      })
    },

    // Test database connection
    'db:test': async () => {
      return new Promise((resolve, reject) => {
        db.get('SELECT 1 as test', [], (err, row) => {
          if (err) reject(err)
          else resolve({ connected: true, test: row.test })
        })
      })
    }
  }
}