# TracKingJournal - Trading Journal Desktop App

## Complete Project Handoff Documentation

### 🎯 PROJECT VISION

Professional trading journal desktop application for macOS/Windows, similar to TraderVue but running offline with SQLite. Users can import Interactive Brokers trades, manage positions, analyze performance, and maintain detailed trading records.

### 📋 FINAL REQUIREMENTS SPECIFICATION

#### Core Architecture

- **Platform**: Desktop app for macOS (developed on PC with VS Code)
- **Tech Stack**: Electron + Vue 3 + Vite + SQLite + CSS/SCSS
- **Offline-first**: Except currency rate fetching
- **Account-based**: Login/logout/create account with data isolation per user

#### App Structure & Navigation

- **Sidebar**: Expandable/collapsible with pages:
  - Dashboard
  - Calendar
  - Reports
  - Trades (most important - primary focus)
  - Journal
  - Add New Trade
  - Import Trades
  - Settings
- **Topbar**: Navigation and account controls
- **Footer**: Account info with settings access

#### Visual Design & Themes

- Dark AND Light themes with user toggle in settings
- Theme switcher in settings panel
- User preference saved per account
- TraderVue-style design (professional dark trading interface)
- Responsive layout with modern UI components

#### Settings System

- **Currency Management**:
  - Base currency (accounting)
  - Display currency (UI presentation)
  - Live conversion rates (e.g., USD→EUR: $1 = €0.85)
  - Currency symbols throughout app ($ vs € etc.)
- **Theme Selection**: Dark/Light mode toggle
- **Account-specific settings** per user
- Settings affect entire app consistently

#### Multi-language Support

- English (default language)
- Italian (secondary language)
- i18n framework ready for future language additions
- Currency and date localization per language

### 🏗️ CURRENT PROGRESS STATUS

#### ✅ FOUNDATION COMPLETED (100%)

- [x] **Electron + Vite setup** ✅ (Working)
- [x] **Vue 3 frontend** ✅ (Perfect for trading app)
- [x] **SQLite database integration** ✅ (Working, fixed path issues)
- [x] **Desktop app building** ✅ (Windows .exe working - 205MB)
- [x] **Cross-platform build config** ✅ (Mac/Linux ready via npm run dist-mac, npm run dist-linux)
- [x] **Basic routing** ✅ (Vue Router working)
- [x] **Project structure** ✅ (Ready for features)

#### 🔄 CURRENTLY IN PROGRESS - TRADING TABLE (Phase 1)

- [x] **Basic TradesView component** ✅ (Created src/views/TradesView.vue)
- [x] **Route configuration** ✅ (Added /trades route)
- [x] **Navigation integration** ✅ (Added Trades link)
- [x] **Table structure** ✅ (Headers, filters, basic layout)
- [x] **Professional dark theme** ✅ (TraderVue-style colors)
- [ ] **Mock trade data** ❌ (Deliberately skipped - will use real import system)

### 🎯 TRADES TABLE - DETAILED SPECIFICATIONS

#### Table Structure (CRITICAL - Follow Images Exactly)

**Fixed Columns (Never Move):**

1. **Checkmark** (always first) - for row selection
2. **Date** (always second) - with sort indicator

**Draggable Columns (Can Reorder):**

- Symbol, Volume, Executions, P&L, Time, Close Date, Side, Entry Price, Exit Price
- Drag handles appear on hover
- Column reordering via drag and drop

#### Selection System Behavior

- **Individual checkboxes** for row selection
- **When rows selected**: Action bar appears with:
  - "X trade(s) selected" counter
  - "Select action" dropdown: Add tag, Delete tag, Delete trade
  - "Submit" button to execute action
- **Multiple selection** supported

#### Filter System (TWO TYPES)

**Outside Table Filters (Apply ONLY on Submit):**

- Symbol dropdown (with search)
- Tags dropdown (multi-select)
- Side dropdown (All/Long/Short)
- Duration dropdown
- From-To date range (opens date picker)
- Advanced filters button
- Trash icon (reset all filters)
- **Submit button** (ONLY way to apply these filters)

**Inside Table Filters (Apply Immediately):**

- Table/Charts toggle buttons
- Charts (large)/Charts (small) options
- Gross/Net P&L toggle
- Gear icon (column customization)

