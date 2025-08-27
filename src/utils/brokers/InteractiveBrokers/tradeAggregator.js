
import { generateTradeId } from './utils.js'

function aggregateTrades(executions) {
  const trades = []
  const processedExecutions = []
  const errors = []

  // Group executions by symbol
  const symbolGroups = groupBySymbol(executions)

  for (const [symbol, symbolExecutions] of Object.entries(symbolGroups)) {
    try {
      const result = processSymbolTrades(symbol, symbolExecutions)
      if (result.trade) {
        trades.push(result.trade)
        processedExecutions.push(...result.executions)
      }
    } catch (error) {
      errors.push(`Error processing ${symbol}: ${error.message}`)
    }
  }

  return {
    trades,
    executions: processedExecutions,
    errors
  }
}

function groupBySymbol(executions) {
  const groups = {}
  
  executions.forEach(exec => {
    if (!groups[exec.symbol]) {
      groups[exec.symbol] = []
    }
    groups[exec.symbol].push(exec)
  })

  return groups
}

function processSymbolTrades(symbol, executions) {
  // Sort executions chronologically
  const sortedExecutions = executions.sort((a, b) => {
    const dateA = new Date(`${a.date.slice(0,4)}-${a.date.slice(4,6)}-${a.date.slice(6,8)} ${a.time}`)
    const dateB = new Date(`${b.date.slice(0,4)}-${b.date.slice(4,6)}-${b.date.slice(6,8)} ${b.time}`)
    return dateA - dateB
  })

  // Track position using O/C flags
  let position = 0
  let totalVolume = 0
  let totalCommission = 0
  let entryPrice = 0
  let exitPrice = 0
  let pnl = 0
  let entryDate = null
  let entryTime = null
  let closeDate = null
  let closeTime = null

  const openExecutions = []
  const allExecutions = []

  for (const exec of sortedExecutions) {
    allExecutions.push({
      id: exec.id,
      tradeId: null, // Will be set when trade is created
      ibTradeId: exec.ibTradeId,
      executionDate: exec.date,
      executionTime: exec.time,
      quantity: exec.quantity,
      price: exec.price,
      commission: exec.commission,
      positionEffect: exec.positionEffect,
      buySell: exec.action.includes('BUY') ? 'BUY' : 'SELL',
      exchange: exec.exchange,
      currency: exec.currency
    })

    totalVolume += Math.abs(exec.quantity)
    totalCommission += Math.abs(exec.commission || 0)

    if (exec.positionEffect === 'O') {
      // Opening position
      if (exec.action.includes('BUY')) {
        position += exec.quantity
      } else {
        position -= exec.quantity
      }
      
      openExecutions.push(exec)
      
      if (!entryDate) {
        entryDate = exec.date
        entryTime = exec.time
      }
      
      // Calculate weighted average entry price
      entryPrice = calculateWeightedAverage(openExecutions, 'price', 'quantity')
      
    } else if (exec.positionEffect === 'C') {
      // Closing position
      if (exec.action.includes('BUY')) {
        position += exec.quantity
      } else {
        position -= exec.quantity
      }
      
      closeDate = exec.date
      closeTime = exec.time
      exitPrice = exec.price
      
      // Calculate P&L for this close
      const matchedOpens = matchFIFO(openExecutions, exec.quantity)
      pnl += calculatePnL(matchedOpens, exec)
    }
  }

  // Determine trade side and status
  const side = determineSide(sortedExecutions)
  const status = Math.abs(position) < 0.001 ? 'closed' : 'open'

  const trade = {
    id: generateTradeId(),
    symbol: symbol,
    entryDate: entryDate,
    entryTime: entryTime,
    closeDate: status === 'closed' ? closeDate : null,
    closeTime: status === 'closed' ? closeTime : null,
    quantity: totalVolume,
    entryPrice: entryPrice,
    exitPrice: status === 'closed' ? exitPrice : null,
    pnl: pnl,
    commission: totalCommission,
    side: side,
    status: status,
    assetClass: sortedExecutions[0].assetClass,
    currency: sortedExecutions[0].currency,
    importSessionId: null // Will be set during import
  }

  // Set trade ID for all executions
  allExecutions.forEach(exec => {
    exec.tradeId = trade.id
  })

  return {
    trade,
    executions: allExecutions
  }
}

function calculateWeightedAverage(executions, priceField, quantityField) {
  let totalValue = 0
  let totalQuantity = 0
  
  executions.forEach(exec => {
    totalValue += exec[priceField] * exec[quantityField]
    totalQuantity += exec[quantityField]
  })
  
  return totalQuantity > 0 ? totalValue / totalQuantity : 0
}

function matchFIFO(openExecutions, closeQuantity) {
  const matched = []
  let remaining = closeQuantity
  
  for (const open of openExecutions) {
    if (remaining <= 0) break
    
    const matchQuantity = Math.min(remaining, open.quantity)
    matched.push({ ...open, matchedQuantity: matchQuantity })
    remaining -= matchQuantity
  }
  
  return matched
}

function calculatePnL(matchedOpens, closeExec) {
  let pnl = 0
  
  matchedOpens.forEach(open => {
    const quantity = open.matchedQuantity
    if (closeExec.action.includes('SELL')) {
      // Long position: (sell price - buy price) * quantity
      pnl += (closeExec.price - open.price) * quantity
    } else {
      // Short position: (sell price - buy price) * quantity  
      pnl += (open.price - closeExec.price) * quantity
    }
  })
  
  return pnl
}

function determineSide(executions) {
  const firstOpen = executions.find(exec => exec.positionEffect === 'O')
  if (!firstOpen) return 'long'
  
  return firstOpen.action.includes('BUY') ? 'long' : 'short'
}

export { aggregateTrades }
