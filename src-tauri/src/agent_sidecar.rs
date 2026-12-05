//! macOS/Linux: starts the agent bundled with the app (externalBin) when none answers on 8765.
//! On Windows the installer registers the agent as a scheduled task (windows/install-agent.bat).

use std::net::{SocketAddr, TcpStream};
use std::path::PathBuf;
use std::process::{Child, Command, Stdio};
use std::sync::Mutex;
use std::time::Duration;

use tauri::Manager;

const AGENT_ADDR: ([u8; 4], u16) = ([127, 0, 0, 1], 8765);
const AGENT_NAME: &str = "tramitedoc-agent";

/// Agent process started by the app; killed when the app exits.
#[derive(Default)]
pub struct AgentChild(Mutex<Option<Child>>);

fn agent_running() -> bool {
    TcpStream::connect_timeout(&SocketAddr::from(AGENT_ADDR), Duration::from_millis(300)).is_ok()
}

/// Tauri copies externalBin next to the app binary, without the target-triple suffix.
fn sidecar_path() -> Option<PathBuf> {
    let path = std::env::current_exe().ok()?.parent()?.join(AGENT_NAME);
    path.exists().then_some(path)
}

/// Same folder the agent reads (config.rs::assets_path) and logos.rs writes.
fn assets_dir() -> PathBuf {
    let home = PathBuf::from(std::env::var("HOME").unwrap_or_default());
    if cfg!(target_os = "macos") {
        home.join("Library/Application Support/tramitedoc/assets")
    } else {
        home.join(".config/tramitedoc/assets")
    }
}

/// Copies the bundled logos and font only where the user has none (never overwrites theirs).
fn seed_assets(app: &tauri::AppHandle) {
    let Ok(bundled) = app.path().resource_dir().map(|d| d.join("assets")) else {
        return;
    };
    let dest = assets_dir();
    if std::fs::create_dir_all(&dest).is_err() {
        return;
    }
    for name in ["logo.png", "logo-vb.png", "LiberationSans-Regular.ttf"] {
        let target = dest.join(name);
        if !target.exists() {
            let _ = std::fs::copy(bundled.join(name), target);
        }
    }
}

pub fn start(app: &tauri::AppHandle) {
    seed_assets(app);
    if agent_running() {
        return; // an installed agent (launchd/systemd) or another window already serves 8765
    }
    let Some(path) = sidecar_path() else {
        eprintln!("No se encontró el agente empaquetado junto a la aplicación");
        return;
    };
    match Command::new(&path)
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .spawn()
    {
        Ok(child) => *app.state::<AgentChild>().0.lock().unwrap() = Some(child),
        Err(e) => eprintln!("No se pudo iniciar el agente ({}): {e}", path.display()),
    }
}

pub fn stop(app: &tauri::AppHandle) {
    if let Some(mut child) = app.state::<AgentChild>().0.lock().unwrap().take() {
        let _ = child.kill();
        let _ = child.wait();
    }
}
