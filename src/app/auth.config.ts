import { OpenIdConfiguration } from 'angular-auth-oidc-client';

// Reemplazar con los IDs reales de Microsoft Entra ID (Azure AD) cuando se configure el tenant en la nube
export const entraTenantId = 'REPLACE_WITH_ENTRA_TENANT_ID';
export const entraClientId = 'REPLACE_WITH_FRONTEND_APP_CLIENT_ID';
export const entraApiClientId = 'REPLACE_WITH_API_APP_CLIENT_ID';

export const isOidcConfigured =
  !entraTenantId.startsWith('REPLACE_') &&
  !entraClientId.startsWith('REPLACE_') &&
  !entraApiClientId.startsWith('REPLACE_');

export const oidcConfiguration: OpenIdConfiguration = {
  authority: `https://login.microsoftonline.com/${entraTenantId}/v2.0`,
  clientId: entraClientId,
  redirectUrl: window.location.origin,
  postLogoutRedirectUri: window.location.origin,
  responseType: 'code',
  scope: `openid profile email api://${entraApiClientId}/access_as_user`,
};
