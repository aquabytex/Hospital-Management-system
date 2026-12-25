// Only this file talks to IndexedDB. Replace its insides to use a backend later.
const DB = (() => {
  let conn;
  // store name: [[indexName, keyPath, unique]]
  const SCHEMA = {
    users: [['username', 'username', true]],
    departments: [['name', 'name', true]],
    doctors: [['departmentId', 'departmentId']],
    patients: [['patientNo', 'patientNo', true], ['phone', 'phone'], ['name', 'name']],
    appointments: [['slotKey', 'slotKey', true], ['patientSlotKey', 'patientSlotKey', true], ['date', 'date'], ['doctorId', 'doctorId'], ['patientId', 'patientId']],
    prescriptions: [['appointmentId', 'appointmentId', true], ['patientId', 'patientId']],
    wards: [['name', 'name', true]],
    beds: [['wardBed', ['wardId', 'bedNo'], true]],
    admissions: [['activeBedKey', 'activeBedKey', true], ['activePatientKey', 'activePatientKey', true]],
    bills: [['billNo', 'billNo', true], ['patientId', 'patientId']],
    payments: [['billId', 'billId'], ['date', 'date']],
    meta: []
  };

  function open() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open('hms_db', 1);
      req.onupgradeneeded = () => {
        for (const [name, indexes] of Object.entries(SCHEMA)) {
          const store = req.result.createObjectStore(name,
            name === 'meta' ? { keyPath: 'key' } : { keyPath: 'id', autoIncrement: true });
          indexes.forEach(([index, path, unique]) => store.createIndex(index, path, { unique: !!unique }));
        }
      };
      req.onsuccess = () => { conn = req.result; resolve(); };
      req.onerror = () => reject(req.error);
    });
  }

  // Run one request in its own transaction; resolves after it is committed
  function run(store, mode, action) {
    return new Promise((resolve, reject) => {
      const tx = conn.transaction(store, mode);
      const req = action(tx.objectStore(store));
      tx.oncomplete = () => resolve(req.result);
      tx.onabort = () => reject(tx.error || req.error);
    });
  }

  const now = () => new Date().toISOString();
  return {
    open,
    get: (store, id) => run(store, 'readonly', s => s.get(id)),
    all: store => run(store, 'readonly', s => s.getAll()),
    add: (store, data) => run(store, 'readwrite', s => s.add({ ...data, createdAt: now(), updatedAt: now() })),
    update: (store, data) => run(store, 'readwrite', s => s.put({ ...data, updatedAt: now() })),
    remove: (store, id) => run(store, 'readwrite', s => s.delete(id))
  };
})();