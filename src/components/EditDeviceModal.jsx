import {Button, Modal} from "react-bootstrap";
import {useState} from "react";

function EditDeviceModal(props) {
  const [deviceName, setDeviceName] = useState(props.device ? props.device.keyName : '');

  const handleSave = (deviceName) => {
    props.handleSave(deviceName);
    setDeviceName('');
  }

  const handleClose = () => {
    setDeviceName('');
    props.handleClose();
  }

  return (
    <Modal show={props.show} onHide={handleClose} animation={false}>
      <Modal.Header>
        <Modal.Title>Rename device</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <input value={deviceName}
               onChange={(event) => {
                 setDeviceName(event.target.value);
               }}>
        </input>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>
          Close
        </Button>
        <Button variant="primary" onClick={() => handleSave(deviceName)}>
          Save Changes
        </Button>
      </Modal.Footer>
    </Modal>
  )
}

export default EditDeviceModal;
