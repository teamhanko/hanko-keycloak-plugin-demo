import {Container, Navbar} from "react-bootstrap";
import {Link, Outlet} from "react-router-dom";
import {KeycloakService} from "../services/KeycloakService.js";

function PageLayout() {
  return (
    <>
      <Navbar expand="lg" className="bg-body-tertiary">
        <Container fluid>
          <Navbar.Brand>Hanko Keycloak Demo</Navbar.Brand>
          {KeycloakService.user.isLoggedIn() ?
            <>
              <Navbar.Toggle aria-controls="basic-navbar-nav" />
              <Navbar.Collapse className="justify-content-start">
                <Navbar.Text className="me-3">
                  Realm: {KeycloakService.user.getRealm()}
                </Navbar.Text>
                <Navbar.Text className="me-3">
                  Signed in as: <a href={KeycloakService.user.getAccountUrl()}>{KeycloakService.user.getUsername()}</a>
                </Navbar.Text>
              </Navbar.Collapse>
              <Navbar.Collapse className="justify-content-end">
              <Link to={KeycloakService.user.getLogoutUrl()}>Sign out</Link>
              </Navbar.Collapse>
            </>
            : null
          }
        </Container>
      </Navbar>
      <main className="p-10">
        <Container fluid className="mt-5">
          <Outlet />
        </Container>
      </main>
    </>
  )
}

export default PageLayout
