// Mock Identity Provider - For demonstration purposes only
// npm install express body-parser xml2js xmlbuilder saml2-js express-session

const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const fs = require('fs');
const path = require('path');
const xmlbuilder = require('xmlbuilder');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');

const app = express();

// Configure middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.set('view engine', 'ejs');

// Session configuration
app.use(session({
  secret: 'idp-secret-key',
  resave: false,
  saveUninitialized: true
}));

// Dummy users database
const users = [
  { id: '1', username: 'john.doe', password: 'password123', email: 'john.doe@example.com', firstName: 'John', lastName: 'Doe' },
  { id: '2', username: 'jane.smith', password: 'password456', email: 'jane.smith@example.com', firstName: 'Jane', lastName: 'Smith' }
];

// Mock IdP configuration
const idpConfig = {
  entityId: 'http://localhost:3001/saml/metadata',
  privateKey: '-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQDL+FYYYutbvF6h\nzS5GghNPBZRy+8GVIiGJiAZrYGKwIuUZFXQpAzaHr6Q4UZSCvLTqLLuIVKMR8C7P\n6MWvtLVAzePNbLRhcxFQM67BMslhDXp9XhNmxCy7bIuHQZadyPrNhfYwi/VaDmx9\nzv1K6z3AvBXbDxf2UW7+8i+9RUh8MzaLY9rs63VbeaHQa3QffSpm5MKVn9TRwdmd\n9k6yCsM7YwK3GXHgLzW9XwbGGzwZKscCsKdwZYWpXnOmfBMoNFG14CHFTzvbfsXo\nYTLCa51FS6j8qU6L59V9F1K47FFJJb1czmEz/U4JMZzrNM7eUSNXQFRE9+gHzHUJ\nlELjyNJlAgMBAAECggEAbOZ9wj2xzPJv3aC5h8eSBpYXWLdNH/YlF8Of6FIO5j+R\nXM3KFqCYIznJmpj9r01FJXrPfOx0j1Y3xTMxHVKnTjRPe7CvzQMGOG3BIRPbxJTf\nsHJ7P+MRdK5pRKz35XQNsXFGYrbi7s7qLpGJtSDJ30pOXVtBuOPyJ62FdDvY8KfT\nRfO6qIr3+KM8qQSI7q9+j62vwjEfuJUhio3t9UDINbTZPFmrxDQnPR8MiLxQ62Wu\nJzQo7GHtnAFv5/HfJcjVnCPTxzEqQ8XZUw2DgxAK/ItGVfE+5WiVzjYVG/vJjbIu\nz9Fqi9IHPVEuI7XQB/GqIiR9UTgkHXZvNxmfyF/sFQKBgQD5j1M4PKSXNUpNsLXf\nMnDQeWAAkH8UQnQmw1IH5ldjL3PmKw0HLTzGpbsmq1sYVc9GlU7wZPnTpJDJr1I+\nN3ygSrWxGYWoIRkZTJHpI4bGptwX6+hJLgYbz6hGNzjgYI0/4F4z5kMhUHGHTWrA\nIlRMCU77NrPHNMtrOUmtrKqzhwKBgQDRNdxKbSPNZiRLh05S2mOEAOvpwLzVnpQr\n7yfhAGdTuYhx5yD2EEUHcCjkq+Q5SuCDwBFzQWxJJQCBNdOp36AO0GQ0xJuK7Xnw\nxDiF5x8BWJGTEfLUgzprmX5sZ00+TfJZJq1fLdnC9wZ2MDb8aUIkST2EVQbEeYMb\nH3+Ax5/DswKBgGj4e9xJsRqpt6hVLGe8SgYJFpCNh9CXlkJbX54sfvxbJZGAFtf0\n6LuI5l9CczUTOI4jgXPrEAdtUl8MlTIbqVWupkWCOblC1KLuMTu7S+WsNlwe2ZAj\nenk+d7e5EkOGb5yG7UTEF31MUU8PpB7g9gTw30YkXZSVGUIdE+oMoHXJAoGBAN8+\nJAqVoDYPKfRfzgGq3D1mSWTpe7rZqAA4FDvdAeMY4/CaDXbSA5D/X5m9PcJ8QhFQ\nizVZKJHp9hTk/W6+e4XPLKXMj7yU7IEtOWECqgGE/cFmhwji1+YDvGDg7H3R4DTB\ncZQnV3tKVLkl5NYTWkwLhpk0y75NLz5TRblKVGAVAoGBAKE9gCv9tRxAJdTmL5i+\niYNZbQj8EDGgPxAzWmz64dbKAhKpQ1FQQsUwkKMjGSvzSZXHxV6ZzJkFFFmbPbVp\nb3zj8hA3R5BMHN+dkGzpLyc+xSL+hrkyhnBMgkyiCYGp6Wfk3cEUQlc+zd5yLFkJ\ny8Gei4OE9KCYjYbemHSrYivU\n-----END PRIVATE KEY-----',
  cert: '-----BEGIN CERTIFICATE-----\nMIIDazCCAlOgAwIBAgIUNf2lVmtfGbQ3GdoUBGxYmJKgIQIwDQYJKoZIhvcNAQEL\nBQAwRTELMAkGA1UEBhMCQVUxEzARBgNVBAgMClNvbWUtU3RhdGUxITAfBgNVBAoM\nGEludGVybmV0IFdpZGdpdHMgUHR5IEx0ZDAeFw0yMzA0MTgxNTMwMjNaFw0yNDA0\nMTcxNTMwMjNaMEUxCzAJBgNVBAYTAkFVMRMwEQYDVQQIDApTb21lLVN0YXRlMSEw\nHwYDVQQKDBhJbnRlcm5ldCBXaWRnaXRzIFB0eSBMdGQwggEiMA0GCSqGSIb3DQEB\nAQUAA4IBDwAwggEKAoIBAQDL+FYYYutbvF6hzS5GghNPBZRy+8GVIiGJiAZrYGKw\nIuUZFXQpAzaHr6Q4UZSCvLTqLLuIVKMR8C7P6MWvtLVAzePNbLRhcxFQM67BMslh\nDXp9XhNmxCy7bIuHQZadyPrNhfYwi/VaDmx9zv1K6z3AvBXbDxf2UW7+8i+9RUh8\nMzaLY9rs63VbeaHQa3QffSpm5MKVn9TRwdmd9k6yCsM7YwK3GXHgLzW9XwbGGzwZ\nKscCsKdwZYWpXnOmfBMoNFG14CHFTzvbfsXoYTLCa51FS6j8qU6L59V9F1K47FFJ\nJb1czmEz/U4JMZzrNM7eUSNXQFRE9+gHzHUJlELjyNJlAgMBAAGjUzBRMB0GA1Ud\nDgQWBBTLmieVhuO3QJ+NCEcPoOQKj1YxTTAfBgNVHSMEGDAWgBTLmieVhuO3QJ+N\nCEcPoOQKj1YxTTAPBgNVHRMBAf8EBTADAQH/MA0GCSqGSIb3DQEBCwUAA4IBAQC4\nrXLv+pU0KY+5QA584nC7usZdlDpm0Y0l2g8xGvSlXELGGMFWn6E2eQIUmYR0wlfP\ngM/ovRsrAJfaE0j+YdnCI/GSC1oJsoxHxbQZs5Hs1QQBlKauA61ZQdlUvTBCY4fa\n0cu6a9k/69jYQYqTnJrjN3cAqZxQlfc+ptfTsHQVGJTAfmIl3yOeqxNvYIFXKmHS\nPeM1lHZPX9F1PHOpSzDfWUXogCgbmMvn9+XrXIzdLVgn9j1t0kXrqYoXnWH8NzQc\nLHGBtyIQnZfIkL7JFpc5/tRlWJZZeOgYtzCDrwcxPVeQzKVfYnlMvUTnFxAsFGIW\nOjY5D3kI4RYDZSc8fOB0\n-----END CERTIFICATE-----'
};

