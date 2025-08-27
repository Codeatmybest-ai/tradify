<template>
  <div class="trades-page">
    <!-- Filters Section -->
    <div class="filters-section">
      <div class="filters-row">
        <div class="filters-left">
          <div class="filter-item">
            <label>Symbol</label>
            <select class="filter-select">
              <option>Symbol</option>
            </select>
          </div>
          <div class="filter-item">
            <label>Tags</label>
            <select class="filter-select">
              <option>Select</option>
            </select>
          </div>
          <div class="filter-item">
            <label>Side</label>
            <select class="filter-select">
              <option>All</option>
            </select>
          </div>
          <div class="filter-item">
            <label>Duration</label>
            <select class="filter-select">
              <option>All</option>
            </select>
          </div>
        </div>
        <div class="filters-right">
          <div class="filter-item">
            <button class="date-range-btn">📅 From - To</button>
          </div>
          <div class="filter-actions">
            <button class="advanced-btn">⚙️ Advanced</button>
            <button class="reset-btn">🗑️</button>
            <button class="submit-btn">✓</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Outer Card Wrapper -->
    <div class="outer-card">
      <!-- Table Controls Row -->
      <div class="table-controls-row">
        <h2 class="table-title">Trades</h2>
        <div class="table-controls">
          <!-- First card: Table/Charts buttons -->
          <div class="control-card">
            <button class="control-btn active">Table</button>
            <button class="control-btn">Charts (large)</button>
            <button class="control-btn">Charts (small)</button>
          </div>

          <!-- Second card: Gross/Net buttons -->
          <div class="control-card">
            <button class="control-btn">Gross</button>
            <button class="control-btn active">Net</button>
          </div>

          <!-- Third card: Gear button -->
          <div class="control-card">
            <div class="settings-container">
              <button class="gear-btn" @click.stop="toggleSettingsMenu">⚙️</button>
              <div v-if="showSettingsMenu" class="settings-menu">
                <div class="settings-header">
                  <h3 class="settings-title">Customize Columns</h3>
                  <button class="close-btn" @click="closeSettingsMenu">×</button>
                </div>
                <div class="settings-subtitle">
                  Choose the columns to display in the Trades View:
                </div>
                <div class="columns-list">
                  <div class="column-item">
                    <input type="checkbox" id="col-date" v-model="columnVisibility.date" />
                    <label for="col-date">Date</label>
                  </div>
                  <div class="column-item">
                    <input type="checkbox" id="col-symbol" v-model="columnVisibility.symbol" />
                    <label for="col-symbol">Symbol</label>
                  </div>
                  <div class="column-item">
                    <input type="checkbox" id="col-volume" v-model="columnVisibility.volume" />
                    <label for="col-volume">Volume</label>
                  </div>
                  <div class="column-item">
                    <input
                      type="checkbox"
                      id="col-executions"
                      v-model="columnVisibility.executions"
                    />
                    <label for="col-executions">Executions</label>
                  </div>
                  <div class="column-item">
                    <input type="checkbox" id="col-pnl" v-model="columnVisibility.pnl" />
                    <label for="col-pnl">P&L</label>
                  </div>
                  <div class="column-item">
                    <input type="checkbox" id="col-time" v-model="columnVisibility.time" />
                    <label for="col-time">Time</label>
                  </div>
                  <div class="column-item">
                    <input
                      type="checkbox"
                      id="col-closeDate"
                      v-model="columnVisibility.closeDate"
                    />
                    <label for="col-closeDate">Close Date</label>
                  </div>
                  <div class="column-item">
                    <input type="checkbox" id="col-side" v-model="columnVisibility.side" />
                    <label for="col-side">Side</label>
                  </div>
                  <div class="column-item">
                    <input
                      type="checkbox"
                      id="col-entryPrice"
                      v-model="columnVisibility.entryPrice"
                    />
                    <label for="col-entryPrice">Entry Price</label>
                  </div>
                  <div class="column-item">
                    <input
                      type="checkbox"
                      id="col-exitPrice"
                      v-model="columnVisibility.exitPrice"
                    />
                    <label for="col-exitPrice">Exit Price</label>
                  </div>
                </div>
                <div class="settings-footer">
                  <button @click="resetToDefaultSizes" class="menu-item reset-btn">
                    Reset column sizes
                  </button>
                  <button @click="resetToDefaultLayout" class="menu-item reset-btn">
                    Reset to default layout
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Table Card (Inner card with lighter background) -->
      <div class="trades-table-card">
        <table class="trades-table">
          <thead>
            <tr>
              <template v-for="column in orderedColumns" :key="column">
                <!-- Checkbox Column -->
                <th
                  v-if="column === 'checkbox'"
                  class="checkbox-col"
                  :style="{ width: columnWidths[column] + 'px' }"
                  :class="{ 'drag-over': dragOverIndex === columnOrder.indexOf(column) }"
                  @dragover.prevent="onDragOver(column, $event)"
                  @dragleave="onDragLeave"
                  @drop="onDrop(column, $event)"
                >
                  <div class="column-header">
                    <label class="checkbox-wrapper">
                      <input
                        type="checkbox"
                        @change="toggleAllCheckboxes"
                        :checked="allChecked"
                        :indeterminate="someChecked && !allChecked"
                      />
                      <span class="checkbox-custom"></span>
                    </label>
                    <div class="resize-handle" @mousedown="startResize(column, $event)"></div>
                  </div>
                </th>

                <!-- Date Column -->
                <th
                  v-else-if="column === 'date'"
                  class="date-col"
                  :style="{ width: columnWidths[column] + 'px' }"
                  :class="{ 'drag-over': dragOverIndex === columnOrder.indexOf(column) }"
                  @dragover.prevent="onDragOver(column, $event)"
                  @dragleave="onDragLeave"
                  @drop="onDrop(column, $event)"
                >
                  <div class="column-header">
                    <span class="column-text">Date ↓</span>
                    <div class="resize-handle" @mousedown="startResize(column, $event)"></div>
                  </div>
                </th>

                <!-- Draggable Columns -->
                <th
                  v-else
                  :class="[
                    column + '-col',
                    'draggable-column',
                    {
                      'drag-over': dragOverIndex === columnOrder.indexOf(column),
                      dragging: isDragging && dragStartIndex === columnOrder.indexOf(column),
                    },
                  ]"
                  :data-col="column"
                  :style="{ width: columnWidths[column] + 'px' }"
                  @dragover.prevent="onDragOver(column, $event)"
                  @dragleave="onDragLeave"
                  @drop="onDrop(column, $event)"
                  @mouseenter="showDragHandle"
                  @mouseleave="hideDragHandle"
                >
                  <div class="column-header">
                    <div class="header-content">
                      <!-- draggable grip: dragstart/dragend live here -->
                      <span
                        class="drag-handle"
                        :class="{ visible: hoveredColumn === column }"
                        draggable="true"
                        @dragstart="onDragStart(column, $event)"
                        @dragend="onDragEnd"
                      ></span>
                      <span class="column-text">{{ getColumnDisplayName(column) }}</span>
                    </div>

                    <div class="resize-handle" @mousedown="startResize(column, $event)"></div>
                  </div>
                </th>
              </template>
            </tr>
          </thead>
          <tbody>
            <!-- Selection Action Bar (appears when rows are selected) -->
            <div v-if="selectedCount > 0" class="selection-action-bar">
              <div class="selection-info">{{ selectedCount }} trade(s) selected</div>
              <div class="selection-actions">
                <select class="action-select" v-model="selectedAction">
                  <option value="" disabled selected>Select action</option>
                  <option value="addTag">Add tag</option>
                  <option value="deleteTag">Delete tag</option>
                  <option value="deleteTrade">Delete trade</option>
                </select>
                <button class="submit-action-btn" @click="submitBulkAction">Submit</button>
              </div>
            </div>
            <tr v-for="(trade, index) in trades" :key="index" @click="selectRow(index)">
              <template v-for="column in orderedColumns" :key="column">
                <td v-if="column === 'checkbox'" class="checkbox-cell">
                  <label class="checkbox-wrapper" @click.stop>
                    <input
                      type="checkbox"
                      :checked="selectedRows[index]"
                      @change="toggleRowSelection(index)"
                    />
                    <span class="checkbox-custom"></span>
                  </label>
                </td>
                <td v-else-if="column === 'date'">{{ trade.date }}</td>
                <td v-else-if="column === 'symbol'">{{ trade.symbol }}</td>
                <td v-else-if="column === 'volume'">{{ trade.quantity || trade.volume }}</td>
                <td v-else-if="column === 'executions'">{{ trade.execution_count || trade.executions }}</td>
                <td
                  v-else-if="column === 'pnl'"
                  :style="{ color: trade.pnl > 0 ? 'green' : trade.pnl < 0 ? 'red' : '#ccc' }"
                >
                  ${{ trade.pnl.toFixed(2) }}
                </td>
                <td v-else-if="column === 'time'">{{ trade.time }}</td>
                <td v-else-if="column === 'closeDate'">{{ trade.closeDate }}</td>
                <td v-else-if="column === 'side'">
                  <div
                    class="side-indicator"
                    :class="{
                      'side-buy':
                        trade.side.toLowerCase() === 'buy' || trade.side.toLowerCase() === 'long',
                      'side-sell':
                        trade.side.toLowerCase() === 'sell' || trade.side.toLowerCase() === 'short',
                    }"
                  >
                    {{ trade.side }}
                  </div>
                </td>
                <td v-else-if="column === 'entryPrice'">{{ trade.entryPrice }}</td>
                <td v-else-if="column === 'exitPrice'">{{ trade.exitPrice }}</td>
              </template>
            </tr>
            <tr v-if="trades.length === 0">
              <td colspan="11" class="empty-state">
                <div class="empty-state-content">
                  No trades available. Import trades to view them here.
                </div>
              </td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <template v-for="column in orderedColumns" :key="column">
                <td v-if="column === 'checkbox'"></td>
                <td v-else-if="column === 'date'">TOTAL:</td>
                <td v-else-if="column === 'symbol'">{{ totalTrades }} trades</td>
                <td v-else-if="column === 'volume'">{{ totalVolume }}</td>
                <td v-else-if="column === 'executions'">{{ totalExecutions }}</td>
                <td
                  v-else-if="column === 'pnl'"
                  :style="{ color: totalPnl > 0 ? 'green' : totalPnl < 0 ? 'red' : '#ccc' }"
                >
                  ${{ totalPnl.toFixed(2) }}
                </td>
                <td v-else></td>
              </template>
            </tr>
            <tr>
              <template v-for="column in orderedColumns" :key="column">
                <td v-if="column === 'checkbox'"></td>
                <td v-else-if="column === 'date'">AVERAGE:</td>
                <td v-else-if="column === 'symbol'">{{ averageTrades }} trades</td>
                <td v-else-if="column === 'volume'">{{ averageVolume }}</td>
                <td v-else-if="column === 'executions'">{{ averageExecutions }}</td>
                <td
                  v-else-if="column === 'pnl'"
                  :style="{ color: averagePnl > 0 ? 'green' : averagePnl < 0 ? 'red' : '#ccc' }"
                >
                  ${{ averagePnl.toFixed(2) }}
                </td>
                <td v-else></td>
              </template>
            </tr>
          </tfoot>
        </table>
        <!-- Table Footer -->
        <div class="table-footer">
          <button class="csv-btn">⬇️ Download CSV</button>
        </div>
      </div>
    </div>

    <!-- Records Control (Outside both cards) -->
    <div class="records-control-wrapper">
      <div class="records-control">
        <label>Show Records:</label>
        <select>
          <option>10</option>
          <option selected>30</option>
          <option>50</option>
        </select>
      </div>
    </div>
  </div>
