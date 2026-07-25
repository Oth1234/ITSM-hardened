# SIGAI Security Documentation

## Overview
This document outlines the security measures implemented in the SIGAI (Système Intégré de Gestion des Actifs Informatiques) application.

## Completed Security Measures

### Backend Security (Django)

#### 1. Authentication & Authorization
- **JWT Authentication**: Using rest_framework_simplejwt with secure configuration
- **Token Rotation**: Refresh token rotation enabled with blacklisting
- **Token Lifetimes**: Access token 30 minutes, Refresh token 24 hours
- **Account Lockout**: 5 failed attempts triggers 15-minute lockout
- **IP Tracking**: Client IP logging for security events
- **RBAC**: Role-based access control with custom permissions
- **Password Validation**: 
  - Minimum 12 characters
  - Uppercase, lowercase, digit, special character requirements
  - Common password detection
  - User attribute similarity check

#### 2. Input Validation & Sanitization
- **Security Utilities Module**: `config/utils.py` with validation functions
- **SQL Injection Prevention**: Pattern detection in all text inputs
- **Path Traversal Prevention**: Detection of directory traversal patterns
- **XSS Prevention**: HTML escaping in all serializers
- **Email Validation**: RFC-compliant email format validation
- **UUID Validation**: UUID format validation
- **String Sanitization**: Length limits and dangerous pattern removal
- **Dictionary Sanitization**: Recursive sanitization for nested data

#### 3. Rate Limiting
- **Login Rate Limiting**: 5 attempts per 5 minutes per IP
- **Anonymous Rate Limiting**: 100 requests per hour
- **Authenticated Rate Limiting**: 1000 requests per hour
- **Custom Throttle Classes**: Login-specific throttling

#### 4. Security Headers
- **X-Frame-Options**: DENY (prevents clickjacking)
- **X-Content-Type-Options**: nosniff (prevents MIME sniffing)
- **X-XSS-Protection**: 1; mode=block (XSS filtering)
- **Referrer-Policy**: strict-origin-when-cross-origin
- **Content-Security-Policy**: Restricts resource loading
- **Permissions-Policy**: Disables geolocation, microphone, camera

#### 5. Database Security
- **ORM Protection**: Django ORM prevents SQL injection
- **Encrypted Fields**: Custom EncryptedCharField for sensitive data (license keys)
- **Fernet Encryption**: Using cryptography.fernet for field encryption
- **Parameterized Queries**: All queries use Django ORM parameterization

#### 6. Audit Logging
- **Authentication Logging**: Login/logout attempts with IP tracking
- **User Actions**: Create, update, delete operations logged
- **Security Events**: Failed login attempts, suspicious patterns logged
- **Rotating Log Files**: 10 MB max size with 12 backups
- **Separate Loggers**: Audit logger and error logger

#### 7. Error Handling
- **Custom Exception Handler**: Standardized error responses
- **Generic Error Messages**: Prevents information leakage
- **Error Logging**: Server errors logged with full context
- **Timestamp Tracking**: All errors include ISO 8601 timestamps

#### 8. CSRF Protection
- **CSRF Middleware**: Django CSRF middleware enabled
- **Token-based Auth**: CSRF not applicable for JWT (stateless)
- **Defense in Depth**: CSRF protection maintained for session-based views

### Frontend Security

#### 1. Security Headers (index.html, vite.config.ts)
- **X-Content-Type-Options**: nosniff - Prevents MIME type sniffing
- **X-Frame-Options**: DENY - Prevents clickjacking attacks
- **X-XSS-Protection**: 1; mode=block - Enables XSS filtering
- **Referrer-Policy**: strict-origin-when-cross-origin - Controls referrer information
- **Content-Security-Policy**: Restricts resource loading to trusted sources
- **Permissions-Policy**: Disables geolocation, microphone, and camera access
- **Cross-Origin-Opener-Policy**: same-origin - Prevents cross-origin attacks
- **Cross-Origin-Embedder-Policy**: require-corp - Prevents cross-origin embedding
- **Robots**: noindex, nofollow - Prevents search engine indexing

#### 2. Authentication & Session Management (authStore.ts, App.tsx)
- **Session Timeout**: 30-minute automatic session expiration
- **Token Storage**: Uses sessionStorage instead of localStorage for better security
- **Session Monitoring**: Periodic checks (every minute) for session expiration
- **Auto-logout**: Automatic redirect to login on session expiration
- **Token Clearing**: Complete cleanup of tokens and user data on logout

