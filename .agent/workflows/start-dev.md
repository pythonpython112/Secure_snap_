---
description: How to start SecureSnap development environment
---

1. Start the Backend
// turbo
```powershell
cd backend; .\venv\Scripts\python manage.py runserver
```

2. Start the Frontend
// turbo
```powershell
cd frontend; npm install; npm run dev
```

3. Access the Platform
- Frontend: [http://localhost:5173](http://localhost:5173)
- API Docs: [http://localhost:8000/api/docs/](http://localhost:8000/api/docs/)
- Admin Panel: [http://localhost:8000/admin/](http://localhost:8000/admin/) (admin/admin123)
