from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
SimpleHTTPRequestHandler.extensions_map['.mjs']='text/javascript'
ThreadingHTTPServer(('127.0.0.1',8773),partial(SimpleHTTPRequestHandler,directory='.portfolio-public')).serve_forever()
