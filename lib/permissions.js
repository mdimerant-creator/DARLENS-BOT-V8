async function isAdmin(sock, jid, user){
  try{
    const g = await sock.groupMetadata(jid);
    const p = g.participants.find(x => x.id === user);
    return p && (p.admin === 'admin' || p.admin === 'superadmin');
  }catch(e){ return false; }
}
async function isBotAdmin(sock, jid){
  try{
    const g = await sock.groupMetadata(jid);
    const me = sock.user.id.split(':')[0] + '@s.whatsapp.net';
    const p = g.participants.find(x => x.id === me || x.id === sock.user.id);
    return p && (p.admin === 'admin' || p.admin === 'superadmin');
  }catch(e){ return false; }
}
module.exports = { isAdmin, isBotAdmin };