#### Date Picker Specifications (Critical Behavior)

**Layout:**

- Left panel: Preset ranges (Today, Yesterday, Last 7 Days, Last 30 Days, This Month, Last Month, Last 12 Months, Last Year, YTD, Custom Range)
- Right panel: 2-month calendar view with navigation arrows
- Footer: Shows currently selected date range
- Buttons: Cancel, Apply

**Behavior (EXACT Requirements):**

- **Preset selections**: Immediately close date picker and set range
- **Calendar selections**: Highlight "Custom Range" preset, require Apply button
- **Calendar has priority**: Manual date selection overrides any preset selection
- **Apply button**: Only works for custom calendar selections
- **Selected range display**: Shows in From-To filter but only applies on Submit

#### Trade Data Requirements

**Trade Aggregation:**

- Multiple executions for same symbol → single table row
- Example: AAPL with 1 buy + 1 sell = 1 row showing net position
- Volume shows total quantity (e.g., 300 shares)
- Executions shows count (e.g., 2 executions)

**Position Types:**

- **Long positions**: Buy to open, sell to close
- **Short positions**: Sell to open, buy to close
- **P&L calculations**: Must handle both long and short correctly
- **Color coding**: Green for profit, red for loss
- **Side indicators**: "Long" or "Short" badges

**Summary Rows:**

- **TOTAL row**: Aggregated totals for all visible trades
- **AVERAGE row**: Average values across visible trades

### 📊 IMPORT SYSTEM SPECIFICATIONS (CRITICAL COMPONENT)

#### Import Methods (All 3 Required)

1. **File upload**: Browse button with file picker (Interactive Brokers files)
2. **Drag & drop**: Visual drop zone, multiple files supported simultaneously
3. **Paste data**: Text area with auto-format detection for copied trade data

#### Broker Support

- **Interactive Brokers ONLY** (for initial version)
- **Account selector** in import UI (though default for now)
- **Asset types supported**: Stocks, Options, Futures, Forex, everything tradeable on IB

#### File Format 1: TLG Files

**STOCK_TRANSACTIONS Structure:**

STK_TRD|TradeId|Symbol|Description|Exchange|BUYTOOPEN|O|Date|Time|Currency|Quantity|Multiplier|Price|Amount|Commission|Unknown

**Example STOCK_TRANSACTIONS:**

STOCK_TRANSACTIONS
STK_TRD|902840501|AAPL|APPLE INC|NASDAQ|BUYTOOPEN|O|20250729|09:30:15|USD|150.00|1.00|5.00|750.00|-0.430807|0.87678
STK_TRD|902840502|AAPL|APPLE INC|NASDAQ|SELLTOCLOSE|C|20250730|15:45:22|USD|150.00|1.00|5.25|787.50|-0.327457|0.87678

**OPTION_TRANSACTIONS Structure:**

OPT_TRD|TradeId|Symbol|Description|Exchange|SELLTOCLOSE|C|Date|Time|Currency|Quantity|Multiplier|Price|Amount|Commission|Unknown

**Example OPTION_TRANSACTIONS:**

OPTION_TRANSACTIONS
OPT_TRD|903063259|TSLA 250815P00320000|TSLA 15AUG25 320 P|BATS|BUYTOOPEN|O|20250729|10:04:27|USD|1.00|100.00|12.73|1273.00|-0.79365|0.86616
OPT_TRD|903085680|TSLA 250815P00320000|TSLA 15AUG25 320 P|SAPPHIRE|SELLTOCLOSE|C|20250729|10:15:00|USD|-1.00|100.00|12.75|-1275.00|-0.77644|0.86616

**CRITICAL TLG PARSING REQUIREMENTS:**

- **O/C Flag**: Critical flag after BUYTOOPEN/SELLTOCLOSE (O = Open position, C = Close position)
- **Structure Order**: Must be respected exactly as shown
- **Asset Class Prefixes**: STK_TRD for stocks, OPT_TRD for options, etc.
- **Field Mapping**:
  - TradeId = Unique identifier from broker
  - Date format: YYYYMMDD
  - Time format: HH:MM:SS
  - Quantity: Can be negative for sells
  - Amount: Total transaction value

🚨 CRITICAL O/C FLAG LOGIC (ESSENTIAL FOR POSITION MANAGEMENT)
O/C Flag Explanation:

