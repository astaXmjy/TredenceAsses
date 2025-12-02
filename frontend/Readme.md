# Real-Time Code Editor - Frontend

A production-grade React + TypeScript frontend for real-time collaborative coding with AI-powered autocomplete.

## 🚀 Features

- **Real-Time Collaboration**: See code changes from other users instantly
- **Monaco Editor**: Professional code editor (same as VS Code)
- **WebSocket Communication**: Low-latency bidirectional updates
- **Redux Toolkit State Management**: Predictable state container
- **TypeScript**: Full type safety throughout the application
- **AI Autocomplete**: Intelligent code suggestions (600ms debounce)
- **Responsive Design**: Works on desktop and tablet
- **Multiple Languages**: Support for Python, JavaScript, TypeScript, and more

## 📋 Prerequisites

- Node.js 18+ and npm/yarn
- Backend API running on `http://localhost:8000`

## 🛠️ Installation

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Create a `.env` file in the root directory:

```env
VITE_API_URL=http://localhost:8000/api/v1
VITE_WS_URL=ws://localhost:8000
```

### 3. Start development server

```bash
npm run dev
```

The app will be available at http://localhost:3000

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/          # React components
│   │   ├── CodeEditor.tsx   # Monaco editor wrapper
│   │   ├── Header.tsx       # Top navigation bar
│   │   ├── Sidebar.tsx      # Suggestions & users panel
│   │   └── *.css           # Component styles
│   │
│   ├── pages/              # Page components
│   │   ├── Home.tsx        # Landing page
│   │   ├── Room.tsx        # Collaborative editor page
│   │   └── *.css          # Page styles
│   │
│   ├── store/             # Redux store
│   │   ├── index.ts       # Store configuration
│   │   └── slices/        # Redux slices
│   │       ├── roomSlice.ts
│   │       └── editorSlice.ts
│   │
│   ├── services/          # API & WebSocket services
│   │   ├── api.service.ts
│   │   └── websocket.service.ts
│   │
│   ├── hooks/             # Custom React hooks
│   │   └── useWebSocket.ts
│   │
│   ├── types/             # TypeScript type definitions
│   │   └── index.ts
│   │
│   ├── App.tsx            # Main app component
│   ├── main.tsx           # Entry point
│   └── index.css          # Global styles
│
├── public/                # Static assets
├── index.html            # HTML template
├── package.json          # Dependencies
├── tsconfig.json         # TypeScript config
├── vite.config.ts        # Vite config
└── README.md            # This file
```

## 🎯 Key Technologies

### Core
- **React 18**: UI library with hooks
- **TypeScript**: Type-safe JavaScript
- **Vite**: Fast build tool and dev server

### State Management
- **Redux Toolkit**: Modern Redux with less boilerplate
- **React Redux**: Official React bindings for Redux

### Editor
- **Monaco Editor**: VS Code's editor
- **@monaco-editor/react**: React wrapper for Monaco

### Networking
- **Axios**: HTTP client for REST API
- **WebSocket API**: Native WebSocket for real-time communication

### Routing
- **React Router v6**: Declarative routing

## 🔌 API Integration

### REST Endpoints

The frontend communicates with the backend via REST API:

```typescript
// Create a new room
POST /api/v1/rooms
{
  "language": "python"
}

// Get room details
GET /api/v1/rooms/{roomId}

// Get autocomplete suggestions
POST /api/v1/autocomplete
{
  "code": "def hello",
  "cursor_position": 9,
  "language": "python"
}
```

### WebSocket Connection

```typescript
// Connect to room
ws://localhost:8000/ws/{roomId}

// Send code update
{
  "type": "code_update",
  "data": {
    "code": "print('Hello')",
    "cursor_position": 15
  }
}

// Receive updates
{
  "type": "code_update",
  "user_id": "abc-123",
  "data": {
    "code": "print('World')"
  }
}
```

## 🏗️ Architecture

### Component Hierarchy

```
App
├── Home (Landing Page)
│   ├── Create Room Form
│   └── Join Room Form
│
└── Room (Editor Page)
    ├── Header
    │   ├── Room ID Display
    │   ├── Connection Status
    │   └── Active Users Count
    │
    ├── CodeEditor (Monaco)
    │   ├── Code Editing
    │   ├── Syntax Highlighting
    │   └── Autocomplete Trigger
    │
    └── Sidebar
        ├── Active Users List
        ├── AI Suggestions Panel
        └── Tips Section
```

### State Management Flow

```
User Action
    ↓
Component dispatches Redux action
    ↓
Redux Thunk (async) or Reducer (sync)
    ↓
State updated in Redux store
    ↓
React components re-render
    ↓
WebSocket sends update to server
    ↓
Server broadcasts to other users
    ↓
Other clients receive update via WebSocket
    ↓
Redux state updated
    ↓
UI updates automatically
```

### WebSocket Message Flow

```typescript
1. User types in editor
   ↓
2. onChange handler fires
   ↓
3. Debounce 300ms
   ↓
4. sendCodeUpdate() called
   ↓
5. WebSocket sends message to server
   ↓
