import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'data.json');

const NAMES = [
  'Aanya', 'Rohan', 'Isha', 'Kabir', 'Meera', 'Arjun', 'Diya', 'Vivaan', 'Sara', 'Aditya',
  'Naina', 'Ishaan', 'Tara', 'Dev', 'Riya', 'Karan', 'Anika', 'Neil', 'Kiara', 'Yash',
  'Zoya', 'Reyansh', 'Pooja', 'Samar', 'Myra', 'Aarav', 'Sanya', 'Veer', 'Pari', 'Harsh',
  'Ira', 'Manav', 'Avni', 'Rudra', 'Kavya', 'Dhruv'
];
const PLACES = [
  'IIT Delhi', 'Delhi University', 'BITS Pilani', 'Christ University, Bangalore', 'Mumbai',
  'Pune', 'Symbiosis, Pune', 'Jaipur', 'Hyderabad', 'Chandigarh', 'NIT Trichy', 'Meerut',
  'Lucknow', 'Ashoka University', 'Gurugram', 'Kolkata'
];
const INTERESTS = [
  'Music', 'Football', 'Cooking', 'Travel', 'Movies', 'Photography', 'Gaming', 'Reading',
  'Coding', 'Hiking', 'Dance', 'Cricket', 'Coffee', 'Art', 'Standup comedy', 'Gym',
  'Anime', 'Poetry', 'Cycling', 'Street food'
];
const BIOS = [
  'Will trade my playlist for your best chai spot.',
  'Overthinker by day, overachiever by night.',
  'Looking for someone to split fries with.',
  'Bad at texting, great at showing up.',
  'Weekend plan: sleep, snacks, repeat.',
  'Can beat you at Mario Kart. Try me.',
  'Always up for a long walk and a longer chat.',
  'Professional napper. Amateur chef.',
  'Ask me about my favorite book. Regret nothing.',
  'Here for good conversations and better memes.'
];

export function createSeed() {
  const profiles = NAMES.map((name, i) => ({
    id: i + 1,
    name,
    age: 19 + ((i * 7) % 9),
    photo: `https://picsum.photos/seed/coy-${i + 1}/600/800`,
    bio: BIOS[i % BIOS.length],
    city: PLACES[(i * 5) % PLACES.length],
    interests: [0, 1, 2].map((k) => INTERESTS[(i * 3 + k * 7) % INTERESTS.length]),
    // Private. Never sent to the client. Every 3rd profile has already liked the user.
    likesMe: i % 3 === 2
  }));
  return { profiles, swipes: {}, matches: [] };
}

export function load() {
  if (!fs.existsSync(FILE)) save(createSeed());
  return JSON.parse(fs.readFileSync(FILE, 'utf8'));
}

// Write to a temp file first, then rename, so a crash can't leave half-written data.
export function save(data) {
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, FILE);
}
