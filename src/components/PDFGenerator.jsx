import { useState } from 'react';
import { useOrder } from '../context/OrderContext';
import { generatePDF } from '../utils/pdfGenerator';
import './PDFGenerator.css';

const PDFGenerator = () => {
  const { menuSections, quantities, getItemTotal, getSectionTotal, getGrandTotal } = useOrder();
  const [selectedDate, setSelectedDate] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGeneratePDF = async () => {
    setIsGenerating(true);
    
    try {
      await generatePDF(
        menuSections,
        quantities,
        selectedDate,
        getItemTotal,
        getSectionTotal,
        getGrandTotal
      );
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert(`Error generating PDF: ${error.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  // Get today's date in YYYY-MM-DD format for input
  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Format date for display
  const formatDateForDisplay = (dateStr) => {
    if (!dateStr) return new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
    
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  return (
    <div className="pdf-generator">
      <div className="pdf-generator-header">
        <h3 className="pdf-title">Generate Report</h3>
      </div>
      <div className="pdf-generator-content">
        <div className="date-input-group">
          <label htmlFor="report-date">Report Date:</label>
          <input
            type="date"
            id="report-date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            max={getTodayDate()}
          />
          <span className="date-hint">
            {selectedDate ? formatDateForDisplay(selectedDate) : `Today: ${formatDateForDisplay('')}`}
          </span>
        </div>
        <button
          className="generate-pdf-btn"
          onClick={handleGeneratePDF}
          disabled={isGenerating}
        >
          {isGenerating ? (
            <>
              <span className="spinner"></span>
              Generating...
            </>
          ) : (
            <>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7 10 12 15 17 10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
              </svg>
              Generate PDF Report
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default PDFGenerator;

