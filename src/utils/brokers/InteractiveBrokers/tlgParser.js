import { generateTradeId } from './utils.js'

function parseTLG(content) {
  console.log('=== TLG PARSER START ===')
  console.log('Content length:', content.length)
  console.log('Content preview (first 200 chars):', content.substring(0, 200))
  console.log('Content preview (last 200 chars):', content.substring(content.length - 200))

  const lines = content.split('\n').map(line => line.trim()).filter(line => line.length > 0)
  console.log('Total lines after filtering:', lines.length)
  console.log('First 10 lines:', lines.slice(0, 10))

  const executions = []
  let currentSection = null

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    console.log(`Processing line ${i + 1}/${lines.length}: "${line}"`)

    // Check for section headers
    if (line === 'STOCK_TRANSACTIONS') {
      currentSection = 'STOCK'
      console.log('✓ Found STOCK_TRANSACTIONS section')
      continue
    } else if (line === 'OPTION_TRANSACTIONS') {
      currentSection = 'OPTION'
      console.log('✓ Found OPTION_TRANSACTIONS section')
      continue
    } else if (line === 'FUTURES_TRANSACTIONS') {
      currentSection = 'FUTURES'
      console.log('✓ Found FUTURES_TRANSACTIONS section')
      continue
    } else if (line === 'FOREX_TRANSACTIONS') {
      currentSection = 'FOREX'
      console.log('✓ Found FOREX_TRANSACTIONS section')
      continue
    }

    // Check if line matches any trade format (more flexible matching)
    const isTradeLinePattern = /^(STK_TRD|OPT_TRD|FUT_TRD|CASH_TRD)\|/.test(line)
    console.log(`Line starts with trade pattern: ${isTradeLinePattern}`)

    if (isTradeLinePattern) {
      console.log(`🔍 PARSING EXECUTION LINE: ${line}`)
      try {
        const execution = parseExecutionLine(line, currentSection)
        if (execution) {
          executions.push(execution)
          console.log('✅ Successfully parsed execution:', execution.symbol, execution.quantity, execution.price)
        } else {
          console.error('❌ Failed to parse execution line (null returned):', line)
        }
      } catch (error) {
        console.error('❌ Error parsing execution line:', line, 'Error:', error.message)
        console.error('Error stack:', error.stack)
      }
    } else if (line.length > 10) {
      // Log non-empty lines that don't match expected patterns
      console.log(`⚠️ Unrecognized line format: "${line}"`)
    }
  }

  console.log('=== TLG PARSER COMPLETE ===')
  console.log('Total executions found:', executions.length)
  console.log('Sample executions:', executions.slice(0, 3))

  return executions
}

function parseExecutionLine(line, section) {
  console.log(`🔍 parseExecutionLine called with section: ${section}`)
  console.log(`🔍 Raw line: "${line}"`)

  const parts = line.split('|')
  console.log(`🔍 Split into ${parts.length} parts:`, parts)

  if (parts.length < 15) {
    console.error(`❌ Insufficient parts in line: expected >= 15, got ${parts.length}`)
    console.error('Parts:', parts)
    return null
  }

  const [
    tradeType, tradeId, symbol, description, exchange, 
    action, positionEffect, date, time, currency,
    quantity, multiplier, price, amount, commission, unknown
  ] = parts

  console.log('🔍 Parsed core fields:', {
    tradeType: `"${tradeType}"`,
    tradeId: `"${tradeId}"`, 
    symbol: `"${symbol}"`,
    action: `"${action}"`,
    positionEffect: `"${positionEffect}"`,
    date: `"${date}"`,
    time: `"${time}"`,
    quantity: `"${quantity}"`,
    price: `"${price}"`
  })

  // Enhanced validation with detailed logging
  if (!symbol || symbol.trim() === '') {
    console.error('❌ Missing or empty symbol')
    return null
  }
  if (!date || date.trim() === '') {
    console.error('❌ Missing or empty date')
    return null
  }
  if (!time || time.trim() === '') {
    console.error('❌ Missing or empty time')
    return null
  }
  if (!quantity || quantity.trim() === '') {
    console.error('❌ Missing or empty quantity')
    return null
  }
  if (!price || price.trim() === '') {
    console.error('❌ Missing or empty price')
    return null
  }

  // Parse numeric values with error handling
  let parsedQuantity, parsedPrice, parsedAmount, parsedCommission

  try {
    parsedQuantity = parseFloat(quantity)
    if (isNaN(parsedQuantity)) throw new Error(`Invalid quantity: ${quantity}`)
  } catch (e) {
    console.error('❌ Error parsing quantity:', e.message)
    return null
  }

  try {
    parsedPrice = parseFloat(price)
    if (isNaN(parsedPrice)) throw new Error(`Invalid price: ${price}`)
  } catch (e) {
    console.error('❌ Error parsing price:', e.message)
    return null
  }

  try {
    parsedAmount = parseFloat(amount) || 0
  } catch (e) {
    console.warn('⚠️ Error parsing amount, defaulting to 0:', e.message)
    parsedAmount = 0
  }

  try {
    parsedCommission = parseFloat(commission) || 0
  } catch (e) {
    console.warn('⚠️ Error parsing commission, defaulting to 0:', e.message)
    parsedCommission = 0
  }

  const execution = {
    id: generateTradeId(),
    ibTradeId: tradeId?.trim() || '',
    symbol: symbol.trim(),
    description: description?.trim() || '',
    exchange: exchange?.trim() || '',
    currency: currency?.trim() || 'USD',
    executionDate: formatDate(date.trim()),
    executionTime: formatTime(time.trim()),
    quantity: parsedQuantity,
    price: parsedPrice,
    amount: parsedAmount,
    commission: parsedCommission,
    buySell: action?.includes('BUY') ? 'BUY' : 'SELL',
    positionEffect: positionEffect === 'O' ? 'OPEN' : 'CLOSE',
    assetClass: tradeType === 'STK_TRD' ? 'STK' : 
                tradeType === 'OPT_TRD' ? 'OPT' : 
                tradeType === 'FUT_TRD' ? 'FUT' : 'CASH'
  }

  console.log('✅ Successfully created execution object:', execution)
  return execution
}

