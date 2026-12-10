require('dotenv').config();
module.exports = {
  botName: 'DARLENS BOT',
  ownerName: 'Darlenx',
  ownerNumber: process.env.OWNER_NUMBER || '50900000000',
  version: '1.0.0',
  prefix: '.',
  timezone: 'America/Port-au-Prince',
  pairing: false,
  pairingNumber: process.env.PAIRING_NUMBER || ''
};
