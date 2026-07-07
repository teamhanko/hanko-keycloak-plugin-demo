import Keycloak from "keycloak-js";
import KeycloakAdminClient from "@keycloak/keycloak-admin-client";

const conf = {
  realm: import.meta.env.VITE_KC_REALM,
  url: import.meta.env.VITE_KC_URL,
  clientId: import.meta.env.VITE_KC_ClIENT_ID
}

const _kc = new Keycloak(conf);

/**
 * Initializes Keycloak instance and calls the provided callback function if successfully authenticated.
 *
 * @param onAuthenticatedCallback
 */
const initKeycloak = (onAuthenticatedCallback) => {
  _kc.init({
    onLoad: 'check-sso',
    silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html',
    pkceMethod: 'S256',
  })
    .then((authenticated) => {
      if (!authenticated) {
        console.log("user is not authenticated..!");
      }
      console.log(_kc.token)
      console.log(_kc.tokenParsed)
      onAuthenticatedCallback();
    })
    .catch((error) => {
      console.log(error)
    });
};

const doLogin = _kc.login;

const doLogout = _kc.logout;

const getToken = () => _kc.token;

const getParsedToken = () => _kc.tokenParsed;

const isLoggedIn = () => !!_kc.token;

const updateToken = (successCallback) =>
  _kc.updateToken(5)
    .then(successCallback)
    .catch(doLogin);

const getUsername = () => _kc.tokenParsed?.preferred_username;

const getUserId = () => _kc.tokenParsed?.sub;

const getUserInfo = ()  =>  _kc.loadUserInfo()

const hasRole = (roles) => roles.some((role) => _kc.hasRealmRole(role));

const getRealm = () => _kc.realm;

const getRealmAccess = () => _kc.resourceAccess;

const getAccountUrl = () => _kc.createAccountUrl();

const getLogoutUrl = () => _kc.createLogoutUrl();

const adminClient = new KeycloakAdminClient();

adminClient.setConfig({ realmName: conf.realm });
adminClient.baseUrl = import.meta.env.VITE_KC_URL;
adminClient.registerTokenProvider({
  async getAccessToken() {
    try {
      await _kc.updateToken(5);
    } catch (error) {
      _kc.login();
    }

    return _kc.token;
  },
});

const getDevices = async (userId) => {
  const url = `${_kc.authServerUrl}/admin/realms/${conf.realm}/hanko/${getRealm()}/${userId}/devices`
  const response = await fetch(url, {
   method: "GET",
   headers: {
     "Authorization": `Bearer ${getToken()}`
   }
  })
  const final = await response.json();
  console.log(final)
  return final
}

const registerWebauthn = async (userId) => {
  const url = `${_kc.authServerUrl}/admin/realms/${conf.realm}/hanko/${getRealm()}/${userId}/webauthn/register`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${getToken()}`
    },
    body: JSON.stringify({
      authenticatorAttachment: "cross-platform",
      requireResidentKey: "false",
      userVerification: "required",
    })
  })
  const final = await response.json();
  console.log(final);
  return final;
}

const verifyWebauthn = async (userId, requestId, webAuthnResponse) => {
  const url = `${_kc.authServerUrl}/admin/realms/${conf.realm}/hanko/${getRealm()}/${userId}/webauthn/verify`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${getToken()}`
    },
    body: JSON.stringify(webAuthnResponse)
  })
  const final = await response.json();
  console.log(final);
  return final;
}

const registerUaf = async (userId) => {
  const url = `${_kc.authServerUrl}/admin/realms/${conf.realm}/hanko/${getRealm()}/${userId}/uaf/register`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${getToken()}`
    }
  })
  const final = await response.json();
  console.log(final);
  return final;
}

const deregisterDevice = async (userId, deviceId, authenticatorType) => {
  let url;

  if (authenticatorType === "WEBAUTHN") {
    url = `${_kc.authServerUrl}/admin/realms/${conf.realm}/hanko/${getRealm()}/${userId}/devices/webauthn/${deviceId}`
  } else if (authenticatorType === "FIDO_UAF") {
    url = `${_kc.authServerUrl}/admin/realms/${conf.realm}/hanko/${getRealm()}/${userId}/devices/uaf/${deviceId}`
  }

  const response = await fetch(url, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${getToken()}`
    },
  })
  const final = await response.json();
  console.log(final);
  return final;
}

const renameDevice = async (userId, deviceId, authenticatorType, newName) => {
  let url;

  if (authenticatorType === "WEBAUTHN") {
    url = `${_kc.authServerUrl}/admin/realms/${conf.realm}/hanko/${getRealm()}/${userId}/devices/webauthn/${deviceId}`
  } else if (authenticatorType === "FIDO_UAF") {
    url = `${_kc.authServerUrl}/admin/realms/${conf.realm}/hanko/${getRealm()}/${userId}/devices/uaf/${deviceId}`
  }

  const response = await fetch(url, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${getToken()}`
    },
    body: JSON.stringify({
      newName
    })
  })
  const final = await response.json();
  console.log(final);
  return final;
}

const getLastUafRequest = async (userId) => {
  const url = `${_kc.authServerUrl}/admin/realms/${conf.realm}/hanko/${getRealm()}/${userId}/uaf/status`;
  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${getToken()}`
    },
  })
  const final = await response.json();
  console.log(final);
  return final;
}

const cancelUaf = async (userId) => {
  const url = `${_kc.authServerUrl}/admin/realms/${conf.realm}/hanko/${getRealm()}/${userId}/uaf/cancel`;
  const response = await fetch(url, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${getToken()}`
    }
  })
  const final = await response.json();
  console.log(final);
  return final;
}

export const KeycloakService = {
  init: initKeycloak,
  user: {
    doLogin,
    doLogout,
    isLoggedIn,
    getToken,
    getParsedToken,
    updateToken,
    getUsername,
    getUserId,
    getUserInfo,
    getRealm,
    getRealmAccess,
    hasRole,
    getAccountUrl,
    getLogoutUrl
  },
  hanko: {
    getDevices,
    registerWebauthn,
    verifyWebauthn,
    registerUaf,
    cancelUaf,
    getLastUafRequest,
    deregisterDevice,
    renameDevice
  },
  admin: adminClient
}