</template>

<script>
import { useGlobalStore } from '../stores/globals'

export default {
  name: 'TradesView',
  setup() {
    const globalStore = useGlobalStore()
    return { globalStore }
  },
  data() {
    return {
      hoveredColumn: null,
      isResizing: false,
      resizeColumn: null,
      startX: 0,
      startWidth: 0,
      defaultColumnWidths: {
        checkbox: 60,
        date: 100,
        symbol: 100,
        volume: 90,
        executions: 110,
        pnl: 100,
        time: 80,
        closeDate: 110,
        side: 85,
        entryPrice: 110,
        exitPrice: 100,
      },
      columnWidths: {
        checkbox: 60,
        date: 100,
        symbol: 100,
        volume: 90,
        executions: 110,
        pnl: 100,
        time: 80,
        closeDate: 110,
        side: 70,
        entryPrice: 110,
        exitPrice: 100,
      },
      columnVisibility: {
        checkbox: true,
        date: true,
        symbol: true,
        volume: true,
        executions: true,
        pnl: true,
        time: true,
        closeDate: true,
        side: true,
        entryPrice: true,
        exitPrice: true,
      },
      columnOrder: [
        'checkbox',
        'date',
        'symbol',
        'volume',
        'executions',
        'pnl',
        'time',
        'closeDate',
        'side',
        'entryPrice',
        'exitPrice',
      ],
      isDragging: false,
      dragStartIndex: null,
      dragOverIndex: null,
      showSettingsMenu: false,
      selectedRows: [],
      allChecked: false,
      someChecked: false,
      draggedColumnName: null,
      floatingContainer: null,
      originalCellsHidden: [],
      dragOffsetX: 0, // pointer offset inside column for sticky drag
      dragOffsetY: 0,
      dragFixedTop: null,
      selectedAction: '',
      placeholderElement: null,
    }
  },
  computed: {
    trades() {
      return this.globalStore.filteredTrades
    },
    selectedCount() {
      return this.selectedRows.filter(Boolean).length
    },
    orderedColumns() {
      return this.columnOrder.filter((column) => this.columnVisibility[column])
    },
    totalTrades() {
      return this.trades.length
    },
    averageTrades() {
      return this.trades.length > 0 ? 1 : 0
    },
    totalVolume() {
      return this.trades.reduce((sum, trade) => sum + (trade.quantity || 0), 0)
    },
    averageVolume() {
      return this.trades.length > 0 ? Math.round(this.totalVolume / this.trades.length) : 0
    },
    totalExecutions() {
      return this.trades.reduce((sum, trade) => sum + (trade.execution_count || 0), 0)
    },
    averageExecutions() {
      return this.trades.length > 0 ? Math.round(this.totalExecutions / this.trades.length) : 0
    },
    totalPnl() {
      return this.trades.reduce((sum, trade) => sum + (trade.pnl || 0), 0)
    },
    averagePnl() {
      return this.trades.length > 0 ? this.totalPnl / this.trades.length : 0
    },
  },
  async mounted() {
    // Load trades from database
    await this.loadTrades()

    // Initialize selectedRows array with all false values
    this.selectedRows = this.trades.map(() => false)

    const saved = localStorage.getItem('columnWidths')
    if (saved) {
      this.columnWidths = JSON.parse(saved)
    }

    // Load column visibility from localStorage if available
    const savedVisibility = localStorage.getItem('columnVisibility')
    if (savedVisibility) {
      this.columnVisibility = JSON.parse(savedVisibility)
    }

    // Load column order from localStorage if available
    const savedOrder = localStorage.getItem('columnOrder')
    if (savedOrder) {
      this.columnOrder = JSON.parse(savedOrder)
    }
  },
  methods: {
    createPlaceholder(columnIndex) {
      const table = this.$el.querySelector('.trades-table')
      if (!table) return

      const headerCell = table.querySelectorAll('thead tr th')[columnIndex]
      if (!headerCell) return

      const headerRect = headerCell.getBoundingClientRect()
      const bodyRows = Array.from(table.querySelectorAll('tbody tr'))
      const footRows = Array.from(table.querySelectorAll('tfoot tr'))

      let bodyHeight = 0
      bodyRows.forEach((row) => {
        bodyHeight += row.getBoundingClientRect().height
      })
      let footHeight = 0
      footRows.forEach((row) => {
        footHeight += row.getBoundingClientRect().height
      })

      const width = headerRect.width
      const tableRect = table.getBoundingClientRect()

      const placeholder = document.createElement('div')
      placeholder.className = 'drag-placeholder'
      placeholder.style.position = 'absolute'
      placeholder.style.pointerEvents = 'none'
      placeholder.style.backgroundColor = '#3a3d4a'
      placeholder.style.opacity = '0.8'
      placeholder.style.boxShadow =
        'inset 0 0 5px rgba(0, 0, 0, 0.75), ' + // stronger subtle darkness inside
        '1px 0 4px rgba(0, 0, 0, 0.3), ' + // narrow shadow on right edge
        '-1px 0 4px rgba(0, 0, 0, 0.3)' // narrow shadow on left edge
      placeholder.style.transition = 'background-color 0.2s ease'
      placeholder.style.zIndex = '9999'
      placeholder.style.left = headerRect.left - tableRect.left + 'px'
      placeholder.style.top = '0px'
      placeholder.style.width = width + 'px'
      placeholder.style.height = headerRect.height + bodyHeight + footHeight + 'px'

      const container = this.$el.querySelector('.trades-table-card')
      if (container) {
        container.style.position = 'relative'
        container.appendChild(placeholder)
      } else {
        document.body.appendChild(placeholder)
      }

      this.placeholderElement = placeholder
    },

    updatePlaceholder(columnIndex) {
      if (!this.placeholderElement) return
      const table = this.$el.querySelector('.trades-table')
      if (!table) return

      const headerCell = table.querySelectorAll('thead tr th')[columnIndex]
      if (!headerCell) return

      const headerRect = headerCell.getBoundingClientRect()
      const tableRect = table.getBoundingClientRect()

      // Update position (left)
      this.placeholderElement.style.left = headerRect.left - tableRect.left + 'px'
      // The width likely does not change, but update if needed:
      this.placeholderElement.style.width = headerRect.width + 'px'
    },

    removePlaceholder() {
      if (this.placeholderElement) {
        if (this.placeholderElement.parentNode) {
          this.placeholderElement.parentNode.removeChild(this.placeholderElement)
        }
        this.placeholderElement = null
      }
    },
    selectRow(index) {
      // Only select the row when clicking outside the checkbox
      if (!event.target.closest('.checkbox-wrapper')) {
        this.toggleRowSelection(index)
      }
    },

    toggleRowSelection(index) {
      // Create a new array to ensure reactivity
      const newSelectedRows = [...this.selectedRows]
      newSelectedRows[index] = !newSelectedRows[index]
      this.selectedRows = newSelectedRows
      this.updateSelectAllState()
    },

    toggleAllCheckboxes(event) {
      const checked = event.target.checked
      this.allChecked = checked
      this.someChecked = false

      // Update all rows with a new array for reactivity
      this.selectedRows = this.trades.map(() => checked)
      this.updateSelectAllState()
    },

    updateSelectAllState() {
      const selectedCount = this.selectedRows.filter(Boolean).length
      this.allChecked = selectedCount === this.trades.length && this.trades.length > 0
      this.someChecked = selectedCount > 0 && selectedCount < this.trades.length
    },

    submitBulkAction() {
      if (!this.selectedAction) return

      // Get selected trade indices
      const selectedIndices = this.selectedRows
        .map((selected, index) => (selected ? index : -1))
        .filter((index) => index !== -1)

      // Perform action based on selection
      switch (this.selectedAction) {
        case 'addTag':
          this.addTagsToTrades(selectedIndices)
          break
        case 'deleteTag':
          this.deleteTagsFromTrades(selectedIndices)
          break
        case 'deleteTrade':
          this.deleteTrades(selectedIndices)
          break
      }

      // Reset selection
      this.selectedAction = ''
    },

    addTagsToTrades(indices) {
      if (!indices || indices.length === 0) return
      console.log('Adding tags to trades:', indices)
      // Implementation for adding tags
    },

    deleteTagsFromTrades(indices) {
      if (!indices || indices.length === 0) return
      console.log('Deleting tags from trades:', indices)
      // Implementation for deleting tags
    },

    deleteTrades(indices) {
      if (!indices || indices.length === 0) return

      console.log('Deleting trades:', indices)

      // Remove trades from the array (starting from highest index to avoid issues)
      const sortedIndices = [...indices].sort((a, b) => b - a)
      sortedIndices.forEach((index) => {
        this.trades.splice(index, 1)
      })

      // Clear selection with new array for reactivity
      this.selectedRows = this.trades.map(() => false)
      this.updateSelectAllState()
    },

    viewSelectedTrade() {
      const selectedIndex = this.selectedRows.findIndex((selected) => selected)

      if (selectedIndex !== -1) {
        console.log('Viewing trade:', this.trades[selectedIndex])
        // Implementation for viewing a single trade
      }
    },
    getColumnDisplayName(column) {
      const names = {
        checkbox: '',
        date: 'Date ↓',
        symbol: 'Symbol',
        volume: 'Volume',
        executions: 'Executions',
        pnl: 'P&L',
        time: 'Time',
        closeDate: 'Close Date',
        side: 'Side',
        entryPrice: 'Entry Price',
        exitPrice: 'Exit Price',
      }
      return names[column] || column
    },
    // Drag and drop methods
    onDragStart(column, event) {
      if (column === 'checkbox' || column === 'date') {
        event.preventDefault()
        return
      }

      // ensure drag started from the grip (span.drag-handle)
      const grip = event.target.closest('.drag-handle')
      if (!grip) {
        event.preventDefault()
        return
      }

      this.draggedColumnName = column
      this.dragStartIndex = this.columnOrder.indexOf(column)
      this.isDragging = true
      const index = this.columnOrder.indexOf(column)
      if (index !== -1) {
        this.createPlaceholder(index)
      }

      const table = this.$el.querySelector('.trades-table')
      const headerCells = Array.from(table.querySelectorAll('thead tr th'))
      const headerIndex = headerCells.findIndex((cell) => cell.dataset?.col === column)

      const th = headerCells[headerIndex]
      if (!th) return

      const headerRect = th.getBoundingClientRect()
      const handleRect = grip.getBoundingClientRect()

      // store offsets so floating clone "sticks" to the grip position (center)
      const handleCenterX = handleRect.left - headerRect.left + handleRect.width / 2
      const handleCenterY = handleRect.top - headerRect.top + handleRect.height / 2
      this.dragOffsetX = handleCenterX
      this.dragOffsetY = handleCenterY

      // lock vertical position to header top (horizontal-only movement)
      this.dragFixedTop = headerRect.top

      // prefer saved column width (user-resized), fallback to measurement
      const colWidth =
        this.columnWidths && this.columnWidths[column]
          ? Math.round(this.columnWidths[column])
          : Math.round(headerRect.width)

      // collect original cells (header + tbody + tfoot) and measure heights
      const originalCells = []
      const headerCell = headerCells[headerIndex]
      originalCells.push(headerCell)

      const bodyRows = Array.from(table.querySelectorAll('tbody tr'))
      const bodyCellRects = []
      bodyRows.forEach((row) => {
        const cell = row.children[headerIndex]
        originalCells.push(cell || null)
        bodyCellRects.push(cell ? cell.getBoundingClientRect() : null)
      })

      const footRows = Array.from(table.querySelectorAll('tfoot tr'))
      const footCellRects = []
      footRows.forEach((row) => {
        const cell = row.children[headerIndex]
        originalCells.push(cell || null)
        footCellRects.push(cell ? cell.getBoundingClientRect() : null)
      })

      // hide originals (visibility:hidden keeps layout). Lock width/height inline to preserve exact gap.
      this.originalCellsHidden = originalCells.map((cell, idx) => {
        if (!cell) return null
        const prevVis = cell.style.visibility || ''
        const prevWidth = cell.style.width || ''
        const prevMinWidth = cell.style.minWidth || ''
        const prevHeight = cell.style.height || ''
        cell.style.visibility = 'hidden'
        cell.style.minWidth = colWidth + 'px'
        cell.style.width = colWidth + 'px'
        if (cell.nodeName.toLowerCase() === 'th') {
          cell.style.height = headerRect.height + 'px'
        } else {
          const bodyIdx = idx - 1
          const rect = bodyCellRects[bodyIdx] || footCellRects[bodyIdx - bodyRows.length]
          if (rect && rect.height) cell.style.height = rect.height + 'px'
        }
        return { cell, prevVis, prevWidth, prevMinWidth, prevHeight }
      })

      // build floating visual clone and set exact width; remove rounded corners/shadows to match original
      const floating = document.createElement('div')
      floating.className = 'floating-column-container'
      floating.style.position = 'fixed'
      floating.style.zIndex = '10000'
      floating.style.pointerEvents = 'none'
      floating.style.transform = 'none'

      const floatingTable = document.createElement('table')
      floatingTable.className = 'floating-column-table'
      floatingTable.style.borderCollapse = 'collapse'
      floatingTable.style.tableLayout = 'fixed'
      floatingTable.style.boxSizing = 'border-box'

      // clone header cell and lock header height
      const thead = document.createElement('thead')
      const trHead = document.createElement('tr')
      const thClone = headerCell ? headerCell.cloneNode(true) : document.createElement('th')
      thClone.style.visibility = 'visible'
      thClone.style.display = 'table-cell'
      thClone.style.padding = '8px 12px'
      thClone.style.width = colWidth + 'px'
      thClone.style.height = headerRect.height + 'px'
      thClone.style.boxSizing = 'border-box'
      trHead.appendChild(thClone)
      thead.appendChild(trHead)
      floatingTable.appendChild(thead)

      // clone body rows and set measured heights and widths
      const tbodyClone = document.createElement('tbody')
      bodyRows.forEach((row, rIdx) => {
        const tr = document.createElement('tr')
        const originalCell = row.children[headerIndex]
        const cellClone = originalCell ? originalCell.cloneNode(true) : document.createElement('td')
        const origRect = bodyCellRects[rIdx]
        if (origRect && origRect.height) cellClone.style.height = Math.round(origRect.height) + 'px'
        cellClone.style.visibility = 'visible'
        cellClone.style.display = 'table-cell'
        cellClone.style.padding = '10px 12px'
        cellClone.style.width = colWidth + 'px'
        cellClone.style.boxSizing = 'border-box'
        tr.appendChild(cellClone)
        tbodyClone.appendChild(tr)
      })
      floatingTable.appendChild(tbodyClone)

      // clone foot rows and set measured height
      const tfoot = document.createElement('tfoot')
      footRows.forEach((r, fIdx) => {
        const tr = document.createElement('tr')
        const original = r.children[headerIndex]
        const c = original ? original.cloneNode(true) : document.createElement('td')
        const footRect = footCellRects[fIdx]
        if (footRect && footRect.height) c.style.height = Math.round(footRect.height) + 'px'
        c.style.visibility = 'visible'
        c.style.display = 'table-cell'
        c.style.padding = '8px 12px'
        c.style.width = colWidth + 'px'
        c.style.boxSizing = 'border-box'
        tr.appendChild(c)
        tfoot.appendChild(tr)
      })
      floatingTable.appendChild(tfoot)

      floating.appendChild(floatingTable)
      document.body.appendChild(floating)
      this.floatingContainer = floating
      floating.style.opacity = '0.50'

      // initial position: stick grip center to cursor and clamp inside table
      const tableRect = table.getBoundingClientRect()
      const left = event.clientX - this.dragOffsetX
      const minLeft = Math.round(tableRect.left - this.dragOffsetX)
      const maxLeft = Math.round(
        tableRect.right - this.dragOffsetX - (this.floatingContainer.offsetWidth || colWidth),
      )
      this.floatingContainer.style.left = Math.min(maxLeft, Math.max(minLeft, left)) + 'px'
      // top locked to header top so vertical movement is fixed
      this.floatingContainer.style.top = this.dragFixedTop - this.dragOffsetY + 'px'

      // follow cursor
      document.addEventListener('dragover', this.updateDragImagePosition)

      // prevent default browser ghost
      const img = document.createElement('canvas')
      img.width = 1
      img.height = 1
      event.dataTransfer.setDragImage(img, 0, 0)
    },

    updateDragImagePosition(event) {
      if (!this.floatingContainer) return
      const table = this.$el.querySelector('.trades-table')
      if (!table) return
      const tableRect = table.getBoundingClientRect()

      // horizontal only: compute left, then clamp inside table bounds
      const rawLeft = event.clientX - (this.dragOffsetX || 0)
      const minLeft = Math.round(tableRect.left - (this.dragOffsetX || 0))
      const maxLeft = Math.round(
        tableRect.right - (this.dragOffsetX || 0) - (this.floatingContainer.offsetWidth || 0),
      )
      const left = Math.min(maxLeft, Math.max(minLeft, rawLeft))
      this.floatingContainer.style.left = left + 'px'

      // vertical locked to initial header top
      if (this.dragFixedTop !== null) {
        this.floatingContainer.style.top = this.dragFixedTop - (this.dragOffsetY || 0) + 'px'
      } else {
        this.floatingContainer.style.top = event.clientY - (this.dragOffsetY || 0) + 'px'
      }

      // Optionally: while moving, find the th under the cursor and auto-swap immediately.
      // We don't change DOM here; onDragOver will handle reordering when the cursor is over a th.
    },

    onDragOver(column, event) {
      event.preventDefault()
      // ignore fixed columns as swap targets
      if (column === 'checkbox' || column === 'date') {
        this.dragOverIndex = null
        return
      }

      const overIndex = this.columnOrder.indexOf(column)
      this.dragOverIndex = overIndex

      // Add this to update the yellow placeholder position during drag
      if (this.placeholderElement && overIndex !== -1) {
        this.updatePlaceholder(overIndex)
      }

      // If a column is being dragged and the target is different, immediately reorder (auto-swap).
      if (this.draggedColumnName) {
        const currentIndex = this.columnOrder.indexOf(this.draggedColumnName)
        if (currentIndex !== -1 && overIndex !== -1 && currentIndex !== overIndex) {
          // perform reorder in the model
          const newOrder = [...this.columnOrder]
          const [moved] = newOrder.splice(currentIndex, 1)
          newOrder.splice(overIndex, 0, moved)
          this.columnOrder = newOrder
          localStorage.setItem('columnOrder', JSON.stringify(this.columnOrder))

          // update dragStartIndex to new position to allow further swaps
          this.dragStartIndex = overIndex

          // restore previous hidden cells and hide the new column cells so placeholder follows moved column
          if (this.originalCellsHidden && this.originalCellsHidden.length) {
            this.originalCellsHidden.forEach((entry) => {
              if (!entry || !entry.cell) return
              entry.cell.style.visibility = entry.prevVis || ''
              entry.cell.style.width = entry.prevWidth || ''
              entry.cell.style.minWidth = entry.prevMinWidth || ''
              entry.cell.style.height = entry.prevHeight || ''
            })
            this.originalCellsHidden = []
          }

          // After Vue re-renders (columns moved), hide the new column's cells to keep the placeholder gap
          this.$nextTick(() => {
            const table = this.$el.querySelector('.trades-table')
            const headerCells = Array.from(table.querySelectorAll('thead tr th'))
            const newHeaderIndex = headerCells.findIndex(
              (th) => th.dataset?.col === this.draggedColumnName,
            )
            if (newHeaderIndex === -1) return

            const headerCell = headerCells[newHeaderIndex]
            const headerRect = headerCell.getBoundingClientRect()

            const bodyRows = Array.from(table.querySelectorAll('tbody tr'))
            const bodyRects = []
            bodyRows.forEach((row) => {
              const c = row.children[newHeaderIndex]
              bodyRects.push(c ? c.getBoundingClientRect() : null)
            })
            const footRows = Array.from(table.querySelectorAll('tfoot tr'))
            const footRects = []
            footRows.forEach((r) => {
              const c = r.children[newHeaderIndex]
              footRects.push(c ? c.getBoundingClientRect() : null)
            })

            const newOriginals = []
            newOriginals.push(headerCell)
            bodyRows.forEach((row) => newOriginals.push(row.children[newHeaderIndex] || null))
            footRows.forEach((row) => newOriginals.push(row.children[newHeaderIndex] || null))

            this.originalCellsHidden = newOriginals.map((cell, idx) => {
              if (!cell) return null
              const prevVis = cell.style.visibility || ''
              const prevWidth = cell.style.width || ''
              const prevMinWidth = cell.style.minWidth || ''
              const prevHeight = cell.style.height || ''
              cell.style.visibility = 'hidden'
              cell.style.minWidth =
                (this.columnWidths[this.draggedColumnName] || headerRect.width) + 'px'
              cell.style.width =
                (this.columnWidths[this.draggedColumnName] || headerRect.width) + 'px'
              if (cell.nodeName.toLowerCase() === 'th') {
                cell.style.height = headerRect.height + 'px'
              } else {
                const rect = bodyRects[idx - 1] || footRects[idx - 1 - bodyRows.length]
                if (rect && rect.height) cell.style.height = rect.height + 'px'
              }
              return { cell, prevVis, prevWidth, prevMinWidth, prevHeight }
            })
          })
        }
      }
    },

    onDragLeave() {
      this.dragOverIndex = null
    },

    onDrop(column, event) {
      event.preventDefault()
      this.dragOverIndex = null
      this.isDragging = false
      this.dragStartIndex = null
      this.draggedColumnName = null

      // cleanup floating container
      if (this.floatingContainer) {
        document.body.removeChild(this.floatingContainer)
        this.floatingContainer = null
      }
      document.removeEventListener('dragover', this.updateDragImagePosition)

      // restore hidden cells
      if (this.originalCellsHidden && this.originalCellsHidden.length) {
        this.originalCellsHidden.forEach((entry) => {
          if (!entry || !entry.cell) return
          entry.cell.style.visibility = entry.prevVis || ''
          entry.cell.style.width = entry.prevWidth || ''
          entry.cell.style.minWidth = entry.prevMinWidth || ''
          entry.cell.style.height = entry.prevHeight || ''
        })
        this.originalCellsHidden = []
      }
      this.removePlaceholder()
    },

    onDragEnd() {
      this.isDragging = false
      this.dragStartIndex = null
      this.draggedColumnName = null
      this.dragOverIndex = null

      // cleanup floating container
      if (this.floatingContainer) {
        document.body.removeChild(this.floatingContainer)
        this.floatingContainer = null
      }
      document.removeEventListener('dragover', this.updateDragImagePosition)

      // restore hidden cells
      if (this.originalCellsHidden && this.originalCellsHidden.length) {
        this.originalCellsHidden.forEach((entry) => {
          if (!entry || !entry.cell) return
          entry.cell.style.visibility = entry.prevVis || ''
          entry.cell.style.width = entry.prevWidth || ''
          entry.cell.style.minWidth = entry.prevMinWidth || ''
          entry.cell.style.height = entry.prevHeight || ''
        })
        this.originalCellsHidden = []
      }
      this.removePlaceholder()
    },

    showDragHandle(event) {
      const th = event.currentTarget
      const column = th.dataset.col
      this.hoveredColumn = column
    },

    hideDragHandle() {
      this.hoveredColumn = null
    },

    // Column resizing methods
    startResize(column, event) {
      this.isResizing = true
      this.resizeColumn = column
      this.startX = event.clientX
      this.startWidth = this.columnWidths[column]

      document.addEventListener('mousemove', this.handleResize)
      document.addEventListener('mouseup', this.stopResize)
      event.preventDefault()
    },

    handleResize(event) {
      if (!this.isResizing) return

      const width = this.startWidth + (event.clientX - this.startX)
      const minWidth = 50
      const maxWidth = 500

      if (width >= minWidth && width <= maxWidth) {
        this.columnWidths[this.resizeColumn] = width
        localStorage.setItem('columnWidths', JSON.stringify(this.columnWidths))
      }
    },

    stopResize() {
      this.isResizing = false
      this.resizeColumn = null

      document.removeEventListener('mousemove', this.handleResize)
      document.removeEventListener('mouseup', this.stopResize)
    },

    // Settings menu methods
    toggleSettingsMenu() {
      this.showSettingsMenu = !this.showSettingsMenu
    },

    closeSettingsMenu() {
      this.showSettingsMenu = false
    },

    resetToDefaultSizes() {
      this.columnWidths = { ...this.defaultColumnWidths }
      localStorage.setItem('columnWidths', JSON.stringify(this.columnWidths))
    },

    resetToDefaultLayout() {
      this.columnWidths = { ...this.defaultColumnWidths }
      this.columnOrder = [
        'checkbox',
        'date',
        'symbol',
        'volume',
        'executions',
        'pnl',
        'time',
        'closeDate',
        'side',
        'entryPrice',
        'exitPrice',
      ]
      this.columnVisibility = {
        checkbox: true,
        date: true,
        symbol: true,
        volume: true,
        executions: true,
        pnl: true,
        time: true,
        closeDate: true,
        side: true,
        entryPrice: true,
        exitPrice: true,
      }
      localStorage.setItem('columnWidths', JSON.stringify(this.columnWidths))
      localStorage.setItem('columnOrder', JSON.stringify(this.columnOrder))
      localStorage.setItem('columnVisibility', JSON.stringify(this.columnVisibility))
    },

    async loadTrades() {
      try {
        const trades = await window.electronAPI.getAllTrades()

        // Transform database format to UI format
        const formattedTrades = trades.map(trade => ({
          ...trade,
          date: trade.entry_date,
          volume: trade.quantity,
          executions: trade.execution_count || 0,
          time: trade.entry_time,
          closeDate: trade.close_date,
          entryPrice: trade.entry_price,
          exitPrice: trade.exit_price
        }))

        this.globalStore.addTrades(formattedTrades)
      } catch (error) {
        console.error('Failed to load trades:', error)
      }
    },
  },
}
</script>

