require('dotenv').config();
const mongoose = require('mongoose');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');
const bcrypt = require('bcrypt');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Hub.deleteMany({});
  await Hub.insertMany([
    { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
    { name: 'Surat Hub', city: 'Surat', pincode: '395001', isOperational: true },
    { name: 'Rajkot Hub', city: 'Rajkot', pincode: '360001', isOperational: false }
  ]);
  const existingAgent = await Customer.findOne({ email: 'agent@swiftparcel.test' });
  if (!existingAgent) {
    const password = await bcrypt.hash('Agent@123', 10);
    await Customer.create({
      name: 'SwiftParcel Agent',
      email: 'agent@swiftparcel.test',
      password,
      phone: '9999999999',
      role: 'agent'
    });
  }
  console.log('Seeded 3 hubs and the agent account');
  await mongoose.disconnect();
}

seed().catch(error => {
  console.error(error);
  process.exit(1);
});
