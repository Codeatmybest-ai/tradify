import sqlite3 from 'sqlite3'
import path from 'path'
import { app } from 'electron'
import os from 'os'

// Create database in user's documents folder (writable location)
const userDataPath = app
  ? app.getPath('userData')
  : path.join(os.homedir(), 'Documents', 'TracKingJournal')
const dbPath = path.join(userDataPath, 'trackingjournal.db')

// Ensure directory exists
import fs from 'fs'
if (!fs.existsSync(userDataPath)) {
  fs.mkdirSync(userDataPath, { recursive: true })
}

const db = new sqlite3.Database(dbPath)

// Initialize database with a simple test table
export function initDatabase() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Create a test table
      db.run(
        `CREATE TABLE IF NOT EXISTS test_entries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,
        (err) => {
          if (err) {
            reject(err)
          } else {
            console.log('Database initialized successfully!')
            resolve()
          }
        },
      )
    })
  })
}

// Test function to add a sample entry
export function addTestEntry() {
  return new Promise((resolve, reject) => {
    db.run(
      'INSERT INTO test_entries (title, content) VALUES (?, ?)',
      ['Test Entry', 'This is a test from your TracKingJournal app!'],
      function (err) {
        if (err) {
          reject(err)
        } else {
          console.log('Test entry added with ID:', this.lastID)
          resolve(this.lastID)
        }
      },
    )
  })
}

export default db
