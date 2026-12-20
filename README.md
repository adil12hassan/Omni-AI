# Omni AI

Omni AI is a conversational chat app with a React client and FastAPI backend. It streams responses from Google Gemini and stores conversations in Supabase.

## Features

- Stream AI responses in real time.
- Automatically generate conversation titles.
- Search conversation titles and messages.
- View, rename, and delete conversations.
- Render formatted messages and code.

## Requirements

- Node.js and npm
- Python 3.10+
- A Google Gemini API key
- A Supabase project with `conversations` and `messages` tables

The backend expects conversation rows to include `id`, `title`, and `created_at`; message rows need `id`, `conversation_id`, `role`, `content`, and `created_at`.

## Run locally

### Backend

From the repository root, in PowerShell:

```powershell
cd server
py -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Set the following values in `server/.env`:

```dotenv
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_gemini_model_name
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SECRET_KEY=your_supabase_secret_key
```

Start the API from the `server` directory:

```powershell
python -m uvicorn app.main:app --reload
```

The API is available at `http://127.0.0.1:8000`; interactive API documentation is at `/docs`.

### Client

In another terminal:

```powershell
cd client
npm install
Copy-Item .env.example .env
npm run dev
```

The client uses `VITE_API_BASE_URL` from `client/.env`; its default is `http://127.0.0.1:8000`.

## API routes

- `POST /api/chat/stream` - stream a response using server-sent events.
- `GET /api/chat/conversations` - list conversations.
- `GET /api/chat/conversations/search?q=...` - search conversation titles and messages.
- `GET /api/chat/conversations/{conversation_id}` - get a conversation and its messages.
- `PATCH /api/chat/conversations/{conversation_id}` - rename a conversation.
- `DELETE /api/chat/conversations/{conversation_id}` - delete a conversation.
- `GET /api/health` and `GET /api/health/database` - check API and database health.

## Project files

- `client/` - React, TypeScript, and Vite frontend.
- `server/` - FastAPI backend and Gemini/Supabase integrations.
- [CHANGELOG.md](CHANGELOG.md) - release history.
- [Code of Conduct](<Code of Conduct.md>) - community expectations.
- [SECURITY.md](SECURITY.md) - vulnerability reporting guidance.
- [LICENSE](LICENSE) - MIT License.

## Contributors

Thanks to everyone who has contributed to Omni-AI.

<a href="https://github.com/adil12hassan/Omni-AI/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=adil12hassan/Omni-AI&max=100&columns=12" alt="Omni-AI contributors" />
</a>
