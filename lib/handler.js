const { frame } = require('./formatter');
const { getLang, setLang, T } = require('./language');
const config = require('../config');
const menus = require('./menus');
const startTime = Date.now();
function uptime(){ const s=Math.floor((Date.now()-startTime)/1000); const h=Math.floor(s/3600), m=Math.floor((s%3600)/60), sec=s%60; return `${h}h ${m}m ${sec}s`; }
async function handler(sock, m){
  try{
    if(!m.messages) return;
    const msg=m.messages[0];
    if(!msg.message || msg.key.fromMe) return;
    const jid=msg.key.remoteJid;
    const text=msg.message.conversation || msg.message.extendedTextMessage?.text || msg.message.imageMessage?.caption || msg.message.videoMessage?.caption || '';
    if(!text.startsWith('.')) return;
    const args=text.slice(1).trim().split(/\s+/);
    const cmd=args.shift().toLowerCase();
    const lang=getLang(jid);
    const t=T[lang]||T.fr;
    const reply=(title,body)=>sock.sendMessage(jid,{text:frame(title,body)},{quoted:msg});
    const menuKeys=['menu','menugroup','menubot','menulogo','menuconverter','menuaudio','menudownloader','menuai','menuanime','menupies','menufun','menugames','menustalk','menupremium'];
    if(menuKeys.includes(cmd)) return sock.sendMessage(jid,{text:menus[cmd]()},{quoted:msg});
    if(cmd==='ping'){
      const start=Date.now(); await sock.sendPresenceUpdate('available',jid); const ms=Date.now()-start;
      return reply('💻 *PING*', `➣ *VITESSE:* ${ms}ms\n➣ *OWNER:* ${config.ownerName}\n➣ *VERSION:* ${config.version}\n➣ *PREFIX:* ${config.prefix}\n➣ *UPTIME:* ${uptime()}\n➣ *MODE:* 🌍 Public`);
    }
    if(cmd==='alive'||cmd==='runtime'){
      const d=new Date().toLocaleString('fr-FR',{timeZone:config.timezone});
      return reply('💻 *INFO BOT*', `➣ *OWNER:* ${config.ownerName}\n➣ *VERSION:* ${config.version}\n➣ *PREFIX:* ${config.prefix}\n➣ *DATE:* ${d}\n➣ *UPTIME:* ${uptime()}\n➣ *RUNTIME:* ${uptime()}\n➣ *MODE:* 🌍 Public`);
    }
    if(cmd==='owner') return reply('👑 *OWNER*', `➣ *OWNER:* ${config.ownerName}\n➣ *NUMERO:* ${config.ownerNumber}\n➣ *BOT:* ${config.botName}`);
    if(cmd==='repo') return reply('💻 *REPO*', '➣ *BOT:* DARLENS BOT V8\n➣ *OWNER:* Darlenx');
    if(cmd==='lang'){
      const l=(args[0]||'').toLowerCase();
      if(l!=='fr'&&l!=='en') return reply('🌐 *LANG*', t.needArgs+'\n➣ *.lang fr / .lang en*');
      setLang(jid,l); return reply('🌐 *LANG*', l==='fr'?T.fr.langSet:T.en.langSet);
    }
    return reply('❌ *ERREUR*', t.unknown+` (${cmd})`);
  }catch(e){ console.log('Handler error:', e.message); }
}
module.exports=handler;
