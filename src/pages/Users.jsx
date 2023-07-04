import {useEffect, useState} from "react";
import {KeycloakService} from "../services/KeycloakService.js";
import {Col, Container, Row, Spinner, Table} from "react-bootstrap";
import {Link} from "react-router-dom";
import {Pencil} from "react-bootstrap-icons";

function Users() {
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false)

  const fetchUsers = () => {
    return KeycloakService.admin.users.find({ first: 0, max: 10 });
  }

  useEffect( () => {
    setUsersLoading(true)
    fetchUsers().then((users) => {
      setUsers(users);
      setUsersLoading(false)
    })
  }, [])

  return (
    <>
      <Container fluid flex>
        <Row>
          <Col>
            <h2>Users:</h2>
          </Col>
        </Row>
        {usersLoading ?
          <Row justify-content-center>
            <Col className="d-flex justify-content-center">
              <Spinner />
              <span>Loading users ...</span>
            </Col>
          </Row>
          :
          <Row>
            <Col className="d-flex">
              <Table striped hover>
                <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Username</th>
                  <th scope="col">Details</th>
                </tr>
                </thead>
                <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.id}</td>
                    <td>{user.username}</td>
                    <td>
                      <Link to={`/users/${user.id}`}><Pencil/></Link>
                    </td>
                  </tr>
                ))}
                </tbody>
              </Table>
            </Col>
          </Row>
        }
      </Container>
    </>
  )
}

export default Users
