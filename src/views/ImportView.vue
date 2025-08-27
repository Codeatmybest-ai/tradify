<template>
  <div class="import-page">
    <div class="import-header">
      <h1>Import trades</h1>
      <div class="import-tabs">
        <button 
          class="tab-btn"
          :class="{ active: activeTab === 'standard' }"
          @click="activeTab = 'standard'"
        >
          Standard Import
        </button>
        <button 
          class="tab-btn"
          :class="{ active: activeTab === 'sync' }"
          @click="activeTab = 'sync'"
        >
          Broker Sync
        </button>
      </div>
    </div>

    <!-- Standard Import Tab -->
    <div v-if="activeTab === 'standard'" class="import-content">
      <div class="import-layout">
        <!-- Left Panel -->
        <div class="import-left-panel">
          <!-- Broker Selection -->
          <div class="broker-section">
            <label>Select broker / trading</label>
            <select v-model="selectedBroker" class="broker-select">
              <option value="interactive-brokers">Interactive Brokers</option>
            </select>
          </div>

          <!-- Account Selection -->
          <div class="account-section">
            <label>Account Tag: when listed</label>
            <select v-model="selectedAccount" class="account-select">
              <option value="default">Default</option>
            </select>
            <div class="account-note">
              <span>⚠️ Always require me to select a Trading Account</span>
            </div>
          </div>

          <!-- Tags -->
          <div class="tags-section">
            <label>Tags</label>
            <button class="add-tag-btn">Add tag +</button>
          </div>

          <!-- Import Options -->
          <div class="import-options">
            <div class="option-header">
              <h3>Option 1: Import from a File</h3>
            </div>

            <!-- File Upload -->
            <div 
              class="upload-zone"
              :class="{ 'drag-over': isDragOver, 'has-files': selectedFiles.length > 0 }"
              @drop="handleDrop"
              @dragover.prevent="isDragOver = true"
              @dragleave="isDragOver = false"
              @click="openFileDialog"
            >
              <div v-if="selectedFiles.length === 0" class="upload-placeholder">
                <div class="upload-icon">📁</div>
                <div class="upload-text">
                  <h4>Upload file</h4>
                  <p>Drag and drop the .csv file here or click to upload</p>
                </div>
              </div>
              <div v-else class="uploaded-files">
                <div v-for="file in selectedFiles" :key="file.name" class="file-item">
                  <span class="file-name">{{ file.name }}</span>
                  <button @click.stop="removeFile(file)" class="remove-file">×</button>
                </div>
              </div>
            </div>

            <!-- Paste Data Option -->
            <div class="paste-section">
              <div class="option-header">
                <h3>Option 2: Paste Data Here</h3>
              </div>
              <textarea 
                v-model="pastedData" 
                class="paste-textarea"
                placeholder="Paste data"
              ></textarea>
            </div>

            <!-- Import Button -->
            <button 
              class="import-btn"
              :disabled="!canImport || isImporting"
              @click="handleImport"
            >
              <span v-if="isImporting">Importing... {{ importProgress }}%</span>
              <span v-else>Import trades</span>
            </button>

            <!-- Progress Bar -->
            <div v-if="isImporting" class="progress-bar">
              <div class="progress-fill" :style="{ width: importProgress + '%' }"></div>
            </div>

            <!-- Import Errors -->
            <div v-if="importErrors.length > 0" class="import-errors">
              <h4>Import Errors:</h4>
              <ul>
                <li v-for="error in importErrors" :key="error">{{ error }}</li>
              </ul>
            </div>
          </div>
        </div>

        <!-- Right Panel -->
        <div class="import-right-panel">
          <div class="broker-info">
            <div class="broker-logo">
              <div class="ib-logo">📊</div>
            </div>
            <div class="supported-assets">
              <h4>Supported Asset Types:</h4>
              <div class="asset-tags">
                <span class="asset-tag">Stocks</span>
                <span class="asset-tag">Futures</span>
                <span class="asset-tag">Options</span>
                <span class="asset-tag">Forex</span>
              </div>
            </div>
            <div class="import-instructions">
              <p>To import data from Interactive Brokers, follow these steps:</p>
              <ol>
                <li>Open your Interactive Brokers account web site, go to Reports, then click Statements.</li>
                <li>If you have multiple IB accounts, the Account Selector opens. Search for and select an account.</li>
                <li>In the "Run a Statement" panel, select Third-Party Downloads as the statement type.</li>
                <li>Choose the TradeLog format from the Format drop-down.</li>
                <li>Select the period and date using the drop-downs provided.</li>
                <li>Click Run Statement to create the TradeLog report.</li>
                <li>Download the .tlg file to your desktop (or anywhere else - just remember where you put it). Note - you do not need to open the file, just download it to your desktop.</li>
                <li>Here on the Import page, click "Choose file", choose the file you created above, and click "Upload".</li>
              </ol>
              <div class="note">
                <strong>NOTE:</strong> If you are importing forex transactions, there may be adjustments imported that you will need to remove. See this help article for details.
              </div>
              <div class="alternative-methods">
                <p><strong>Alternate import methods:</strong></p>
                <p>If you are using the IB simulator (TradeLog reports are not always available for the simulator), or you wonder (the TradeLog reports are not available until late in the day), there are two other ways to import:</p>
                <ul>
                  <li>You can use flex queries, or import from the TWS desktop. Please contact us for specific instructions.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Broker Sync Tab -->
    <div v-if="activeTab === 'sync'" class="sync-content">
      <div class="sync-placeholder">
        <h3>Broker Sync</h3>
        <p>Direct broker integration coming soon...</p>
      </div>
    </div>

    <!-- Error Messages -->
    <div v-if="errorMessage" class="error-section">
      <h3>Import Errors</h3>
      <div class="error-details">
        {{ errorMessage }}
      </div>
    </div>

    <!-- Import History -->
    <div class="import-history">
      <div class="history-header">
        <h3>Import History</h3>
        <button @click="loadImportHistory" class="refresh-btn">🔄 Refresh</button>
      </div>

      <div v-if="importHistory.length === 0" class="no-history">
        <p>No previous imports found</p>
      </div>

      <div v-else class="history-list">
        <div v-for="session in importHistory.slice(0, 10)" :key="session.id" class="history-item">
          <div class="history-main">
            <div class="history-filename">{{ session.filename }}</div>
            <div class="history-details">
              <span class="history-date">{{ formatDate(session.import_date) }}</span>
              <span class="history-stats">{{ session.trades_count }} trades</span>
              <span class="history-size" v-if="session.file_size">{{ formatFileSize(session.file_size) }}</span>
            </div>
          </div>
          <div class="history-status" :class="session.status">
            {{ session.status }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { useGlobalStore } from '../stores/globals'

export default {
  name: 'ImportView',
  setup() {
    const globalStore = useGlobalStore()
    return { globalStore }
  },
  data() {
    return {
      activeTab: 'standard',
      selectedBroker: 'interactive-brokers',
      selectedAccount: 'default',
      selectedFiles: [],
      pastedData: '',
      isDragOver: false,
      isImporting: false,
      importProgress: 0,
      importErrors: [],
      importHistory: [],
      errorMessage: '',
    }
  },
  computed: {
    canImport() {
      return this.selectedFiles.length > 0 || this.pastedData.trim()
    }
  },
  methods: {
    openFileDialog() {
      const input = document.createElement('input')
      input.type = 'file'
      input.multiple = true
      input.accept = '.csv,.tlg'
      input.onchange = (e) => {
        this.selectedFiles = Array.from(e.target.files)
      }
      input.click()
    },

    handleDrop(e) {
      e.preventDefault()
      this.isDragOver = false
      const files = Array.from(e.dataTransfer.files)
      this.selectedFiles = files.filter(file => 
        file.name.endsWith('.csv') || file.name.endsWith('.tlg')
      )
    },

    removeFile(fileToRemove) {
      this.selectedFiles = this.selectedFiles.filter(file => file !== fileToRemove)
    },

    async handleImport() {
      this.isImporting = true
      this.importProgress = 0
      this.importErrors = []
      this.globalStore.clearImportErrors()

      try {
        let allTrades = []
        let allExecutions = []

        // Process files
        for (let i = 0; i < this.selectedFiles.length; i++) {
          const file = this.selectedFiles[i]
          this.importProgress = (i / this.selectedFiles.length) * 50

          const content = await this.readFileContent(file)
          const fileType = file.name.endsWith('.tlg') ? 'tlg' : 'csv'

          console.log(`Parsing file: ${file.name} of type: ${fileType}`);
          const result = await window.electronAPI.parseTrades(content, file.name, fileType)
          console.log(`Parsed result for ${file.name}:`, result);


          allTrades.push(...result.trades)
          allExecutions.push(...result.executions)

          if (result.errors && result.errors.length > 0) {
            this.importErrors.push(...result.errors)
            console.error(`Errors found in ${file.name}:`, result.errors);
          }
          
          // Store session for each file processed
          await this.storeImportSession(result, file.name, fileType, file.size);
        }

        // Process pasted data
        if (this.pastedData.trim()) {
          this.importProgress = 60

          const fileType = this.detectPastedDataType(this.pastedData)
          console.log(`Parsing pasted data of type: ${fileType}`);
          const result = await window.electronAPI.parseTrades(
            this.pastedData, 
            'pasted-data', 
            fileType
          )
          console.log(`Parsed result for pasted data:`, result);


          allTrades.push(...result.trades)
          allExecutions.push(...result.executions)

          if (result.errors && result.errors.length > 0) {
            this.importErrors.push(...result.errors)
            console.error('Errors found in pasted data:', result.errors);
          }

          // Store session for pasted data
          await this.storeImportSession(result, 'pasted-data', fileType);
        }

        this.importProgress = 80

        // Save to database
        if (allTrades.length > 0) {
          const importSession = {
            filename: this.selectedFiles.map(f => f.name).join(', ') || 'pasted-data',
            fileType: 'mixed',
            importDate: new Date().toISOString(),
            tradesCount: allTrades.length
          }

          await window.electronAPI.saveTrades(allTrades, allExecutions, importSession)

          // Update global store
          this.globalStore.addTrades(allTrades)
          this.globalStore.addImportHistory(importSession) // This might be redundant if storeImportSession also handles it
        }

        this.importProgress = 100

        // Reset form and navigate after success
        setTimeout(() => {
          this.selectedFiles = []
          this.pastedData = ''
          this.isImporting = false
          this.importProgress = 0

          // Navigate to trades view
          this.$router.push('/trades')
        }, 2000)

      } catch (error) {
        console.error('Import failed:', error)
        this.importErrors.push(error.message)
        this.isImporting = false
        this.importProgress = 0
        console.log('Import errors that will be displayed:', this.importErrors)
      }
    },

    async readFileContent(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = (e) => resolve(e.target.result)
        reader.onerror = reject
        reader.readAsText(file)
      })
    },

    detectPastedDataType(data) {
      // Simple detection based on content
      if (data.includes('STK_TRD|') || data.includes('OPT_TRD|')) {
        return 'tlg'
      }
      return 'csv'
    },

    resetImport() {
      this.selectedFiles = []
      this.pastedData = ''
      this.importResults = null
      this.errorMessage = ''
      this.progress = 0
      this.progressText = ''
    },

    async loadImportHistory() {
      try {
        this.importHistory = await window.electronAPI.getImportHistory()
        console.log('Loaded import history:', this.importHistory)
      } catch (error) {
        console.error('Failed to load import history:', error)
      }
    },

    formatDate(dateString) {
      try {
        return new Date(dateString).toLocaleDateString() + ' ' + new Date(dateString).toLocaleTimeString()
      } catch {
        return dateString
      }
    },

    formatFileSize(bytes, decimals = 2) {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const dm = decimals < 0 ? 0 : decimals;
      const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    },

    async storeImportSession(result, filename, fileType, fileSize = 0) {
      try {
        const sessionData = {
          filename,
          fileType,
          importDate: new Date().toISOString(),
          tradesCount: result.trades?.length || 0,
          status: result.errors?.length > 0 ? 'completed_with_errors' : 'completed',
          fileSize,
          fileHash: '', // Could add file hash generation here
          symbols: result.trades?.map(t => t.symbol) || [],
          totalExecutions: result.executions?.length || 0,
          duplicatesSkipped: 0, // Add duplicate detection logic
          errorsCount: result.errors?.length || 0
        }

        await window.electronAPI.storeImportSession(sessionData)
        await this.loadImportHistory() // Refresh the history
      } catch (error) {
        console.error('Failed to store import session:', error)
      }
    },
  },
  async mounted() {
    // Initialize database first
    try {
      await window.electronAPI.initializeDatabase()
      this.loadImportHistory(); // Load history when component mounts
    } catch (error) {
      console.error('Failed to initialize database:', error)
    }
  }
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
  margin-bottom: 30px;
}

