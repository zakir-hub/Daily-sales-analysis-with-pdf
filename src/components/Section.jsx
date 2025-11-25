import { useState } from 'react';
import { useOrder } from '../context/OrderContext';
import ItemCard from './ItemCard';
import AddItemForm from './AddItemForm';
import './Section.css';

const Section = ({ sectionKey }) => {
  const { menuSections, getSectionTotal } = useOrder();
  const [showAddForm, setShowAddForm] = useState(false);
  const section = menuSections[sectionKey];
  const sectionTotal = getSectionTotal(sectionKey);

  return (
    <div className="menu-section">
      <div className="section-header">
        <h2 className="section-title">{section.name}</h2>
        <div className="section-header-right">
          <div className="section-total">
            <span className="section-total-label">Section Total:</span>
            <span className="section-total-amount">₹{sectionTotal}</span>
          </div>
          <button 
            className="add-item-btn"
            onClick={() => setShowAddForm(true)}
            title="Add new item"
          >
            + Add Item
          </button>
        </div>
      </div>
      <div className="items-container">
        {section.items.map(item => (
          <ItemCard 
            key={item.id} 
            item={item} 
            sectionKey={sectionKey}
          />
        ))}
      </div>
      {showAddForm && (
        <AddItemForm 
          sectionKey={sectionKey} 
          onClose={() => setShowAddForm(false)}
        />
      )}
    </div>
  );
};

export default Section;