<style scoped>
.trades-page {
  background-color: #1a1d29;
  color: #ffffff;
  min-height: 100vh;
  padding: 20px;
}

/* Outer card */
.outer-card {
  background-color: #222735;
  border: 1px solid #2a2d3a;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
}

/* Filters Section */
.filters-section {
  margin-bottom: 20px;
}

.filters-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 15px;
  flex-wrap: wrap;
}

.filters-left {
  display: flex;
  gap: 15px;
  align-items: baseline;
}
.filters-right {
  display: flex;
  gap: 15px;
  align-items: baseline;
}

.filter-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
  justify-content: center;
}

.filter-item label {
  font-size: 12px;
  color: #ccc;
}

.filter-select {
  background-color: #2a2d3a;
  color: #ffffff;
  border: 1px solid #3a3d4a;
  padding: 8px 12px;
  border-radius: 4px;
  min-width: 100px;
}

/* Update date-range-btn to be significantly wider */
.date-range-btn {
  background-color: #2a2d3a;
  color: #ffffff;
  border: 1px solid #3a3d4a;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  height: 36px;
  min-width: 300px; /* Much wider to match the image */
  font-size: 13px;
  white-space: nowrap; /* Prevent text wrapping */
  display: flex;
  align-items: center;
  justify-content: flex-start; /* Align text to the left */
}