// Home page with login form
app.get('/', (req, res) => {
  res.render('idp-login', { error: null });
});

// Handle SAML authentication request
app.get('/saml/sso', (req, res) => {
  // Extract SAML request parameters
  const samlRequest = req.query.SAMLRequest;
  const relayState = req.query.RelayState;
  
  // In a real IdP, you would decode and validate the SAML request
  // For this example, we'll just store the relay state
  req.session.relayState = relayState;
  
  // If user is already authenticated, skip login page
  if (req.session.user) {
    return res.redirect(`/saml/auth?username=${req.session.user.username}`);
  }
  
  // Show login form
  res.render('idp-login', { error: null });
});

// Handle login form submission
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  
  // Find user by username
  const user = users.find(u => u.username === username && u.password === password);
  
  if (!user) {
    return res.render('idp-login', { 
      error: 'Invalid username or password'
    });
  }
  
  // Store user in session
  req.session.user = user;
  
  // Redirect to SAML auth handler
  res.redirect(`/saml/auth?username=${username}`);
});

// Generate SAML response
app.get('/saml/auth', (req, res) => {
  const { username } = req.query;
  const relayState = req.session.relayState || '';
  
  // Find user
  const user = users.find(u => u.username === username);
  if (!user) {
    return res.status(400).send('User not found');
  }
  
  // In a real IdP, you would get the SP details from the SAML request
  // For this example, we'll use hardcoded values
  const audience = 'your-app-entity-id';
  const recipient = 'http://localhost:3000/auth/saml/callback';
  const nameIdFormat = 'urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress';
  
  // SAML response ID and timestamp
  const responseID = '_' + uuidv4();
  const assertionID = '_' + uuidv4();
  const issueInstant = new Date().toISOString();
  
  // Create validity period (5 minutes)
  const now = new Date();
  const validFrom = now.toISOString();
  const validTo = new Date(now.getTime() + 5 * 60 * 1000).toISOString();
  
  // Build SAML assertion
  const samlResponse = xmlbuilder.create({
    'samlp:Response': {
      '@xmlns:samlp': 'urn:oasis:names:tc:SAML:2.0:protocol',
      '@xmlns:saml': 'urn:oasis:names:tc:SAML:2.0:assertion',
      '@ID': responseID,
      '@Version': '2.0',
      '@IssueInstant': issueInstant,
      '@Destination': recipient,
      '@InResponseTo': '_' + uuidv4(), // Normally this would match the request ID
      
      'saml:Issuer': {
        '#text': idpConfig.entityId
      },
      
      'samlp:Status': {
        'samlp:StatusCode': {
          '@Value': 'urn:oasis:names:tc:SAML:2.0:status:Success'
        }
      },
      
      'saml:Assertion': {
        '@xmlns:saml': 'urn:oasis:names:tc:SAML:2.0:assertion',
        '@ID': assertionID,
        '@Version': '2.0',
        '@IssueInstant': issueInstant,
        
        'saml:Issuer': {
          '#text': idpConfig.entityId
        },
        
        'saml:Subject': {
          'saml:NameID': {
            '@Format': nameIdFormat,
            '#text': user.email
          },
          'saml:SubjectConfirmation': {
            '@Method': 'urn:oasis:names:tc:SAML:2.0:cm:bearer',
            'saml:SubjectConfirmationData': {
              '@NotOnOrAfter': validTo,
              '@Recipient': recipient,
              '@InResponseTo': '_' + uuidv4() // Normally this would match the request ID
            }
          }
        },
        
        'saml:Conditions': {
          '@NotBefore': validFrom,
          '@NotOnOrAfter': validTo,
          'saml:AudienceRestriction': {
            'saml:Audience': {
              '#text': audience
            }
          }
        },
        
        'saml:AttributeStatement': {
          'saml:Attribute': [
            {
              '@Name': 'email',
              '@NameFormat': 'urn:oasis:names:tc:SAML:2.0:attrname-format:basic',
              'saml:AttributeValue': {
                '@xmlns:xs': 'http://www.w3.org/2001/XMLSchema',
                '@xmlns:xsi': 'http://www.w3.org/2001/XMLSchema-instance',
                '@xsi:type': 'xs:string',
                '#text': user.email
              }
            },
            {
              '@Name': 'firstName',
              '@NameFormat': 'urn:oasis:names:tc:SAML:2.0:attrname-format:basic',
              'saml:AttributeValue': {
                '@xmlns:xs': 'http://www.w3.org/2001/XMLSchema',
                '@xmlns:xsi': 'http://www.w3.org/2001/XMLSchema-instance',
                '@xsi:type': 'xs:string',
                '#text': user.firstName
              }
            },
            {
              '@Name': 'lastName',
              '@NameFormat': 'urn:oasis:names:tc:SAML:2.0:attrname-format:basic',
              'saml:AttributeValue': {
                '@xmlns:xs': 'http://www.w3.org/2001/XMLSchema',
                '@xmlns:xsi': 'http://www.w3.org/2001/XMLSchema-instance',
                '@xsi:type': 'xs:string',
                '#text': user.lastName
              }
            },
            {
              '@Name': 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name',
              '@NameFormat': 'urn:oasis:names:tc:SAML:2.0:attrname-format:basic',
              'saml:AttributeValue': {
                '@xmlns:xs': 'http://www.w3.org/2001/XMLSchema',
                '@xmlns:xsi': 'http://www.w3.org/2001/XMLSchema-instance',
                '@xsi:type': 'xs:string',
                '#text': `${user.firstName} ${user.lastName}`
              }
            }
          ]
        },
        
        'saml:AuthnStatement': {
          '@AuthnInstant': issueInstant,
          '@SessionIndex': '_' + uuidv4(),
          'saml:AuthnContext': {
            'saml:AuthnContextClassRef': {
              '#text': 'urn:oasis:names:tc:SAML:2.0:ac:classes:PasswordProtectedTransport'
            }
          }
        }
      }
    }
  }).end({ pretty: true });
  
  // In a real implementation, you would sign the assertion here with XML-DSig
  // For simplicity, we'll skip the signing step in this example
  
  // Base64 encode the SAML response
  const encodedResponse = Buffer.from(samlResponse).toString('base64');
  
  // Render the auto-submit form
  res.render('saml-post', {
    action: recipient,
    SAMLResponse: encodedResponse,
    RelayState: relayState
  });
});

