import {KeycloakService} from "../services/KeycloakService.js";
import {Navigate} from "react-router-dom";
import Login from "../pages/Login.jsx";

function OnLoggedIn({ redirectTo }) {
  let isLoggedIn = KeycloakService.user.isLoggedIn();
  return isLoggedIn ? <Navigate to={redirectTo} /> : <Login />;
}

export default OnLoggedIn

