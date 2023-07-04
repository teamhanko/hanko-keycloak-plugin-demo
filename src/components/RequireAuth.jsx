import {KeycloakService} from "../services/KeycloakService.js";
import {Navigate, Outlet} from "react-router-dom";

function RequireAuth({ redirectTo }) {
  let isLoggedIn = KeycloakService.user.isLoggedIn();
  return isLoggedIn ? <Outlet /> : <Navigate to={redirectTo} />;
}

export default RequireAuth

