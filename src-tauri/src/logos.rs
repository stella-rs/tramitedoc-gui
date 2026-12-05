//! Stamp logo commands; the agent reads these files from a fixed path the Tauri fs plugin can't scope.

use base64::{engine::general_purpose::STANDARD as BASE64, Engine as _};
use std::fs;
use std::path::PathBuf;
use tauri::Manager;

fn assets_dir() -> PathBuf {
    #[cfg(target_os = "windows")]
    {
        PathBuf::from(r"C:\Tramitedoc\assets")
    }
    #[cfg(target_os = "macos")]
    {
        let home = std::env::var("HOME").unwrap_or_default();
        PathBuf::from(home).join("Library/Application Support/tramitedoc/assets")
    }
    #[cfg(all(unix, not(target_os = "macos")))]
    {
        let home = std::env::var("HOME").unwrap_or_default();
        PathBuf::from(home).join(".config/tramitedoc/assets")
    }
}

/// Same mapping as HORIZONTAL_LOGO / VERTICAL_LOGO in the agent's config.py.
fn filename_for(kind: &str) -> Result<&'static str, String> {
    match kind {
        "firma" => Ok("logo.png"),
        "visto_bueno" => Ok("logo-vb.png"),
        other => Err(format!("Tipo de logo desconocido: {other}")),
    }
}

#[derive(serde::Serialize)]
pub struct LogoStatus {
    exists: bool,
    data_url: Option<String>,
    path: String,
}

#[tauri::command]
pub fn get_logo_status(kind: String) -> Result<LogoStatus, String> {
    let filename = filename_for(&kind)?;
    let path = assets_dir().join(filename);
    if path.exists() {
        let bytes =
            fs::read(&path).map_err(|e| format!("No se pudo leer {}: {e}", path.display()))?;
        let data_url = format!("data:image/png;base64,{}", BASE64.encode(&bytes));
        Ok(LogoStatus {
            exists: true,
            data_url: Some(data_url),
            path: path.display().to_string(),
        })
    } else {
        Ok(LogoStatus {
            exists: false,
            data_url: None,
            path: path.display().to_string(),
        })
    }
}

#[tauri::command]
pub fn save_logo(kind: String, bytes: Vec<u8>) -> Result<(), String> {
    let filename = filename_for(&kind)?;
    let dir = assets_dir();
    fs::create_dir_all(&dir).map_err(|e| format!("No se pudo crear {}: {e}", dir.display()))?;
    let dest = dir.join(filename);
    fs::write(&dest, &bytes).map_err(|e| format!("No se pudo guardar {}: {e}", dest.display()))
}

/// Restores the logo bundled with the app (bundle.resources in tauri.conf.json, under "assets/").
#[tauri::command]
pub fn reset_logo(app: tauri::AppHandle, kind: String) -> Result<(), String> {
    let filename = filename_for(&kind)?;
    let resource_path = app
        .path()
        .resolve(
            format!("assets/{filename}"),
            tauri::path::BaseDirectory::Resource,
        )
        .map_err(|e| format!("No se pudo ubicar el recurso empaquetado: {e}"))?;
    let bytes = fs::read(&resource_path).map_err(|e| {
        format!(
            "No se encontró el logo original empaquetado ({}): {e}",
            resource_path.display()
        )
    })?;
    let dir = assets_dir();
    fs::create_dir_all(&dir).map_err(|e| format!("No se pudo crear {}: {e}", dir.display()))?;
    fs::write(dir.join(filename), &bytes).map_err(|e| e.to_string())
}
