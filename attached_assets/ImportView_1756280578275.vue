<template>
  <div class="import-page">
    <div class="import-header">
      <h1>Import Trades</h1>
      <p>Import your trading data from Interactive Brokers</p>
    </div>

    <!-- Import Method Tabs -->
    <div class="import-tabs">
      <button
        :class="['tab-btn', { active: activeTab === 'standard' }]"
        @click="activeTab = 'standard'"
      >
        Standard Import
      </button>
      <button
        :class="['tab-btn', { active: activeTab === 'broker' }]"
        @click="activeTab = 'broker'"
      >
        Broker Sync
      </button>
    </div>

    <!-- Import Configuration -->
    <div class="import-config">
      <div class="config-section">
        <label>Select Broker / Trading Platform</label>
        <select v-model="selectedBroker" class="broker-select">
          <option value="interactive-brokers">Interactive Brokers</option>
        </select>
      </div>

      <div class="config-section">
        <label>Account</label>
        <select v-model="selectedAccount" class="account-select">
          <option value="default">Default Account</option>
        </select>
        <small>Always require me to select a Trading Account</small>
      </div>

      <div class="config-section">
        <label>Tags</label>
        <div class="tags-input">
          <input type="text" placeholder="Add tags..." v-model="newTag" @keyup.enter="addTag" />
          <div class="tag-list">
            <span v-for="tag in selectedTags" :key="tag" class="tag">
              {{ tag }}
              <button @click="removeTag(tag)" class="remove-tag">×</button>
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Supported Asset Types -->
    <div class="asset-types">
      <div class="asset-icon">
        <div class="asset-icon-placeholder">IB</div>
      </div>
      <div class="asset-info">
        <h3>Supported Asset Types:</h3>
        <div class="asset-badges">
          <span class="asset-badge">Stocks</span>
          <span class="asset-badge">Futures</span>
          <span class="asset-badge">Options</span>
          <span class="asset-badge">Forex</span>
        </div>
      </div>
    </div>

    <!-- Import Methods -->
    <div class="import-methods">
      <!-- Method 1: File Upload -->
      <div class="import-method">
        <h3>Option 1: Import from a File</h3>
        <div class="file-upload-section">
          <input
            type="file"
            ref="fileInput"
            multiple
            accept=".csv,.tlg"
            @change="handleFileSelect"
            style="display: none"
          />
          <button @click="$refs.fileInput.click()" class="upload-btn" :disabled="isProcessing">
            📁 Choose Files
          </button>
          <div v-if="selectedFiles.length > 0" class="file-list">
            <div v-for="file in selectedFiles" :key="file.name" class="file-item">
              <span>{{ file.name }}</span>
              <span class="file-size">({{ formatFileSize(file.size) }})</span>
              <button @click="removeFile(file)" class="remove-file">×</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Method 2: Drag & Drop -->
      <div class="import-method">
        <h3>Option 2: Drag & Drop Files</h3>
        <div
          class="drag-drop-zone"
          :class="{ 'drag-over': isDragOver }"
          @dragover.prevent="isDragOver = true"
          @dragleave.prevent="isDragOver = false"
          @drop.prevent="handleDrop"
        >
          <div class="drag-content">
            <div class="drag-icon">📁</div>
            <p>Drag and drop your .csv or .tlg files here</p>
            <p class="drag-subtitle">Multiple files supported</p>
          </div>
        </div>
      </div>

      <!-- Method 3: Paste Data -->
      <div class="import-method">
        <h3>Option 3: Paste Data Here</h3>
        <textarea
          v-model="pastedData"
          class="paste-area"
          placeholder="Paste your trading data here..."
          rows="8"
        ></textarea>
      </div>
    </div>

    <!-- Import Button -->
    <div class="import-actions">
      <button @click="processImport" class="import-btn" :disabled="!canImport || isProcessing">
        <span v-if="isProcessing">Processing...</span>
        <span v-else>Import Trades</span>
      </button>
    </div>

    <!-- Progress Indicator -->
    <div v-if="isProcessing" class="progress-section">
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: `${progress}%` }"></div>
      </div>
      <p class="progress-text">{{ progressText }}</p>
    </div>

    <!-- Results -->
    <div v-if="importResults" class="results-section">
      <h3>Import Results</h3>
      <div class="results-grid">
        <div class="result-item">
          <span class="result-label">Files Processed:</span>
          <span class="result-value">{{ importResults.filesProcessed }}</span>
        </div>
        <div class="result-item">
          <span class="result-label">Total Executions:</span>
          <span class="result-value">{{ importResults.totalExecutions }}</span>
        </div>
        <div class="result-item">
          <span class="result-label">Trades Created:</span>
          <span class="result-value">{{ importResults.tradesCreated }}</span>
        </div>
        <div class="result-item">
          <span class="result-label">Duplicates Skipped:</span>
          <span class="result-value">{{ importResults.duplicatesSkipped }}</span>
        </div>
        <div class="result-item">
          <span class="result-label">Errors:</span>
          <span class="result-value error">{{ importResults.errors }}</span>
        </div>
      </div>

      <div v-if="importResults.symbols.length > 0" class="symbols-processed">
        <h4>Symbols Processed:</h4>
        <div class="symbol-list">
          <span v-for="symbol in importResults.symbols" :key="symbol" class="symbol-tag">
            {{ symbol }}
          </span>
        </div>
      </div>

      <div class="results-actions">
        <button @click="viewTrades" class="view-trades-btn">View Trades</button>
        <button @click="resetImport" class="reset-btn">Import More</button>
      </div>
    </div>

    <!-- Error Messages -->
    <div v-if="errorMessage" class="error-section">
      <h3>Import Errors</h3>
      <div class="error-details">
        {{ errorMessage }}
      </div>
    </div>
  </div>
