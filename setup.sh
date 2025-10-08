#!/bin/bash

# Tracker CLI Setup Script
# This script helps you set up the Tracker CLI for development or production

set -e

echo "🧠 Tracker CLI Setup"
echo "===================="

# Check if pnpm is installed
if ! command -v pnpm &> /dev/null; then
    echo "❌ pnpm is not installed. Please install pnpm first:"
    echo "   npm install -g pnpm"
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
pnpm install

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "⚙️  Creating .env file..."
    cp .env.example .env
    echo "⚠️  Please edit .env file with your database credentials"
    echo "   DATABASE_URL=mysql://username:password@localhost:3306/database_name"
else
    echo "✅ .env file already exists"
fi

# Build the project
echo "🔨 Building project..."
pnpm run build

# Check if user wants to link globally
read -p "🔗 Do you want to link the CLI globally (allows 'tracker' command)? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🔗 Linking CLI globally..."
    pnpm run link:local
    echo "✅ CLI linked! You can now use 'tracker' command anywhere"
else
    echo "💡 You can link later with: pnpm run link:local"
fi

echo ""
echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "1. Configure your database in .env file"
echo "2. Run: pnpm run db:push (to create database tables)"
echo "3. Start tracking: tracker start \"My first task\" --cat \"Work\""
echo ""
echo "Development commands:"
echo "  pnpm run dev <command>     - Run in development mode"
echo "  pnpm run build             - Build for production"
echo "  pnpm run db:studio         - Open database GUI"
echo ""
echo "Happy tracking! 🎯"