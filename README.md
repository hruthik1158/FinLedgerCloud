# FinLedger Studio
Deploy as an AWS Amplify Gen 2 full-stack Git project. Use Node 22.12+.
Extract this archive and put its contents at the root of a new Git repository.
Connect the repository branch in Amplify Hosting and grant its deployment role backend deployment permissions. amplify.yml deploys the backend before Vite builds the frontend. amplify_outputs.json is generated for that environment. A static ZIP upload cannot provision the services.

Email sign-up and owner-only database storage deploy by default. To enable all four social providers later, set ENABLE_SOCIAL_LOGIN=true and configure branch secrets GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, FACEBOOK_CLIENT_ID, FACEBOOK_CLIENT_SECRET, MICROSOFT_CLIENT_ID, MICROSOFT_CLIENT_SECRET, YAHOO_CLIENT_ID, YAHOO_CLIENT_SECRET. Set MICROSOFT_TENANT_ID (single-tenant Entra configuration) and SITE_ORIGIN (exact HTTPS website origin) as branch environment variables. Each provider requires its own app registration. Register the Cognito hosted domain plus /oauth2/idpresponse as the redirect URI at each provider. Grant the required profile/email scopes. Yahoo access and Facebook public access depend on provider approval/configuration. Microsoft users must belong to the configured tenant. Independently authenticated providers can create separate portfolios even when their email addresses match.

Email sign-up, confirmation, password recovery and sign-in use Cognito's Amplify Authenticator. Financial records are stored in a DynamoDB-backed Amplify Data model with owner-only rules. Verify with two separate accounts that edits persist and neither can see the other's records before collecting personal data. Currency inputs are stored as decimal strings of integer paise.

For local development, install dependencies, set the provider settings and secrets for your sandbox, run npx ampx sandbox and then npm run dev from a second terminal. No AWS resources are created by extracting this project.
