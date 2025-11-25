import { useOrder } from '../context/OrderContext';
import PDFGenerator from './PDFGenerator';
import './TotalDisplay.css';

const TotalDisplay = () => {
  const { getSectionTotal, getGrandTotal, menuSections } = useOrder();
  const grandTotal = getGrandTotal();

  return (
    <>
      <div className="total-display">
        <div className="total-section">
          <h3 className="total-title">Section Totals</h3>
          <div className="section-totals-list">
            {Object.keys(menuSections).map(sectionKey => {
              const sectionTotal = getSectionTotal(sectionKey);
              return (
                <div key={sectionKey} className="section-total-item">
                  <span className="section-name">{menuSections[sectionKey].name}:</span>
                  <span className="section-amount">₹{sectionTotal}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="grand-total">
          <span className="grand-total-label">Grand Total:</span>
          <span className="grand-total-amount">₹{grandTotal}</span>
        </div>
      </div>
      <PDFGenerator />
    </>
  );
};

export default TotalDisplay;

