import pkg from 'tiktok-live-connector';
const { WebcastPushConnection } = pkg;
import { createClient } from '@supabase/supabase-js';

const tiktokUsername = process.env.TIKTOK_USERNAME;
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!tiktokUsername || !supabaseUrl || !supabaseAnonKey) {
  console.error('Faltan datos de configuración: usuario o credenciales de Supabase.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);
const connection = new WebcastPushConnection(tiktokUsername);

async function pushEvent(eventType, payload) {
  const { error } = await supabase.from('ucl_teams').insert([
    {
      event_type: eventType,
      username: payload.uniqueId || null,
      nickname: payload.nickname || null,
      data: payload,
      created_at: new Date().toISOString(),
    },
  ]);

  if (error) {
    console.error('Error guardando en Supabase:', error.message);
  }
}

connection
  .connect()
  .then((state) => {
    console.log(`Conectado al directo de @${tiktokUsername} (Room ID: ${state.roomId})`);
  })
  .catch((err) => {
    console.error('Error al conectar con TikTok:', err);
  });

connection.on('chat', (data) => {
  console.log(`[Chat] ${data.uniqueId}: ${data.comment}`);
  pushEvent('chat', data);
});

connection.on('gift', (data) => {
  console.log(`[Regalo] ${data.uniqueId} envió ${data.giftName}`);
  pushEvent('gift', data);
});

connection.on('like', (data) => {
  console.log(`[Like] ${data.uniqueId} dio likes`);
  pushEvent('like', data);
});

connection.on('error', (err) => {
  console.error('Error en la conexión de TikTok:', err);
});
