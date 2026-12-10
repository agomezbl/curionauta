/* Rincón del Abuelo: dónde está su servidor (la Edge Function «abuelo» del proyecto de Supabase de la Estación).
   La clave «publishable» es pública por diseño; lo que protege los datos es el código de 4 cifras y las sesiones
   de la propia función. Las claves de la IA nunca están aquí: viven como secretos en Supabase. */
window.ABUELO = {
  url: 'https://rkunylxrbnndijyvisfj.supabase.co/functions/v1/abuelo',
  clavePublica: 'sb_publishable_KhfVpiIf3dmRJ7C9ZJcwEw_ypS98OM7'
};
