// Kun i Android- og iOS-appen. Gør ingenting i en browser.
{
  const cap = window.capacitorExports;
  if (cap?.Capacitor.isNativePlatform()) {
    const NativeApp = cap.registerPlugin('App');
    if (cap.Capacitor.getPlatform() === 'android')
      NativeApp.addListener('backButton', () => { if (!App.back()) NativeApp.exitApp(); });
    // LIGHT = mørke ikoner i statuslinjen; de kan ses på både gul og grøn.
    cap.SystemBars?.setStyle({ style: 'LIGHT' }).catch(() => {});
  }
}
