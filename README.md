# SAML SSO Example

This project demonstrates a simple SAML Single Sign-On (SSO) implementation with:
1. A Service Provider (SP) application
2. A Mock Identity Provider (IdP)

## Overview

SAML (Security Assertion Markup Language) is an XML-based standard for exchanging authentication and authorization data between parties, particularly between an identity provider and a service provider.

## Project Structure

```
saml-sso-example/
├── service-provider/         # Express.js application as Service Provider
│   ├── app.js               # Main application file
│   ├── views/
│   │   ├── home.ejs         # Home page template
│   │   └── profile.ejs      # User profile page template
│   └── package.json
│
└── identity-provider/        # Mock Identity Provider
    ├── app.js               # IdP application file
    ├── views/
    │   ├── idp-login.ejs    # Login page template
    │   └── saml-post.ejs    # SAML response auto-submit page
    └── package.json
```

## Prerequisites

- Node.js (v14 or higher)
- npm

## Installation

### 1. Install dependencies for Service Provider

```bash
cd service-provider
npm install express body-parser ejs passport passport-saml express-session
```

### 2. Install dependencies for Identity Provider

```bash
cd identity-provider
npm install express body-parser ejs express-session xmlbuilder uuid
```

## Running the Example

1. Start the Mock Identity Provider (in one terminal):

```bash
cd identity-provider
node app.js
```

The Identity Provider will run on http://localhost:3001

2. Start the Service Provider (in another terminal):

```bash
cd service-provider
node app.js
```

The Service Provider will run on http://localhost:3000

## How to Test

1. Open a browser and navigate to http://localhost:3000
2. Click "Login with SSO" button
3. You'll be redirected to the IdP login page at http://localhost:3001
4. Enter test credentials (username: john.doe, password: password123)
5. After successful authentication, you'll be redirected back to the Service Provider
6. The Service Provider will process the SAML assertion and create a session
7. You will see user profile information from the SAML assertion

## How SAML SSO Works

This example demonstrates the SAML Web Browser SSO profile using the HTTP Redirect binding and HTTP POST binding. Here's the flow:

1. **SP-Initiated SSO**:
   - User attempts to access a protected resource on the Service Provider
   - SP generates a SAML Authentication Request
   - SP redirects the user's browser to the IdP with the request

2. **User Authentication**:
   - IdP shows a login form to the user
   - User provides credentials
   - IdP authenticates the user

3. **SAML Response**:
   - IdP generates a SAML Response containing assertions about the user
   - IdP returns the response to the user's browser via an auto-submitted form (HTTP POST binding)

4. **Service Provider Processing**:
   - User's browser POSTs the SAML Response to the SP's Assertion Consumer Service (ACS) endpoint
   - SP validates the SAML Response
   - SP extracts user information from the assertions
   - SP creates a local session for the user
   - SP grants access to the protected resource

## Key Files and Components

### Service Provider
- `app.js`: Main application file with SAML configuration
- `views/home.ejs`: Home page with login button
- `views/profile.ejs`: Profile page showing user attributes

### Identity Provider
- `app.js`: Mock IdP implementation
- `views/idp-login.ejs`: Login page
- `views/saml-post.ejs`: Page that automatically submits the SAML Response back to the SP

## Important Notes

This example is **simplified for learning purposes** and has several limitations:

1. **Security Concerns**:
   - The SAML assertions in the mock IdP are not signed
   - No validation of SAML requests
   - No encryption of SAML assertions
   - Hardcoded credentials and configuration

2. **Missing Features**:
   - No SAML Single Logout (SLO)
   - No support for encrypted assertions
   - Limited attribute mapping
   - No IdP-initiated SSO
   - No multi-factor authentication

3. **Production Readiness**:
   - For production, use established SAML libraries and frameworks
   - Consider using a commercial or open-source IdP rather than building your own
   - Implement proper security measures (signing, encryption, validation)
   - Use secure methods for managing certificates and keys

## SAML Resources

- [SAML 2.0 Technical Overview](https://docs.oasis-open.org/security/saml/Post2.0/sstc-saml-tech-overview-2.0.html)
- [Passport-SAML Documentation](https://github.com/node-saml/passport-saml)
- [SAML Dev Tools](https://www.samltool.com/)

## Testing with Real Identity Providers

To test with real Identity Providers like Okta, Auth0, or Azure AD:

1. Register your application with the IdP
2. Get the IdP metadata URL or XML file
3. Update the SAML Strategy configuration with the IdP details
4. Configure the IdP with your Service Provider metadata

## SSO flow diagram

```mermaid
sequenceDiagram
    participant Browser
    participant SP as Service Provider
    participant IdP as Identity Provider

    Note over Browser, IdP: SP-Initiated SAML SSO Flow

    Browser->>SP: 1. Access protected resource
    SP-->>Browser: 2. Redirect to IdP with SAML Request
    
    Browser->>IdP: 3. Forward SAML Request
    
    Note right of IdP: 4. Authentication
    IdP-->>Browser: 5. Display login form
    Browser->>IdP: 6. Submit credentials
    IdP-->>IdP: 7. Validate credentials
    
    Note right of IdP: 8. SAML Response Creation
    IdP-->>Browser: 9. Return HTML form with SAML Response
    
    Browser->>SP: 10. Auto-submit form with SAML Response
    
    Note right of SP: 11. SAML Processing
    SP-->>SP: 12. Validate SAML Response
    SP-->>SP: 13. Extract user attributes
    SP-->>SP: 14. Create local session
    
    SP-->>Browser: 15. Redirect to original resource
    
    Note over Browser, SP: User now authenticated with SP
```

## License

This example code is provided under the MIT License.