/**
 * Prepara el proyecto Android (carpeta android/, creada con "npx cap add android"):
 *  - agrega los permisos de cámara y ubicación (plugins Camera y Geolocation);
 *  - permite llamar a la API por http (json-server) desde el celular.
 * Se puede ejecutar varias veces: no repite lo que ya está.
 */
const fs = require('fs');
const ruta = 'android/app/src/main/AndroidManifest.xml';

if (!fs.existsSync(ruta)) {
  console.error('No existe ' + ruta + '. Primero ejecuta: npx cap add android');
  process.exit(1);
}

let xml = fs.readFileSync(ruta, 'utf8');
const lineas = [
  '<uses-permission android:name="android.permission.CAMERA" />',
  '<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />',
  '<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />',
  '<uses-feature android:name="android.hardware.camera" android:required="false" />',
  '<uses-feature android:name="android.hardware.location.gps" android:required="false" />',
];
const faltan = lineas.filter(l => !xml.includes(l.match(/android:name="([^"]+)"/)[1]));
if (faltan.length) {
  xml = xml.replace('</manifest>', faltan.map(l => '    ' + l).join('\n') + '\n</manifest>');
}
if (!xml.includes('usesCleartextTraffic')) {
  xml = xml.replace('<application', '<application\n        android:usesCleartextTraffic="true"');
}
fs.writeFileSync(ruta, xml);
console.log('Listo: AndroidManifest.xml con permisos de cámara y ubicación, y acceso http a la API.');
