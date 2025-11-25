import { useOrder } from '../context/OrderContext';
import './ItemCard.css';

const ItemCard = ({ item, sectionKey }) => {
  const { quantities, updateQuantity, getItemTotal } = useOrder();
  const quantity = quantities[item.id] || 0;
  const itemTotal = getItemTotal(item.id, item.price);

  const handleIncrement = () => {
    updateQuantity(item.id, quantity + 1);
  };

  const handleDecrement = () => {
    updateQuantity(item.id, quantity - 1);
  };

  const handleQuantityChange = (e) => {
    const newQuantity = parseInt(e.target.value) || 0;
    updateQuantity(item.id, newQuantity);
  };

  return (
    <div className="item-card">
      <div className="item-info">
        <h3 className="item-name">{item.name}</h3>
        <p className="item-price">₹{item.price}</p>
      </div>
      <div className="quantity-controls">
        <button 
          className="quantity-btn decrement" 
          onClick={handleDecrement}
          disabled={quantity === 0}
        >
          -
        </button>
        <input
          type="number"
          className="quantity-input"
          value={quantity}
          onChange={handleQuantityChange}
          min="0"
        />
        <button 
          className="quantity-btn increment" 
          onClick={handleIncrement}
        >
          +
        </button>
      </div>
      {quantity > 0 && (
        <div className="item-total">
          <span className="item-total-label">Total:</span>
          <span className="item-total-amount">₹{itemTotal}</span>
        </div>
      )}
    </div>
  );
};

export default ItemCard;