.import-header h1 {
  font-size: 24px;
  margin-bottom: 20px;
  color: #ffffff;
}

.import-tabs {
  display: flex;
  gap: 2px;
  background-color: #2a2d3a;
  border-radius: 6px;
  padding: 4px;
  width: fit-content;
}

.tab-btn {
  background-color: transparent;
  color: #8b9dc3;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
}

.tab-btn.active {
  background-color: #3a3d4a;
  color: #ffffff;
}

.import-layout {
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 30px;
  max-width: 1200px;
}

.import-left-panel {
  background-color: #222735;
  border: 1px solid #2a2d3a;
  border-radius: 8px;
  padding: 24px;
}

.broker-section,
.account-section,
.tags-section {
  margin-bottom: 24px;
}

.broker-section label,
.account-section label,
.tags-section label {
  display: block;
  font-size: 14px;
  color: #ccc;
  margin-bottom: 8px;
}

.broker-select,
.account-select {
  width: 100%;
  background-color: #2a2d3a;
  color: #ffffff;
  border: 1px solid #3a3d4a;
  padding: 10px 12px;
  border-radius: 4px;
  font-size: 14px;
}

.account-note {
  margin-top: 8px;
  color: #8b9dc3;
  font-size: 12px;
}

.add-tag-btn {
  background-color: #2a2d3a;
  color: #8b9dc3;
  border: 1px solid #3a3d4a;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
}