</template>

<script>
import { InteractiveBrokersParser } from '../utils/InteractiveBrokers.js'

export default {
  name: 'ImportView',
  data() {
    return {
      activeTab: 'standard',
      selectedBroker: 'interactive-brokers',
      selectedAccount: 'default',
      selectedTags: [],
      newTag: '',
      selectedFiles: [],
      pastedData: '',
      isDragOver: false,
      isProcessing: false,
      progress: 0,
      progressText: '',
      importResults: null,
      errorMessage: '',
      parser: new InteractiveBrokersParser(),
    }
  },
  computed: {
    canImport() {
      return (this.selectedFiles.length > 0 || this.pastedData.trim()) && !this.isProcessing
    },
  },
  methods: {
    addTag() {
      if (this.newTag && !this.selectedTags.includes(this.newTag)) {
        this.selectedTags.push(this.newTag)
        this.newTag = ''
      }
    },
    removeTag(tag) {
      const index = this.selectedTags.indexOf(tag)
      if (index > -1) this.selectedTags.splice(index, 1)
    },
    handleFileSelect(event) {
      const files = Array.from(event.target.files)
      this.selectedFiles = [...this.selectedFiles, ...files]
    },
    handleDrop(event) {
      this.isDragOver = false
      const files = Array.from(event.dataTransfer.files)
      this.selectedFiles = [...this.selectedFiles, ...files]
    },
    removeFile(fileToRemove) {
      this.selectedFiles = this.selectedFiles.filter((file) => file !== fileToRemove)
    },
    formatFileSize(bytes) {
      if (bytes === 0) return '0 Bytes'
      const k = 1024
      const sizes = ['Bytes', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    },

    mapTrade(trade) {
      return {
        id: trade.id,
        symbol: trade.symbol,
        description: trade.description,
        asset_class: trade.asset_class,
        sub_category: trade.sub_category,
        exchange: trade.exchange,
        currency: trade.currency,
        side: trade.side,
        status: trade.status,
        entry_date: trade.entry_date,
        exit_date: trade.exit_date,
        total_quantity: trade.total_quantity,
        remaining_quantity: trade.remaining_quantity,
        avg_entry_price: trade.avg_entry_price,
        avg_exit_price: trade.avg_exit_price,
        realized_pnl: trade.realized_pnl,
        unrealized_pnl: trade.unrealized_pnl,
        total_commission: trade.total_commission,
        tags: trade.tags,
        notes: trade.notes,
        created_at: trade.created_at,
        updated_at: trade.updated_at,
      }
    },

    mapExecution(execution) {
      return {
        id: execution.id,
        trade_id: execution.trade_id,
        broker_trade_id: execution.broker_trade_id,
        broker_order_id: execution.broker_order_id,
        broker_exec_id: execution.broker_exec_id,
        symbol: execution.symbol,
        exchange: execution.exchange,
        side: execution.side,
        position_effect: execution.position_effect,
        quantity: execution.quantity,
        price: execution.price,
        amount: execution.amount,
        commission: execution.commission,
        execution_date: execution.execution_date,
        execution_time: execution.execution_time,
        settle_date: execution.settle_date,
        order_type: execution.order_type,
        multiplier: execution.multiplier,
        underlying_symbol: execution.underlying_symbol,
        strike_price: execution.strike_price,
        expiry_date: execution.expiry_date,
        option_type: execution.option_type,
        created_at: execution.created_at,
      }
    },

    async processImport() {
      this.isProcessing = true
      this.progress = 0
      this.progressText = 'Starting import...'
      this.errorMessage = ''
      this.importResults = null

      try {
        let allTrades = []
        let allExecutions = []
        let filesProcessed = 0
        let duplicatesSkipped = 0
        let errors = 0

        if (this.selectedFiles.length > 0) {
          for (const file of this.selectedFiles) {
            this.progressText = `Processing ${file.name}...`

            try {
              const content = await this.readFile(file)
              const parseResult = await this.parser.parseFile(content, file.name, file.size)

              const serializableFileInfo = {
                name: parseResult.fileInfo.name,
                size: parseResult.fileInfo.size,
                type: parseResult.fileInfo.type,
                hash: parseResult.fileInfo.hash || '',
              }

              const serializableSummary = {
                totalExecutions: parseResult.summary.totalExecutions,
                symbols: parseResult.summary.symbols,
              }

              await this.storeImportSession(serializableFileInfo, serializableSummary)

              allTrades.push(...parseResult.trades.map(this.mapTrade))
              allExecutions.push(...parseResult.executions.map(this.mapExecution))

              filesProcessed++
            } catch (error) {
              console.error(`Error processing ${file.name}:`, error)
              errors++
            }
            this.progress = (filesProcessed / this.selectedFiles.length) * 50
          }
        }

        if (this.pastedData.trim()) {
          this.progressText = 'Processing pasted data...'

          try {
            const parseResult = await this.parser.parseFile(
              this.pastedData,
              'pasted-data.txt',
              this.pastedData.length,
            )

            allTrades.push(...parseResult.trades.map(this.mapTrade))
            allExecutions.push(...parseResult.executions.map(this.mapExecution))

            filesProcessed++
          } catch (error) {
            console.error('Error processing pasted data:', error)
            errors++
          }
        }

        this.progress = 60
        this.progressText = 'Checking for duplicates...'

        const existingExecutions = await this.getExistingExecutions()
        const duplicates = this.parser.detectDuplicates(allExecutions, existingExecutions)
        duplicatesSkipped = duplicates.length

        this.progress = 80
        this.progressText = 'Saving to database...'

        const uniqueExecutions = allExecutions.filter(
          (exec) =>
            !duplicates.find(
              (dup) =>
                this.parser.generateExecutionUniqueId(exec) ===
                this.parser.generateExecutionUniqueId(dup),
            ),
        )

        const serializableTrades = allTrades
        const serializableExecutions = uniqueExecutions.map(this.mapExecution)

        const savedTrades = await this.saveToDatabase(serializableTrades, serializableExecutions)

        this.progress = 100
        this.progressText = 'Import completed!'

        this.importResults = {
          filesProcessed,
          totalExecutions: allExecutions.length,
          tradesCreated: savedTrades.length,
          duplicatesSkipped,
          errors,
          symbols: [...new Set(allTrades.map((t) => t.symbol))],
        }
      } catch (error) {
        console.error('Import error:', error)
        this.errorMessage = error.message
      } finally {
        this.isProcessing = false
      }
    },

    readFile(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = (e) => resolve(e.target.result)
        reader.onerror = (e) => reject(e)
        reader.readAsText(file)
      })
    },

    async storeImportSession(fileInfo, summary) {
      if (!window.electronAPI) throw new Error('Electron API not available')
      return window.electronAPI.storeImportSession({
        fileName: fileInfo.name,
        fileSize: fileInfo.size,
        fileHash: fileInfo.hash,
        fileType: fileInfo.type,
        totalRecords: summary.totalExecutions,
        symbols: summary.symbols,
        tags: this.selectedTags,
      })
    },

    async getExistingExecutions() {
      if (!window.electronAPI) throw new Error('Electron API not available')
      return window.electronAPI.getExistingExecutions()
    },

    async saveToDatabase(trades, executions) {
      if (!window.electronAPI) throw new Error('Electron API not available')
      return window.electronAPI.saveTradingData({
        trades,
        executions,
        tags: this.selectedTags,
      })
    },

    viewTrades() {
      this.$router.push('/trades')
    },

    resetImport() {
      this.selectedFiles = []
      this.pastedData = ''
      this.importResults = null
      this.errorMessage = ''
      this.progress = 0
      this.progressText = ''
    },
  },
}
</script>

