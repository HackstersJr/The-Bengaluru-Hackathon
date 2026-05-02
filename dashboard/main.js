const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow () {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    },
    // Frameless window can be used for ultra-sleek, but standard window is safer for now.
    // frame: false 
  });

  win.loadFile('index.html');
  
  // START SENTINEL BACKEND
  const { spawn } = require('child_process');
  const backendPath = path.join(__dirname, '..', 'backend', 'main.py');
  const pythonProcess = spawn('python', [backendPath]);

  pythonProcess.stdout.on('data', (data) => console.log(`Backend: ${data}`));
  pythonProcess.stderr.on('data', (data) => console.error(`Backend Error: ${data}`));

  app.on('will-quit', () => {
    pythonProcess.kill();
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
