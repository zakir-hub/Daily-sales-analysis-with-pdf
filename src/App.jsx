import { OrderProvider } from './context/OrderContext';
import { Section, TotalDisplay } from './components';
import './App.css';

function App() {
  return (
    <OrderProvider>
      <div className="app">
        <header className="app-header">
          <h1>Restaurant Menu Order</h1>
          <p>Select items and quantities to calculate your order total</p>
        </header>
        
        <main className="app-main">
          <Section sectionKey="biryani" />
          <Section sectionKey="starters" />
          <Section sectionKey="chinese" />
          
          <TotalDisplay />
        </main>
      </div>
    </OrderProvider>
  );
}

export default App;
