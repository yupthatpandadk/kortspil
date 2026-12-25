// Kun i Android- og iOS-appen. Gør ingenting i en browser.
{
  const cap = window.capacitorExports;
  if (cap?.Capacitor.isNativePlatform()) {
    const NativeApp = cap.registerPlugin('App');
    if (cap.Capacitor.getPlatform() === 'android')
      NativeApp.addListener('backButton', () => { if (!App.back()) NativeApp.exitApp(); });
    // Statuslinjens ikoner følger skærmens tekstfarve: LIGHT = mørke ikoner, DARK = lyse ikoner.
    let foer;
    App.statuslinje = farve => {
      const style = farve === 'rgb(255, 255, 255)' ? 'DARK' : 'LIGHT';
      if (style !== foer) cap.SystemBars?.setStyle({ style: foer = style }).catch(() => {});
    };
  }
}
