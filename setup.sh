#!/bin/bash

# Pharmacy Management System Setup Script
# This script sets up the project on a new machine by installing dependencies and starting the server.

echo "Setting up Pharmacy Management System..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "Error: Node.js is not installed. Please install Node.js from https://nodejs.org/"
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "Error: npm is not installed. Please install npm along with Node.js."
    exit 1
fi

echo "Node.js and npm are installed. Proceeding with setup..."

# Install dependencies
echo "Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "Error: Failed to install dependencies."
    exit 1
fi

echo "Dependencies installed successfully."

# Start the server
echo "Starting the server..."
node backend/server.js &

# Wait a moment for the server to start
sleep 2

# Check if the server is running
if curl -f http://localhost:3000 > /dev/null 2>&1; then
    echo "Server is running successfully on http://localhost:3000"
    echo "Setup complete! Open http://localhost:3000 in your browser to access the app."
else
    echo "Error: Server failed to start."
    exit 1
fi
