import { useState, useEffect, useMemo } from 'react';
import { Plus, Minus, ShoppingBag, Clock, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabaseClient';
import { useAuth } from '../context/AuthContext';
import './MenuPage.css';

// Menu items are fetched from Supabase

function MenuPage() {
  const [menuItems, setMenuItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    async function fetchMenu() {
      const { data, error } = await supabase.from('menu_items').select('*').eq('available', true).order('id', { ascending: true });
      if (data) {
        setMenuItems(data);
      } else {
        console.error('Error fetching menu items:', error);
      }
      setIsLoading(false);
    }
    fetchMenu();
  }, []);

  const categories = ['All', ...new Set(menuItems.map(item => item.category))];

  const filteredItems = menuItems.filter(item => 
    activeCategory === 'All' ? true : item.category === activeCategory
  );

  const addToCart = (item) => {
    const existing = cart.find(c => c.id === item.id);
    if (existing) {
      setCart(cart.map(c => c.id === item.id ? { ...c, qty: c.qty + 1 } : c));
    } else {
      setCart([...cart, { ...item, qty: 1 }]);
    }
  };

  const removeFromCart = (id) => {
    const existing = cart.find(c => c.id === id);
    if (existing.qty === 1) {
      setCart(cart.filter(c => c.id !== id));
    } else {
      setCart(cart.map(c => c.id === id ? { ...c, qty: c.qty - 1 } : c));
    }
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  
  // Queue Wait Logic
  const estimatedPrepTime = useMemo(() => {
    if (cart.length === 0) return 0;
    const maxItemTime = Math.max(...cart.map(i => i.prep_time));
    // Simple buffer for queue overhead
    return maxItemTime + 5; 
  }, [cart]);

  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  const placeOrder = async () => {
    if (cart.length === 0 || isPlacingOrder) return;
    setIsPlacingOrder(true);
    
    const dbOrder = {
      id: "TK-" + Math.floor(Math.random() * 900 + 100),
      items: cart,
      total: cartTotal,
      time_placed: new Date().toISOString(),
      pickup_time: new Date(Date.now() + estimatedPrepTime * 60000).toISOString(),
      status: 'pending',
      user_id: user ? user.id : null
    };

    const { error } = await supabase.from('orders').insert([dbOrder]);

    if (error) {
      console.error("Order error", error);
      alert('Error placing order');
      setIsPlacingOrder(false);
    } else {
      localStorage.setItem('currentOrderId', dbOrder.id);
      navigate('/status');
    }
  };

  return (
    <div className="menu-page container animate-fade-in">
      <div className="menu-header">
        <h1>Order Menu</h1>
        <p>Fresh food prepared as quickly as possible.</p>
      </div>

      <div className="menu-layout">
        <div className="menu-main">
          {/* Categories */}
          <div className="category-scroll">
            {categories.map(cat => (
              <button 
                key={cat}
                className={`category-btn glass-panel ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Quick Bites Section */}
          {activeCategory === 'All' && (
            <div className="recommended-section glass-panel">
              <div className="recommended-header">
                <TrendingUp size={20} className="text-accent" />
                <h3>Quick Bites</h3>
              </div>
              <div className="quick-items">
                {menuItems.filter(i => i.prep_time <= 5).map(item => (
                  <div key={item.id} className="quick-item">
                    <span>{item.name} (~{item.prep_time} mins)</span>
                    <button className="btn btn-sm btn-secondary" onClick={() => addToCart(item)}>+</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Menu Grid */}
          <div className="menu-grid">
            {isLoading ? (
              // Skeleton Loaders
              [1, 2, 3, 4, 5, 6].map(skeleton => (
                <div key={skeleton} className="menu-card glass-panel skeleton-container" style={{height:'140px'}}>
                  <div className="skeleton-line" style={{width:'60%', height:'20px', marginBottom:'10px'}}></div>
                  <div className="skeleton-line" style={{width:'40%', height:'16px', marginBottom:'20px'}}></div>
                  <div className="skeleton-line" style={{width:'100%', height:'30px', marginTop:'auto'}}></div>
                </div>
              ))
            ) : filteredItems.map(item => {
              const inCart = cart.find(c => c.id === item.id);
              return (
                <div key={item.id} className="menu-card glass-panel">
                  {item.popular && <div className="popular-badge">Popular</div>}
                  <div className="menu-card-content">
                    <h3>{item.name}</h3>
                    <p className="price">₹{item.price}</p>
                    <div className="prep-time">
                      <Clock size={16} /> {item.prep_time} mins prep
                    </div>
                  </div>
                  <div className="menu-card-actions">
                    {inCart ? (
                      <div className="qty-controls">
                        <button onClick={() => removeFromCart(item.id)}><Minus size={16}/></button>
                        <span>{inCart.qty}</span>
                        <button onClick={() => addToCart(item)}><Plus size={16}/></button>
                      </div>
                    ) : (
                      <button className="btn btn-primary btn-sm w-100" onClick={() => addToCart(item)}>
                        Add to Cart
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cart Sidebar */}
        <div className="cart-sidebar glass-panel">
          <div className="sidebar-header">
            <ShoppingBag />
            <h2>Your Order</h2>
          </div>
          
          {cart.length === 0 ? (
            <div className="empty-cart">
              <p>Your cart is empty.</p>
              <p className="text-muted">Add some delicious items!</p>
            </div>
          ) : (
            <>
              <div className="cart-items">
                {cart.map(item => (
                  <div key={item.id} className="cart-item">
                    <div className="cart-item-info">
                      <h4>{item.name}</h4>
                      <p>₹{item.price * item.qty}</p>
                    </div>
                    <div className="qty-controls small">
                      <button onClick={() => removeFromCart(item.id)}><Minus size={12}/></button>
                      <span>{item.qty}</span>
                      <button onClick={() => addToCart(item)}><Plus size={12}/></button>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="cart-summary">
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span>₹{cartTotal}</span>
                </div>
                
                <div className="ai-insight glass-panel">
                  <h4>⏱️ Estimated Wait Time</h4>
                  <p>Highest item prep: {estimatedPrepTime - 5} mins</p>
                  <p>Queue buffer: 5 mins</p>
                  <div className="total-time">
                    <span>Est. Wait:</span>
                    <span className="time-highlight">{estimatedPrepTime} mins</span>
                  </div>
                </div>

                <div className="summary-row total">
                  <span>Total</span>
                  <span>₹{cartTotal}</span>
                </div>

                <button className="btn btn-primary checkout-btn" onClick={placeOrder} disabled={isPlacingOrder}>
                  {isPlacingOrder ? 'Placing...' : 'Place Order'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default MenuPage;
