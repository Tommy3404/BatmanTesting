// index.js
const express = require('express');
const crypto = require('crypto');

const app = express();
const port = 3001;

let batSignalStatus = false;


const VALID_HASH = crypto.createHash('sha256').update("JimGordan", 'utf8').digest('hex');


function toggleBatSignal(action) {
  if (action === 'ON') {
    batSignalStatus = true;
    return { success: true, message: "The Bat-signal is now ON. Batman is on his way!" };
  } else if (action === 'OFF') {
    batSignalStatus = false;
    return { success: true, message: "The Bat-signal is now OFF. Gotham is safe... for now." };
  } else {
    return { success: false, message: "Invalid action. Use 'ON' or 'OFF'." };
  }
}

function getBatSignalStatus() {
  return batSignalStatus;
}

app.use(express.json());


app.get('/batsignal', (req, res) => {
  if (batSignalStatus) {
    res.json({ status: "ON", message: "The Bat-signal is shining brightly!" });
  } else {
    res.json({ status: "OFF", message: "The Bat-signal is currently off." });
  }
});


app.post('/batsignal', (req, res) => {
  const { action, key } = req.body;

  const computedHash = crypto.createHash('sha256').update(key || '', 'utf8').digest('hex');

  if (!key || computedHash !== VALID_HASH) {
    return res.status(403).json({
      success: false,
      message: "Access denied. Only Commissioner Gordon can activate the Bat-signal!"
    });
  }

  const result = toggleBatSignal(action);
  if (!result.success) {
    return res.status(400).json(result);
  }

  res.json(result);
});

if (require.main === module) {
  app.listen(port, () => console.log(`Batman API running at http://localhost:${port}`));
}

module.exports = { app, toggleBatSignal, getBatSignalStatus, VALID_HASH };
