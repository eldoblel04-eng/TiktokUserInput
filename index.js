import { TikTokLiveConnection } from 'tiktok-live-connector';
import { createClient } from '@supabase/supabase-js';

const tiktokUsername = 'El_primo_de_bean';
const supabaseUrl = 'https://mkxqjskivitrzmkfhibh.supabase.co';
const supabaseAnonKey = 'sb_publishable_s-ffrLl_aRBL6k9XFGlyMg_8M7lR2X7';

if (!tiktokUsername || !supabaseUrl || !supabaseAnonKey) {
  console.error('Faltan datos de configuración: usuario o credenciales de Supabase');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);
const connection = new TikTokLiveConnection(tiktokUsername);

async function pushEvent(eventType, payload) {
  const { error } = await supabase.from('ucl_teams').insert({
    event_type: eventType,
    username: payload.uniqueId || null,
    nickname: payload.nickname || null,
    data: payload,
    created_at: new Date().toISOString(),
  });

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
    console.error('Error al conectar con TikTok:', err.message);
  });

connection.on('chat', (data) => {
  console.log(`[Chat] ${data.uniqueId}: ${data.comment}`);
  pushEvent('chat', data);
});

connection.on('gift', (data) => {
  console.log(`[Regalo] ${data.uniqueId} envió ${data.giftName} x${data.repeatCount}`);
  pushEvent('gift', data);
});

connection.on('like', (data) => {
  pushEvent('like', data);
});

connection.on('error', (err) => {
  console.error('Error en la conexión de TikTok:', err);
});