After every BUYTOOPEN/SELLTOOPEN/SELLTOCLOSE/BUYTOCLOSE action, there is a single character flag:

    "O" = OPENING a position (increasing position size)
    "C" = CLOSING a position (decreasing position size)

Real Trading Examples:
Example 1: Long Stock Position

STK_TRD|902840501|AAPL|APPLE INC|NASDAQ|BUYTOOPEN|O|20250729|09:30:15|USD|150.00|1.00|5.00|750.00|-0.430807|0.87678
STK_TRD|902840502|AAPL|APPLE INC|NASDAQ|SELLTOCLOSE|C|20250730|15:45:22|USD|150.00|1.00|5.25|787.50|-0.327457|0.87678

Trade Logic:

    First line: BUYTOOPEN + O = Open long position (bought 150 AAPL shares)
    Second line: SELLTOCLOSE + C = Close long position (sold 150 AAPL shares)
    Result: Closed position with profit ($5.25 - $5.00 = $0.25 per share × 150 = $37.50 profit)

Example 2: Short Stock Position

STK_TRD|902840503|TSLA|TESLA INC|NASDAQ|SELLTOOPEN|O|20250729|10:15:30|USD|250.00|1.00|8.50|2125.00|-0.430807|0.87601
STK_TRD|902840504|TSLA|TESLA INC|NASDAQ|BUYTOCLOSE|C|20250730|14:22:15|USD|250.00|1.00|8.25|2062.50|-0.430807|0.87601

Trade Logic:

    First line: SELLTOOPEN + O = Open short position (sold 250 TSLA shares first!)
    Second line: BUYTOCLOSE + C = Close short position (bought back 250 TSLA shares)
    Result: Closed short position with profit ($8.50 - $8.25 = $0.25 per share × 250 = $62.50 profit)

Example 3: Multiple Executions with Partial Closes

STK_TRD|902840505|AAPL|APPLE INC|NASDAQ|BUYTOOPEN|O|20250729|09:30:15|USD|300.00|1.00|150.00|45000.00|-1.50|0.87678
STK_TRD|902840506|AAPL|APPLE INC|NASDAQ|SELLTOCLOSE|C|20250729|14:15:30|USD|150.00|1.00|155.00|23250.00|-0.75|0.87678
STK_TRD|902840507|AAPL|APPLE INC|NASDAQ|SELLTOCLOSE|C|20250730|10:45:22|USD|150.00|1.00|160.00|24000.00|-0.75|0.87678

Trade Logic:

    First line: BUYTOOPEN + O = Open 300 shares AAPL position
    Second line: SELLTOCLOSE + C = Close 150 shares (partial close)
    Third line: SELLTOCLOSE + C = Close remaining 150 shares (full close)
    Result: Single AAPL row showing 300 volume, 3 executions, total P&L from both sales

Critical Import Logic Requirements:
Position State Calculation:

// Pseudo-code for position tracking
for each symbol {
let openPosition = 0;
let totalVolume = 0;

for each execution chronologically {
if (flag === 'O') {
openPosition += quantity; // Add to position
totalVolume += Math.abs(quantity);
}
else if (flag === 'C') {
openPosition -= quantity; // Reduce position  
 totalVolume += Math.abs(quantity);
}
}

// Display in table:
// Volume = totalVolume (all trading activity)
// Position Status = openPosition (current holdings)
}

P&L Calculation Logic:

FIFO (First In, First Out) Matching:

    Opening trades (O): Queue in chronological order
    Closing trades (C): Match against oldest opening trades first
    Long P&L: (Exit Price - Entry Price) × Quantity - Commission
    Short P&L: (Entry Price - Exit Price) × Quantity - Commission

Table Row Aggregation:

Single row per symbol showing:

    Symbol: AAPL, TSLA, etc.
    Volume: Total quantity traded (sum of all O and C executions)
    Executions: Count of all individual trades (both O and C)
    Entry Price: Weighted average of all opening trades (O flag)
    Exit Price: Weighted average of all closing trades (C flag) - if position closed
    P&L: Net profit/loss from all matched O/C pairs
    Side: Long (net positive position) or Short (net negative position)
    Status: Open (if openPosition ≠ 0), Closed (if openPosition = 0)

Option Contracts O/C Logic:

