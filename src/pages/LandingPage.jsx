import { Link } from 'react-router-dom';
import { ArrowRight, Zap, Clock, ShieldCheck, Star } from 'lucide-react';
import './LandingPage.css';

function LandingPage() {
  return (
    <div className="landing-page">
      <div className="hero-section container">
        <div className="hero-content animate-fade-in">
          <div className="badge glass-panel">
            <span className="badge-dot"></span> Next-Gen Canteen Experience
          </div>
          <h1 className="hero-title">
            Skip the Line, <br />
            <span className="gradient-text">Enjoy the Bite.</span>
          </h1>
          <p className="hero-subtitle">
            AI-powered pre-order system that predicts demand, calculates smart pickup times, and eliminates frustrating canteen queues forever.
          </p>
          <div className="hero-cta">
            <Link to="/menu" className="btn btn-primary btn-lg">
              Order Now <ArrowRight size={20} />
            </Link>
            <a href="#features" className="btn btn-secondary btn-lg">
              See How It Works
            </a>
          </div>
          
          <div className="stats-row">
            <div className="stat-card glass-panel">
              <h3>Zero</h3>
              <p>Wait Time</p>
            </div>
            <div className="stat-card glass-panel">
              <h3>100%</h3>
              <p>Queue Free</p>
            </div>
            <div className="stat-card glass-panel">
              <h3>AI</h3>
              <p>Predictive</p>
            </div>
          </div>
        </div>

        <div className="hero-visual animate-fade-in" style={{ animationDelay: '0.2s' }}>
          <div className="floating-card active-order glass-panel">
            <div className="card-header">
              <span className="order-id">Token #A42</span>
              <span className="status pulse">Preparing</span>
            </div>
            <div className="food-info">
              <h4>Spicy Chicken Burger</h4>
              <p>Est. Pickup: 12:45 PM</p>
            </div>
            <div className="progress-bar">
              <div className="progress fill"></div>
            </div>
          </div>
          
          <div className="floating-card recommendation glass-panel">
             <Star className="icon-star" size={20} />
             <div>
               <h4>Hot Right Now</h4>
               <p>Cold Coffee - Ready in 2 mins!</p>
             </div>
          </div>
          
          <div className="visual-background-circle gradient-1"></div>
          <div className="visual-background-circle gradient-2"></div>
        </div>
      </div>
      
      <section id="features" className="features-section container">
        <div className="section-header">
          <h2 className="gradient-text">Why SmartCanteenAI?</h2>
          <p>Powered by intelligent algorithms to optimize your lunch break.</p>
        </div>
        
        <div className="features-grid">
          <div className="feature-card glass-panel">
            <div className="feature-icon bg-blue">
              <Clock size={28} />
            </div>
            <h3>Smart Pickup Times</h3>
            <p>Our system analyzes current queue load and prep times to give you precise pickup windows.</p>
          </div>
          <div className="feature-card glass-panel">
             <div className="feature-icon bg-pink">
              <Zap size={28} />
            </div>
            <h3>Demand Prediction</h3>
            <p>Real-time tracking of peak hours helps suggest faster items to balance load.</p>
          </div>
          <div className="feature-card glass-panel">
            <div className=" फीचर-icon bg-green">
              <ShieldCheck size={28} />
            </div>
            <h3>Secure & Scalable</h3>
            <p>Built with enterprise-grade architecture handling 1000s of concurrent orders easily.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default LandingPage;