/* Add a little space after the calendar emoji */
.date-range-btn span {
  margin-right: 8px;
}

.submit-btn {
  background-color: #00d4aa;
  color: #ffffff;
  border: 1px solid #00d4aa;
}

/* Table Header */
.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.table-header h2 {
  color: #ffffff;
  font-size: 18px;
  margin: 0;
}

.table-title {
  color: #ffffff;
  font-size: 18px;
  margin: 0;
}

.table-controls {
  display: flex;
  gap: 10px;
  align-items: center;
}

.control-btn {
  background-color: #3a3d4a;
  color: #8b9dc3;
  border: 1px solid #4a4d5a;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  height: 28px; /* Consistent button height */
}

.control-btn.active {
  background-color: #4a4d5a;
  color: #ffffff;
}

.gear-btn {
  background-color: transparent;
  color: #ccc;
  border: none;
  padding: 6px;
  cursor: pointer;
  height: 28px; /* Consistent with other buttons */
}

/* Table Styles */
.trades-table-container {
  background-color: #242735;
  border-radius: 8px;
  overflow: hidden;
}

.trades-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.trades-table thead {
  background-color: #2a2d3a;
}

.trades-table th {
  color: #ccc;
  font-weight: 500;
  text-align: left;
  border-bottom: 1px solid #3a3d4a;
  font-size: 12px;
}
.trades-table th .column-header {
  display: flex;
  align-items: center;
  justify-content: center; /* center drag icon + text together */
  height: 100%;
  width: 100%;
  gap: 2px; /* space between icon and text */
  padding: 0 12px; /* consistent padding */
  box-sizing: border-box;
}
.trades-table th .column-text {
  margin: 0; /* Remove default margins */
  display: inline-block; /* Normal inline flow for text */
  white-space: nowrap; /* Prevent text wrapping */
  text-align: center; /* Text centered inside its box */
  line-height: 1.2; /* Improve readability */
}

