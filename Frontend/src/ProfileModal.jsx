import React, { useEffect, useState } from 'react';
import './App.css';

const ProfileModal = ({ onClose }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetch('http://localhost:8000/api/user')
      .then(res => res.json())
      .then(data => setUser(data))
      .catch(err => {
          // Demo fallback
          setUser({
              username: "Learner",
              level: 1,
              streak_days: 1,
              xp: 0,
              avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"
          });
      });
  }, []);

  if (!user) return <div className="modal-overlay">Loading...</div>;

  return (
    <div className="modal-overlay">
      <div className="glass-card">
        <img 
          src={user.avatar_url} 
          alt="Avatar" 
          style={{ width: '100px', height: '100px', borderRadius: '50%', border: '4px solid #ff4757', marginBottom: '15px' }}
        />
        <h2>{user.username}</h2>
        <p style={{marginBottom: '0'}}>Level {user.level} Apprentice</p>

        <div className="stats-container">
          <div className="stat-box">
            <h3>⚡ {user.streak_days}</h3>
            <p>Day Streak</p>
          </div>
          <div className="stat-box">
            <h3>✨ {user.xp}</h3>
            <p>Total XP</p>
          </div>
        </div>

        <div style={{ textAlign: 'left', marginTop: '20px' }}>
          <p style={{ fontSize: '0.8rem', color: '#aaa', marginBottom: '5px' }}>Next Level Progress</p>
          <div style={{ width: '100%', height: '8px', background: '#333', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{ 
              width: `${user.xp % 100}%`, 
              height: '100%', 
              background: 'linear-gradient(to right, #ff4757, #ff6b81)'
            }}></div>
          </div>
        </div>

        <button className="secondary-btn" onClick={onClose}>
          Close Profile
        </button>
      </div>
    </div>
  );
};

export default ProfileModal;