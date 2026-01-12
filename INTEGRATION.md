# Integration Instructions

This document provides step-by-step instructions for setting up and integrating all required services for the Task Scheduler application.

## Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- OpenAI API account with API key
- (Optional) A database provider if not using SQLite

## Step 1: Install Dependencies

```bash
npm install
```

This will install all required packages including Next.js, Prisma, Tailwind CSS, OpenAI SDK, and other dependencies.

## Step 2: Set Up Environment Variables

Create a `.env` file in the root directory of the project:

```env
# Database
DATABASE_URL="file:./dev.db"

# OpenAI API
OPENAI_API_KEY="your-openai-api-key-here"
# Optional: Specify OpenAI model (default: gpt-3.5-turbo)
# OPENAI_MODEL="gpt-4-turbo"
```

### Getting Your OpenAI API Key

1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Sign up or log in to your account
3. Navigate to API Keys section: https://platform.openai.com/api-keys
4. Click "Create new secret key"
5. Copy the key and paste it into your `.env` file as `OPENAI_API_KEY`

**Important:** Never commit your `.env` file to version control. It's already included in `.gitignore`.

## Step 3: Set Up Database

The application uses Prisma with SQLite by default (for development). To set up the database:

```bash
# Generate Prisma Client
npm run db:generate

# Push the schema to the database (creates tables)
npm run db:push
```

This will:
- Generate the Prisma Client based on your schema
- Create the database file (`dev.db`) if it doesn't exist
- Create all necessary tables (Task and ScheduledTask)

### Using a Different Database

If you want to use PostgreSQL, MySQL, or another database:

1. Update `prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "postgresql"  // or "mysql", "sqlserver", etc.
     url      = env("DATABASE_URL")
   }
   ```

2. Update your `.env` file with the appropriate connection string:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/tasks_scheduler"
   ```

3. Run migrations:
   ```bash
   npx prisma migrate dev --name init
   ```

## Step 4: Run the Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Step 5: Verify Integration

1. **OpenAI Integration:**
   - Add a few tasks using the "Add Task" button
   - Select tasks and click "Schedule Selected Tasks"
   - The app should use OpenAI to intelligently schedule your tasks
   - If you see an error, verify your `OPENAI_API_KEY` is correct

2. **Database Integration:**
   - Add, edit, and delete tasks
   - Schedule tasks
   - Refresh the page - your data should persist
   - You can also use Prisma Studio to view your data:
     ```bash
     npm run db:studio
     ```

## Troubleshooting

### OpenAI API Errors

- **"OPENAI_API_KEY is not set"**: Make sure your `.env` file exists and contains the `OPENAI_API_KEY` variable
- **"Failed to schedule tasks with AI"**: 
  - Check that your API key is valid
  - Ensure you have credits in your OpenAI account
  - Check the browser console and server logs for detailed error messages
- **"The model does not exist or you do not have access to it"**: 
  - The default model is `gpt-3.5-turbo` which should be accessible to most users
  - If you want to use a different model (e.g., `gpt-4-turbo`), add `OPENAI_MODEL="gpt-4-turbo"` to your `.env` file
  - Make sure you have access to the model you're trying to use in your OpenAI account
- **"You exceeded your current quota"** or **"insufficient_quota"**: 
  - Your OpenAI account has run out of credits
  - Add credits to your account at https://platform.openai.com/account/billing
  - Set up a payment method if you haven't already
  - Free tier accounts have limited credits that may expire

### Database Errors

- **"Can't reach database server"**: 
  - For SQLite: Ensure the `prisma` directory exists and you've run `npm run db:push`
  - For other databases: Verify your connection string and that the database server is running

- **"Table does not exist"**: Run `npm run db:push` to create the tables

### Build Errors

- **TypeScript errors**: Run `npm run db:generate` to ensure Prisma Client types are up to date
- **Module not found**: Delete `node_modules` and `.next` folders, then run `npm install` again

## Production Deployment

### Environment Variables

Make sure to set environment variables in your hosting platform:

- **Vercel**: Add in Project Settings → Environment Variables
- **Netlify**: Add in Site Settings → Environment Variables
- **Other platforms**: Follow their documentation for setting environment variables

### Database

For production, use a managed database service:
- **Vercel**: Use Vercel Postgres or external database
- **Railway**: Use Railway Postgres
- **Render**: Use Render Postgres

Update your `DATABASE_URL` in production environment variables.

### Build Command

```bash
npm run build
npm start
```

## Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [OpenAI API Documentation](https://platform.openai.com/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