.control-btn {
  background-color: #2a2d3a;
  color: #ccc;
  border: 1px solid #3a3d4a;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}

.control-btn.active {
  background-color: #3a3d4a;
  color: #ffffff;
}

.gear-btn {
  background-color: transparent;
  color: #ccc;
  border: none;
  padding: 6px;
  cursor: pointer;
}

/* Table Styles */
.trades-table-container {
  background-color: #242735;
  border-radius: 8px;
  overflow: hidden;
}

.trades-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.trades-table thead {
  background-color: #2a2d3a;
}

.trades-table th {
  color: #ccc;
  font-weight: 500;
  padding-top: 0;
  padding-bottom: 0;
  padding: 12px 16px;
  text-align: left;
  border-bottom: 1px solid #3a3d4a;
  font-size: 12px;
}

/* Specific fixed column widths */
.checkbox-col {
  width: 40px;
}

.date-col {
  width: 100px;
}

.trades-table thead th {
  height: 44px; /* Set fixed height for all headers */
  box-sizing: border-box;
  border-bottom: 1px solid #3a3d4a;
  padding: 0; /* Remove padding from th, let column-header handle it */
}

.column-header {
  display: flex;
  align-items: center;
  gap: 0px;
  height: 100%; /* Make sure it fills the parent th */
  padding: 0 12px; /* Add consistent padding */
  position: relative;
  flex-wrap: wrap;
  align-content: center;
  min-height: 44px; /* Ensure minimum height for wrapped text */
  justify-content: center; /* Center everything */
}

/* Column text alignment */
.column-text {
  display: flex;
  align-items: center;
  height: auto; /* Change from 100% to auto for wrapping */
  flex-wrap: wrap;
  word-break: break-word;
  line-height: 1.2;
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
/* Make drag handle and text behave as one unit */
.column-header > div {
  display: flex;
  align-items: center;
  gap: 4px;
}
/* Ensure checkbox and date text can also wrap */
.checkbox-col .column-text,
.date-col .column-text {
  display: flex;
  align-items: center;
  height: auto;
  flex-wrap: wrap;
  word-break: break-word;
  line-height: 1.2;
}
/* Non-draggable columns (checkbox and date) should not have drag handles */
.checkbox-col .drag-handle,
.date-col .drag-handle {
  display: none !important;
}

/* Per-column wrapped drag handle */
.drag-handle {
  position: absolute;
  top: -5px;
  left: 50%;
  transform: translateX(-50%);

  width: 32px;
  height: 16px;

  background: transparent;

  border-left: 2px solid rgba(72, 79, 111, 0.6);
  border-right: 2px solid rgba(72, 79, 111, 0.6);
  border-bottom: 1.5px solid rgba(72, 79, 111, 0.6);

  border-radius: 0 0 4px 4px;

  box-shadow:
    inset 0 -1px 4px rgba(0, 0, 0, 0.5),
    0 1px 3px rgba(0, 0, 0, 0.5);

  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 2px;

  cursor: grab;
  opacity: 0;
  transition:
    opacity 0.2s ease,
    transform 0.2s ease,
    box-shadow 0.2s ease;
  z-index: 10;
}

/* Grip dots styled nicely */
.drag-handle::before {
  content: '⋮⋮⋮⋮⋮';
  font-size: 13px;
  color: #ccc; /* lighter and friendlier */
  line-height: 1.2;
  letter-spacing: 2px;
  /* existing subtle shadow */
  text-shadow:
    0 1px 1px rgba(0, 0, 0, 0.5),
    /* added white glow */ 0 0 5px rgba(255, 255, 255, 0.8);
}

/* Hover effect: handle “pops up” */
.draggable-column:hover .drag-handle {
  opacity: 1;
  transform: translateX(-50%) translateY(-2px);
}

/* Give room so handle doesn’t overlap text */
.draggable-column .column-header {
  position: relative;
  padding-top: 14px; /* a touch more */
  text-align: center;
}

/* Column text further down */
.draggable-column .column-text {
  margin-top: 6px;
}

/* Hover lift effect */
.draggable-column:hover .drag-handle {
  opacity: 1;
  transform: translateX(-50%) translateY(-3px); /* lift visually */
}

.draggable-column .column-text {
  margin-top: 6px; /* push text below strip */
  display: block;
  width: 100%;
  text-align: center;
}

.checkbox-col .column-header,
.date-col .column-header {
  padding-top: 0;
}

/* Reveal drag handle strip on hover */
.draggable-column:hover .drag-handle {
  opacity: 1;
}

/* Resize handle - narrow right bar only, invisible by default */
.resize-handle {
  position: absolute;
  top: 0;
  right: 0;
  width: 3px;
  height: 100%;
  cursor: col-resize;
  background-color: transparent;
  z-index: 20;
  height: 100%;
  transition: background-color 0.3s ease;
  border-left: 2px solid #242735; /* subtle line of container bg color */
}

/* Show green highlight only on resize handle hover */
.resize-handle:hover {
  background-color: #1a1d29;
  border-left-color: #1a1d29;
}

/* Settings container and menu */
.settings-container {
  position: relative;
  display: inline-block;
}

.settings-menu {
  position: absolute;
  top: 100%;
  right: 0;
  background-color: #2a2d3a;
  border: 1px solid #3a3d4a;
  border-radius: 6px;
  padding: 16px;
  min-width: 280px;
  max-width: 320px;
  z-index: 1000;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
}

.settings-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
  position: relative;
}

.settings-title {
  color: #ffffff;
  font-size: 16px;
  font-weight: 600;
  margin: 0;
  padding-right: 24px;
}

.close-btn {
  background: none;
  border: none;
  color: #8b9dc3;
  font-size: 20px;
  cursor: pointer;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 3px;
  position: absolute;
  top: -4px;
  right: -4px;
}

.close-btn:hover {
  color: #ffffff;
  background-color: rgba(139, 157, 195, 0.1);
}

.settings-subtitle {
  color: #8b9dc3;
  font-size: 13px;
  margin-bottom: 16px;
  line-height: 1.4;
}

.columns-list {
  margin-bottom: 20px;
  max-height: 200px;
  overflow-y: auto;
  /* Hide scrollbar for Chrome, Safari and Opera */
  &::-webkit-scrollbar {
    display: none;
  }
  /* Hide scrollbar for IE, Edge and Firefox */
  -ms-overflow-style: none; /* IE and Edge */
  scrollbar-width: none; /* Firefox */
}

.column-item {
  display: flex;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #3a3d4a;
}

.column-item:last-child {
  border-bottom: none;
}

.column-item input[type='checkbox'] {
  margin-right: 12px;
  cursor: pointer;
}

.column-item label {
  color: #ccc;
  cursor: pointer;
  font-size: 14px;
  transition: color 0.2s ease;
}

.column-item label:hover {
  color: #ffffff;
}

.settings-footer {
  border-top: 1px solid #3a3d4a;
  padding-top: 16px;
}

.menu-item.reset-btn {
  background-color: transparent;
  border: 1px solid #3a3d4a;
  color: #8b9dc3;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  width: 100%;
  text-align: center;
  transition: all 0.2s ease;
}

.menu-item.reset-btn:hover {
  background-color: #3a3d4a;
  color: #ffffff;
}

/* Scrollbar styling for columns list */
.columns-list::-webkit-scrollbar {
  width: 6px;
}

.columns-list::-webkit-scrollbar-track {
  background: #2a2d3a;
  border-radius: 3px;
}

.columns-list::-webkit-scrollbar-thumb {
  background: #4a4d5a;
  border-radius: 3px;
}

.columns-list::-webkit-scrollbar-thumb:hover {
  background: #5a5d6a;
}

.menu-item {
  background: none;
  border: none;
  color: #ccc;
  padding: 8px 16px;
  width: 100%;
  text-align: left;
  cursor: pointer;
  font-size: 12px;
  transition: background-color 0.2s ease;
}

.menu-item:hover {
  background-color: #3a3d4a;
  color: #ffffff;
}

/* Filters Section - Single Row */
.filters-section {
  margin-bottom: 20px;
}

/* Fix for filters row alignment */
.filters-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-end; /* Align items at the bottom */
  gap: 15px;
  flex-wrap: nowrap;
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
}