<style scoped>
.import-page {
  background-color: #1a1d29;
  color: #ffffff;
  min-height: 100vh;
  padding: 20px;
}

.import-header {
  text-align: center;
  margin-bottom: 30px;
}

.import-header h1 {
  font-size: 28px;
  margin-bottom: 10px;
}

.import-header p {
  color: #8b9dc3;
  font-size: 16px;
}

.import-tabs {
  display: flex;
  justify-content: center;
  margin-bottom: 30px;
}

.tab-btn {
  background-color: #2a2d3a;
  color: #8b9dc3;
  border: 1px solid #3a3d4a;
  padding: 10px 20px;
  cursor: pointer;
  border-radius: 0;
}

.tab-btn:first-child {
  border-top-left-radius: 6px;
  border-bottom-left-radius: 6px;
}

.tab-btn:last-child {
  border-top-right-radius: 6px;
  border-bottom-right-radius: 6px;
}

.tab-btn.active {
  background-color: #3a3d4a;
  color: #ffffff;
}

.import-config {
  background-color: #222735;
  border: 1px solid #2a2d3a;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
}

.config-section {
  margin-bottom: 20px;
}

.config-section label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #ccc;
}

.broker-select,
.account-select {
  width: 100%;
  background-color: #2a2d3a;
  color: #ffffff;
  border: 1px solid #3a3d4a;
  padding: 10px;
  border-radius: 4px;
}

