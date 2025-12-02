/**
 * Room Page - Main collaborative coding interface
 */
import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/store';
import { fetchRoom, clearRoom } from '@/store/slices/roomSlice';
import { useWebSocket } from '@/hooks/useWebSocket';
import { Header } from '@/components/Header';
import { CodeEditor } from '@/components/CodeEditor';
import { Sidebar } from '@/components/Sidebar';
import './Room.css';

export const Room: React.FC = () => {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { currentRoom, error, isLoading } = useAppSelector((state) => state.room);
  const { sendCodeUpdate, sendCursorPosition } = useWebSocket(roomId || null);

  // Fetch room data on mount
  useEffect(() => {
    if (!roomId) {
      navigate('/');
      return;
    }

    dispatch(fetchRoom(roomId));

    return () => {
      dispatch(clearRoom());
    };
  }, [roomId, dispatch, navigate]);

  // Handle code changes
  const handleCodeChange = (code: string, cursorPosition?: number) => {
    sendCodeUpdate(code, cursorPosition);
  };

  // Handle cursor position changes
  const handleCursorChange = (position: number) => {
    sendCursorPosition(position);
  };

  // Error state
  if (error && !currentRoom) {
    return (
      <div className="error-container">
        <div className="error-card">
          <h1>⚠️ Error</h1>
          <p>{error}</p>
          <button onClick={() => navigate('/')} className="back-button">
            Go Back Home
          </button>
        </div>
      </div>
    );
  }

  // Loading state
  if (isLoading && !currentRoom) {
    return (
      <div className="loading-container">
        <div className="spinner-large" />
        <p>Loading room...</p>
      </div>
    );
  }

  return (
    <div className="room-container">
      <Header roomId={roomId || null} />
      
      <div className="room-content">
        <div className="editor-wrapper">
          <CodeEditor
            onCodeChange={handleCodeChange}
            onCursorChange={handleCursorChange}
          />
        </div>
        
        <Sidebar />
      </div>
    </div>
  );
};