.filters-left,
.filters-right {
  display: flex;
  gap: 15px;
  align-items: flex-end; /* Ensure both sections align at bottom */
}

.filter-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
  justify-content: flex-end; /* Align content to bottom */
}

/* Make sure all filter controls have the same height and alignment */
.filter-select,
.date-range-btn,
.advanced-btn,
.reset-btn,
.submit-btn {
  height: 36px;
  box-sizing: border-box;
  display: flex;
  align-items: center; /* Vertically center content */
}

/* Specifically for the date range button */
.date-range-btn {
  min-width: 300px;
  justify-content: flex-start;
}

/* For filter action buttons */
.filter-actions {
  display: flex;
  gap: 10px;
  align-items: flex-end; /* Align buttons at the bottom */
}

.date-range-btn,
.advanced-btn,
.reset-btn,
.submit-btn {
  background-color: #2a2d3a;
  color: #ffffff;
  border: 1px solid #3a3d4a;
  padding: 8px 12px;
  border-radius: 4px;
  cursor: pointer;
  height: 36px; /* Consistent height with selects */
}

.submit-btn {
  background-color: #00d4aa;
  color: #ffffff;
  border: 1px solid #00d4aa;
}
/* Title + controls row (transparent) */
.table-controls-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background-color: transparent;
  border-top-left-radius: 8px;
  border-top-right-radius: 8px;
  margin-bottom: 8px; /* space before card */
}
.table-controls {
  display: flex;
  gap: 10px;
  align-items: center;
}

