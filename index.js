require('dotenv').config();
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');
const config = require('./config');
const handler = require('./lib/handler');
const seen = new Set();

async function start(){
  const { state, saveCreds } = await useMultiFileAuthState('sessions4');
  const sock = makeWASocket({ 
    logger: pino({ level: 'silent' }), 
    auth: state, 
    printQRInTerminal: false, 
    browser: ['DARLENS BOT','Chrome','1.0'] 
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', async (u)=>{
    const { connection, lastDisconnect } = u;

    if(connection==='open') console.log('✅ DARLENS BOT konekte!');

    if(connection==='close'){
      const code = lastDisconnect?.error?.output?.statusCode;
      console.log('Dekonekte, kod:', code);
      if(code !== DisconnectReason.loggedOut){
        console.log('Ap rekonekte nan 5 segond...');
        setTimeout(start, 5000);
      } else {
        console.log('Ou dekonekte. Chanje sessions4 pou sessions5 epi relanse.');
      }
    }
  });

  sock.ev.on('messages.upsert', async (m)=>{
    const id = m.messages[0]?.key?.id;
    if(id && seen.has(id)) return;
    if(id){ seen.add(id); if(seen.size > 500) seen.clear(); }
    await handler(sock,m);
  });

  // PAIRING CODE - san QR, eseye 3 fwa
  if(!state.creds.registered){
    setTimeout(async ()=>{
      const num = (process.env.PAIRING_NUMBER || config.pairingNumber || '').replace(/[^0-9]/g, '');
      console.log('Ap mande kod pou nimewo:', num);
      if(!num){
        console.log('ERÈ: PAIRING_NUMBER vid! Mete l nan Render > Environment');
        return;
      }
      for(let i=1; i<=3; i++){
        try{ 
          const code = await sock.requestPairingCode(num); 
          console.log('\nKOD PAIRING OU:', code, '\n');
          break;
        }catch(e){ 
          console.log(`Eseye ${i}/3 echwe:`, e.message);
          await new Promise(r => setTimeout(r, 5000));
        }
      }
    }, 8000);
  } else {
    console.log('Deja anrejistre, ap tann koneksyon...');
  }
}

start();
console.log(`Demarrage ${config.botName} v${config.version}...`);
