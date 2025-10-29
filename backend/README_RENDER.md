
# Deploy to Render
1. Tạo new Web Service trên Render (Node). Upload ZIP hoặc kết nối GitHub repo.
2. Tạo PostgreSQL managed database (Render), copy DATABASE_URL vào Environment của Web Service.
3. Set environment variables: JWT_SECRET=THIENHK, ADMIN_KEY=AIQUIZ-2025
4. Build command:
   cd backend && npm install && npx prisma generate && npx prisma migrate deploy
5. Start command:
   cd backend && npm start
