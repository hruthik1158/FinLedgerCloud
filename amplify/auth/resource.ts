import { defineAuth, secret } from '@aws-amplify/backend';

const origin = process.env.SITE_ORIGIN || (process.env.AWS_BRANCH && process.env.AWS_APP_ID
  ? 'https://' + process.env.AWS_BRANCH + '.' + process.env.AWS_APP_ID + '.amplifyapp.com' : 'http://localhost:5173');
const urls = [new URL('/', origin).href];
export const providers = {
  Google: process.env.ENABLE_GOOGLE === 'true',
  Microsoft: process.env.ENABLE_MICROSOFT === 'true',
  Facebook: process.env.ENABLE_FACEBOOK === 'true',
  Yahoo: process.env.ENABLE_YAHOO === 'true',
};
const tenant = process.env.MICROSOFT_TENANT_ID;
if (providers.Microsoft && !tenant) throw new Error('Microsoft sign-in requires MICROSOFT_TENANT_ID.');
const email = { email: 'email' };
const scopes = ['openid', 'email', 'profile'];
const oidc = [];
if (providers.Microsoft) oidc.push({
  name: 'Microsoft', issuerUrl: 'https://login.microsoftonline.com/' + tenant + '/v2.0',
  clientId: secret('MICROSOFT_CLIENT_ID'), clientSecret: secret('MICROSOFT_CLIENT_SECRET'),
  scopes, attributeMapping: email,
});
if (providers.Yahoo) oidc.push({
  name: 'Yahoo', issuerUrl: 'https://api.login.yahoo.com',
  clientId: secret('YAHOO_CLIENT_ID'), clientSecret: secret('YAHOO_CLIENT_SECRET'),
  scopes, attributeMapping: email,
});
export const auth = defineAuth({ loginWith: {
  email: true,
  externalProviders: Object.values(providers).some(Boolean) ? {
    ...(providers.Google && { google: {
      clientId: secret('GOOGLE_CLIENT_ID'), clientSecret: secret('GOOGLE_CLIENT_SECRET'),
      scopes, attributeMapping: email,
    }}),
    ...(providers.Facebook && { facebook: {
      clientId: secret('FACEBOOK_CLIENT_ID'), clientSecret: secret('FACEBOOK_CLIENT_SECRET'),
      scopes: ['public_profile','email'], attributeMapping: email,
    }}),
    ...(oidc.length ? { oidc } : {}),
    callbackUrls: urls, logoutUrls: urls,
  } : undefined,
}});