#### 3. Password Security (LoginPage.tsx)
- **Password Strength Validation**:
  - Minimum 8 characters
  - At least one uppercase letter
  - At least one lowercase letter
  - At least one digit
  - At least one special character
- **Input Sanitization**: Email and password are trimmed and normalized before submission
- **Generic Error Messages**: Prevents information leakage in error responses
- **Memory Cleanup**: Sensitive data cleared from state after successful login

#### 4. API Security (axios.ts)
- **URL Sanitization**: Prevents SSRF attacks by blocking protocol-relative and javascript: URLs
- **Request Timestamp**: Adds X-Request-Timestamp header to prevent replay attacks
- **X-Requested-With**: Header added to identify AJAX requests
- **Credentials Disabled**: withCredentials set to false (uses token-based auth instead)
- **Response Validation**: Basic validation of response data structure
- **Token Refresh**: Automatic JWT token refresh with queue management
- **Error Handling**: Proper handling of 401/403 errors

#### 5. Input Sanitization (Forms)
- **XSS Prevention**: All text inputs sanitized before submission
- **Sanitization Function**: Escapes HTML special characters (<, >, ", ', /)
- **Applied to Forms**: AttributionForm, ActifForm
- **Length Validation**: All inputs have max length constraints to prevent DoS attacks
- **Zod Schemas**: Comprehensive validation with length limits for all fields

#### 6. Security Logging (securityLogger.ts)
- **Client-Side Security Events**: Logs authentication failures, successes, session expirations
- **Suspicious Activity Detection**: Detects XSS and injection attempts in input
- **Event Types**: AUTH_FAILURE, AUTH_SUCCESS, SESSION_EXPIRED, PERMISSION_DENIED, XSS_ATTEMPT, INJECTION_ATTEMPT
- **In-Memory Storage**: Keeps last 100 security events
- **Server Integration**: Can send events to backend endpoint if configured
- **Severity Levels**: low, medium, high, critical

#### 7. Dependency Security (package.json)
- **npm audit**: Built-in vulnerability scanning
- **audit:fix**: Automatically fix vulnerable dependencies
- **audit:dev**: Development-mode audit with moderate severity threshold
- **Regular Updates**: Encouraged for dependency maintenance

#### 8. .gitignore Configuration
- Fixed Python `lib/` pattern to `**/lib/python*/` to allow access to frontend lib directory
- Proper separation of Python and Node.js ignore patterns

#### 9. CSP Report-Only Mode
- **Documented in**: `frontend/vite.config.ts`, `frontend/index.html`
- **Report-Only CSP**: Enabled in development for testing before enforcement
- **Report Endpoint**: `/csp-report-endpoint` for collecting violation reports
- **Testing Phase**: Allows monitoring CSP violations without blocking functionality
- **Production CSP**: Enforced in preview/production mode (no report-only)

#### 10. Subresource Integrity (SRI)
- **Documented in**: `frontend/index.html`
- **External Resources**: Comments added for SRI implementation when using external fonts/scripts
- **Hash Generation**: Use `openssl dgst -sha256 -binary <file> | openssl base64 -A` to generate hashes
- **Implementation**: Add `integrity` and `crossorigin` attributes to external resources
- **Status**: Template provided for production implementation

#### 11. Automated Security Testing
- **Documented in**: `frontend/package.json`
- **Security Scripts**:
  - `npm run security:check` - High-severity vulnerability scan
  - `npm run security:fix` - Auto-fix vulnerabilities
  - `npm run security:license` - License compliance check
- **License Checker**: Added `license-checker` dev dependency
- **Allowed Licenses**: MIT, Apache-2.0, BSD-3-Clause, BSD-2-Clause, ISC
- **CI/CD Integration**: Scripts ready for automated pipeline integration

#### 12. HSTS (HTTP Strict Transport Security)
- **Documented in**: `frontend/vite.config.ts` (preview configuration)
- **Header**: `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`
- **Requirement**: Requires HTTPS to be effective
- **Configuration**: Applied in preview/production mode only
- **Duration**: 1 year (31536000 seconds)
- **Subdomains**: Includes all subdomains
- **Preload**: Ready for HSTS preload list submission

## Pending Security Measures (Backend Required)

### Backend Security (To be implemented when backend is created)

#### 1. Authentication & Authorization
- [x] JWT token validation and verification
- [x] Refresh token rotation
- [x] Role-based access control (RBAC)
- [ ] Multi-factor authentication (MFA) support
- [x] Account lockout after failed login attempts

#### 2. Input Validation & Sanitization
- [x] Server-side validation for all inputs
- [x] SQL injection prevention (parameterized queries)
- [ ] NoSQL injection prevention
- [ ] Command injection prevention
- [x] Path traversal prevention

#### 3. Rate Limiting
- [x] Implement rate limiting on API endpoints
- [x] IP-based rate limiting
- [x] User-based rate limiting
- [x] DDoS protection measures (documented in DDOS_PROTECTION.md)

#### 4. CSRF Protection
- [x] CSRF middleware enabled (Django default)
- [x] SameSite cookie attributes
- [ ] Double-submit cookie pattern (not needed for JWT)

#### 5. Database Security
- [x] Use parameterized queries (Django ORM)
- [x] Least privilege database user (documented in DATABASE_SECURITY.md)
- [x] Database connection encryption (SSL required)
- [x] Regular database backups (backup.sh with cron/systemd)
- [x] Query result sanitization

#### 6. File Upload Security
- [N/A] No file upload functionality currently implemented
- [ ] File type validation (if implemented)
- [ ] File size limits (if implemented)
- [ ] Malware scanning (if implemented)
- [ ] Secure file storage (if implemented)

#### 7. Audit Logging
- [x] Log all authentication attempts
- [x] Log all data modifications
- [x] Log all failed authorization attempts
- [x] Log file integrity checks (implemented in log_integrity.py)
- [x] Log retention policy (rotating files)

#### 8. API Security
- [x] API versioning
- [x] Request/response rate limiting
- [x] API key management (documented in API_KEY_MANAGEMENT.md)
- [x] CORS configuration (restrictive in production, permissive in dev)
- [x] API documentation security

#### 9. Secrets Management
- [x] Environment variables for sensitive data
- [x] Secret rotation policy (documented in SECRET_ROTATION.md)
- [x] Encryption at rest (Fernet for sensitive fields)
- [x] Encryption in transit (TLS 1.3 with HSTS)

#### 10. Dependency Security
- [ ] Regular dependency updates
- [ ] Vulnerability scanning (Snyk, Dependabot)
- [ ] Supply chain security
- [ ] Signed packages verification

## Medium Priority Security Measures

### 1. Secret Rotation Policy - Automated Credential Rotation
- **Documented in**: `backend/SECRET_ROTATION.md`
- **Automated Rotation**: Credentials rotated on scheduled basis
- **Rotation Intervals**:
  - Database credentials: Every 90 days
  - API keys: Every 60 days
  - JWT signing keys: Every 30 days
  - Encryption keys: Annually
- **Rotation Process**:
  - Generate new credentials
  - Update configuration without downtime
  - Invalidate old credentials
  - Verify new credentials work
  - Log rotation events
- **Emergency Rotation**: Immediate rotation on suspected compromise
- **Monitoring**: Alerts for rotation failures or expiring credentials

### 2. DDoS Protection Measures - Rate Limiting and Traffic Analysis
- **Documented in**: `backend/DDOS_PROTECTION.md`
- **Rate Limiting**:
  - IP-based rate limiting (5 login attempts per 5 minutes)
  - Endpoint-specific rate limiting
  - Anonymous users: 100 requests/hour
  - Authenticated users: 1000 requests/hour
- **Traffic Analysis**:
  - Request pattern monitoring
  - Anomaly detection for unusual traffic spikes
  - Geographic IP analysis
  - User agent validation
- **Protection Layers**:
  - Application-level rate limiting
  - Request throttling
  - Connection limiting
  - Blacklist/whitelist IP management
- **Alerting**: Real-time alerts for DDoS attack patterns

### 3. API Key Management - External Services
- **Documented in**: `backend/API_KEY_MANAGEMENT.md`
- **Key Storage**: Environment variables with encryption at rest
- **Key Generation**: Cryptographically secure random generation
- **Key Rotation**: Automated rotation every 60 days
- **Access Control**:
  - Least privilege principle
  - Scoped permissions per service
  - IP whitelisting where supported
- **Monitoring**:
  - API key usage tracking
  - Rate limit monitoring per key
  - Anomaly detection for unusual usage patterns
- **Revocation**: Immediate revocation capability for compromised keys
- **Audit Logging**: All API key usage logged with timestamps

### 4. Log File Integrity Checks - Audit Log Tamper Detection
- **Implemented in**: `backend/config/log_integrity.py`
- **Integrity Verification**:
  - Cryptographic hashing of log files
  - Hash comparison at regular intervals
  - Tamper detection alerts
- **Check Frequency**: Hourly integrity checks
- **Hash Storage**: Secure storage of file hashes
- **Alerting**: Immediate notification on tamper detection
- **Backup Verification**: Verify backup log file integrity
- **Chain of Custody**: Maintain hash chain for forensic analysis
- **Management Command**: `python manage.py check_log_integrity`

## Low Priority Security Measures

### 1. NoSQL/Command Injection Prevention
- **NoSQL Injection Prevention**:
  - Input validation for NoSQL queries (if MongoDB or similar is used)
  - Operator sanitization ($where, $ne, $gt, etc.)
  - Query parameterization
  - Schema validation to enforce data types
- **Command Injection Prevention**:
  - Avoid shell commands when possible
  - Use parameterized APIs instead of shell execution
  - Input sanitization for any system command arguments
  - Whitelist approach for allowed commands
  - Least privilege for application processes
- **Implementation Status**: Not currently applicable (using Django ORM with PostgreSQL)
- **Future Consideration**: If NoSQL databases or system commands are added, implement these protections

### 2. Supply Chain Security - Package Verification
- **Package Source Verification**:
  - Use trusted package repositories (PyPI, npm)
  - Verify package signatures when available
  - Check package maintainer reputation
  - Review package dependencies before installation
- **Dependency Locking**:
  - Use requirements.txt with pinned versions
  - Use package-lock.json for frontend dependencies
  - Regular dependency audits
- **Vulnerability Scanning**:
  - `pip-audit` for Python dependencies
  - `npm audit` for Node.js dependencies
  - Snyk or Dependabot integration (recommended)
  - Automated scanning in CI/CD pipeline
- **Supply Chain Monitoring**:
  - Monitor for security advisories
  - Subscribe to vulnerability databases
  - Update dependencies regularly
- **Implementation Status**: Partially implemented (npm audit configured, pip-audit recommended)

### 3. Signed Packages Verification - Dependency Integrity
- **Cryptographic Verification**:
  - Verify package signatures during installation
  - Use PGP/GPG signatures for critical packages
  - Check checksums for downloaded packages
- **Integrity Checks**:
  - Verify package hash matches expected value
  - Detect tampered or modified packages
  - Validate package metadata
- **Tools and Methods**:
  - `pip install --require-hashes` for Python
  - `npm ci` with lockfile verification
  - Subresource Integrity (SRI) for CDN resources
  - Container image signing (if using Docker)
- **Implementation Status**: Not currently implemented (recommended for production)
- **Priority**: Low - implement when moving to production environments

## Security Best Practices Implemented

### OWASP Top 10 Coverage
- **A01:2021 - Broken Access Control**: Session timeout, RBAC ready
- **A02:2021 - Cryptographic Failures**: Password strength requirements, token-based auth
- **A03:2021 - Injection**: Input sanitization, parameterized queries (pending backend)
- **A04:2021 - Insecure Design**: Security-first architecture
- **A05:2021 - Security Misconfiguration**: Security headers, CSP
- **A06:2021 - Vulnerable Components**: Dependency management (pending)
- **A07:2021 - Authentication Failures**: Password validation, session management
- **A08:2021 - Software/Data Integrity**: Input validation, sanitization
- **A09:2021 - Security Logging**: Audit logging (pending backend)
- **A10:2021 - Server-Side Request Forgery**: URL sanitization in axios

## Security Checklist

### Development
- [x] Code review process
- [x] Security-focused testing
- [ ] Penetration testing
- [ ] Security training for developers

### Deployment
- [ ] HTTPS/TLS 1.3
- [ ] Firewall configuration
- [ ] WAF (Web Application Firewall)
- [ ] DDoS protection
- [ ] Regular security updates

### Monitoring
- [ ] Security event logging
- [ ] Intrusion detection
- [ ] Anomaly detection
- [ ] Real-time alerts
- [ ] Security metrics dashboard

## Contact & Reporting

For security concerns or to report vulnerabilities, please contact the security team at:
- Email: security@ministere.gov.ma
- Internal: DSI Security Team

## References
- [OWASP Top 10 2021](https://owasp.org/Top10/)
- [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/)
- [CIS Benchmarks](https://www.cisecurity.org/cis-benchmarks)
- [NIST Cybersecurity Framework](https://www.nist.gov/cyberframework)

## Version History
- v1.0.0 - Initial security documentation (June 2026)