.control-card {
  background-color: #3a3d4a;
  border: 1px solid #4a4d5a;
  border-radius: 6px;
  padding: 4px;
  display: flex;
  gap: 2px;
}

.control-btn {
  background-color: transparent;
  color: #ccc;
  border: none;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  height: 28px;
  transition: background-color 0.2s ease;
}

.control-btn:hover {
  background-color: #4a4d5a;
}

.control-btn.active {
  background-color: #4a4d5a;
  color: #ffffff;
}

.gear-btn {
  background-color: transparent;
  color: #ccc;
  border: none;
  padding: 6px;
  cursor: pointer;
  height: 28px;
  border-radius: 4px;
  transition: background-color 0.2s ease;
}

.gear-btn:hover {
  background-color: #4a4d5a;
}
.table-title {
  font-size: 18px;
  color: #fff;
  margin: 0;
}

/* Card wrapper for table */
.trades-table-card {
  background-color: #242735; /* dark card */
  border: 1px solid #4a4f65;
  border-radius: 8px;
  overflow: hidden;
}

/* Table styling */
.trades-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.trades-table thead {
  background-color: #2a2d3a; /* lighter header row */
}

.trades-table th,
.trades-table td {
  padding: 12px 16px;
  font-size: 13px;
  color: #ccc;
  border-bottom: 1px solid #2a2d3a;
  text-align: left;
}

/* Center content horizontally in all table body cells */
.trades-table tbody td {
  text-align: center;
  vertical-align: middle; /* optional: vertically center text */
  padding: 8px 12px; /* ensure consistent padding */
  overflow: hidden; /* keep content tidy */
  white-space: nowrap; /* optional: prevent wrapping */
  text-overflow: ellipsis; /* show ... if content too long */
}

