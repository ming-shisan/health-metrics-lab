// Electron 主进程：加载 Vite 构建产物 dist/index.html
// 用 CommonJS 是因为 package.json 里 "type": "module"
const { app, BrowserWindow, shell, Menu } = require('electron')
const path = require('node:path')

const isDev = !app.isPackaged && process.env.ELECTRON_DEV === '1'

function createWindow() {
  const win = new BrowserWindow({
    width: 1180,
    height: 820,
    minWidth: 900,
    minHeight: 640,
    backgroundColor: '#f2f7f6',
    title: '健康指标实验室',
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  })

  if (isDev) {
    win.loadURL('http://127.0.0.1:5173')
  } else {
    // base: './' 配合 hash 路由，file:// 下也能正常跳转
    win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
  }

  // 页面里的外链交给系统浏览器打开
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })
}

Menu.setApplicationMenu(null)

app.whenReady().then(() => {
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
