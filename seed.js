import { getDb } from './db.js';

const sampleInternships = [
  { company: 'Google', role: 'Software Engineering Intern', location: 'Bengaluru', stipend: 80000, status: 'open' },
  { company: 'Microsoft', role: 'Frontend Developer Intern', location: 'Hyderabad', stipend: 75000, status: 'applied' },
  { company: 'Razorpay', role: 'Backend Node.js Intern', location: 'Remote', stipend: 50000, status: 'open' },
  { company: 'Zerodha', role: 'Full Stack Intern', location: 'Bengaluru', stipend: 60000, status: 'closed' },
  { company: 'Postman', role: 'API Engineering Intern', location: 'Remote', stipend: 65000, status: 'open' },
  { company: 'Swiggy', role: 'Data Analyst Intern', location: 'Bengaluru', stipend: 45000, status: 'open' },
];

async function seed() {
  const db = await getDb();
  await db.run('DELETE FROM internships');

  for (const item of sampleInternships) {
    await db.run(
      'INSERT INTO internships (company, role, location, stipend, status) VALUES (?, ?, ?, ?, ?)',
      [item.company, item.role, item.location, item.stipend, item.status]
    );
  }

  console.log('Database seeded with 6 internship records.');
  await db.close();
}

seed();
