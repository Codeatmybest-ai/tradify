const migrations = [
  {
    version: 1,
    name: 'initial_schema',
    up: (db) => {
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

          // Trades table
          db.run(`
            CREATE TABLE IF NOT EXISTS trades (
              id TEXT PRIMARY KEY,
              symbol TEXT NOT NULL,
              entry_date TEXT NOT NULL,
              entry_time TEXT,
              close_date TEXT,
              close_time TEXT,
              quantity REAL NOT NULL,
              entry_price REAL,
              exit_price REAL,
              pnl REAL DEFAULT 0,
              commission REAL DEFAULT 0,
              side TEXT CHECK(side IN ('long', 'short')) DEFAULT 'long',
              status TEXT CHECK(status IN ('open', 'closed')) DEFAULT 'open',
              asset_class TEXT DEFAULT 'STK',
              currency TEXT DEFAULT 'USD',
              import_session_id INTEGER,
              user_id INTEGER DEFAULT 1,
              created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
              FOREIGN KEY (user_id) REFERENCES users(id),
              FOREIGNKEY (import_session_id) REFERENCES import_sessions(id)
            )
          `)

          // Executions table
          db.run(`
            CREATE TABLE IF NOT EXISTS executions (
              id TEXT PRIMARY KEY,
              trade_id TEXT NOT NULL,
              ib_trade_id TEXT,
              execution_date TEXT NOT NULL,
              execution_time TEXT,
              quantity REAL NOT NULL,
              price REAL NOT NULL,
              commission REAL DEFAULT 0,
              position_effect TEXT CHECK(position_effect IN ('O', 'C')) DEFAULT 'O',
              buy_sell TEXT CHECK(buy_sell IN ('BUY', 'SELL')) NOT NULL,
              exchange TEXT,
              currency TEXT DEFAULT 'USD',
              created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
              FOREIGN KEY (trade_id) REFERENCES trades(id) ON DELETE CASCADE
            )
          `)

          // Import sessions table for tracking imports
          db.run(`
            CREATE TABLE IF NOT EXISTS import_sessions (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              filename TEXT NOT NULL,
              file_type TEXT NOT NULL,
              import_date TEXT NOT NULL,
              trades_count INTEGER DEFAULT 0,
              status TEXT DEFAULT 'pending',
              file_size INTEGER DEFAULT 0,
              file_hash TEXT DEFAULT '',
              symbols_processed TEXT DEFAULT '[]',
              total_executions INTEGER DEFAULT 0,
              duplicates_skipped INTEGER DEFAULT 0,
              errors_count INTEGER DEFAULT 0
            )
          `)

          // Migration tracking table
          db.run(`
            CREATE TABLE IF NOT EXISTS schema_migrations (
              version INTEGER PRIMARY KEY,
              name TEXT NOT NULL,
              applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
          `, (err) => {
            if (err) reject(err)
            else resolve()
          })
        })
      })
    }
  }
]

async function runMigrations(db) {
  // Get current schema version
  const currentVersion = await getCurrentVersion(db)

  // Run pending migrations
  for (const migration of migrations) {
    if (migration.version > currentVersion) {
      console.log(`Running migration ${migration.version}: ${migration.name}`)

      try {
        await migration.up(db)
        await recordMigration(db, migration.version, migration.name)
        console.log(`✅ Migration ${migration.version} completed`)
      } catch (error) {
        console.error(`❌ Migration ${migration.version} failed:`, error)
        throw error
      }
    }
  }

  // Create default user if not exists
  await createDefaultUser(db)
}

function getCurrentVersion(db) {
  return new Promise((resolve) => {
    db.get(
      'SELECT MAX(version) as version FROM schema_migrations',
      [],
      (err, row) => {
        if (err) {
          // Table doesn't exist yet, start from version 0
          resolve(0)
        } else {
          resolve(row?.version || 0)
        }
      }
    )
  })
}

function recordMigration(db, version, name) {
  return new Promise((resolve, reject) => {
    db.run(
      'INSERT INTO schema_migrations (version, name) VALUES (?, ?)',
      [version, name],
      (err) => {
        if (err) reject(err)
        else resolve()
      }
    )
  })
}

function createDefaultUser(db) {
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT OR IGNORE INTO users (id, username, email) 
       VALUES (1, 'default', 'user@trackingjournal.com')`,
      [],
      (err) => {
        if (err) reject(err)
        else resolve()
      }
    )
  })
}

export { runMigrations }