.tags-input input {
  width: 100%;
  background-color: #2a2d3a;
  color: #ffffff;
  border: 1px solid #3a3d4a;
  padding: 10px;
  border-radius: 4px;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.tag {
  background-color: #00d4aa;
  color: #ffffff;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.remove-tag {
  background: none;
  border: none;
  color: #ffffff;
  cursor: pointer;
  font-size: 14px;
}

.asset-types {
  display: flex;
  align-items: center;
  gap: 20px;
  background-color: #222735;
  border: 1px solid #2a2d3a;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
}

.asset-icon-placeholder {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  background-color: #3a3d4a;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #00d4aa;
  font-weight: bold;
  font-size: 24px;
}

.asset-info h3 {
  margin-bottom: 10px;
  color: #ffffff;
}

.asset-badges {
  display: flex;
  gap: 8px;
}

.asset-badge {
  background-color: #3a3d4a;
  color: #ccc;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 12px;
}

.import-methods {
  display: grid;
  gap: 20px;
  margin-bottom: 30px;
}

.import-method {
  background-color: #222735;
  border: 1px solid #2a2d3a;
  border-radius: 8px;
  padding: 20px;
}

.import-method h3 {
  margin-bottom: 15px;
  color: #ffffff;
}

.upload-btn {
  background-color: #3a3d4a;
  color: #ffffff;
  border: 1px solid #4a4d5a;
  padding: 10px 20px;
  border-radius: 4px;
  cursor: pointer;
}

.upload-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.file-list {
  margin-top: 15px;
}

.file-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  background-color: #2a2d3a;
  border-radius: 4px;
  margin-bottom: 5px;
}

