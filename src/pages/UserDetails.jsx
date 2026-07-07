import {KeycloakService} from "../services/KeycloakService.js";
import {useCallback, useEffect, useState} from "react";
import {Link, useParams} from "react-router-dom";
import {Button, Col, Container, Row, Spinner, Table} from "react-bootstrap";
import {HankoWebAuthn} from "hanko-webauthn";
import {Trash} from "react-bootstrap-icons";
import EditDeviceModal from "../components/EditDeviceModal.jsx";
import QRCode from "qrcode";

function UserDetails() {
  const [devices, setDevices] = useState([]);
  const [lastUafRequest, setLastUafRequest] = useState(null);
  const [editedDevice, setEditedDevice] = useState(null);
  const [qrCode, setQrCode] = useState(null);
  const [showEditDeviceModal, setShowEditDeviceModal] = useState(false);
  const [devicesLoading, setDevicesLoading] = useState(false);
  const [lastUafRequestLoading, setLastUafRequestLoading] = useState(false);
  let { userId } = useParams();

  const fetchDevices = useCallback(() => {
    return KeycloakService.hanko.getDevices(userId);
  }, [userId]);

  const fetchLastUafRequest = useCallback(() => {
    return KeycloakService.hanko.getLastUafRequest(userId);
  }, [userId]);

  async function deregisterDevice(userId, deviceId, authenticatorType) {
    await KeycloakService.hanko.deregisterDevice(userId, deviceId, authenticatorType);
    const devices = await fetchDevices();
    setDevices(devices);
  }

  async function registerWebAuthn() {
    const registrationResponse = await KeycloakService.hanko.registerWebauthn(userId);
    const hankoWebAuthn = new HankoWebAuthn();
    const webauthnResponse = await hankoWebAuthn.createCredentials(registrationResponse.request);
    await KeycloakService.hanko.verifyWebauthn(userId, registrationResponse.id, webauthnResponse)
    const devices = await fetchDevices();
    setDevices(devices)
  }

  async function registerUaf() {
    setLastUafRequestLoading(true);
    const registrationResponse = await KeycloakService.hanko.registerUaf(userId);
    setLastUafRequest(registrationResponse);
    setLastUafRequestLoading(false);
  }

  async function cancelUaf() {
    const cancelResponse = await KeycloakService.hanko.cancelUaf(userId);
    setLastUafRequest(cancelResponse);
  }

  const handleShowEditDeviceModal = (device) => {
    setEditedDevice(device);
    setShowEditDeviceModal(true);
  }
  const handleCloseEditDeviceModal = () => {
    setEditedDevice(null);
    setShowEditDeviceModal(false);
  }

  const handleSaveDeviceEdit = (newName) => {
    KeycloakService.hanko.renameDevice(userId, editedDevice.deviceId, editedDevice.authenticatorType, newName)
      .then(fetchDevices)
      .then((devices) => {
        setDevices(devices);
        setEditedDevice(null);
        setShowEditDeviceModal(false);
      });
  }

  useEffect(() => {
    if (!lastUafRequest) {
      return;
    }
    QRCode.toDataURL(lastUafRequest.links.find(link => link.rel === "status").href).then((qrCodeData) => {
      setQrCode(qrCodeData);
    });
  }, [lastUafRequest]);

  useEffect(() => {
    setDevicesLoading(true);
    setLastUafRequestLoading(true);

    fetchDevices().then((devices) => {
      setDevices(devices);
    }).finally(() => setDevicesLoading(false));

    fetchLastUafRequest().then((request) => {
      if (request.status !== "OK") {
        setLastUafRequest(request);
      }
    }).finally(() => setLastUafRequestLoading(false));
  }, [fetchDevices, fetchLastUafRequest]);

  return (
    <>
      <Container fluid>
        <Row className="justify-content-between mb-3">
          <Col className="d-flex justify-content-start">
            <span>User: {userId}</span>
          </Col>
          <Col className="d-flex justify-content-end">
            <Link to="/users">Back to Users</Link>
          </Col>
        </Row>
        <Row>
          <Col>
            <h2>Devices:</h2>
          </Col>
        </Row>
        {devicesLoading ?
          <Row>
            <Col className="d-flex justify-content-center">
              <Spinner/>
              <span>Loading devices ...</span>
            </Col>
          </Row>
          :
          <Row>
            <Col className="d-flex">
              <Table striped hover className="text-center">
                <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">keyName</th>
                  <th scope="col">authenticator type</th>
                  <th scope="col">lastUsage</th>
                  <th scope="col">createdAt</th>
                  <th scope="col">authenticatorAttachment</th>
                  <th scope="col">deviceOS</th>
                  <th scope="col">osVersion</th>
                  <th scope="col">Delete</th>
                </tr>
                </thead>
                <tbody>
                {devices.length > 0 ? devices.map((device) => (
                  <tr key={device.deviceId}>
                    <td>{device.deviceId}</td>
                    <td><Button onClick={() => handleShowEditDeviceModal(device)} variant="link">{device.keyName}</Button></td>
                    <td>{device.authenticatorType}</td>
                    <td>{device.lastUsage}</td>
                    <td>{device.createdAt}</td>
                    <td>{device.authenticatorAttachment}</td>
                    <td>{device.deviceOS}</td>
                    <td>{device.osVersion}</td>
                    <td>
                      <Button variant="link" onClick={() => deregisterDevice(userId, device.deviceId, device.authenticatorType)}>
                        <Trash />
                      </Button>
                    </td>
                  </tr>
                )) :
                  <tr>
                    <td colSpan="9">
                      No device found
                    </td>
                  </tr>
                }
                </tbody>
              </Table>
            </Col>
          </Row>
        }
        <Row className="m-5">
          <Col className="d-flex justify-content-center">
            <Button className="m-2" onClick={registerWebAuthn}>Register Webauthn</Button>
            <Button className="m-2" onClick={registerUaf}>Register Uaf</Button>
          </Col>
        </Row>
        <Row>
          <Col>
            <h2>Last UAF/Authenticator App Request:</h2>
          </Col>
        </Row>
        {lastUafRequestLoading ?
          <Row>
            <Col className="d-flex justify-content-center">
              <Spinner/>
              <span>Loading request ...</span>
            </Col>
          </Row>
          :
          <Row>
            <Col className="d-flex">
              <Table striped hover className="text-center">
                <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Status</th>
                  <th scope="col">Cancel</th>
                  <th scope="col">QRCode</th>
                </tr>
                </thead>
                <tbody>
                {lastUafRequest ?
                  <tr >
                    <td>{lastUafRequest.id}</td>
                    <td>{lastUafRequest.status}</td>
                    <td>
                      <Button variant="link" onClick={cancelUaf} disabled={lastUafRequest.status !== "PENDING"}>
                        <Trash></Trash>
                      </Button>
                    </td>
                    <td>
                      <Button variant="link">
                        <img src={qrCode} />
                      </Button>
                    </td>
                  </tr>
                  :
                  <tr >
                    <td colSpan="4">No request found</td>
                  </tr>
                }
                </tbody>
              </Table>
            </Col>
          </Row>
        }
      </Container>
      <EditDeviceModal
        show={showEditDeviceModal}
        handleClose={handleCloseEditDeviceModal}
        handleSave={handleSaveDeviceEdit}
        device={editedDevice}/>
    </>
  )
}

export default UserDetails