function parseStockTrade(fields) {
  if (!fields || fields.length < 15) {
    throw new Error('Invalid stock trade format')
  }

  const [
    prefix, tradeId, symbol, description, exchange, 
    action, flag, date, time, currency, quantity, 
    , price, amount, commission,
  ] = fields

  return {
    id: tradeId,
    symbol,
    description,
    exchange,
    action, 
    flag,
    date,
    time,
    currency,
    quantity: parseFloat(quantity),
    price: parseFloat(price),
    amount: parseFloat(amount),
    commission: parseFloat(commission),
    assetClass: 'STK'
  }
}

function parseOptionTrade(fields) {
  if (!fields || fields.length < 15) {
    throw new Error('Invalid option trade format')
  }

  const [
    prefix, tradeId, symbol, description, exchange,
    action, flag, date, time, currency, quantity,
    , price, amount, commission,
  ] = fields

  // Parse option details from symbol
  const optionDetails = parseOptionSymbol(symbol)

  return {
    id: tradeId,
    symbol,
    description,
    exchange,
    action,
    flag,
    date,
    time,
    currency,
    quantity: parseFloat(quantity),
    price: parseFloat(price),
    amount: parseFloat(amount),
    commission: parseFloat(commission),
    assetClass: 'OPT',
    optionDetails
  }
}

function parseFutureTrade(fields) {
  if (!fields || fields.length < 15) {
    throw new Error('Invalid future trade format')
  }

  const [
    , tradeId, symbol, description, exchange,
    action, flag, date, time, currency, quantity,
    , price, amount, commission,
  ] = fields

  return {
    id: tradeId,
    symbol,
    description,
    exchange,
    action,
    flag,
    date,
    time,
    currency,
    quantity: parseFloat(quantity),
    price: parseFloat(price),
    amount: parseFloat(amount),
    commission: parseFloat(commission),
    assetClass: 'FUT'
  }
}

function parseForexTrade(fields) {
  if (!fields || fields.length < 10) {
    throw new Error('Invalid forex trade format')
  }

  // Forex trades have different format
  return {
    id: fields[1] || Math.random().toString(36).substr(2, 9),
    symbol: fields[2] || 'FOREX',
    assetClass: 'CASH',
    // Add other forex-specific parsing
  }
}

// Placeholder functions for formatDate and formatTime, assuming they exist elsewhere or will be added.
// If these are not defined, the code will throw errors.
function formatDate(dateString) {
  // Example: '20231027' -> '2023-10-27'
  if (!dateString || dateString.length !== 8) return dateString;
  return `${dateString.substring(0, 4)}-${dateString.substring(4, 6)}-${dateString.substring(6, 8)}`;
}

function formatTime(timeString) {
  // Example: '14:30:05' -> '14:30:05' (assuming already in correct format, or needs parsing)
  return timeString;
}

// Placeholder function for parseOptionSymbol, assuming it's defined elsewhere.
function parseOptionSymbol(symbol) {
  // This is a placeholder. Actual parsing logic would go here.
  // For example, if symbol is 'AAPL231027C00150000', you'd extract:
  // underlying: 'AAPL', expiry: '2023-10-27', strike: 150.00, type: 'Call'
  console.log(`Placeholder for parseOptionSymbol called with: ${symbol}`);
  return {
    underlying: symbol, // Default to symbol itself if not parsable
    expiry: null,
    strike: null,
    type: null,
    contractSize: null
  };
}

export { parseTLG }