.import-options {
  border-top: 1px solid #3a3d4a;
  padding-top: 24px;
}

.option-header h3 {
  font-size: 16px;
  color: #ffffff;
  margin-bottom: 16px;
}

.upload-zone {
  border: 2px dashed #3a3d4a;
  border-radius: 8px;
  padding: 40px 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-bottom: 24px;
}

.upload-zone.drag-over {
  border-color: #00d4aa;
  background-color: rgba(0, 212, 170, 0.05);
}

.upload-zone.has-files {
  border-color: #00d4aa;
  background-color: rgba(0, 212, 170, 0.1);
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.upload-icon {
  font-size: 48px;
  opacity: 0.6;
}

.upload-text h4 {
  font-size: 16px;
  color: #ffffff;
  margin: 0;
}

.upload-text p {
  font-size: 14px;
  color: #8b9dc3;
  margin: 0;
}

.uploaded-files {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.file-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #2a2d3a;
  padding: 8px 12px;
  border-radius: 4px;
}

.file-name {
  color: #ffffff;
  font-size: 14px;
}

.remove-file {
  background: none;
  border: none;
  color: #ff6b6b;
  font-size: 18px;
  cursor: pointer;
  padding: 0;
  width: 20px;
  height: 20px;
}

.paste-section {
  margin-bottom: 24px;
}

.paste-textarea {
  width: 100%;
  min-height: 120px;
  background-color: #2a2d3a;
  color: #ffffff;
  border: 1px solid #3a3d4a;
  border-radius: 4px;
  padding: 12px;
  font-family: monospace;
  font-size: 12px;
  resize: vertical;
}

.import-btn {
  width: 100%;
  background-color: #00d4aa;
  color: #ffffff;
  border: none;
  padding: 12px 24px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 16px;
  font-weight: 600;
  transition: background-color 0.2s ease;
}

.import-btn:disabled {
  background-color: #3a3d4a;
  color: #8b9dc3;
  cursor: not-allowed;
}

.progress-bar {
  width: 100%;
  height: 4px;
  background-color: #3a3d4a;
  border-radius: 2px;
  margin-top: 12px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background-color: #00d4aa;
  transition: width 0.3s ease;
}

.import-errors {
  margin-top: 16px;
  padding: 12px;
  background-color: rgba(255, 107, 107, 0.1);
  border: 1px solid #ff6b6b;
  border-radius: 4px;
}

.import-errors h4 {
  color: #ff6b6b;
  margin: 0 0 8px 0;
  font-size: 14px;
}

.import-errors ul {
  margin: 0;
  padding-left: 20px;
}

.import-errors li {
  color: #ff6b6b;
  font-size: 13px;
  margin-bottom: 4px;
}

.import-right-panel {
  background-color: #222735;
  border: 1px solid #2a2d3a;
  border-radius: 8px;
  padding: 24px;
}

.broker-info {
  text-align: center;
}

.ib-logo {
  font-size: 64px;
  margin-bottom: 16px;
}

.supported-assets h4 {
  font-size: 16px;
  color: #ffffff;
  margin-bottom: 12px;
}

.asset-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
  margin-bottom: 24px;
}

