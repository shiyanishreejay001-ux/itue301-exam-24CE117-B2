const parcelEvents = require('../events/parcelEvents');

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

parcelEvents.on('parcel-booked', async data => {
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()} tracking=${data.trackingId}`);
    await delay(2000);
    console.log(`[NOTIFY] done ${new Date().toISOString()} tracking=${data.trackingId} city=${data.destinationCity}`);
  } catch (error) {
    console.error('[NOTIFY] error', error.message);
  }
});
