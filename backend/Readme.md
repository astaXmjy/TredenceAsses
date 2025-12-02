# Real-Time Pair Programming API

A production-grade FastAPI backend for real-time collaborative coding with AI-powered autocomplete suggestions.

## 🚀 Features

- **Real-time Collaboration**: Multiple users can edit code simultaneously with instant synchronization
- **WebSocket Communication**: Low-latency bidirectional communication for seamless collaboration
- **AI Autocomplete**: Intelligent code suggestions based on context (mocked for demo)
- **PostgreSQL Storage**: Persistent room state and code storage
- **Clean Architecture**: Modular design with clear separation of concerns
- **Type Safety**: Full TypeScript-style typing with Pydantic models
- **Async/Await**: Fully asynchronous for optimal performance
- **Connection Management**: Robust WebSocket connection handling with automatic cleanup

## 📋 Prerequisites

- Python 3.10+
- PostgreSQL database (Neon DB configured)
- pip or pipenv

## 🛠️ Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd backend
```

### 2. Create virtual environment

```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Environment Configuration (Optional)

Create a `.env` file in the root directory:

```env
DATABASE_URL=postgresql://neondb_owner:npg_WnTU5ABOQua9@ep-steep-rice-a8801f2u-pooler.eastus2.azure.neon.tech/neondb?sslmode=require&channel_binding=require
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

## 🚀 Running the Application

### Development Mode

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Production Mode

```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
```

The API will be available at:
- **API**: http://localhost:8000
- **Interactive Docs**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## 📁 Project Structure

```
backend/
├── main.py                          # Application entry point
├── requirements.txt                 # Python dependencies
├── README.md                       # This file
│
├── app/
│   ├── core/
│   │   ├── config.py              # Application configuration
│   │   └── database.py            # Database setup and connection
│   │
│   ├── models/
│   │   ├── room.py                # Room database model
│   │   └── user_session.py        # User session model
│   │
│   ├── schemas/
│   │   └── schemas.py             # Pydantic models for validation
│   │
│   ├── services/
│   │   ├── room_service.py        # Room business logic
│   │   ├── autocomplete_service.py # Autocomplete logic
│   │   └── connection_manager.py   # WebSocket manager
│   │
│   └── api/
│       └── v1/
│           ├── router.py          # Main API router
│           ├── rooms.py           # Room endpoints
│           ├── autocomplete.py    # Autocomplete endpoint
│           └── websocket.py       # WebSocket endpoint
```

## 🔌 API Endpoints

### REST Endpoints

#### Create Room
```http
POST /api/v1/rooms
Content-Type: application/json

{
  "language": "python"
}

Response: {
  "id": "ABC12345",
  "code_content": "# Start coding here...\n",
  "language": "python",
  "created_at": "2024-01-01T00:00:00",
  "updated_at": "2024-01-01T00:00:00",
  "active_users": 0
}
```

#### Get Room Details
```http
GET /api/v1/rooms/{room_id}

Response: {
  "id": "ABC12345",
  "code_content": "print('Hello')",
  "language": "python",
  "active_users": 2
}
```

#### Get Autocomplete Suggestions
```http
POST /api/v1/autocomplete
Content-Type: application/json

{
  "code": "def hello",
  "cursor_position": 9,
  "language": "python"
}

Response: {
  "suggestions": [
    {
      "text": "():\n    pass",
      "description": "Function definition",
      "confidence": 0.9
    }
  ],
  "processing_time_ms": 12.34
}
```

### WebSocket Endpoint

```
ws://localhost:8000/ws/{room_id}
```

#### Message Types

**Code Update**
```json
{
  "type": "code_update",
  "data": {
    "code": "print('Hello, World!')",
    "cursor_position": 23
  }
}
```

**Cursor Position**
```json
{
  "type": "cursor_position",
  "data": {
    "position": 42
  }
}
```

**Heartbeat**
```json
{
  "type": "ping"
}
```

## 🧪 Testing

### Manual Testing with cURL

**Create a room:**
```bash
curl -X POST http://localhost:8000/api/v1/rooms \
  -H "Content-Type: application/json" \
  -d '{"language": "python"}'
```

**Get autocomplete:**
```bash
curl -X POST http://localhost:8000/api/v1/autocomplete \
  -H "Content-Type: application/json" \
  -d '{
    "code": "def hello",
    "cursor_position": 9,
    "language": "python"
  }'