.asset-tag {
  background-color: #3a3d4a;
  color: #ffffff;
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 500;
}

.import-instructions {
  text-align: left;
}

.import-instructions p {
  color: #ccc;
  font-size: 13px;
  line-height: 1.5;
  margin-bottom: 12px;
}

.import-instructions ol {
  color: #ccc;
  font-size: 13px;
  line-height: 1.5;
  padding-left: 16px;
}

.import-instructions li {
  margin-bottom: 8px;
}

.note {
  background-color: rgba(255, 193, 7, 0.1);
  border: 1px solid #ffc107;
  padding: 12px;
  border-radius: 4px;
  margin: 16px 0;
  font-size: 13px;
  color: #ffc107;
}

.alternative-methods {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #3a3d4a;
}

.sync-content {
  background-color: #222735;
  border: 1px solid #2a2d3a;
  border-radius: 8px;
  padding: 40px;
  text-align: center;
}

.sync-placeholder h3 {
  color: #ffffff;
  font-size: 20px;
  margin-bottom: 12px;
}

.sync-placeholder p {
  color: #8b9dc3;
  font-size: 16px;
}

.error-details {
  color: #ffcccc;
  font-family: 'Courier New', monospace;
  font-size: 14px;
}

.import-history {
  background-color: #222735;
  border: 1px solid #2a2d3a;
  border-radius: 8px;
  padding: 20px;
  margin-top: 20px;
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.history-header h3 {
  color: #ffffff;
  margin: 0;
}

.refresh-btn {
  background-color: #3a3d4a;
  color: #ffffff;
  border: 1px solid #4a4d5a;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}

.no-history {
  text-align: center;
  color: #8b9dc3;
  padding: 20px;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.history-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #2a2d3a;
  padding: 12px 16px;
  border-radius: 6px;
  border-left: 3px solid #3a3d4a;
}

.history-main {
  flex: 1;
}

.history-filename {
  color: #ffffff;
  font-weight: 500;
  margin-bottom: 4px;
}

.history-details {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #8b9dc3;
}

.history-status {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.history-status.completed {
  background-color: rgba(0, 212, 170, 0.2);
  color: #00d4aa;
}

.history-status.completed_with_errors {
  background-color: rgba(255, 193, 7, 0.2);
  color: #ffc107;
}

.history-status.failed {
  background-color: rgba(255, 107, 107, 0.2);
  color: #ff6b6b;
}
</style>