OPT_TRD|903063259|TSLA 250815P00320000|TSLA 15AUG25 320 P|BATS|BUYTOOPEN|O|20250729|10:04:27|USD|1.00|100.00|12.73|1273.00|-0.79365|0.86616
OPT_TRD|903085680|TSLA 250815P00320000|TSLA 15AUG25 320 P|SAPPHIRE|SELLTOCLOSE|C|20250729|10:15:00|USD|-1.00|100.00|12.75|-1275.00|-0.77644|0.86616

Same O/C logic applies:

    BUYTOOPEN + O: Open long option position (bought 1 put contract)
    SELLTOCLOSE + C: Close long option position (sold 1 put contract)
    Result: Closed option position with small profit ($12.75 - $12.73 = $0.02 per share × 100 multiplier = $2.00 profit)

Import Parsing Requirements:

    Parse O/C flag as 7th field after buy/sell action
    Validate flag is exactly 'O' or 'C' (error if missing/invalid)
    Use for position logic - not just decorative, essential for calculations
    Store in database for future position recalculation
    Group trades by symbol using O/C logic for aggregation

Database Schema Addition:

executions_table:

- execution_id (unique)
- trade_id (foreign key)
- ib_trade_id (from TLG/CSV)
- symbol
- quantity (+/- for buy/sell)
- price
- commission
- execution_type (open/close) ← Store O/C flag here
- position_effect ('O' or 'C') ← Critical for P&L calculations

⚠️ WARNING: Without proper O/C flag handling, position calculations will be completely wrong - short positions will show as long, P&L will be inverted, and trade aggregation will fail.

#### File Format 2: CSV Files (Interactive Brokers Export)

**Complex Multi-Column Structure with Quotes:**