/* Totals / Averages */
.trades-table tfoot td {
  text-align: center;
  vertical-align: middle;
  padding: 8px 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.side-indicator {
  display: inline-block;
  padding: 1px 10px; /* smaller vertical padding, larger horizontal padding */
  border-radius: 4px; /* less rounded */
  font-size: 12px;
  font-weight: 600;
  min-width: 60px; /* a bit wider */
  max-height: 20px; /* control max height, smaller box */
  line-height: 18px; /* vertically centers text with smaller height */
  text-align: center;
  user-select: none;

  box-shadow: 0 0 6px rgba(0, 0, 0, 0.15);
}

.side-buy {
  color: green; /* green text same as pnl text color */
  background-color: rgba(0, 128, 0, 0.15); /* lighter green background with 50% transparency */
}

.side-sell {
  color: red; /* red text same as pnl text color */
  background-color: rgba(255, 0, 0, 0.15); /* lighter red background with 50% transparency */
}

/* Footer controls */
.table-footer {
  background: #1a1d29;
  border-top: 1px solid #2a2d3a;
  padding: 12px 16px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.csv-btn {
  background: #2a2d3a;
  border: 1px solid #3a3d4a;
  color: #ccc;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
}

.csv-btn:hover {
  background: #3a3d4a;
  color: #fff;
}

.records-control {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #ccc;
  justify-content: flex-end;
  padding-right: 40px;
}

.records-control select {
  background: #2a2d3a;
  border: 1px solid #3a3d4a;
  color: #fff;
  border-radius: 4px;
  padding: 4px 8px;
}
/* Custom checkbox styles */
.checkbox-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  cursor: pointer;
  height: 100%;
  padding: 0 12px;
  width: 100%;
}

.checkbox-wrapper input[type='checkbox'] {
  opacity: 0;
  position: absolute;
  width: 16px;
  height: 16px;
  margin: 0;
  cursor: pointer;
}

.checkbox-custom {
  position: relative;
  display: inline-block;
  width: 16px;
  height: 16px;
  background: #2a2d3a;
  border: 1px solid #ccc;
  border-radius: 3px;
  cursor: pointer;
  min-width: 16px;
  max-width: 16px;
}

.checkbox-wrapper input[type='checkbox']:checked + .checkbox-custom::after {
  content: '✓';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: #00d4aa;
  font-size: 12px;
}

.checkbox-cell {
  padding: 0 !important;
  vertical-align: middle;
}

/* Center checkbox in header */
.checkbox-col .column-header {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  height: 100%;
  padding: 0 12px;
}
/* Drag and drop styles */
th.drag-over {
  background-color: transparent !important;
  border-left: none !important;
  border-right: none !important;
}

th[draggable='true'] {
  cursor: grab;
}

th[draggable='true']:active {
  cursor: grabbing;
}

/* Visual indicator for dragging */
.dragging {
  opacity: 0.5;
  background-color: rgba(0, 212, 170, 0.2) !important;
}
/* Visual indicator for dragging */
th.dragging {
  /* remove green tint & box shadow */
  background-color: transparent !important;
  box-shadow: none !important;
  opacity: 1 !important;
}
/* Custom drag image style */
.custom-drag-image {
  background-color: #2a2d3a;
  border: 2px solid #00d4aa;
  border-radius: 6px;
  box-shadow: 0 10px 30px rgba(0, 212, 170, 0.4);
  opacity: 0.9;
  transform: rotate(5deg);
  pointer-events: none;
}
/* Add transition for smooth effects */
th.draggable-column {
  transition: all 0.2s ease;
}
/* Improve drag handle visibility */
.drag-handle.visible {
  opacity: 1;
  transform: translateX(-50%) translateY(-3px);
}
/* Ghost effect for dragging */
th.dragging::after {
  display: none !important;
}

/* Prevent dragging on fixed columns */
th.checkbox-col,
th.date-col {
  cursor: default !important;
}

th.checkbox-col[draggable='true'],
th.date-col[draggable='true'] {
  pointer-events: none;
}

th[draggable='true'] {
  cursor: grab;
}

th[draggable='true']:active {
  cursor: grabbing;
}
/* Add visual feedback to the entire column during drag */
table.trades-table {
  position: relative;
}

/* Create a column highlight effect during drag */
tbody tr td,
tfoot tr td {
  transition: background-color 0.2s ease;
}

th.dragging ~ td,
th.drag-over ~ td {
  background-color: rgba(0, 212, 170, 0.05);
}
/* floating clone visuals */
.floating-column-container {
  pointer-events: none;
  transform: none;
  opacity: 0.78; /* slightly transparent; tweak as needed */
}
.floating-column-table {
  border-collapse: collapse;
  table-layout: fixed;
  background: #2a2d3a; /* same as header */
  color: #fff;
  border-radius: 0 !important; /* remove rounded corners */
  box-shadow: none !important; /* remove outer shadow */
  border: none !important;
}
.floating-column-table th,
.floating-column-table td {
  background: #2a2d3a;
  color: inherit;
  border: none;
  box-shadow: none;
  padding: 12px 16px;
  box-sizing: border-box;
}

/* Selection Action Bar */
.selection-action-bar {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 12px 20px;
  border-radius: 6px;
  margin-top: 10px;
}

/* Selection Info box */
.selection-info {
  background-color: #3a3d4a;
  color: #ffffff;
  border: 1px solid #4a4d5a;
  padding: 0px 12px;
  border-radius: 4px;
  min-width: 150px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  font-size: 14px;
  height: 28px; /* fixed height to match inputs/buttons */
  margin-left: 39px;
  display: flex; /* enable flex */
  align-items: center; /* vertical center */
  justify-content: center; /* horizontal center */
}

/* Container for actions */
.selection-actions {
  display: flex;
  gap: 20px;
  align-items: center;
}

/* Select box */
.action-select {
  background-color: #3a3d4a;
  color: #ffffff;
  border: 1px solid #4a4d5a;
  padding: 0px 12px;
  border-radius: 4px;
  min-width: 150px;
  height: 28px; /* ensure same height as button */
  box-sizing: border-box; /* include padding in height */
  font-size: 14px;
  cursor: pointer;
  display: flex; /* enable flex */
  align-items: center; /* vertical center */
  justify-content: center; /* horizontal center */
}

/* Submit button */
.submit-action-btn {
  background-color: #00d4aa;
  color: #ffffff;
  border: 1px solid #00d4aa;
  padding: 0px 16px;
  border-radius: 4px;
  cursor: pointer;
  height: 28px; /* fix height to match select */
  font-size: 14px;
  box-sizing: border-box;
  display: flex; /* enable flex */
  align-items: center; /* vertical center */
  justify-content: center; /* horizontal center */
}

/* Checkbox in table rows */
.checkbox-cell {
  padding: 0 !important;
  text-align: center;
}

.checkbox-cell .checkbox-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  padding: 0 12px;
}

/* Row selection highlight */
tbody tr {
  cursor: pointer;
  transition: background-color 0.2s ease;
}

tbody tr:hover {
  background-color: rgba(0, 212, 170, 0.05);
}

tbody tr.selected {
  background-color: rgba(0, 212, 170, 0.1);
}

.drag-placeholder {
  background-color: #3a3d4a !important;
  opacity: 0.8;
  box-shadow:
    inset 0 0 15px rgba(0, 0, 0, 0.6),
    2px 0 8px rgba(255, 255, 255, 0.1),
    -2px 0 8px rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  transition: background-color 0.2s ease;
}
</style>