```

### WebSocket Testing

Use a WebSocket client like `websocat` or Postman:

```bash
websocat ws://localhost:8000/ws/ABC12345
```

Then send:
```json
{"type": "code_update", "data": {"code": "print('test')", "cursor_position": 13}}
```

## 🏗️ Architecture & Design Choices

### 1. **Layered Architecture**
- **API Layer**: Handles HTTP/WebSocket requests
- **Service Layer**: Contains business logic
- **Data Layer**: Database models and operations

### 2. **Async/Await Pattern**
- Fully asynchronous for optimal performance
- Non-blocking I/O operations
- Efficient handling of concurrent connections

### 3. **Connection Manager**
- Centralized WebSocket connection management
- Automatic cleanup on disconnect
- Room-based message broadcasting
- Thread-safe operations with asyncio locks

### 4. **Database Design**
- **Rooms Table**: Stores room state and code
- **User Sessions Table**: Tracks active connections
- Automatic cleanup of inactive rooms
- PostgreSQL for reliability and ACID compliance

### 5. **Type Safety**
- Pydantic models for request/response validation
- SQLAlchemy models for database schema
- Type hints throughout the codebase

### 6. **Error Handling**
- Comprehensive try-catch blocks
- Graceful WebSocket disconnection handling
- Proper HTTP status codes
- Detailed logging

## 🔄 Real-Time Synchronization Strategy

The application uses a **last-write-wins** approach:

1. User types in editor → triggers debounced update (600ms)
2. Frontend sends code via WebSocket
3. Backend updates database
4. Backend broadcasts to all connected users (except sender)
5. Other users receive update and update their editor

### Conflict Resolution
- Simple last-write-wins (suitable for 2 users)
- Database stores single source of truth
- All updates go through PostgreSQL for consistency

## 🎯 Future Improvements

### With More Time, I Would Add:

1. **Operational Transformation (OT) or CRDT**
   - Better conflict resolution for multiple simultaneous edits
   - Character-level synchronization instead of full document
   - Libraries: ShareDB, Yjs, or Automerge

2. **Real AI Autocomplete**
   - Integration with OpenAI Codex or GitHub Copilot
   - Context-aware suggestions
   - Multi-line completions

3. **Authentication & Authorization**
   - User accounts and JWT tokens
   - Room ownership and permissions
   - Private vs public rooms

4. **Advanced Features**
   - Code execution sandbox
   - Syntax highlighting on backend
   - Multiple file support
   - Git integration
   - Code review and comments

5. **Performance Optimizations**
   - Redis for session storage and caching
   - Message queue for background tasks
   - CDN for static assets
   - Database connection pooling tuning

6. **Monitoring & Observability**
   - Prometheus metrics
   - Grafana dashboards
   - Distributed tracing (OpenTelemetry)
   - Error tracking (Sentry)

7. **Testing**
   - Unit tests for all services
   - Integration tests for API endpoints
   - WebSocket testing framework
   - Load testing with Locust

8. **DevOps**
   - Docker containerization
   - Kubernetes deployment
   - CI/CD pipeline
   - Automated database migrations

## ⚠️ Known Limitations

1. **Synchronization**: Uses simple last-write-wins, not suitable for complex multi-user scenarios
2. **Scalability**: In-memory connection manager won't scale horizontally (needs Redis)
3. **Security**: No authentication, anyone can join any room
4. **Persistence**: Rooms persist forever (needs cleanup job)
5. **Autocomplete**: Mocked suggestions, not real AI
6. **File Size**: No limits on code content size
7. **Rate Limiting**: No protection against spam or abuse

## 🔒 Security Considerations

- Database credentials should be in environment variables (production)
- Add rate limiting for API endpoints
- Implement WebSocket connection limits per IP
- Add CSRF protection for state-changing operations
- Validate and sanitize all user inputs
- Use HTTPS/WSS in production

## 📊 Database Schema

### Rooms Table
```sql
CREATE TABLE rooms (
    id VARCHAR(8) PRIMARY KEY,
    code_content TEXT NOT NULL DEFAULT '',
    language VARCHAR(50) NOT NULL DEFAULT 'python',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_activity TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    active_users INTEGER DEFAULT 0
);
```

### User Sessions Table
```sql
CREATE TABLE user_sessions (
    id VARCHAR(36) PRIMARY KEY,
    room_id VARCHAR(8) REFERENCES rooms(id) ON DELETE CASCADE,
    user_name VARCHAR(100),
    connected_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_seen TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## 🤝 Contributing

This is a prototype project for demonstration purposes. In a production environment:
- Add comprehensive tests
- Set up pre-commit hooks
- Use conventional commits
- Add code review process

## 📝 License

This is a demonstration project created for technical assessment purposes.

## 👨‍💻 Development Notes

### Code Quality
- Follows PEP 8 style guide
- Comprehensive docstrings
- Type hints throughout
- Structured logging
- Error handling at all layers

### Performance Considerations
- Async database operations
- Connection pooling configured
- Efficient WebSocket broadcasting
- Minimal database queries

### Maintainability
- Clear separation of concerns
- Modular design
- Configuration management
- Comprehensive logging

---

**Built with ❤️ using FastAPI, PostgreSQL, and WebSockets**