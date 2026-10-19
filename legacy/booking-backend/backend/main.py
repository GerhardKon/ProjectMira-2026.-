#!/usr/bin/env python3
"""
MIRA Booking Application - Main entry point with HTTPS support
"""

import uvicorn
import os
from database import get_client
from ssl_config import create_ssl_context

# Import the FastAPI app
from server import app

def main():
    """Main function to run the server with HTTPS support."""
    
    # Server configuration
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", 8000))
    
    # Check if HTTPS is enabled
    enable_https = os.getenv("ENABLE_HTTPS", "true").lower() == "true"
    
    if enable_https:
        print(f"🚀 Starting HTTPS server on https://{host}:{port}")
        
        try:
            # Create SSL context
            ssl_context = create_ssl_context()
            
            # Run with HTTPS
            uvicorn.run(
                app,
                host=host,
                port=port,
                ssl_keyfile="key.pem",
                ssl_certfile="cert.pem",
                log_level="info"
            )
        except Exception as e:
            print(f"❌ Failed to start HTTPS server: {e}")
            print("🔄 Falling back to HTTP server...")
            uvicorn.run(app, host=host, port=port, log_level="info")
    else:
        print(f"🚀 Starting HTTP server on http://{host}:{port}")
        uvicorn.run(app, host=host, port=port, log_level="info")

if __name__ == "__main__":
    main()
