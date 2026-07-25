# SIGAI Security

Security-focused documentation for SIGAI, the IT asset management platform built
with Django REST Framework and React.

> [!IMPORTANT]
> This document describes application-level security controls present in the
> repository. It is not a certification, penetration-test report, or guarantee
> that a particular deployment is secure.

## Security model

SIGAI uses a defense-in-depth approach around five areas:

- authentication and session security;
- role- and direction-based authorization;
- validation of API input and uploaded files;
- protection of sensitive configuration and licence data;
- security logging and audit visibility.

## Implemented controls

### Authentication

- JWT access and refresh tokens using Django REST Framework Simple JWT.
- Access-token lifetime of 30 minutes and refresh-token lifetime of 24 hours.
- Refresh-token rotation and blacklisting after rotation.
- Login throttling.
- Account lockout support after repeated authentication failures.
- Optional TOTP multi-factor authentication for administrative accounts.
- Generic password-reset responses to reduce account enumeration.

### Password policy

Server-side password validation requires:

- at least 12 characters;
- uppercase and lowercase characters;
- at least one digit and one special character;
- rejection of common, numeric-only, or user-similar passwords.

The policy is applied during administrative and public account creation and
during password changes.

### Authorization

The API is authenticated by default. Roles include:

| Role | Access |
| --- | --- |
| `super_admin` | Full administrative access |
| `it_admin` | IT administration access |
| `it_operator` | Asset reading and creation |
| `service_manager` | Direction-scoped operational access |
| `auditor` | Read-only audit access |
| `employee` | Direction-scoped read-only access |

Assets, attributions, licences, attachments, dashboard statistics, and exports
are scoped to the authenticated user's direction where applicable.
Cross-direction writes are rejected. Detailed audit logs are restricted to
super administrators and auditors.

Public registration cannot assign a privileged role or organizational
direction. New public accounts are created as unassigned employees.

### Sensitive data and secrets

- Licence keys are encrypted at rest using Fernet.
- Production startup rejects a missing Fernet key.
- Production startup rejects Django's insecure development secret.
- Database credentials and application secrets are supplied through environment
  variables and are not assigned usable production defaults in Docker Compose.
- PostgreSQL production connections require TLS through `sslmode=require`.

Never commit `.env` files, database dumps, encryption keys, access tokens, or
production logs.

### File uploads

Attachments are limited to 10 MiB and an allow-list of:

- PDF;
- PNG and JPEG;
- plain text;
- DOCX and XLSX.

Validation checks the filename extension, declared MIME type, file signature,
and Office ZIP structure. Each attachment must belong to exactly one asset or
maintenance ticket.

These checks do not replace malware scanning. Production deployments should
scan uploads, store them outside the application image, and serve them with
download-safe response headers.

### HTTP and browser protections

Production Django settings enable:

- HTTPS redirection and one-year HSTS;
- secure, HTTP-only, SameSite cookies;
- `X-Frame-Options: DENY`;
- MIME-sniffing prevention;
- a restrictive Content Security Policy;
- restrictive CORS origins;
- referrer and permissions policies.

The reverse proxy or web server that serves the compiled React application must
also emit the required security headers.

### Audit and monitoring

- Authentication and sensitive administrative events are logged.
- Audit-log access is role restricted.
- Logs use rotating files.
- Audit integrity checking and API-usage management commands are included.

Production logs should be forwarded to access-controlled, append-only remote
storage. Application-local logs alone are not sufficient protection against
host compromise.

## Known limitations

The following items must be addressed before treating the project as
production-ready:

- the current Dockerfiles run Django and Vite development servers;
- application DDoS counters use process-local memory rather than a shared cache;
- trusted reverse-proxy handling must be configured before accepting forwarded
  client IP headers;
- browser tokens are stored in `sessionStorage` and remain exposed if an XSS
  vulnerability is introduced;
- TOTP seeds should receive dedicated encryption-at-rest protection;
- the Fernet rotation management command requires correction and must not be
  used in production in its current form;
- uploaded files are validated but not scanned by an antivirus engine;
- public registration should be disabled if the deployment is intended to be
  invitation-only;
- independent penetration testing has not been documented.

See [`SECURITY_CHANGES.md`](SECURITY_CHANGES.md) for the focused hardening
history.

## Secure deployment checklist

Before deploying:

- [ ] Generate unique `SECRET_KEY`, `FERNET_KEY`, and database credentials.
- [ ] Use the production Django settings module.
- [ ] Terminate TLS at a trusted reverse proxy and restrict accepted proxy
      headers.
- [ ] Replace `runserver` with a production WSGI/ASGI server.
- [ ] Build the frontend into static assets instead of running the Vite server.
- [ ] Use Redis or another shared backend for throttling and request counters.
- [ ] Restrict `ALLOWED_HOSTS` and `CORS_ALLOWED_ORIGINS`.
- [ ] Run database migrations and Django deployment checks.
- [ ] Scan Python, npm, and container dependencies.
- [ ] Add malware scanning and isolated storage for uploads.
- [ ] Forward audit logs to protected remote storage and configure alerts.
- [ ] Back up the database and test restoration.
- [ ] Perform a security review and penetration test.

## Security validation

Run the checks in isolated development environments:

```bash
# Backend
cd backend
python -m pip install -r requirements.txt
python -m compileall .
python manage.py check
python manage.py check --deploy --settings=config.settings.production
python manage.py test
pip-audit

# Frontend
cd ../frontend
npm ci
npm run lint
npm run build
npm run security:check
```

`check --deploy` requires valid production environment variables and access to
the configured database settings.

## Reporting a vulnerability

Do not disclose suspected vulnerabilities in a public GitHub issue.

Report them privately to the repository owner or through GitHub's private
vulnerability reporting feature if it is enabled. Include:

- the affected endpoint, component, or commit;
- reproduction steps or a minimal proof of concept;
- the security impact;
- any suggested remediation;
- a safe method for follow-up contact.

Avoid accessing, changing, or downloading data that does not belong to you.
Allow the maintainers reasonable time to investigate and release a correction
before public disclosure.

## References

- [OWASP Application Security Verification Standard](https://owasp.org/www-project-application-security-verification-standard/)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Django security documentation](https://docs.djangoproject.com/en/5.2/topics/security/)
- [Django deployment checklist](https://docs.djangoproject.com/en/5.2/howto/deployment/checklist/)
