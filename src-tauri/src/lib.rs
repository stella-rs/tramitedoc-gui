#[cfg(not(windows))]
mod agent_sidecar;
mod logos;
mod system_routes;

use system_routes::{NoAssets, SystemRoutes};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let mut context = tauri::generate_context!();
    // /system/<slug>/ and /tenant/<slug>/ → the prerendered /system/_/ and /tenant/_/ pages (same rewrite as nginx.conf)
    let embedded = context.set_assets(Box::new(NoAssets));
    context.set_assets(Box::new(SystemRoutes(embedded)));

    let builder = tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![
            logos::get_logo_status,
            logos::save_logo,
            logos::reset_logo,
        ]);

    // macOS/Linux: the app starts its bundled agent; Windows installs it as a scheduled task
    #[cfg(not(windows))]
    let builder = builder
        .manage(agent_sidecar::AgentChild::default())
        .setup(|app| {
            agent_sidecar::start(app.handle());
            Ok(())
        });

    builder
        .build(context)
        .expect("error while running tauri application")
        .run(|_app, _event| {
            #[cfg(not(windows))]
            if let tauri::RunEvent::Exit = _event {
                agent_sidecar::stop(_app);
            }
        });
}
