import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../services/supabaseClient';
import { Navigate, Link } from 'react-router-dom';
import { LogOut, History, ShoppingBag } from 'lucide-react';
import './ProfilePage.css';

function ProfilePage() {
  const { user, signOut, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    if (user) {
      const fetchOrders = async () => {
        const { data, error } = await supabase
          .from('orders')
          .select('*')
          .eq('user_id', user.id)
          .order('time_placed', { ascending: false });
        
        if (data) setOrders(data);
        if (error) console.error('Error fetching order history:', error);
        setLoadingOrders(false);
      };
      
      fetchOrders();
    }
  }, [user]);

  if (authLoading) return <div className="container" style={{padding:'4rem', textAlign:'center'}}>Loading profile...</div>;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="profile-page container animate-fade-in">
      <div className="profile-header">
        <div className="profile-info">
          <h1>My Profile</h1>
          <p className="text-muted">{user.email}</p>
        </div>
        <button className="btn logout-btn" onClick={signOut}>
          <LogOut size={18} /> Log Out
        </button>
      </div>

      <div className="glass-panel history-section">
        <div className="history-title">
          <History className="text-primary" />
          <h2>Order History</h2>
        </div>

        {loadingOrders ? (
          <div style={{textAlign: 'center', padding: '2rem'}}>Loading past orders...</div>
        ) : orders.length === 0 ? (
          <div className="empty-history">
            <ShoppingBag size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p>You haven't placed any orders yet.</p>
            <Link to="/menu" className="btn btn-primary">Go to Menu</Link>
          </div>
        ) : (
          <div className="history-list">
            {orders.map(order => {
              const displayDate = new Date(order.time_placed).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
              
              // Handle JSONB items structure
              const itemsDisplay = Array.isArray(order.items) 
                ? order.items.map(i => `${i.qty}x ${i.name}`).join(', ') 
                : 'Items';

              return (
                <div key={order.id} className="history-item">
                  <div className="history-item-left">
                    <h4>{order.id}</h4>
                    <p>{displayDate} • {itemsDisplay}</p>
                  </div>
                  <div className="history-item-right">
                    <h3>₹{order.total}</h3>
                    <span className={`status-badge status-${order.status}`}>
                      {order.status === 'completed' ? 'Completed' : order.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default ProfilePage;
