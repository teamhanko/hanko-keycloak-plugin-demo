import { KeycloakService } from "../services/KeycloakService.js";
import {Container} from "react-bootstrap";

const Login = () => (
  <Container>
    <h1>Hello Anonymous!</h1>
    <p className="lead">Please authenticate yourself!</p>
    <p>
      <button className="btn btn-lg btn-primary" onClick={() => KeycloakService.user.doLogin()}>Login</button>
    </p>
  </Container>
)

export default Login
