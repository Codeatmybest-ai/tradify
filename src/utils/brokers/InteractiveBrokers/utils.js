import { randomBytes } from 'crypto'

function generateTradeId() {
  return `trade_${Date.now()}_${randomBytes(4).toString('hex')}`
}

function formatDate(date) {
  if (typeof date === 'string' && date.length === 8) {
    // YYYYMMDD to YYYY-MM-DD
    return `${date.slice(0,4)}-${date.slice(4,6)}-${date.slice(6,8)}`
  }
  return date
}

function formatTime(time) {
  if (typeof time === 'string' && time.includes(':')) {
    return time
  }
  return '00:00:00'
}

function validateExecution(execution) {
  const required = ['symbol', 'date', 'time', 'quantity', 'price']
  return required.every(field => execution[field] !== undefined && execution[field] !== null)
}

export {
  generateTradeId,
  formatDate,
  formatTime,
  validateExecution
}