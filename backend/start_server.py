"""
Simple server starter that sets UTF-8 encoding for console
"""
import sys
import os

# Set UTF-8 encoding for console output
if sys.platform == 'win32':
    # For Windows, set console to UTF-8
    os.system('chcp 65001 >nul 2>&1')
    
# Now import and run the server
if __name__ == "__main__":
    import uvicorn
    import config
    
    print("=" * 40)
    print("AI Hand Detection System - Server")
    print("=" * 40)
    print("")
    print("Starting server...")
    print(f"Open your browser to: http://{config.SERVER_HOST}:{config.SERVER_PORT}")
    print("Press Ctrl+C to stop the server")
    print("=" * 40)
    print("")
    
    uvicorn.run(
        "server:app",
        host=config.SERVER_HOST, 
        port=config.SERVER_PORT, 
        log_level=config.LOG_LEVEL.lower(),
        reload=config.SERVER_RELOAD
    )
