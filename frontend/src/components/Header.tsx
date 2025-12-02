/**
 * Header Component
 */
import React from 'react';
import { useAppSelector } from '@/store';
import { ConnectionStatus } from '@/types';
import './Header.css';

interface HeaderProps {
  roomId: string | null;
}

export const Header: React.FC<HeaderProps> = ({ roomId }) => {
  const { connectionStatus, currentRoom } = useAppSelector((state) => state.room);
  const activeUsers = currentRoom?.active_users || 0;

  const getStatusColor = () => {
    switch (connectionStatus) {
      case ConnectionStatus.CONNECTED:
        return '#4ade80';
      case ConnectionStatus.CONNECTING:
      case ConnectionStatus.RECONNECTING:
        return '#fbbf24';
      case ConnectionStatus.ERROR:
      case ConnectionStatus.DISCONNECTED:
        return '#f87171';
      default:
        return '#9ca3af';
    }
  };

  const getStatusText = () => {
    switch (connectionStatus) {
      case ConnectionStatus.CONNECTED:
        return 'Connected';
      case ConnectionStatus.CONNECTING:
        return 'Connecting...';
      case ConnectionStatus.RECONNECTING:
        return 'Reconnecting...';
      case ConnectionStatus.ERROR:
        return 'Error';
      case ConnectionStatus.DISCONNECTED:
        return 'Disconnected';
      default:
        return 'Unknown';
    }
  };

  const copyRoomLink = () => {
    if (roomId) {
      const url = `${window.location.origin}/room/${roomId}`;
      navigator.clipboard.writeText(url);
      alert('Room link copied to clipboard!');
    }
  };

  return (
    <header className="header">
      <div className="header-left">
        <h1 className="header-title">⚡ Real-Time Code Editor</h1>
        {roomId && (
          <div className="room-info">
            <span className="room-id">Room: {roomId}</span>
            <button className="copy-button" onClick={copyRoomLink} title="Copy room link">
              📋
            </button>
          </div>
        )}
      </div>

      <div className="header-right">
        <div className="status-indicator">
          <span
            className="status-dot"
            style={{ backgroundColor: getStatusColor() }}
          />
          <span className="status-text">{getStatusText()}</span>
        </div>

        {connectionStatus === ConnectionStatus.CONNECTED && (
          <div className="active-users">
            <span className="users-icon">👥</span>
            <span className="users-count">{activeUsers}</span>
          </div>
        )}
      </div>
    </header>
  );
};