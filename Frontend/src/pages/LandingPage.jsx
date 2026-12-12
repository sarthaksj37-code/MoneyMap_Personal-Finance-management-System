import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, ReceiptText, Target, BarChart3, Users } from 'lucide-react';
import './LandingPage.css';

const LandingPage = () => {
  useEffect(() => {
    if (window.location.hash) {
      const id = window.location.hash.replace('#', '');
      const element = document.getElementById(id);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    }

    const handleHashChange = () => {
      if (window.location.hash) {
        const id = window.location.hash.replace('#', '');
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const scrollToSection = (e, sectionId) => {
    if (e) e.preventDefault();
    const section = document.getElementById(sectionId);
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
      window.history.pushState(null, '', `#${sectionId}`);
    }
  };

  return (
    <div className="landing-page">
      <nav className="navbar">
        <div className="container nav-container">
          <div className="logo">
            <div className="logo-icon">M</div>
            <span>MoneyMap</span>
          </div>
          
          <ul className="nav-links">
            <li><a href="#features" onClick={(e) => scrollToSection(e, 'features')}>Features</a></li>
            <li><a href="#how-it-works" onClick={(e) => scrollToSection(e, 'how-it-works')}>How It Works</a></li>
            <li><a href="#about" onClick={(e) => scrollToSection(e, 'about')}>About</a></li>
          </ul>
          
          <div className="nav-actions">
            <Link to="/auth" className="btn btn-outline">Sign in</Link>
            <Link to="/auth" className="btn btn-primary">Get started</Link>
          </div>
        </div>
      </nav>

      <main className="hero">
        <div className="container hero-container">
          <div className="hero-content">
            <h1 className="hero-title">
              Track Your Expenses.<br />
              <span className="text-gradient">Know Your Habits.</span>
            </h1>
            <p className="hero-subtitle">
              Track your daily expenses, understand your spending habits, manage your budget, and split expenses with friends.
            </p>
            <Link to="/auth" className="btn btn-primary hero-btn">
              Get started
            </Link>
          </div>
          
          <div className="hero-visual">
            <div className="phone-mockup">
              <div className="phone-header">
                <span className="time">6:20</span>
                <div className="status-icons">
                  <div className="dot"></div><div className="dot"></div><div className="dot"></div><div className="dot"></div>
                  <div className="battery"></div>
                </div>
              </div>
              <div className="phone-content">
                <h2>Expenses</h2>
                <div className="tabs">
                  <span className="active">Overview</span>
                  <span>Budget</span>
                  <span>History</span>
                </div>
                
                <div className="spending-card">
                  <p className="label">SPENT THIS MONTH</p>
                  <h3 className="amount">₹18,600</h3>
                  <div className="progress-bar">
                    <div className="progress" style={{width: '62%'}}></div>
                  </div>
                  <div className="budget-info">
                    <span>₹0</span>
                    <span>Budget ₹30,000</span>
                  </div>
                </div>
                
                <div className="expense-list">
                  <div className="expense-item">
                    <div className="icon bg-orange"><CreditCard size={14} /></div>
                    <div className="details">
                      <span className="name">Food & dining</span>
                    </div>
                    <span className="price">₹6,200</span>
                  </div>
                  <div className="expense-item">
                    <div className="icon bg-blue"><CreditCard size={14} /></div>
                    <div className="details">
                      <span className="name">Transport</span>
                    </div>
                    <span className="price">₹3,150</span>
                  </div>
                  <div className="expense-item">
                    <div className="icon bg-purple"><CreditCard size={14} /></div>
                    <div className="details">
                      <span className="name">Shopping</span>
                    </div>
                    <span className="price">₹5,400</span>
                  </div>
                  <div className="expense-item">
                    <div className="icon bg-green"><CreditCard size={14} /></div>
                    <div className="details">
                      <span className="name">Bills & rent</span>
                    </div>
                    <span className="price">₹3,850</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Floating Cards */}
            <div className="floating-card budget-card">
              <h4>Monthly budget</h4>
              <p>62% used, 9 days left</p>
              <div className="chart-circle">
                <div className="inner-circle">
                  <span className="amount">₹18,600</span>
                  <span className="sub">of ₹30,000 spent</span>
                </div>
              </div>
              <span className="status-badge">On track</span>
            </div>
            
            <div className="floating-card split-card">
              <h4>Split with Friends</h4>
              <p>Dinner with Friends • ₹1,200</p>
              <div className="split-item self">
                <span>You paid</span>
                <span className="amount">₹1,200</span>
              </div>
              <div className="split-item other">
                <div className="avatar orange">R</div>
                <span>Rahul owes</span>
                <span className="amount positive">₹300</span>
              </div>
              <div className="split-item other">
                <div className="avatar blue">A</div>
                <span>Aman owes</span>
                <span className="amount positive">₹300</span>
              </div>
              <div className="split-item other">
                <div className="avatar purple">R</div>
                <span>Rohit owes</span>
                <span className="amount positive">₹300</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Features Section */}
      <section id="features" className="landing-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Everything You Need to Manage Your Money</h2>
            <p className="section-subtitle">
              Track spending, manage budgets, and understand your financial habits in one place.
            </p>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon bg-purple-soft">
                <ReceiptText size={24} />
              </div>
              <h3 className="feature-title">Expense Tracking</h3>
              <p className="feature-description">
                Record and organize your daily expenses and income.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon bg-blue-soft">
                <Target size={24} />
              </div>
              <h3 className="feature-title">Budget Management</h3>
              <p className="feature-description">
                Set monthly spending limits and monitor your progress.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon bg-indigo-soft">
                <BarChart3 size={24} />
              </div>
              <h3 className="feature-title">Spending Analytics</h3>
              <p className="feature-description">
                Understand your spending habits through clear charts and summaries.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon bg-violet-soft">
                <Users size={24} />
              </div>
              <h3 className="feature-title">Split Expenses</h3>
              <p className="feature-description">
                Share expenses with friends and keep track of who owes whom.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="landing-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Take Control of Your Money in 3 Simple Steps</h2>
          </div>
          <div className="steps-grid">
            <div className="step-card">
              <div className="step-badge">01</div>
              <h3 className="step-title">01 — Track Your Transactions</h3>
              <p className="step-description">
                Record your daily expenses and income to understand where your money goes.
              </p>
            </div>
            <div className="step-card">
              <div className="step-badge">02</div>
              <h3 className="step-title">02 — Plan Your Budget</h3>
              <p className="step-description">
                Set spending limits and monitor how much money you have left.
              </p>
            </div>
            <div className="step-card">
              <div className="step-badge">03</div>
              <h3 className="step-title">03 — Understand Your Habits</h3>
              <p className="step-description">
                Use spending summaries and analytics to make informed financial decisions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="landing-section">
        <div className="container">
          <div className="about-card">
            <h2 className="section-title">Money Management Made Simpler</h2>
            <div className="about-content">
              <p>
                MoneyMap is a personal finance application designed to help people track everyday spending, manage budgets, understand financial habits, and share expenses with friends.
              </p>
              <p>
                Our goal is to make managing money clearer and easier through a simple, practical experience.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