```csv
"ClientAccountID","AccountAlias","Model","CurrencyPrimary","AssetClass","SubCategory","Symbol","Description","Conid","SecurityID","SecurityIDType","CUSIP","ISIN","FIGI","ListingExchange","UnderlyingConid","UnderlyingSymbol","UnderlyingSecurityID","UnderlyingListingExchange","Issuer","IssuerCountryCode","Multiplier","Strike","Expiry","Put/Call","PrincipalAdjustFactor","TransactionType","TradeID","OrderID","ExecID","BrokerageOrderID","OrderReference","VolatilityOrderLink","ClearingFirmID","OrigTradePrice","OrigTradeDate","OrigTradeID","OrigOrderID","OpenCloseIndicator","Notes","Cost","FifoPnlRealized","FxPnl","MtmPnl","OrigOrderID","TransactionID","BuySell","IBOrderID","IBExecID","BrokerExecutionCommission","BrokerClearingCommission","ThirdPartyExecutionCommission","ThirdPartyClearingCommission","OtherCommission","CommissionCurrency","Tax","TaxDescription","Code","OrderTime","ClosePrice","OpenPrice","Notes","TradeDate","SettleDate","TradeTime","ExchangeRate","Proceeds","NetCash","CloseDate","FifoDate","DvidendAccrualDate","PrincipalAdjustDate"

Example CSV Records:

"Account","","","USD","STK","COMMON","ATNF","180 LIFE SCIENCES CORP","687077457","US68236V3024","ISIN","68236V302","US68236V3024","BBG00H1CP0B4","NASDAQ","","ATNF","","","","US","1","","","","","ExchTrade","1097090395","900732151","00013d66.68834422.01.01","00fc5d0d.0001b0fc.688307d6.0001","","","","0","","","0302878291","0","20250725;080406","20250725;080407","20250725","20250728","20250725",...

Position Management Logic (CRITICAL BUSINESS RULES)

Trade Aggregation Rules:

    Same Symbol Grouping: Multiple executions for same symbol → single table row
    Example: AAPL with 1 buy (150 shares) + 1 sell (150 shares) = 1 row showing:
        Symbol: AAPL
        Volume: 150 (net position, could be 0 if fully closed)
        Executions: 2 (count of all buy/sell transactions)
        P&L: Net profit/loss from all executions

Partial Close Handling:

    FIFO Order: First In, First Out position matching
    Example: Buy 300 shares, sell 150 shares = 1 row showing:
        Volume: 150 (remaining open position)
        Executions: 2
        P&L: Realized P&L from 150 shares sold

Position Types & Calculations:

    Long Positions:
        Entry: BUYTOOPEN (O flag)
        Exit: SELLTOCLOSE (C flag)
        P&L: (Exit Price - Entry Price) × Quantity - Commission
    Short Positions:
        Entry: SELLTOOPEN (O flag)
        Exit: BUYTOCLOSE (C flag)
        P&L: (Entry Price - Exit Price) × Quantity - Commission

Advanced Import Features

Duplicate Detection - File Level:

    File hash fingerprinting: SHA-256 of file contents
    Metadata matching: Filename + size + modified date combination
    User prompt options:
        Skip (ignore duplicate file)
        Review (show conflicts before importing)
        Re-import (force import even if duplicate)

Duplicate Detection - Trade Level:

    Cross-format matching: Same trade in both CSV and TLG formats
    Unique identifier logic: Symbol + Date + Time + Quantity + Price combination
    Interactive Brokers TradeID: Primary key when available
    Conflict resolution options:
        Skip (keep existing)
        Merge (combine data from both sources)
        Choose source (prefer CSV or TLG)

Import History Tracking:

    Import sessions: Date, time, file details for each import
    Statistics tracking:
        Total records processed
        Successfully imported
        Skipped (duplicates)
        Corrupted/invalid
        Success percentage
    Error details: Specific error messages for failed imports
    File tracking: Name, size, type, hash for audit trail

Asset Class Support (All Tradeable Instruments)

    Stocks (STK): Common stocks, ETFs, REITs
    Options (OPT): Calls, Puts, all expiration dates
    Futures (FUT): Commodities, indices, currencies
    Forex (CASH): Currency pairs
    Bonds: Government and corporate bonds
    Warrants: Stock warrants
    CFDs: Contracts for difference (if supported by broker)

Trade Detail System Integration

Trade Detail Page Requirements:

    Stats panel: Shares traded, P&L, position info, entry/exit times
    Notes section: Rich text with template insertion capability
    Charts: TradingView-style price charts for the trading period
    Executions table: All individual buy/sell executions for this symbol

Execution Management:

    Three dots menu: Add new execution to existing trade
    Actions per execution: View chart, Modify trade, Delete trade
    Modify modal: Edit date/time, quantity, price, option contract details
    Add execution modal: Same fields for adding new execution
    Delete confirmation: Safety prompt before execution deletion

Import UI Requirements (Exact Image 7 Replication)

    Broker Sync / Standard Import tabs
    Broker selection dropdown: "Interactive Brokers" (expandable for future)
    Account selector: Default account with option to expand
    Tags assignment: Optional tags for imported trades
    Upload methods:
        Option 1: File upload with browse button
        Option 2: Drag and drop zone with visual feedback
        Option 3: Paste data text area
    Import button: Process all selected/pasted data
    Progress indicators: During import processing
    Error reporting: Clear feedback on import issues

Data Validation Requirements

    File format validation: Ensure TLG/CSV structure correctness
    Date validation: Proper date/time parsing and validation
    Quantity validation: Numeric values, handle negative quantities for sells
    Price validation: Positive prices, decimal precision handling
    Symbol validation: Valid ticker symbols, option contract naming
    Currency validation: Supported currency codes
    Commission validation: Numeric commission amounts

3. **Save the file**

**This now includes ALL the import system details, trade grouping logic, position management, file formats, and business rules you specified. Have you updated the handoff document with these comprehensive import specifications?**

### 🔄 PHASE DEVELOPMENT PLAN

#### ✅ PHASE 1: Core Table Structure (IN PROGRESS)
- [x] **Fixed columns**: Checkmark (1st), Date (2nd) - never move
- [x] **Draggable columns**: Symbol, Volume, Executions, P&L, Time, Close Date, Side, Entry Price, Exit Price
- [x] **Professional dark theme** (exact TraderVue styling)
- [ ] **NO mock data** (will use import system)
- [x] **Basic table layout** with proper column widths

#### 📋 PHASE 2: Column Management (NEXT)
- [ ] **Drag handles** on hover for column reordering
- [ ] **Gear icon** for column customization
- [ ] **Customize Columns modal** (exact replica of images)
- [ ] **Column visibility** toggles with checkboxes
- [ ] **Save/Cancel/Reset** column preferences

#### 📋 PHASE 3: Selection System
- [ ] **Checkbox selection** for individual rows
- [ ] **Action bar** appears when rows selected
- [ ] **Select action dropdown**: Add tag, Delete tag, Delete trade
- [ ] **Submit button** for bulk actions
- [ ] **"X trade(s) selected"** counter

#### 📋 PHASE 4: Outside Filters (Apply on Submit)
- [ ] **Symbol dropdown** with search
- [ ] **Tags dropdown** with multi-select
- [ ] **Side dropdown**: All/Long/Short
- [ ] **Duration dropdown**
- [ ] **From-To date range** button
- [ ] **Advanced filters** button
- [ ] **Trash icon** (reset all filters)
- [ ] **Submit button** (only way to apply these filters)

#### 📋 PHASE 5: Date Picker (EXACT Image Behavior)
- [ ] **Left preset panel**: Today, Yesterday, Last 7 Days, etc.
- [ ] **2-month calendar** view with navigation
- [ ] **Footer** showing selected range
- [ ] **Cancel/Apply buttons**
- [ ] **Preset behavior**: immediate close
- [ ] **Calendar behavior**: Custom Range + Apply required
- [ ] **Calendar priority** over presets

#### 📋 PHASE 6: Inside Table Controls (Apply Immediately)
- [ ] **Table/Charts toggle** buttons (top-right)
- [ ] **Charts (large)/Charts (small)** options
- [ ] **Gross/Net P&L** toggle
- [ ] **Immediate filter application**

#### 📋 PHASE 7: Advanced Features
- [ ] **Trade aggregation** (multiple executions → single row)
- [ ] **Long/Short position** calculations
- [ ] **P&L color coding** (green profit, red loss)
- [ ] **Side indicators** (Long/Short badges)
- [ ] **Summary rows**: TOTAL, AVERAGE
- [ ] **Responsive design**

### 🚀 IMMEDIATE NEXT STEPS

#### Current Status:
- **Trades table structure**: Created and working
- **Dark theme**: Applied and matches TraderVue
- **Navigation**: Working (/trades route active)
- **Ready for**: Phase 2 (Column Management)

#### Next Action Required:
Continue with **Phase 2: Column Management** - specifically:
1. Add drag handles on column hover
2. Create gear icon functionality
3. Build Customize Columns modal (exact replica of images)

### 🗂️ PROJECT FILE STRUCTURE

TracKingJournal/
├── src/
│ ├── views/
│ │ ├── TradesView.vue ✅ (Core trading table)
│ │ ├── HomeView.vue ✅
│ │ └── AboutView.vue ✅
│ ├── router/
│ │ └── index.js ✅ (Trades route added)
│ ├── App.vue ✅ (Navigation updated)
│ └── main.js ✅
├── electron.js ✅ (Working)
├── database.js ✅ (SQLite working)
├── package.json ✅ (All deps, build scripts)
└── dist-electron/win-unpacked/TracKingJournal.exe ✅ (Working build)


### ⚙️ TECHNICAL DECISIONS MADE
- **Vue 3**: Confirmed perfect for project (no React change needed)
- **Styling**: Regular CSS/SCSS (no Tailwind requirement)
- **TypeScript**: Optional for later (not required now)
- **Database**: SQLite with user Documents folder path
- **Build**: Windows working, Mac/Linux configured
- **Import focus**: Real import system instead of mock data

### 🎨 UI REFERENCE IMAGES PROVIDED
- **Image 3**: Main trades table layout
- **Image 4**: Selection system with action bar
- **Image 5**: Customize columns modal
- **Image 6**: Date picker with presets and calendar
- All images show exact TraderVue styling to replicate

### 💡 DEVELOPMENT APPROACH
- **Step-by-step**: Each feature confirmed before proceeding
- **Exact replication**: UI must match provided images exactly
- **No mock data**: Will implement real import system for data
- **Professional quality**: Production-ready trading application

---

## HANDOFF SUMMARY
**Current State**: Phase 1 of Trading Table completed - basic structure and dark theme working, added a hovwer drag icon
**Next Phase**: Column Management (drag/drop, customization modal)
**Long-term**: Complete trading journal with import system, position management, and professional UI
**Stack**: Vue 3 + Vite + Electron + SQLite (confirmed working foundation)
```
