require('dotenv').config();
const mongoose = require('mongoose');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');
const bcrypt = require('bcrypt');

const demoAccounts = [
  { name: 'SwiftParcel Customer', email: 'customer@swiftparcel.test', password: 'customer123', role: 'customer' },
  { name: 'SwiftParcel Agent', email: 'agent@swiftparcel.test', password: 'agent123', role: 'agent' },
  { name: 'SwiftParcel Admin', email: 'admin@swiftparcel.test', password: 'admin123', role: 'admin' }
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);

  const hubs = [
    { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
    { name: 'Surat Hub', city: 'Surat', pincode: '395001', isOperational: true },
    { name: 'Rajkot Hub', city: 'Rajkot', pincode: '360001', isOperational: false }
  ];

  for (const hub of hubs) {
    await Hub.findOneAndUpdate(
      { name: hub.name },
      { $setOnInsert: hub },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );
  }

  for (const account of demoAccounts) {
    const password = await bcrypt.hash(account.password, 10);
    await Customer.findOneAndUpdate(
      { email: account.email },
      {
        $set: {
          name: account.name,
          password,
          role: account.role
        },
        $setOnInsert: { email: account.email, phone: '9999999999' }
      },
      { upsert: true, returnDocument: 'after', runValidators: true, setDefaultsOnInsert: true }
    );
  }

  console.log('Seeded hubs and customer, agent, and admin demo accounts');
  await mongoose.disconnect();
}

seed().catch(error => {
  console.error(error);
  process.exit(1);
});
