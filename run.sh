#!/bin/bash

# AI Hand Detection System - Installation and Run Script (Linux/Mac)
# This script automates the setup and launch process

echo "========================================"
echo "AI Hand Detection System - Setup"
echo "========================================"
echo ""

# Check Python installation
echo "[1/5] Checking Python installation..."
if command -v python3 &> /dev/null; then
    PYTHON_CMD="python3"
elif command -v python &> /dev/null; then
    PYTHON_CMD="python"
else
    echo "ERROR: Python not found! Please install Python 3.9 or higher."
    exit 1
fi

echo "✓ Python found: $PYTHON_CMD"
$PYTHON_CMD --version

# Create virtual environment
echo ""
echo "[2/5] Creating virtual environment..."
if [ -d "venv" ]; then
    echo "✓ Virtual environment already exists"
else
    $PYTHON_CMD -m venv venv
    echo "✓ Virtual environment created"
fi

# Activate virtual environment
echo ""
echo "[3/5] Activating virtual environment..."
source venv/bin/activate
echo "✓ Virtual environment activated"

# Install dependencies
echo ""
echo "[4/5] Installing dependencies..."
echo "This may take a few minutes..."
python -m pip install --upgrade pip --quiet
pip install -r requirements.txt
echo "✓ Dependencies installed"

# Start the server
echo ""
echo "[5/5] Starting the server..."
echo ""
echo "========================================"
echo "Server is starting..."
echo "Open your browser to: http://localhost:8000"
echo "Press Ctrl+C to stop the server"
echo "========================================"
echo ""

cd backend
python server.py
