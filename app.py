#!/usr/bin/env python3
"""
Simple hello world Python container that reads secrets from environment variables
"""
import os
from http.server import HTTPServer, BaseHTTPRequestHandler
import json

class HelloWorldHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        """Handle GET requests"""
        if self.path == '/':
            # Read secrets from environment variables
            secret_store_secret = os.getenv('SECRET_STORE_SECRET', 'NOT SET')
            worker_secret = os.getenv('WORKER_SECRET', 'NOT SET')
            env_var = os.getenv('ENV_VAR', 'NOT SET')
            instance_name = os.getenv('INSTANCE_NAME', 'unknown')
            
            response_data = {
                "message": "Hello World from Python Container!",
                "instance_name": instance_name,
                "environment_variables": {
                    "SECRET_STORE_SECRET": secret_store_secret,
                    "WORKER_SECRET": worker_secret,
                    "ENV_VAR": env_var
                }
            }
            
            response_body = json.dumps(response_data, indent=2)
            
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.send_header('Content-length', str(len(response_body)))
            self.end_headers()
            self.wfile.write(response_body.encode())
        else:
            self.send_response(404)
            self.send_header('Content-type', 'text/plain')
            self.end_headers()
            self.wfile.write(b'Not Found')
    
    def log_message(self, format, *args):
        """Suppress default logging"""
        print(f"[{self.client_address[0]}] {format % args}")

def run_server(port=8080):
    """Run the HTTP server"""
    server_address = ('0.0.0.0', port)
    httpd = HTTPServer(server_address, HelloWorldHandler)
    print(f"Server running on port {port}")
    httpd.serve_forever()

if __name__ == '__main__':
    run_server()
