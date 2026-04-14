import { useState, useEffect } from 'react';
import { Users, TrendingUp, CheckCircle, Clock, AlertTriangle, ArrowRight, Package, List } from 'lucide-react';
import { supabase } from '../services/supabaseClient';
import './AdminDashboard.css';

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('kds'); // 'kds' or 'inventory'
  
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({ revenue: 0, count: 0, load: 'Low' });
  const [menuItems, setMenuItems] = useState([]);

  useEffect(() => {
    // Initial fetch of active orders
    const fetchOrders = async () => {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .neq('status', 'completed')
        .order('time_placed', { ascending: false });
      
      if (data) {
        setOrders(data);
        const count = data.length;
        const totalRev = data.reduce((sum, o) => sum + o.total, 0);
        setStats({ 
          revenue: totalRev, 
          count: count, 
          load: count > 5 ? 'High' : (count > 2 ? 'Medium' : 'Low') 
        });
      }
    };
    
    // Fetch Inventory
    const fetchInventory = async () => {
      const { data, error } = await supabase.from('menu_items').select('*').order('id', { ascending: true });
      if (data) setMenuItems(data);
    };

    fetchOrders();
    fetchInventory();

    // Subscribe to new or updated orders
    const subscription = supabase.channel('admin-orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, payload => {
        if (payload.eventType === 'INSERT') {
          setOrders(prev => [payload.new, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          setOrders(prev => prev.map(o => o.id === payload.new.id ? payload.new : o));
        } else if (payload.eventType === 'DELETE') {
          setOrders(prev => prev.filter(o => o.id !== payload.old.id));
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  const updateStatus = async (id, newStatus) => {
    // Optimistic update
    setOrders(orders.map(o => o.id === id ? { ...o, status: newStatus } : o));
    
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', id);

    if (error) {
      console.error('Error updating status', error);
    }

    if (newStatus === 'completed') {
      setTimeout(() => {
        setOrders(prev => prev.filter(o => o.id !== id));
      }, 5000);
    }
  };

  const toggleAvailability = async (id, currentStatus) => {
    const newStatus = !currentStatus;
    // Optimistic update
    setMenuItems(menuItems.map(item => item.id === id ? { ...item, available: newStatus } : item));

    const { error } = await supabase
      .from('menu_items')
      .update({ available: newStatus })
      .eq('id', id);
      
    if (error) {
      console.error('Error toggling availability', error);
      // Revert optimistic update
      setMenuItems(menuItems.map(item => item.id === id ? { ...item, available: currentStatus } : item));
    }
  };

  return (
    <div className="admin-page container animate-fade-in">
      <div className="admin-header">
        <div>
          <h1>Restaurant Manager</h1>
          <p className="text-muted">Manage live queue and inventory availability</p>
        </div>
        <div className="status-indicator">
          <span className="dot pulse"></span>
          KDS System Online
        </div>
      </div>

      <div className="admin-tabs">
        <button 
          className={`tab-btn ${activeTab === 'kds' ? 'active' : ''}`}
          onClick={() => setActiveTab('kds')}
        >
          <List size={18} /> Live Kitchen Display
        </button>
        <button 
          className={`tab-btn ${activeTab === 'inventory' ? 'active' : ''}`}
          onClick={() => setActiveTab('inventory')}
        >
          <Package size={18} /> Menu Inventory
        </button>
      </div>

      <div className="stats-grid mt-4">
        <div className="admin-stat-card glass-panel">
          <div className="stat-header">
            <div className="icon bg-blue"><Users /></div>
            <div className="trend positive">+14%</div>
          </div>
          <div className="stat-info">
            <p className="stat-label">Active Orders</p>
            <h3>{stats.count}</h3>
          </div>
        </div>
        <div className="admin-stat-card glass-panel">
          <div className="stat-header">
            <div className="icon bg-green"><TrendingUp /></div>
            <div className="trend positive">+8%</div>
          </div>
          <div className="stat-info">
            <p className="stat-label">Active Revenue</p>
            <h3>₹{stats.revenue}</h3>
          </div>
        </div>
        <div className="admin-stat-card glass-panel">
          <div className="stat-header">
            <div className="icon bg-pink"><AlertTriangle /></div>
            <div className="trend avg">Current Load</div>
          </div>
          <div className="stat-info">
            <p className="stat-label">System Load</p>
            <h3 className="text-accent">{stats.load}</h3>
          </div>
        </div>
      </div>

      <div className="dashboard-content mt-4">
        {activeTab === 'kds' ? (
          <div className="live-queue glass-panel" style={{ width: '100%' }}>
            <div className="panel-header">
              <h2>Kitchen Display System (KDS)</h2>
              <span className="badge-count">{orders.length} Active</span>
            </div>

            <div className="table-responsive">
              <table className="queue-table">
                <thead>
                  <tr>
                    <th>Token No</th>
                    <th>Order Summary</th>
                    <th>Waiting Time</th>
                    <th>Amount</th>
                    <th>Status/Action</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(order => {
                    const waitMins = Math.floor((new Date() - new Date(order.time_placed)) / 60000);
                    const isUrgent = waitMins > 10 && order.status !== 'completed';
                    
                    const itemsDisplay = Array.isArray(order.items) 
                      ? order.items.map(i => `${i.qty}x ${i.name}`).join(', ') 
                      : order.items;

                    return (
                      <tr key={order.id} className={order.status === 'completed' ? 'row-completed' : ''}>
                        <td>
                          <strong>{order.id}</strong>
                        </td>
                        <td className="item-list" title={itemsDisplay}>{itemsDisplay}</td>
                        <td>
                          <div className={`wait-badge ${isUrgent ? 'urgent' : ''}`}>
                            <Clock size={14} /> {waitMins} mins
                          </div>
                        </td>
                        <td>₹{order.total}</td>
                        <td>
                          {order.status === 'pending' && (
                            <button 
                              className="action-btn accept-btn" 
                              onClick={() => updateStatus(order.id, 'preparing')}
                            >
                              Accept Order
                            </button>
                          )}
                          {order.status === 'preparing' && (
                            <button 
                              className="action-btn complete-btn" 
                              onClick={() => updateStatus(order.id, 'completed')}
                            >
                              Mark Ready <CheckCircle size={14} />
                            </button>
                          )}
                          {order.status === 'completed' && (
                            <span className="status-text success">Ready for Pickup!</span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                  {orders.length === 0 && (
                    <tr>
                      <td colSpan="5" className="text-center py-4 text-muted">
                        No active orders in the queue.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="inventory-manager glass-panel" style={{ width: '100%' }}>
            <div className="panel-header">
              <h2>Inventory Controls</h2>
              <p className="text-muted">Turn items off if you run out of ingredients.</p>
            </div>
            
            <div className="table-responsive">
              <table className="queue-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Item Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Availability</th>
                  </tr>
                </thead>
                <tbody>
                  {menuItems.map(item => (
                    <tr key={item.id} className={item.available ? '' : 'row-completed'}>
                      <td>#{item.id}</td>
                      <td><strong>{item.name}</strong></td>
                      <td>{item.category}</td>
                      <td>₹{item.price}</td>
                      <td>
                        <button 
                          className={`action-btn ${item.available ? 'complete-btn' : 'accept-btn'}`}
                          onClick={() => toggleAvailability(item.id, item.available)}
                        >
                          {item.available ? 'In Stock (Turn Off)' : 'Out of Stock (Turn On)'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
