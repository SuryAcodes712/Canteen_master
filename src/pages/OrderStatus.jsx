import { useState, useEffect } from 'react';
import { CheckCircle, Clock, ChefHat, Bell, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../services/supabaseClient';
import './OrderStatus.css';

function OrderStatus() {
  const [order, setOrder] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const orderId = localStorage.getItem('currentOrderId');
    
    if (orderId) {
      // Initial fetch
      const fetchOrder = async () => {
        const { data, error } = await supabase.from('orders').select('*').eq('id', orderId).single();
        if (data) setOrder(data);
        if (error) console.error("Error fetching order:", error);
      };
      fetchOrder();

      // Subscribe to real-time updates for this order
      const subscription = supabase.channel('order-updates')
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders', filter: `id=eq.${orderId}` }, payload => {
          setOrder(payload.new);
        })
        .subscribe();

      // Return cleanup handler
      return () => {
        supabase.removeChannel(subscription);
      };
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!order) {
    return (
      <div className="status-page container animate-fade-in no-order">
        <div className="glass-panel text-center">
          <AlertTriangle size={48} className="text-muted mb-4" />
          <h2>No Active Order</h2>
          <p className="text-muted mb-4">You haven't placed any order yet.</p>
          <Link to="/menu" className="btn btn-primary">Go to Menu</Link>
        </div>
      </div>
    );
  }

  const pickupDate = new Date(order.pickup_time);
  const timeRemaining = Math.max(0, Math.floor((pickupDate - currentTime) / 60000));
  
  // Simulated status progression
  let currentStep = 1;
  const totalMins = (pickupDate - new Date(order.time_placed)) / 60000;
  if (timeRemaining === 0) currentStep = 3;
  else if (timeRemaining < totalMins * 0.5) currentStep = 2;

  const steps = [
    { id: 1, title: 'Order Confirmed', icon: <CheckCircle /> },
    { id: 2, title: 'Preparing', icon: <ChefHat /> },
    { id: 3, title: 'Ready to Pickup', icon: <Bell /> }
  ];

  return (
    <div className="status-page container animate-fade-in">
      <div className="status-grid">
        {/* Token Card */}
        <div className="token-card glass-panel">
          <div className="card-top">
            <span className="live-badge pulse">
              <span className="dot"></span> Live
            </span>
            <span className="date">{new Date(order.time_placed).toLocaleDateString()}</span>
          </div>
          
          <div className="token-display">
            <p>Your Token Number</p>
            <h1>{order.id}</h1>
          </div>

          <div className="pickup-time-display">
            <Clock size={24} className="text-accent" />
            <div>
              <p className="text-muted text-sm">Smart Pickup Time</p>
              <h3>{pickupDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</h3>
            </div>
          </div>
        </div>

        {/* Tracker Card */}
        <div className="tracker-card glass-panel">
          <h2>Order Tracker</h2>
          
          <div className="time-remaining box-highlight">
            <h2>{timeRemaining > 0 ? `${timeRemaining} mins` : 'Ready!'}</h2>
            <p>estimated time remaining</p>
          </div>

          <div className="timeline">
            {steps.map((step, index) => {
              const isActive = currentStep === step.id;
              const isPast = currentStep > step.id;
              
              return (
                <div key={step.id} className={`timeline-item ${isPast || isActive ? 'active' : ''}`}>
                  <div className={`timeline-icon ${isActive ? 'pulse-icon' : ''}`}>
                    {step.icon}
                  </div>
                  <div className="timeline-content">
                    <h4>{step.title}</h4>
                    {isActive && index === 1 && (
                      <p className="text-sm text-muted">Chef is preparing your food</p>
                    )}
                  </div>
                  {index < steps.length - 1 && <div className="timeline-line"></div>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Order Details */}
        <div className="details-card glass-panel">
          <h3>Order Summary</h3>
          <div className="order-items-list">
            {order.items.map(item => (
              <div key={item.id} className="summary-item">
                <span className="qty">{item.qty}x</span>
                <span className="name">{item.name}</span>
                <span className="price">₹{item.price * item.qty}</span>
              </div>
            ))}
          </div>
          <div className="summary-total">
            <span>Total Paid</span>
            <span className="text-accent font-bold">₹{order.total}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrderStatus;
