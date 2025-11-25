import { useState } from 'react';
import { useOrder } from '../context/OrderContext';
import './AddItemForm.css';

const AddItemForm = ({ sectionKey, onClose }) => {
  const { addItem } = useOrder();
  const [itemName, setItemName] = useState('');
  const [price, setPrice] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!itemName.trim()) {
      setError('Item name is required');
      return;
    }

    const priceValue = parseFloat(price);
    if (isNaN(priceValue) || priceValue <= 0) {
      setError('Please enter a valid price greater than 0');
      return;
    }

    const success = addItem(sectionKey, itemName, priceValue);
    if (success) {
      setItemName('');
      setPrice('');
      onClose();
    } else {
      setError('Failed to add item. Please try again.');
    }
  };

  const handleCancel = () => {
    setItemName('');
    setPrice('');
    setError('');
    onClose();
  };

  return (
    <div className="add-item-form-overlay" onClick={handleCancel}>
      <div className="add-item-form" onClick={(e) => e.stopPropagation()}>
        <h3 className="form-title">Add New Item</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="itemName">Item Name</label>
            <input
              type="text"
              id="itemName"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="Enter item name"
              autoFocus
            />
          </div>
          <div className="form-group">
            <label htmlFor="price">Price (₹)</label>
            <input
              type="number"
              id="price"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Enter price"
              min="0"
              step="0.01"
            />
          </div>
          {error && <div className="error-message">{error}</div>}
          <div className="form-actions">
            <button type="button" className="btn-cancel" onClick={handleCancel}>
              Cancel
            </button>
            <button type="submit" className="btn-submit">
              Add Item
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddItemForm;

