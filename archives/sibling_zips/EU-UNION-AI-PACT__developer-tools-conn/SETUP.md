# Real Authentication Service Setup Guide

This application provides real authentication connections to external services. Follow this guide to set up your OAuth applications and API keys.

## Quick Start

1. Copy `.env.example` to `.env.local`
2. Configure the services you want to use (see sections below)
3. Enter API keys through the application interface

## OAuth Service Setup

### GitHub
1. Go to GitHub Settings > Developer settings > OAuth Apps
2. Create a new OAuth App with:
   - Application name: "Your App Name"
   - Homepage URL: `http://localhost:3000` (or your domain)
   - Authorization callback URL: `http://localhost:3000/auth/callback`
3. Copy the Client ID to `REACT_APP_GITHUB_CLIENT_ID` in `.env.local`
4. Copy the Client Secret to `GITHUB_CLIENT_SECRET` in `.env.local`

### Google Cloud Platform
1. Go to Google Cloud Console > APIs & Services > Credentials
2. Create OAuth 2.0 Client ID:
   - Application type: Web application
   - Authorized JavaScript origins: `http://localhost:3000`
   - Authorized redirect URIs: `http://localhost:3000/auth/callback`
3. Copy the Client ID to `REACT_APP_GOOGLE_CLIENT_ID` in `.env.local`
4. Copy the Client Secret to `GOOGLE_CLIENT_SECRET` in `.env.local`

### Microsoft Azure
1. Go to Azure Portal > App registrations
2. Create a new registration:
   - Name: "Your App Name"
   - Supported account types: Accounts in any organizational directory and personal Microsoft accounts
   - Redirect URI: Web - `http://localhost:3000/auth/callback`
3. Copy the Application (client) ID to `REACT_APP_MICROSOFT_CLIENT_ID` in `.env.local`
4. Create a client secret and copy to `MICROSOFT_CLIENT_SECRET` in `.env.local`

### GitLab
1. Go to GitLab > User Settings > Applications
2. Create a new application:
   - Name: "Your App Name"
   - Redirect URI: `http://localhost:3000/auth/callback`
   - Scopes: api, read_user, read_repository
3. Copy the Application ID to `REACT_APP_GITLAB_CLIENT_ID` in `.env.local`
4. Copy the Secret to `GITLAB_CLIENT_SECRET` in `.env.local`

## API Key Services

These services use API keys instead of OAuth. Enter these directly in the application interface:

### OpenAI
1. Go to OpenAI Platform > API Keys
2. Create a new API key
3. Enter the key (starts with `sk-`) in the application

### Anthropic Claude
1. Go to Anthropic Console > API Keys
2. Create a new API key
3. Enter the key (starts with `sk-ant-`) in the application

### Supabase
1. Go to your Supabase project > Settings > API
2. Copy the `anon` public key and Project URL
3. Enter both in the application when connecting

### Figma
1. Go to Figma > Account Settings > Personal Access Tokens
2. Create a new token with appropriate scopes
3. Enter the token in the application

## Security Best Practices

- Never commit your `.env.local` file to version control
- Use environment-specific configurations for production
- Regularly rotate API keys and OAuth secrets
- Monitor API usage and rate limits
- Use least-privilege access (minimum required scopes)

## Production Deployment

For production deployment:

1. Set up proper OAuth redirect URLs for your domain
2. Use secure environment variable management
3. Implement proper HTTPS
4. Consider using server-side OAuth flows for enhanced security
5. Set up monitoring and logging for authentication events

## Troubleshooting

**OAuth Errors**: Check redirect URLs match exactly between your OAuth app and environment configuration

**API Key Errors**: Verify the key format and that it has the required permissions

**CORS Errors**: Some API calls may need to go through your backend to avoid CORS issues

**Rate Limits**: Implement appropriate error handling and retry logic for API calls

## Supported Authentication Flows

- **OAuth 2.0 Authorization Code Flow**: GitHub, Google, Microsoft, GitLab, Figma
- **API Key Authentication**: OpenAI, Anthropic, Supabase
- **Bearer Token**: All services support bearer token authentication
- **Custom Headers**: Service-specific authentication headers (e.g., Anthropic's x-api-key)

## Development vs Production

This application is configured for development use. For production:

- Implement server-side token storage
- Use secure HTTP-only cookies for token storage
- Implement proper session management
- Add comprehensive error logging
- Set up monitoring and alerting
- Use environment-specific OAuth applications