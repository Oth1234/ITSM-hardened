from django.core.cache import cache
from django.http import HttpResponse
from django.conf import settings
import logging

logger = logging.getLogger('sigai.audit')


class DDoSMiddleware:
    """
    DDoS Protection Middleware
    Implements rate limiting and IP blocking to mitigate DDoS attacks
    """
    
    def __init__(self, get_response):
        self.get_response = get_response
        # Configuration thresholds
        self.request_threshold = getattr(settings, 'DDOS_REQUEST_THRESHOLD', 1000)
        self.block_duration = getattr(settings, 'DDOS_BLOCK_DURATION', 3600)  # 1 hour
        self.window_duration = getattr(settings, 'DDOS_WINDOW_DURATION', 60)  # 1 minute
    
    def __call__(self, request):
        # Skip OPTIONS requests (CORS preflight)
        if request.method == 'OPTIONS':
            return self.get_response(request)
        
        ip = self.get_client_ip(request)
        
        # Check if IP is blocked
        if cache.get(f'blocked_{ip}'):
            logger.warning(f'Blocked IP attempted access: {ip}')
            response = HttpResponse('Too many requests', status=429)
            response['Access-Control-Allow-Origin'] = '*'
            response['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS'
            response['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-Requested-With, X-Request-Timestamp'
            return response
        
        # Track request count
        cache_key = f'requests_{ip}'
        requests = cache.get(cache_key, 0)
        
        if requests > self.request_threshold:
            # Block IP for configured duration
            cache.set(f'blocked_{ip}', True, self.block_duration)
            logger.warning(f'IP blocked due to excessive requests: {ip} ({requests} requests)')
            response = HttpResponse('Too many requests', status=429)
            response['Access-Control-Allow-Origin'] = '*'
            response['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS'
            response['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-Requested-With, X-Request-Timestamp'
            return response
        
        # Increment counter
        cache.set(cache_key, requests + 1, self.window_duration)
        
        response = self.get_response(request)
        
        # Add rate limit headers
        response['X-RateLimit-Limit'] = str(self.request_threshold)
        response['X-RateLimit-Remaining'] = str(self.request_threshold - requests - 1)
        
        return response
    
    def get_client_ip(self, request):
        """
        Get client IP address, handling proxy headers
        """
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0].strip()
        else:
            ip = request.META.get('REMOTE_ADDR', 'unknown')
        return ip
