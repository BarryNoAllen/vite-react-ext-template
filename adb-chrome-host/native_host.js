const { spawn, execSync } = require('child_process');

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
        if (request.type === 'openFilePicker') {
          if (request.mode === 'folder') {
            openFolderPicker(request);
          } else {
            openFilePicker(request);
          }
        } else if (request.type === 'openFolderAndSelectFile') {
          openFolderAndSelectFile(request);
        } else {
          executeAdb(request);
        }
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

function openFilePicker(req) {
  try {
    const result = execSync(
      'powershell -Command "' +
        '[Console]::OutputEncoding = [System.Text.Encoding]::UTF8; ' +
        '[void] [System.Reflection.Assembly]::LoadWithPartialName(' +
        "'System.Windows.Forms'); " +
        '[System.Threading.Thread]::CurrentThread.CurrentUICulture = ' +
        '[System.Globalization.CultureInfo]::GetCultureByName(' +
        "'zh-CN'); " +
        '$f = New-Object System.Windows.Forms.OpenFileDialog; ' +
        '$f.ValidateNames = $false; ' +
        '$f.CheckFileExists = $false; ' +
        '$f.CheckPathExists = $true; ' +
        "$f.Title = '选择文件'; " +
        "if ($f.ShowDialog() -eq 'OK') { " +
        '[System.IO.Path]::GetFullPath($f.FileName) ' +
        "} else { '' }\"",
      { encoding: 'utf8', timeout: 60000 }
    ).trim();

    sendResponse({
      status: 'success',
      type: 'file_picker_result',
      path: result || null,
      commandId: req.commandId,
    });
  } catch (error) {
    sendResponse({
      status: 'error',
      type: 'file_picker_error',
      message: error.message,
      commandId: req.commandId,
    });
  }
}

function openFolderPicker(req) {
  try {
    const result = execSync(
      'powershell -Command "' +
        '[Console]::OutputEncoding = [System.Text.Encoding]::UTF8; ' +
        '[void] [System.Reflection.Assembly]::LoadWithPartialName(' +
        "'System.Windows.Forms'); " +
        '[System.Threading.Thread]::CurrentThread.CurrentUICulture = ' +
        '[System.Globalization.CultureInfo]::GetCultureByName(' +
        "'zh-CN'); " +
        '$f = New-Object System.Windows.Forms.OpenFileDialog; ' +
        '$f.ValidateNames = $false; ' +
        '$f.CheckFileExists = $false; ' +
        '$f.CheckPathExists = $true; ' +
        "$f.Title = '选择文件夹'; " +
        "$f.FileName = '选择文件夹'; " +
        "if ($f.ShowDialog() -eq 'OK') { " +
        '$dir = [System.IO.Path]::GetDirectoryName($f.FileName); ' +
        "if ($dir) { [System.IO.Path]::GetFullPath($dir) } else { '' } " +
        "} else { '' }\"",
      { encoding: 'utf8', timeout: 60000 }
    ).trim();

    sendResponse({
      status: 'success',
      type: 'folder_picker_result',
      path: result || null,
      commandId: req.commandId,
    });
  } catch (error) {
    sendResponse({
      status: 'error',
      type: 'folder_picker_error',
      message: error.message,
      commandId: req.commandId,
    });
  }
}

function openFolderAndSelectFile(req) {
  try {
    const filePath = req.filePath;
    if (process.platform === 'win32') {
      const fs = require('fs');
      const stat = fs.statSync(filePath);
      if (stat.isDirectory()) {
        execSync(`explorer "${filePath}"`);
      } else {
        execSync(`explorer /select,"${filePath}"`);
      }
    } else {
      execSync(`open -R "${filePath}"`);
    }
    sendResponse({
      status: 'success',
      type: 'open_folder_result',
      commandId: req.commandId,
    });
  } catch (error) {
    sendResponse({
      status: 'error',
      type: 'open_folder_error',
      message: error.message,
      commandId: req.commandId,
    });
  }
}

function executeAdb(req) {
  let command, args;
  const commandId = req.commandId;

  if (req.command) {
    const cmdParts = req.command.match(/(?:[^\s"]+|"[^"]*"|'[^']*')+/g) || [];
    command = cmdParts[0];
    args = cmdParts.slice(1).map(arg => {
      if (
        (arg.startsWith('"') && arg.endsWith('"')) ||
        (arg.startsWith("'") && arg.endsWith("'"))
      ) {
        return arg.slice(1, -1);
      }
      return arg;
    });
  } else {
    command = req.cmd || 'adb';
    args = req.args || [];
  }

  try {
    let child;

    if (process.platform === 'win32' && (command === 'adb' || command.endsWith('adb.exe'))) {
      const escapedArgs = args.map(arg => {
        const escaped = arg.replace(/"/g, '`"');
        return `"${escaped}"`;
      });
      const psCommand = `$OutputEncoding = [System.Text.Encoding]::UTF8; [Console]::OutputEncoding = [System.Text.Encoding]::UTF8; & adb ${escapedArgs.join(' ')}`;
      child = spawn('powershell.exe', ['-NoProfile', '-Command', psCommand]);
    } else {
      child = spawn(command, args);
    }

    let stdoutFull = '';
    let stderrFull = '';
    let stdoutBuffer = '';
    let stderrBuffer = '';

    child.stdout.on('data', data => {
      const text = data.toString();
      stdoutFull += text;
      stdoutBuffer += text;
      const lines = stdoutBuffer.split(/\r?\n/);
      stdoutBuffer = lines.pop() || '';

      for (const line of lines) {
        if (line.trim()) {
          sendResponse({
            status: 'success',
            type: 'log_line',
            source: 'stdout',
            line: line,
            commandId: commandId,
          });
        }
      }
    });

    child.stderr.on('data', data => {
      const text = data.toString();
      stderrFull += text;
      stderrBuffer += text;
      const lines = stderrBuffer.split(/\r?\n/);
      stderrBuffer = lines.pop() || '';

      for (const line of lines) {
        if (line.trim()) {
          sendResponse({
            status: 'error',
            type: 'log_line',
            source: 'stderr',
            line: line,
            commandId: commandId,
          });
        }
      }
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
