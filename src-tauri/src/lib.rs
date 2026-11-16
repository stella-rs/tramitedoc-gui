mod logos;
mod system_routes;

use system_routes::{NoAssets, SystemRoutes};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let mut context = tauri::generate_context!();
    // /system/<slug>/ → the prerendered /system/_/ page (same rewrite as nginx.conf)
    let embedded = context.set_assets(Box::new(NoAssets));
    context.set_assets(Box::new(SystemRoutes(embedded)));

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![
            logos::get_logo_status,
            logos::save_logo,
            logos::reset_logo,
        ])
        .run(context)
        .expect("error while running tauri application");
}
