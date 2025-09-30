// main.js
const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs");

const historyFile = path.join(app.getPath("userData"), "history.json");

function createWindow() {
  const win = new BrowserWindow({
    width: 1000,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  win.loadFile("splash.html"); // 👈 app start hone par splash → login → dashboard
}

// 🟢 save-history
ipcMain.on("save-history", (event, entry) => {
  let data = [];
  if (fs.existsSync(historyFile)) {
    data = JSON.parse(fs.readFileSync(historyFile));
  }

  const user = "User"; // agar session.json use karna hai to yahan load karlo
  data.push(user + " → " + entry + " - " + new Date().toLocaleString());

  fs.writeFileSync(historyFile, JSON.stringify(data, null, 2));
});

// 🟢 get-history
ipcMain.handle("get-history", () => {
  if (fs.existsSync(historyFile)) {
    return JSON.parse(fs.readFileSync(historyFile));
  }
  return [];
});

// 🟢 clear-history
ipcMain.on("clear-history", () => {
  fs.writeFileSync(historyFile, JSON.stringify([], null, 2));
});

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
