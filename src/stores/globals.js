
import { defineStore } from 'pinia'

export const useGlobalStore = defineStore('global', {
  state: () => ({
    // Trading data
    trades: [],
    executions: [],
    importHistory: [],
    
    // UI states
    selectedTrades: [],
    tradesFilter: {
      symbol: '',
      tags: [],
      side: 'All',
      duration: 'All',
      dateRange: { from: null, to: null }
    },
    
    // App settings
    currentUser: null,
    baseCurrency: 'USD',
    displayCurrency: 'USD',
    theme: 'dark',
    
    // Import states
    importInProgress: false,
    importProgress: 0,
    importErrors: []
  }),

  getters: {
    totalTrades: (state) => state.trades.length,
    totalPnL: (state) => state.trades.reduce((sum, trade) => sum + (trade.pnl || 0), 0),
    openTrades: (state) => state.trades.filter(trade => trade.status === 'open'),
    closedTrades: (state) => state.trades.filter(trade => trade.status === 'closed'),
    
    filteredTrades: (state) => {
      let filtered = [...state.trades]
      
      if (state.tradesFilter.symbol) {
        filtered = filtered.filter(trade => 
          trade.symbol.toLowerCase().includes(state.tradesFilter.symbol.toLowerCase())
        )
      }
      
      if (state.tradesFilter.side !== 'All') {
        filtered = filtered.filter(trade => trade.side === state.tradesFilter.side)
      }
      
      return filtered
    }
  },

  actions: {
    // Trade management
    addTrades(newTrades) {
      this.trades.push(...newTrades)
    },
    
    updateTrade(tradeId, updates) {
      const index = this.trades.findIndex(trade => trade.id === tradeId)
      if (index !== -1) {
        this.trades[index] = { ...this.trades[index], ...updates }
      }
    },
    
    deleteTrades(tradeIds) {
      this.trades = this.trades.filter(trade => !tradeIds.includes(trade.id))
    },
    
    // Selection management
    setSelectedTrades(selectedIds) {
      this.selectedTrades = selectedIds
    },
    
    clearSelection() {
      this.selectedTrades = []
    },
    
    // Filter management
    updateFilter(filterUpdates) {
      this.tradesFilter = { ...this.tradesFilter, ...filterUpdates }
    },
    
    clearFilters() {
      this.tradesFilter = {
        symbol: '',
        tags: [],
        side: 'All',
        duration: 'All',
        dateRange: { from: null, to: null }
      }
    },
    
    // Import management
    setImportProgress(progress) {
      this.importProgress = progress
    },
    
    setImportInProgress(inProgress) {
      this.importInProgress = inProgress
    },
    
    addImportHistory(session) {
      this.importHistory.unshift(session)
    },
    
    addImportError(error) {
      this.importErrors.push(error)
    },
    
    clearImportErrors() {
      this.importErrors = []
    }
  }
})
