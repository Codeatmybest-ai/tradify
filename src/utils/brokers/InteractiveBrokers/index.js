import { parseTLG } from './tlgParser.js'
import { parseCSV } from './csvParser.js'
import { aggregateTrades } from './tradeAggregator.js'
import { formatCurrency, parseDate } from './utils.js'

async function parseInteractiveBrokers(content, filename, fileType) {
  console.log('=== INTERACTIVE BROKERS IMPORT START ===')
  console.log('Filename:', filename)
  console.log('File type:', fileType)
  console.log('Content length:', content.length)
  console.log('Content preview (first 300 chars):', content.substring(0, 300))
  console.log('Content lines count:', content.split('\n').length)

  try {
    let rawExecutions = []

    // Parse based on file type
    if (fileType === 'tlg') {
      console.log('Parsing as TLG file...')
      rawExecutions = parseTLG(content)
    } else if (fileType === 'csv') {
      console.log('Parsing as CSV file...')
      rawExecutions = parseCSV(content)
    } else {
      throw new Error(`Unsupported file type: ${fileType}`)
    }

    console.log('Raw executions parsed:', rawExecutions.length)

    if (rawExecutions.length === 0) {
      console.error('NO EXECUTIONS FOUND - this is likely the issue!')
      console.log('File content lines:')
      content.split('\n').forEach((line, i) => {
        console.log(`Line ${i + 1}: ${line}`)
      })

      return {
        trades: [],
        executions: [],
        errors: ['No valid executions found in file - check console for detailed parsing logs'],
        summary: { totalExecutions: 0, totalTrades: 0 }
      }
    }

    console.log('Sample raw execution:', rawExecutions[0])

    // Aggregate executions into trades
    console.log('Starting trade aggregation...')
    const { trades, executions, errors } = aggregateTrades(rawExecutions)

    console.log('Aggregation complete:')
    console.log('- Trades created:', trades.length)
    console.log('- Executions processed:', executions.length)
    console.log('- Errors:', errors.length)

    if (errors.length > 0) {
      console.log('Aggregation errors:', errors)
    }

    const result = {
      trades,
      executions,
      errors,
      summary: {
        totalExecutions: executions.length,
        totalTrades: trades.length,
        filename,
        fileType
      }
    }

    console.log('=== INTERACTIVE BROKERS IMPORT COMPLETE ===')
    console.log('Final result:', result)

    return result
  } catch (error) {
    console.error('=== INTERACTIVE BROKERS IMPORT FAILED ===')
    console.error('Error:', error)
    throw new Error(`Failed to parse ${fileType.toUpperCase()} file: ${error.message}`)
  }
}

export {
  parseInteractiveBrokers
}