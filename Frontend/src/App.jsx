import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import UploadModal from './UploadModal';
import ProfileModal from './ProfileModal';

// Simplified SVG Icons
const HeartIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>;
const CommentIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M21.99 4c0-1.1-.89-2-1.99-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14l4 4-.01-18z"/></svg>;
const ShareIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.66 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z"/></svg>;
const QuizIcon = () => <span style={{fontSize: '1.2rem'}}>🧠</span>;
const UserIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>;
const PlusIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>;

function App() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const fetchFeed = () => {
    fetch('http://localhost:8000/api/feed')
      .then(response => {
        if (!response.ok) throw new Error("Backend not connected");
        return response.json();
      })
      .then(data => {
        setVideos(data);
        setLoading(false);
      })
      .catch(e => {
        console.warn("Using Fallback Data");
        setVideos([
            {
                "id": 1,
                "title": "Intro to React Hooks",
                "creator": "DevGuru",
                "category": "Coding",
                "video_url": "https://assets.mixkit.co/videos/preview/mixkit-man-working-on-his-laptop-308-large.mp4",
                "course": { "title": "React Mastery" },
                "sequence_order": 1,
                "questions": [{ "text": "What hook handles side effects?", "option_a": "useState", "option_b": "useEffect", "option_c": "useRef", "correct_option": "B" }]
            }
        ]);
        setLoading(false);
      });
  }

  useEffect(() => { fetchFeed(); }, []);

  if (loading) return <div style={{display:'flex', height:'100vh', justifyContent:'center', alignItems:'center', background:'#000'}}>Loading...</div>;

  return (
    <div className="app-container">
      {/* Top Header */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', padding: '20px', zIndex: 50, display: 'flex', justifyContent: 'space-between', background: 'linear-gradient(to bottom, rgba(0,0,0,0.8), transparent)' }}>
        <button className="nav-btn" onClick={() => setShowProfile(true)}>
            <UserIcon />
        </button>
        
        <h2 style={{fontSize: '1.2rem', fontWeight: 800, letterSpacing: '-0.5px'}}>BiteSize 🎓</h2>

        <button className="nav-btn" onClick={() => setShowUpload(true)}>
            <PlusIcon />
        </button>
      </div>

      {showUpload && <UploadModal onClose={() => setShowUpload(false)} onUploadSuccess={fetchFeed} />}
      {showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}

      <div className="video-feed">
        {videos.map((video) => (
          <VideoItem key={video.id} data={video} />
        ))}
      </div>
    </div>
  );
}

const VideoItem = ({ data }) => {
  const videoRef = useRef(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);

  const handleTogglePlay = () => {
    if (!showQuiz) {
      if (videoRef.current.paused) videoRef.current.play();
      else videoRef.current.pause();
    }
  };

  const handleAnswer = (option) => {
    const question = data.questions[0]; 
    setSelectedOption(option);
    
    if (option === question.correct_option) {
      setIsCorrect(true);
      fetch('http://localhost:8000/api/user/xp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: 25 })
      }).catch(e => {});
    } else {
      setIsCorrect(false);
    }
  };

  const hasQuiz = data.questions && data.questions.length > 0;

  return (
    <div className="video-card">
      <video 
        ref={videoRef}
        className="video-player"
        src={data.video_url}
        loop
        playsInline
        onClick={handleTogglePlay}
        style={{ opacity: showQuiz ? 0.2 : 1, transition: 'opacity 0.3s' }} 
      />
      
      {/* Actions Bar */}
      <div className="actions-bar">
        <div className="action-btn"><HeartIcon /></div>
        <div className="action-btn"><CommentIcon /></div>
        <div className="action-btn"><ShareIcon /></div>
        {hasQuiz && (
          <div className="action-btn" onClick={() => setShowQuiz(!showQuiz)} style={{borderColor: '#ffd32a', color: '#ffd32a'}}>
            <QuizIcon />
          </div>
        )}
      </div>

      {/* Video Overlay (Hidden when Quiz is active) */}
      {!showQuiz && (
        <div className="video-overlay">
          {data.course && (
            <span className="course-badge">
              🎓 {data.course.title} • {data.sequence_order}
            </span>
          )}
          <h3>{data.title}</h3>
          <div className="badge-group">
            <span className="tag">#{data.category}</span>
            <p style={{fontSize: '0.8rem', opacity: 0.8, marginLeft: '10px'}}>@{data.creator}</p>
          </div>
        </div>
      )}

      {/* Quiz Overlay - Moved to END of DOM to ensure it sits on top */}
      {showQuiz && hasQuiz && (
        <div className="modal-overlay" style={{position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'transparent', zIndex: 100}}>
          <div className="glass-card">
            <h3>Quick Check 🧠</h3>
            <p style={{fontSize: '1.1rem', color: '#fff'}}>{data.questions[0].text}</p>
            <div className="options-grid">
              {['A', 'B', 'C'].map((opt) => (
                <button 
                  key={opt}
                  className={`quiz-btn ${selectedOption === opt ? (isCorrect ? 'correct' : 'wrong') : ''}`}
                  onClick={() => handleAnswer(opt)}
                  disabled={selectedOption !== null} 
                >
                  {data.questions[0][`option_${opt.toLowerCase()}`]}
                </button>
              ))}
            </div>
            {selectedOption && (
               <div className="quiz-feedback">
                 {isCorrect ? "🎉 +25 XP!" : "❌ Try again!"}
                 <button className="primary-btn" onClick={() => setShowQuiz(false)}>Resume</button>
               </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default App;