.file-size {
  color: #8b9dc3;
  font-size: 12px;
}

.remove-file {
  background: none;
  border: none;
  color: #ff6b6b;
  cursor: pointer;
  margin-left: auto;
}

.drag-drop-zone {
  border: 2px dashed #3a3d4a;
  border-radius: 8px;
  padding: 40px;
  text-align: center;
  transition: border-color 0.2s ease;
}

.drag-drop-zone.drag-over {
  border-color: #00d4aa;
  background-color: rgba(0, 212, 170, 0.1);
}

.drag-content {
  color: #8b9dc3;
}

.drag-icon {
  font-size: 48px;
  margin-bottom: 10px;
}

.drag-subtitle {
  font-size: 14px;
  opacity: 0.7;
}

.paste-area {
  width: 100%;
  background-color: #2a2d3a;
  color: #ffffff;
  border: 1px solid #3a3d4a;
  border-radius: 4px;
  padding: 15px;
  font-family: 'Courier New', monospace;
  resize: vertical;
}

.import-actions {
  text-align: center;
  margin-bottom: 30px;
}

.import-btn {
  background-color: #00d4aa;
  color: #ffffff;
  border: none;
  padding: 15px 40px;
  border-radius: 6px;
  font-size: 16px;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.import-btn:hover:not(:disabled) {
  background-color: #00c499;
}

.import-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.progress-section {
  margin-bottom: 30px;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background-color: #2a2d3a;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 10px;
}

.progress-fill {
  height: 100%;
  background-color: #00d4aa;
  transition: width 0.3s ease;
}

.progress-text {
  text-align: center;
  color: #8b9dc3;
}

.results-section {
  background-color: #222735;
  border: 1px solid #2a2d3a;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
}

.results-section h3 {
  margin-bottom: 20px;
  color: #ffffff;
}

.results-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
  margin-bottom: 20px;
}

.result-item {
  display: flex;
  justify-content: space-between;
  padding: 10px;
  background-color: #2a2d3a;
  border-radius: 4px;
}

.result-label {
  color: #8b9dc3;
}

.result-value {
  font-weight: 600;
  color: #ffffff;
}

.result-value.error {
  color: #ff6b6b;
}

.symbols-processed {
  margin-bottom: 20px;
}

.symbols-processed h4 {
  margin-bottom: 10px;
  color: #ffffff;
}

.symbol-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.symbol-tag {
  background-color: #3a3d4a;
  color: #00d4aa;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
}

.results-actions {
  display: flex;
  gap: 15px;
  justify-content: center;
}

.view-trades-btn {
  background-color: #00d4aa;
  color: #ffffff;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
  cursor: pointer;
}

.reset-btn {
  background-color: #3a3d4a;
  color: #ffffff;
  border: 1px solid #4a4d5a;
  padding: 10px 20px;
  border-radius: 4px;
  cursor: pointer;
}

.error-section {
  background-color: #3d2222;
  border: 1px solid #5a2d2d;
  border-radius: 8px;
  padding: 20px;
}

.error-section h3 {
  color: #ff6b6b;
  margin-bottom: 10px;
}

.error-details {
  color: #ffcccc;
  font-family: 'Courier New', monospace;
  font-size: 14px;
}
</style>
