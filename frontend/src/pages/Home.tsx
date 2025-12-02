/**
 * Home Page - Landing page with room creation
 */
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/store';
import { createRoom } from '@/store/slices/roomSlice';
import './Home.css';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.room);
  const [roomIdInput, setRoomIdInput] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('python');

  const handleCreateRoom = async () => {
    try {
      const result = await dispatch(createRoom({ language: selectedLanguage })).unwrap();
      navigate(`/room/${result.id}`);
    } catch (err) {
      console.error('Failed to create room:', err);
    }
  };

  const handleJoinRoom = () => {
    if (roomIdInput.trim()) {
      navigate(`/room/${roomIdInput.trim()}`);
    }
  };

  return (
    <div className="home-container">
      <div className="home-content">
        <header className="home-header">
          <h1 className="home-title">⚡ Real-Time Code Editor</h1>
          <p className="home-subtitle">
            Collaborate on code in real-time with AI-powered autocomplete
          </p>
        </header>

        <div className="actions-container">
          {/* Create Room */}
          <section className="action-card">
            <h2 className="card-title">Create New Room</h2>
            <p className="card-description">
              Start a new collaborative coding session
            </p>

            <div className="form-group">
              <label htmlFor="language">Programming Language</label>
              <select
                id="language"
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="language-select"
              >
                <option value="python">Python</option>
                <option value="javascript">JavaScript</option>
                <option value="typescript">TypeScript</option>
                <option value="java">Java</option>
                <option value="cpp">C++</option>
                <option value="go">Go</option>
                <option value="rust">Rust</option>
              </select>
            </div>

            <button
              onClick={handleCreateRoom}
              disabled={isLoading}
              className="primary-button"
            >
              {isLoading ? 'Creating...' : 'Create Room'}
            </button>
          </section>

          {/* Join Room */}
          <section className="action-card">
            <h2 className="card-title">Join Existing Room</h2>
            <p className="card-description">
              Enter a room ID to join an ongoing session
            </p>

            <div className="form-group">
              <label htmlFor="roomId">Room ID</label>
              <input
                id="roomId"
                type="text"
                value={roomIdInput}
                onChange={(e) => setRoomIdInput(e.target.value.toUpperCase())}
                placeholder="Enter room ID (e.g., ABC12345)"
                className="room-input"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') handleJoinRoom();
                }}
              />
            </div>

            <button
              onClick={handleJoinRoom}
              disabled={!roomIdInput.trim()}
              className="secondary-button"
            >
              Join Room
            </button>
          </section>
        </div>

        {error && (
          <div className="error-message">
            <span className="error-icon">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* Features */}
        <section className="features">
          <h2 className="features-title">Features</h2>
          <div className="features-grid">
            <div className="feature-item">
              <span className="feature-icon">🤝</span>
              <h3>Real-Time Collaboration</h3>
              <p>Edit code simultaneously with your team members</p>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🤖</span>
              <h3>AI Autocomplete</h3>
              <p>Get intelligent code suggestions as you type</p>
            </div>
            <div className="feature-item">
              <span className="feature-icon">⚡</span>
              <h3>Instant Sync</h3>
              <p>See changes from other users in real-time</p>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🎨</span>
              <h3>Syntax Highlighting</h3>
              <p>Support for multiple programming languages</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};