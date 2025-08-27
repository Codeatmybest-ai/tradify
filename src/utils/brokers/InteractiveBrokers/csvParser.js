import { generateTradeId } from './utils.js'

function parseCSV(content) {
  const lines = content.split('\n').map(line => line.trim()).filter(line => line.length > 0)
  if (lines.length < 2) return []

  // Parse header to get column indices
  const header = parseCSVLine(lines[0])
  const columnMap = createColumnMap(header)

  const executions = []

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i])
    if (values.length < header.length) continue

    const execution = parseCSVExecution(values, columnMap)
    if (execution) executions.push(execution)
  }

  return executions
}

function parseCSVLine(line) {
  const result = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const char = line[i]

    if (char === '"') {
      inQuotes = !inQuotes
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim())
      current = ''
    } else {
      current += char
    }
  }

  result.push(current.trim())
  return result
}

function createColumnMap(header) {
  const map = {}
  header.forEach((col, index) => {
    map[col] = index
  })
  return map
}

function parseCSVExecution(values, columnMap) {
  try {
    const symbol = values[columnMap['Symbol']] || ''
    const assetClass = values[columnMap['AssetClass']] || ''
    const transactionType = values[columnMap['TransactionType']] || ''

    if (!symbol || transactionType !== 'ExchTrade') return null

    return {
      id: generateTradeId(),
      ibTradeId: values[columnMap['TradeID']] || '',
      symbol: symbol,
      description: values[columnMap['Description']] || '',
      exchange: values[columnMap['ListingExchange']] || '',
      action: determineBuySell(values, columnMap),
      positionEffect: values[columnMap['OpenCloseIndicator']] || 'O',
      date: formatDate(values[columnMap['TradeDate']] || ''),
      time: formatTime(values[columnMap['TradeTime']] || ''),
      currency: values[columnMap['CurrencyPrimary']] || 'USD',
      quantity: Math.abs(parseFloat(values[columnMap['Quantity']] || 0)),
      multiplier: parseFloat(values[columnMap['Multiplier']] || 1),
      price: parseFloat(values[columnMap['TradePrice']] || 0),
      amount: parseFloat(values[columnMap['Proceeds']] || 0),
      commission: parseFloat(values[columnMap['IBCommission']] || 0),
      assetClass: assetClass
    }
  } catch (error) {
    console.warn('Error parsing CSV execution:', error)
    return null
  }
}

function determineBuySell(values, columnMap) {
  const buySell = values[columnMap['BuySell']] || ''
  const quantity = parseFloat(values[columnMap['Quantity']] || 0)

  if (buySell === 'BUY' || quantity > 0) {
    return 'BUYTOOPEN'
  } else {
    return 'SELLTOCLOSE'
  }
}

function formatDate(dateStr) {
  // Convert YYYY-MM-DD to YYYYMMDD
  return dateStr.replace(/-/g, '')
}

function formatTime(timeStr) {
  // Ensure HH:MM:SS format
  if (timeStr.includes(';')) {
    return timeStr.split(';')[1] || '00:00:00'
  }
  return timeStr || '00:00:00'
}

export { parseCSV }