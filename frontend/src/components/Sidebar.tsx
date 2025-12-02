/**
 * Sidebar Component with autocomplete suggestions
 */
import React from 'react';
import { useAppSelector, useAppDispatch } from '@/store';
import { clearSuggestions } from '@/store/slices/editorSlice';
import './Sidebar.css';

export const Sidebar: React.FC = () => {
  const dispatch = useAppDispatch();
  const { suggestions, showSuggestions, isFetchingSuggestions } = useAppSelector(
    (state) => state.editor
  );
  const { users } = useAppSelector((state) => state.room);

  return (
    <aside className="sidebar">
      {/* Active Users */}
      <section className="sidebar-section">
        <h3 className="sidebar-title">Active Users ({users.length})</h3>
        <div className="users-list">
          {users.length === 0 ? (
            <p className="empty-state">No other users connected</p>
          ) : (
            users.map((user) => (
              <div key={user.id} className="user-item">
                <span
                  className="user-color"
                  style={{ backgroundColor: user.color }}
                />
                <span className="user-name">{user.name || user.id.slice(0, 8)}</span>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Autocomplete Suggestions */}
      <section className="sidebar-section">
        <div className="sidebar-header">
          <h3 className="sidebar-title">AI Suggestions</h3>
          {showSuggestions && (
            <button
              className="clear-button"
              onClick={() => dispatch(clearSuggestions())}
            >
              Clear
            </button>
          )}
        </div>

        {isFetchingSuggestions ? (
          <div className="loading-state">
            <div className="spinner" />
            <p>Generating suggestions...</p>
          </div>
        ) : showSuggestions && suggestions.length > 0 ? (
          <div className="suggestions-list">
            {suggestions.map((suggestion, index) => (
              <div key={index} className="suggestion-item">
                <div className="suggestion-header">
                  <span className="suggestion-confidence">
                    {Math.round(suggestion.confidence * 100)}% match
                  </span>
                </div>
                <code className="suggestion-code">{suggestion.text}</code>
                <p className="suggestion-description">{suggestion.description}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-state">
            {showSuggestions
              ? 'No suggestions available'
              : 'Start typing to see AI suggestions'}
          </p>
        )}
      </section>

      {/* Info Section */}
      <section className="sidebar-section info-section">
        <h3 className="sidebar-title">💡 Tips</h3>
        <ul className="tips-list">
          <li>Suggestions appear after 600ms of inactivity</li>
          <li>Code syncs automatically with other users</li>
          <li>Share the room link to invite collaborators</li>
        </ul>
      </section>
    </aside>
  );
};