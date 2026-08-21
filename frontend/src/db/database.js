import Dexie from 'dexie';

export const db = new Dexie('ArogyaAI_DB');

db.version(1).stores({
  screenings: '++id, disease, riskLevel, riskPercent, timestamp, synced, patientName, village',
  patients: '++id, name, age, gender, village, phone, createdAt',
  hospitals: 'id, name, type, lat, lng',
  syncQueue: '++id, type, payload, timestamp, synced'
});

// Seed hospitals (HACK: Hardcoded PHCs for demo - SIH approved hack!)
export const MOCK_HOSPITALS = [
  { id: 1, name: 'Primary Health Centre - Kothrud', type: 'PHC', lat: 18.5074, lng: 73.8077, address: 'Kothrud, Pune - 411038', phone: '020-2545 1234', services: ['TB Test','Diabetes','Anaemia','General'], hours: '9AM-5PM' },
  { id: 2, name: 'Community Health Centre - Warje', type: 'CHC', lat: 18.4845, lng: 73.8007, address: 'Warje, Pune - 411058', phone: '020-2523 5678', services: ['CBNAAT','X-Ray','Lab','Maternity'], hours: '24x7' },
  { id: 3, name: 'District Hospital - Aundh', type: 'DH', lat: 18.5630, lng: 73.8075, address: 'Aundh, Pune - 411007', phone: '020-2588 9012', services: ['All Tests','Specialist','Emergency'], hours: '24x7' },
  { id: 4, name: 'PHC - Pirangut', type: 'PHC', lat: 18.5128, lng: 73.6890, address: 'Pirangut, Mulshi - 412115', phone: '02114-123456', services: ['TB','Diabetes','IFA'], hours: '9AM-4PM' },
  { id: 5, name: 'Sub Centre - Lavale', type: 'SC', lat: 18.5300, lng: 73.7000, address: 'Lavale, Pune - 412115', phone: '9876543210', services: ['Screening','IFA','ASHA'], hours: '10AM-4PM' },
  { id: 6, name: 'PHC - Paud', type: 'PHC', lat: 18.5236, lng: 73.6500, address: 'Paud, Mulshi - 412108', phone: '02114-234567', services: ['TB','Lab','Pharmacy'], hours: '9AM-5PM' },
];

export async function seedHospitals() {
  const count = await db.hospitals.count();
  if (count===0) {
    await db.hospitals.bulkAdd(MOCK_HOSPITALS);
    console.log('[DB] Seeded hospitals');
  }
}

export async function saveScreening(data) {
  const id = await db.screenings.add({
    ...data,
    timestamp: new Date().toISOString(),
    synced: navigator.onLine ? false : false, // will sync later
  });
  // Add to sync queue if offline
  if (!navigator.onLine) {
    await db.syncQueue.add({ type: 'screening', payload: data, timestamp: new Date().toISOString(), synced: false });
  }
  return id;
}

export async function getAllScreenings() {
  return await db.screenings.orderBy('timestamp').reverse().toArray();
}

export async function getUnsynced() {
  return await db.syncQueue.where('synced').equals(0).toArray();
}

export async function markSynced(ids) {
  await db.syncQueue.bulkUpdate(ids.map(id=>({key:id, changes:{synced:true}})));
}
