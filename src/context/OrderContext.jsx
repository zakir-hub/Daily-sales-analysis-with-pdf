import { createContext, useContext, useState, useEffect } from 'react';
import { menuSections as initialMenuSections } from '../constants/menuData';

const OrderContext = createContext();

export const useOrder = () => {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrder must be used within OrderProvider');
  }
  return context;
};

export const OrderProvider = ({ children }) => {
  // Make menuSections stateful so we can add items dynamically
  const [menuSections, setMenuSections] = useState(initialMenuSections);
  const [itemIdCounter, setItemIdCounter] = useState({ b: 7, s: 8, c: 10 }); // Track next ID for each section

  // Initialize quantities for all items
  const initializeQuantities = () => {
    const quantities = {};
    Object.keys(menuSections).forEach(sectionKey => {
      menuSections[sectionKey].items.forEach(item => {
        quantities[item.id] = 0;
      });
    });
    return quantities;
  };

  const [quantities, setQuantities] = useState(initializeQuantities());

  // Update quantities when menuSections change (only add new items, don't remove)
  useEffect(() => {
    setQuantities(prev => {
      const newQuantities = { ...prev };
      let hasChanges = false;
      
      Object.keys(menuSections).forEach(sectionKey => {
        menuSections[sectionKey].items.forEach(item => {
          if (!(item.id in newQuantities)) {
            newQuantities[item.id] = 0;
            hasChanges = true;
          }
        });
      });
      
      return hasChanges ? newQuantities : prev;
    });
  }, [menuSections]);

  // Add new item to a section
  const addItem = (sectionKey, itemName, price) => {
    if (!itemName.trim() || price <= 0) {
      return false;
    }

    // Generate new ID based on section
    const prefix = sectionKey === 'biryani' ? 'b' : sectionKey === 'starters' ? 's' : 'c';
    const newId = `${prefix}${itemIdCounter[prefix]}`;
    
    setMenuSections(prev => ({
      ...prev,
      [sectionKey]: {
        ...prev[sectionKey],
        items: [
          ...prev[sectionKey].items,
          { id: newId, name: itemName.trim(), price: parseFloat(price) }
        ]
      }
    }));

    // Update counter for next item
    setItemIdCounter(prev => ({
      ...prev,
      [prefix]: prev[prefix] + 1
    }));

    // Initialize quantity for new item
    setQuantities(prev => ({
      ...prev,
      [newId]: 0
    }));

    return true;
  };

  // Update quantity for a specific item
  const updateQuantity = (itemId, newQuantity) => {
    setQuantities(prev => ({
      ...prev,
      [itemId]: Math.max(0, newQuantity) // Ensure quantity is not negative
    }));
  };

  // Calculate item total (quantity * price)
  const getItemTotal = (itemId, price) => {
    return (quantities[itemId] || 0) * price;
  };

  // Calculate section total
  const getSectionTotal = (sectionKey) => {
    return menuSections[sectionKey].items.reduce((total, item) => {
      return total + getItemTotal(item.id, item.price);
    }, 0);
  };

  // Calculate grand total
  const getGrandTotal = () => {
    return Object.keys(menuSections).reduce((total, sectionKey) => {
      return total + getSectionTotal(sectionKey);
    }, 0);
  };

  const value = {
    quantities,
    updateQuantity,
    getItemTotal,
    getSectionTotal,
    getGrandTotal,
    menuSections,
    addItem
  };

  return (
    <OrderContext.Provider value={value}>
      {children}
    </OrderContext.Provider>
  );
};

