const { spawn } = require('child_process');

let messageLength = null;
let messageBuffer = Buffer.alloc(0);

process.stdin.on('readable', () => {
  let chunk;
  while (null !== (chunk = process.stdin.read())) {
    messageBuffer = Buffer.concat([messageBuffer, chunk]);

    while (true) {
      if (messageLength === null) {
        if (messageBuffer.length < 4) {
          break;
        }
        messageLength = messageBuffer.readUInt32LE(0);
        messageBuffer = messageBuffer.slice(4);
      }

      if (messageBuffer.length < messageLength) {
        break;
      }

      const message = messageBuffer.slice(0, messageLength).toString('utf8');
      messageBuffer = messageBuffer.slice(messageLength);
      messageLength = null;

      let request;
      try {
        request = JSON.parse(message);
        executeAdb(request);
      } catch (e) {
        sendResponse({
          status: 'error',
          message: 'JSON parse error: ' + e.message,
          commandId: request ? request.commandId : undefined,
        });
      }
    }
  }
});

process.stdin.on('end', () => {
  process.exit(0);
});

function executeAdb(req) {
  let command, args;
  const commandId = req.commandId;

  if (req.command) {
    const cmdParts = req.command.split(' ');
    command = cmdParts[0];
    args = cmdParts.slice(1);
  } else {
    command = req.cmd || 'adb';
    args = req.args || [];
  }

  try {
    const child = spawn(command, args);

    let stdoutFull = '';
    let stderrFull = '';

    child.stdout.on('data', data => {
      const text = data.toString();
      stdoutFull += text;
    });

    child.stderr.on('data', data => {
      const text = data.toString();
      stderrFull += text;
    });

    child.on('close', code => {
      sendResponse({
        status: code === 0 ? 'success' : 'error',
        type: 'process_end',
        code: code,
        stdout: stdoutFull,
        stderr: stderrFull,
        commandId: commandId,
      });
    });

    child.on('error', error => {
      sendResponse({
        status: 'error',
        type: 'process_error',
        message: error.message,
        commandId: commandId,
      });
    });
  } catch (error) {
    sendResponse({
      status: 'error',
      type: 'spawn_error',
      message: `Spawn error: ${error.message}`,
      commandId: commandId,
    });
  }
}

function sendResponse(data) {
  try {
    const message = JSON.stringify(data);
    const length = Buffer.byteLength(message, 'utf8');
    const buffer = Buffer.alloc(4 + length);

    buffer.writeUInt32LE(length, 0);
    buffer.write(message, 4, 'utf8');

    process.stdout.write(buffer);
  } catch (error) {
    console.error(`Error sending response: ${error.message}`);
  }
}