// SAML metadata endpoint
app.get('/saml/metadata', (req, res) => {
  // Generate IdP metadata
  const metadata = `<?xml version="1.0"?>
<EntityDescriptor xmlns="urn:oasis:names:tc:SAML:2.0:metadata" entityID="${idpConfig.entityId}">
  <IDPSSODescriptor WantAuthnRequestsSigned="false" protocolSupportEnumeration="urn:oasis:names:tc:SAML:2.0:protocol">
    <KeyDescriptor use="signing">
      <KeyInfo xmlns="http://www.w3.org/2000/09/xmldsig#">
        <X509Data>
          <X509Certificate>${idpConfig.cert.replace('-----BEGIN CERTIFICATE-----\n', '').replace('-----END CERTIFICATE-----', '').replace(/\n/g, '')}</X509Certificate>
        </X509Data>
      </KeyInfo>
    </KeyDescriptor>
    <NameIDFormat>urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress</NameIDFormat>
    <SingleSignOnService Binding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-Redirect" Location="${idpConfig.entityId.replace('/metadata', '/sso')}"/>
  </IDPSSODescriptor>
</EntityDescriptor>`;

  res.set('Content-Type', 'application/xml');
  res.send(metadata);
});

// Logout
app.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

// Start server
const port = process.env.PORT || 3001;
app.listen(port, () => {
  console.log(`Mock IdP running on port ${port}`);
});