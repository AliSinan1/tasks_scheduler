# Task Scheduler

An intelligent task scheduling application powered by OpenAI. Simply list your tasks for today, and the app will arrange them in a meaningful, optimized schedule.

## Features

- ✨ Add tasks with priority, description, and estimated duration
- 🤖 AI-powered intelligent scheduling using OpenAI
- 📱 Responsive design that works on all screen sizes
- 🎨 Modern, beautiful UI with dark mode support
- 💾 Persistent storage with Prisma and SQLite

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Prisma** - Database ORM
- **Tailwind CSS** - Utility-first CSS framework
- **OpenAI API** - Intelligent task scheduling

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   Create a `.env` file:
   ```env
   DATABASE_URL="file:./dev.db"
   OPENAI_API_KEY="your-api-key-here"
   ```

3. **Set up the database:**
   ```bash
   npm run db:generate
   npm run db:push
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

5. **Open [http://localhost:3000](http://localhost:3000)**

## Getting Your OpenAI API Key

1. Visit [OpenAI Platform](https://platform.openai.com/)
2. Sign up or log in
3. Go to [API Keys](https://platform.openai.com/api-keys)
4. Create a new secret key
5. Add it to your `.env` file

## Project Structure

```
├── app/
│   ├── api/          # API routes
│   ├── page.tsx      # Main page
│   └── layout.tsx    # Root layout
├── components/       # React components
├── lib/             # Utilities and services
│   ├── prisma.ts    # Prisma client
│   └── openai.ts    # OpenAI integration
└── prisma/
    └── schema.prisma # Database schema
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run db:generate` - Generate Prisma Client
- `npm run db:push` - Push schema to database
- `npm run db:studio` - Open Prisma Studio

## Learn More

For detailed integration instructions, see [INTEGRATION.md](./INTEGRATION.md)
