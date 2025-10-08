# 🧠 Tracker CLI - Productivity & Focus Tracker

A powerful command-line interface for tracking tasks, sprints, and productivity - built with Drizzle ORM and Commander.js.

## 🚀 Features

- **Task Management**: Start, stop, and track tasks with categories
- **Sprint Tracking**: Focus sessions with different intensity levels
- **Progress Monitoring**: View daily/weekly progress and summaries
- **Database Integration**: MySQL database with Drizzle ORM
- **Colorful Output**: Beautiful terminal interface with chalk

## 📋 Prerequisites

Before you start, make sure you have:

- **Node.js** (v16 or higher)
- **pnpm** (recommended) or npm
- **MySQL Database** (local or remote)

## 🔧 Installation & Setup

### 1. Clone and Install Dependencies

```bash
git clone <your-repo-url>
cd tracker-cli
pnpm install
```

### 2. Database Setup

1. **Create MySQL Database**:

```sql
CREATE DATABASE tracker_cli;
```

2. **Configure Environment**:

```bash
# Copy the environment file
cp .env.example .env

# Edit .env with your database credentials
DATABASE_URL=mysql://username:password@localhost:3306/tracker_cli
```

3. **Run Database Migrations**:

```bash
pnpm run db:push
```

## 🛠️ Development Mode

### Running in Development

```bash
# Run directly with tsx (hot reload)
pnpm run dev

# Example usage in development
pnpm run dev start "Fix login bug" --cat "Development"
pnpm run dev sprint 25 --focus high
pnpm run dev progress
pnpm run dev stop
pnpm run dev summary
```

### Database Management

```bash
# Push schema changes to database
pnpm run db:push

# Generate migration files
pnpm run db:generate

# Apply migrations
pnpm run db:migrate

# Open Drizzle Studio (database GUI)
pnpm run db:studio
```

## 🚀 Production Mode

### Building for Production

```bash
# Clean previous builds and compile TypeScript
pnpm run build

# The built files will be in the 'dist' directory
```

### Global Installation (Recommended)

```bash
# Link locally for testing
pnpm run link:local

# Now you can use 'tracker' command globally
tracker start "My new task" --cat "Work"
tracker sprint 30 --focus high
tracker progress
```

### Alternative: Direct Node Execution

```bash
# Run the built version directly
node dist/src/cli.js start "Task name" --cat "Category"
```

## 📝 Usage Examples

### Starting Tasks

```bash
# Start a task with default category
tracker start "Fix authentication bug"

# Start a task with specific category
tracker start "Design homepage" --cat "UI/UX"

# Start a coding task
tracker start "Implement user registration" --cat "Backend"
```

### Sprint Sessions (Pomodoro-style)

```bash
# 25-minute high focus sprint (default)
tracker sprint 25

# Custom duration with focus level
tracker sprint 45 --focus medium
tracker sprint 15 --focus low

# Sprint with remarks
tracker sprint 30 --focus high --remarks "Deep work session"
```

### Tracking Progress

```bash
# View today's progress
tracker progress

# View summary of completed tasks
tracker summary

# Stop current active task
tracker stop
```

### Categories

The CLI automatically creates categories as you use them:

- `General` (default)
- `Development`
- `Design`
- `Meeting`
- `Research`
- Or any custom category you specify

## 🎯 Command Reference

| Command                    | Description                  | Options                       |
| -------------------------- | ---------------------------- | ----------------------------- |
| `tracker start <task>`     | Start a new task             | `--cat <category>`            |
| `tracker sprint <minutes>` | Begin a focus sprint         | `--focus <low\|medium\|high>` |
| `tracker progress`         | Show current day progress    | -                             |
| `tracker stop`             | Stop current active task     | -                             |
| `tracker summary`          | Show completed tasks summary | -                             |

## 📊 Database Schema

The CLI uses these main tables:

- **task_master**: Daily task containers
- **categories**: Task categories with color codes
- **tasks**: Individual tasks with progress tracking
- **task_sprints**: Focus sessions for tasks

## 🔄 Workflow Examples

### Daily Coding Session

```bash
# Morning standup
tracker start "Review yesterday's code" --cat "Review"
tracker stop

# Development work
tracker start "Implement user auth" --cat "Backend"
tracker sprint 25 --focus high
# ... work for 25 minutes
tracker sprint 5 --focus low  # short break
tracker sprint 25 --focus high
tracker stop

# Check progress
tracker progress
```

### Project Management Session

```bash
tracker start "Sprint planning" --cat "Management"
tracker start "Update project docs" --cat "Documentation"
tracker summary
```

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Error**:

   - Check your `.env` file configuration
   - Ensure MySQL service is running
   - Verify database exists

2. **Command Not Found**:

   - Run `pnpm run link:local` to link globally
   - Or use `node dist/src/cli.js` directly

3. **Build Issues**:
   - Run `pnpm run clean` then `pnpm run build`
   - Check TypeScript configuration

### Environment Variables

Required in `.env`:

```bash
DATABASE_URL=mysql://user:password@host:port/database
```

Optional individual connection variables:

```bash
DB_HOST=127.0.0.1
DB_USER=root
DB_PASS=password
DB_NAME=tracker_cli
DB_PORT=3306
```

## 🔧 Development

### Project Structure

```
tracker-cli/
├── src/
│   ├── cli.ts              # Main CLI entry point
│   ├── commands/           # Command implementations
│   │   ├── start.ts
│   │   ├── sprint.ts
│   │   ├── progress.ts
│   │   ├── stop.ts
│   │   └── summary.ts
│   └── db/
│       ├── index.ts        # Database connection
│       └── schema.ts       # Drizzle schema
├── drizzle/               # Migration files
├── dist/                  # Built JavaScript files
└── package.json
```

### Adding New Commands

1. Create new command file in `src/commands/`
2. Import and add to `src/cli.ts`
3. Follow the existing pattern using Commander.js

## 📄 License

ISC License - feel free to use and modify!

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

**Happy Tracking! 🎯**
