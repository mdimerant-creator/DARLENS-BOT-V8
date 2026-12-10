require('dotenv').config();
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');
const qrcode = require('qrcode-terminal');
const config = require('./config');
const handler = require('./lib/handler');
const seen = new Set();
async function start(){
  const { state, saveCreds } = await useMultiFileAuthState('sessions');
  const sock = makeWASocket({ logger: pino({ level: 'silent' }), auth: state, printQRInTerminal: false, browser: ['DARLENS BOT','Chrome','1.0'] });
  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', async (u)=>{
    const { connection, lastDisconnect, qr } = u;
    if(qr){ console.log('\n--- SCANNE QR SA A ---\n'); qrcode.generate(qr,{small:true}); }
    if(connection==='open') console.log('✅ DARLENS BOT konekte!');
    if(connection==='close'){
      const code=lastDisconnect?.error?.output?.statusCode;
      console.log('Dekonekte, kod:',code);
      if(code!==DisconnectReason.loggedOut){ console.log('Ap rekonekte nan 5 segond...'); setTimeout(start,5000); }
      else console.log('Ou dekonekte. Efase sessions/ epi relanse node index.js');
    }
  });
  sock.ev.on('messages.upsert', async (m)=>{
    const id=m.messages[0]?.key?.id;
    if(id && seen.has(id)) return;
    if(id){ seen.add(id); if(seen.size>500) seen.clear(); }
    await handler(sock,m);
  });
  if(config.pairing && config.pairingNumber && !state.creds.registered){
    setTimeout(async ()=>{
      try{ const code=await sock.requestPairingCode(config.pairingNumber); console.log('\nKOD PAIRING OU:',code,'\n'); }catch(e){ console.log('Pairing echwe:',e.message); }
    },3000);
  }
}
start();
console.log(`Demarrage ${config.botName} v${config.version}...`);
