require('dotenv').config();
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');
const config = require('./config');
const handler = require('./lib/handler');
const seen = new Set();

async function start(){
  const { state, saveCreds } = await useMultiFileAuthState('sessions5');
  const sock = makeWASocket({ 
    logger: pino({ level: 'silent' }), 
    auth: state, 
    printQRInTerminal: false, 
    browser: ['DARLENS BOT','Chrome','1.0'] 
  });

  sock.ev.on('creds.update', saveCreds);

  let pairingDemande = false;

  sock.ev.on('connection.update', async (u)=>{
    const { connection, lastDisconnect } = u;

    // PAIRING CODE - mande l lè WhatsApp pare
    if(connection === 'connecting' && !state.creds.registered && !pairingDemande){
      pairingDemande = true;
      const num = (process.env.PAIRING_NUMBER || config.pairingNumber || '').replace(/[^0-9]/g, '');
      console.log('Ap mande kod pou nimewo:', num);
      await new Promise(r => setTimeout(r, 2000));
      try{
        const code = await sock.requestPairingCode(num);
        console.log('\nKOD PAIRING OU:', code, '\n');
      }catch(e){
        console.log('Pairing echwe:', e.message);
        pairingDemande = false;
      }
    }

    if(connection==='open') console.log('✅ DARLENS BOT konekte!');

    if(connection==='close'){
      const code = lastDisconnect?.error?.output?.statusCode;
      console.log('Dekonekte, kod:', code);
      if(code !== DisconnectReason.loggedOut){
        console.log('Ap rekonekte nan 5 segond...');
        setTimeout(start, 5000);
      } else {
        console.log('Ou dekonekte. Chanje sessions5 pou sessions6 epi relanse.');
      }
    }
  });

  sock.ev.on('messages.upsert', async (m)=>{
    const id = m.messages[0]?.key?.id;
    if(id && seen.has(id)) return;
    if(id){ seen.add(id); if(seen.size > 500) seen.clear(); }
    await handler(sock,m);
  });
}

start();
console.log(`Demarrage ${config.botName} v${config.version}...`);
