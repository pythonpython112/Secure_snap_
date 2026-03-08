# SecureSnap: Enterprise-Grade Secure Stock Photo Marketplace

## Tech Stack
- **Frontend**: React, Vite, Tailwind CSS, Framer Motion, Lucide Icons, Axios.
- **Backend**: Django, Django REST Framework, Django Channels (WebSockets).
- **Security**: JWT Authentication, AES-256 (Planned), Security Event Logging.

## Setup Instructions

### Backend
1. Navigate to `backend/`
2. Activate virtual environment:
   ```powershell
   .\venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run migrations:
   ```bash
   python manage.py migrate
   ```
5. Seed data:
   ```bash
   python seed.py
   ```
6. Start server:
   ```bash
   python manage.py runserver
   ```

### Frontend
1. Navigate to `frontend/`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start dev server:
   ```bash
   npm run dev
   ```

## Key Features
- **Real-time Security Monitoring**: Admin dashboard with live event feed.
- **Enterprise UI/UX**: Professional glassmorphism design with dark/light mode.
- **Secure Distribution**: End-to-end encrypted asset delivery (v1 Architecture).
- **Audit Trails**: GDPR/ISO-compliant security logs.
