import { defineAuth, secret } from '@aws-amplify/backend';
const origin = process.env.SITE_ORIGIN || (process.env.AWS_BRANCH && process.env.AWS_APP_ID
  ? 'https://' + process.env.AWS_BRANCH + '.' + process.env.AWS_APP_ID + '.amplifyapp.com' : 'http://localhost:5173');
const urls = [new URL('/', origin).href];
const tenant = process.env.MICROSOFT_TENANT_ID;
const social = process.env.ENABLE_SOCIAL_LOGIN === 'true';
if (social && !tenant) throw new Error('Set MICROSOFT_TENANT_ID to the Entra tenant that issued the Microsoft app registration.');
export const auth = defineAuth({ loginWith: { email: true, externalProviders: social ? {
  google: { clientId: secret('GOOGLE_CLIENT_ID'), clientSecret: secret('GOOGLE_CLIENT_SECRET'), scopes:['openid','email','profile'] },
  facebook: { clientId: secret('FACEBOOK_CLIENT_ID'), clientSecret: secret('FACEBOOK_CLIENT_SECRET'), scopes:['public_profile','email'] },
  oidc: [
    {name:'Microsoft',issuerUrl:'https://login.microsoftonline.com/'+tenant+'/v2.0',clientId:secret('MICROSOFT_CLIENT_ID'),clientSecret:secret('MICROSOFT_CLIENT_SECRET'),scopes:['openid','email','profile'],attributeMapping:{email:'email'}},
    {name:'Yahoo',issuerUrl:'https://api.login.yahoo.com',clientId:secret('YAHOO_CLIENT_ID'),clientSecret:secret('YAHOO_CLIENT_SECRET'),scopes:['openid','email','profile'],attributeMapping:{email:'email'}}
  ],callbackUrls:urls,logoutUrls:urls
} : undefined }});