6. Server updates database
   ↓
7. Server broadcasts to other users
   ↓
8. Other users receive message
   ↓
9. Redux state updated
   ↓
10. Monaco editor value updated
```

## 🎨 Features in Detail

### Real-Time Collaboration
- Automatic WebSocket reconnection
- Heartbeat ping/pong (30s interval)
- Debounced code updates (300ms)
- Optimistic UI updates

### AI Autocomplete
- 600ms debounce after typing stops
- Context-aware suggestions
- Confidence scoring
- Multiple suggestion display

### Code Editor
- Monaco Editor (VS Code engine)
- Syntax highlighting for 20+ languages
- IntelliSense and code completion
- Minimap and line numbers
- Customizable theme (dark/light)

### Connection Management
- Automatic reconnection (max 5 attempts)
- Exponential backoff
- Connection status indicator
- Graceful disconnection handling

## 🧪 Testing

### Manual Testing Steps

1. **Create Room**
   - Go to home page
   - Select language
   - Click "Create Room"
   - Verify redirect to room page

2. **Join Room**
   - Open home page in another browser/tab
   - Enter room ID
   - Click "Join Room"
   - Verify both users see same code

3. **Real-Time Sync**
   - Type in one browser
   - Verify code appears in other browser
   - Check active users count updates

4. **Autocomplete**
   - Type code (e.g., "def hello")
   - Wait 600ms
   - Verify suggestions appear in sidebar

5. **Connection Recovery**
   - Disconnect network
   - Verify "Reconnecting..." status
   - Reconnect network
   - Verify automatic reconnection

## 🚀 Build & Deployment

### Development Build

```bash
npm run dev
```

### Production Build

```bash
npm run build
```

This creates an optimized build in the `dist/` folder.

### Preview Production Build

```bash
npm run preview
```

### Deploy to Vercel/Netlify

```bash
# Build command
npm run build

# Output directory
dist

# Environment variables
VITE_API_URL=https://your-api.com/api/v1
VITE_WS_URL=wss://your-api.com
```

## ⚙️ Configuration

### Vite Configuration

The `vite.config.ts` includes:
- React plugin
- Path aliases (@/ → src/)
- Proxy for API and WebSocket (development only)

### TypeScript Configuration

The `tsconfig.json` includes:
- Strict mode enabled
- Path mapping for imports
- React JSX support
- ES2020 target

## 🎯 Future Enhancements

### With More Time

1. **Enhanced Collaboration**
   - User cursors visualization
   - User selection highlights
   - Real-time chat
   - Video/audio call integration

2. **Editor Features**
   - Multiple file support
   - File tree navigation
   - Code folding
   - Find and replace
   - Git integration

3. **AI Improvements**
   - Real AI model integration (OpenAI Codex)
   - Multi-line completions
   - Code explanations
   - Bug detection

4. **User Experience**
   - User authentication
   - Room persistence
   - Code history/undo
   - Export code functionality
   - Customizable themes

5. **Performance**
   - Code splitting
   - Lazy loading
   - Virtual scrolling for large files
   - Service worker for offline support

6. **Testing**
   - Unit tests (Jest + React Testing Library)
   - Integration tests
   - E2E tests (Playwright/Cypress)
   - Performance tests

## 🐛 Known Issues & Limitations

1. **No Authentication**: Anyone with room ID can join
2. **No Persistence**: Refresh loses local state
3. **Simple Conflict Resolution**: Last-write-wins only
4. **No File Upload**: Only in-editor coding
5. **Limited Error Recovery**: Some edge cases not handled
6. **No Mobile Support**: Optimized for desktop only
7. **No Code Execution**: Cannot run the code

## 🔒 Security Considerations

- Sanitize user inputs
- Validate room IDs
- Add rate limiting on client side
- Use WSS (WebSocket Secure) in production
- Implement CORS properly
- Add authentication tokens
- Sanitize displayed code (XSS prevention)

## 💡 Tips for Development

### Debugging WebSocket

```typescript
// Add to websocket.service.ts
ws.addEventListener('message', (event) => {
  console.log('WS Message:', JSON.parse(event.data));
});
```

### Redux DevTools

Install Redux DevTools Extension for Chrome/Firefox to inspect state changes.

### Monaco Editor Debug

```typescript
// Log editor value
console.log(editorRef.current?.getValue());

// Get cursor position
console.log(editorRef.current?.getPosition());
```

## 📊 Performance Optimization

- **Code Splitting**: Routes are lazy loaded
- **Debouncing**: Code updates debounced (300ms)
- **WebSocket Throttling**: Cursor updates throttled
- **Memoization**: Components use React.memo where appropriate
- **Virtual Scrolling**: Monaco handles large files efficiently

## 🤝 Contributing

This is a prototype for demonstration. In production:
- Add comprehensive tests
- Use conventional commits
- Set up CI/CD pipeline
- Add code review process
- Document all public APIs

## 📝 License

This is a demonstration project created for technical assessment.

---

**Built with ❤️ using React, TypeScript, Redux Toolkit, and Monaco Editor**