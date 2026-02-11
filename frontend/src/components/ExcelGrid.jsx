// frontend/src/components/ExcelGrid.jsx
import React, { useState, useEffect } from 'react';
import { HyperFormula } from 'hyperformula';
import axios from 'axios';
import './ExcelGrid.css';

// Initialize the calculation engine
const hfInstance = HyperFormula.buildEmpty({ licenseKey: 'gpl-v3' });

const ExcelGrid = ({ onSubmissionComplete, projectId }) => {
  const [sheetNames, setSheetNames] = useState([]); 
  const [activeSheetId, setActiveSheetId] = useState(0); 
  const [gridData, setGridData] = useState([]);
  const [formulaBar, setFormulaBar] = useState('');
  const [selectedCell, setSelectedCell] = useState(null);

  // --- HELPER: SAFE SHEET CREATION ---
  const safeSetupSheet = (sheetName, content) => {
    // Double check: If it still exists, clear it.
    if (hfInstance.doesSheetExist(sheetName)) {
        hfInstance.clearSheet(hfInstance.getSheetId(sheetName));
    } else {
        hfInstance.addSheet(sheetName);
    }
    
    const sheetId = hfInstance.getSheetId(sheetName);
    hfInstance.setSheetContent(sheetId, content);
  };

  // --- 1. LOAD TEMPLATE WHEN PROJECT CHANGES ---
  useEffect(() => {
    // 🧹 THE NUCLEAR FIX: MANUALLY DESTROY ALL SHEETS
    try {
        const allSheets = hfInstance.getSheetNames();
        // We copy the array [...allSheets] because removing items while looping can cause errors
        [...allSheets].forEach(name => {
            try {
                hfInstance.removeSheet(name);
            } catch(e) { console.warn("Could not remove sheet:", name); }
        });
    } catch(e) { 
        console.warn("Cleanup warning:", e); 
    }

    // Reset View State
    setGridData([]);
    setActiveSheetId(0);

    let newSheetNames = [];

    if (projectId === 3) {
      // --- PROJECT 3: SaaS Valuation (DCF) ---
      newSheetNames = ['Assumptions', 'DCF Model'];

      safeSetupSheet('Assumptions', [
        ['Metric', 'Value', 'Unit'],
        ['Current Share Price', '25.00', 'USD'],
        ['Shares Outstanding', '100', 'Millions'],
        ['Net Debt', '500', 'Millions'],
        ['WACC (Discount Rate)', '0.10', '%'], 
        ['Terminal Growth Rate', '0.03', '%']  
      ]);

      safeSetupSheet('DCF Model', [
        ['Year', '1', '2', '3', '4', '5'],
        ['Free Cash Flow', '200', '250', '300', '350', '400'],
        ['Discount Factor', '', '', '', '', ''], 
        ['Present Value', '', '', '', '', ''],   
        ['', '', '', '', '', ''],
        ['Terminal Value', '', '', '', '', ''],  
        ['Enterprise Value', '', '', '', '', ''],
        ['Implied Share Price', '0', '', '', '', ''] 
      ]);

    } else if (projectId === 2) {
      // --- PROJECT 2: 3-Statement Model ---
      newSheetNames = ['Income Statement', 'Balance Sheet', 'Cash Flow'];
      
      safeSetupSheet('Income Statement', [
        ['Metric', 'Year 1', 'Year 2'],
        ['Revenue', '1000', '1200'],
        ['Expenses', '800', '900'],
        ['Net Income', '=B2-B3', '=C2-C3'] 
      ]);

      safeSetupSheet('Balance Sheet', [
        ['Metric', 'Year 1', 'Year 2'],
        ['Cash (Assets)', '500', '800'],
        ['Liabilities', '300', '500'],
        ['Equity', '0', '0'] 
      ]);

      safeSetupSheet('Cash Flow', [['Metric', 'Year 1'], ['Net Income', '0']]);

    } else {
      // --- PROJECT 1: Data Cleaning ---
      newSheetNames = ['Data Cleaning'];
      
      safeSetupSheet('Data Cleaning', [
        ['Date', 'Product', 'Store', 'Units', 'Revenue'], 
        ['2023-01-05', 'Laptop', 'Mumbai_HQ', '1', '45000'],
        ['01.05.2023', 'laptop', ' Mumbai_HQ ', '1', '$45,000'],
        ['2023-01-06', 'Mouse', 'Pune_West', '5', '500'],
      ]);
    }
    
    setSheetNames(newSheetNames);
    
    // Tiny delay to ensure engine is ready before rendering
    setTimeout(() => {
        syncGrid(0); 
    }, 100); 
  }, [projectId]);

  // --- 2. SAFE SYNC FUNCTION ---
  const syncGrid = (sheetIndexOverride = null) => {
    const targetIndex = sheetIndexOverride !== null ? sheetIndexOverride : activeSheetId;
    const allSheets = hfInstance.getSheetNames();
    
    // Stop if no sheets exist or index is invalid
    if (!allSheets || allSheets.length === 0) return;
    if (targetIndex >= allSheets.length) return;

    try {
        const sheetValues = hfInstance.getSheetValues(targetIndex);
        setGridData(sheetValues);
    } catch (e) {
        console.warn("Grid sync skipped:", e);
    }
  };

  // Re-sync when user switches tabs
  useEffect(() => { 
      syncGrid(); 
      setSelectedCell(null); 
  }, [activeSheetId]);

  const handleCellChange = (row, col, value) => {
    try {
        hfInstance.setCellContents({ sheet: activeSheetId, row, col }, [[value]]);
        syncGrid();
    } catch(e) {}
  };

  // --- 3. SUBMIT LOGIC ---
  const handleSubmit = async () => {
    try {
        let payload = {};
        
        if (projectId === 3) {
            // Safe Fetch for Project 3
            if (!hfInstance.doesSheetExist('Assumptions')) return;
            const assId = hfInstance.getSheetId('Assumptions');
            const dcfId = hfInstance.getSheetId('DCF Model');
            payload = {
                project_id: 3,
                grid_data: {
                    assumptions: hfInstance.getSheetValues(assId),
                    dcf: hfInstance.getSheetValues(dcfId)
                }
            };
        } else if (projectId === 2) {
            // Safe Fetch for Project 2
            if (!hfInstance.doesSheetExist('Income Statement')) return;
            const incId = hfInstance.getSheetId('Income Statement');
            const balId = hfInstance.getSheetId('Balance Sheet');
            const cfId = hfInstance.getSheetId('Cash Flow');
            payload = {
                project_id: 2,
                grid_data: {
                    income: hfInstance.getSheetValues(incId),
                    balance: hfInstance.getSheetValues(balId),
                    cash: hfInstance.getSheetValues(cfId)
                }
            };
        } else {
            // Safe Fetch for Project 1
            if (!hfInstance.doesSheetExist('Data Cleaning')) return;
            const dataId = hfInstance.getSheetId('Data Cleaning');
            payload = {
                project_id: 1,
                grid_data: hfInstance.getSheetValues(dataId)
            };
        }

        const response = await axios.post('http://127.0.0.1:8000/api/submit/', payload);
        onSubmissionComplete(response.data);

    } catch (error) {
        console.error(error);
        alert("System Error: Check if Backend is running.");
    }
  };

  return (
    <div className="spreadsheet-wrapper">
      <div className="formula-bar">
        <span>fx</span>
        <input 
          className="formula-input"
          value={formulaBar}
          onChange={(e) => {
            setFormulaBar(e.target.value);
            if (selectedCell) handleCellChange(selectedCell.row, selectedCell.col, e.target.value);
          }}
        />
      </div>

      <div className="grid-header">
        <div className="header-cell">#</div>
        {['A', 'B', 'C', 'D', 'E'].map(col => (
          <div key={col} className="header-cell">{col}</div>
        ))}
      </div>

      <div className="grid-body">
        {gridData.map((row, rIndex) => (
            <div key={rIndex} className="grid-row">
            <div className="row-number">{rIndex + 1}</div>
            {row.map((cellVal, cIndex) => (
                <input
                key={`${rIndex}-${cIndex}`}
                className="cell-input"
                value={selectedCell?.row === rIndex && selectedCell?.col === cIndex ? formulaBar : (cellVal ?? '')}
                onFocus={() => {
                    setSelectedCell({ row: rIndex, col: cIndex });
                    try {
                        const raw = hfInstance.getCellSerialized({ sheet: activeSheetId, row: rIndex, col: cIndex });
                        setFormulaBar(raw);
                    } catch(e) {}
                }}
                onChange={(e) => {
                    setFormulaBar(e.target.value);
                    handleCellChange(rIndex, cIndex, e.target.value);
                }}
                />
            ))}
            </div>
        ))}
      </div>

      {sheetNames.length > 1 && (
          <div className="tab-bar" style={{ display: 'flex', borderTop: '1px solid #e2e8f0', background: '#f1f5f9' }}>
            {sheetNames.map((name, index) => (
                <button
                    key={name}
                    onClick={() => setActiveSheetId(index)}
                    style={{
                        padding: '10px 20px',
                        border: 'none',
                        background: activeSheetId === index ? 'white' : 'transparent',
                        fontWeight: activeSheetId === index ? 'bold' : 'normal',
                        color: activeSheetId === index ? '#3b82f6' : '#64748b',
                        cursor: 'pointer',
                        borderTop: activeSheetId === index ? '2px solid #3b82f6' : 'none'
                    }}
                >
                    {name}
                </button>
            ))}
          </div>
      )}

      <div className="toolbar">
        <button className="submit-btn" onClick={handleSubmit}>
          Submit Model
        </button>
      </div>
    </div>
  );
};

export default ExcelGrid;