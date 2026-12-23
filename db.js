/**
 * db.js — IndexedDB Storage Layer for Civil MCQ Practice & Mock Test
 *
 * All data is stored 100% locally in the browser's IndexedDB (per device/browser origin).
 * Object stores:
 *  - questions:    All MCQs tagged with chapterId, writerId, writerName, sourceFile, importedAt, fingerprint
 *  - writers:      Manageable list of writers/authors
 *  - testSessions: Saved Chapter-Wise and By-Writer test runs (keyed by chapterId + testNumber + mode/writerId)
 *  - wrongLog:     Every wrong answer linked to chapter, writer, test number, timestamp, selected/correct options
 *  - mockHistory:  Completed 50-mark mock test attempts with full breakdown & question review snapshot
 *  - settings:     Key-value preferences (e.g., theme)
 */

(function (global) {
  'use strict';

  const DB_NAME = 'CivilMCQPracticeDB';
  const DB_VERSION = 1;

  const DEFAULT_WRITERS = [
    {
      id: 'writer-civil-mcq-sah',
      name: 'Civil Engineering Objective-MCQs (Er. Sunil Kumar Sah, SDE Ranjan Raj Bhattarai, Er. Gulam Rabbani, Er. Ravi Sah)',
      category: 'civil',
      isDefault: true
    },
    {
      id: 'writer-obj-guide-parsad',
      name: 'Objective Guide for Civil Engineers (Er. D. Parsad)',
      category: 'civil',
      isDefault: true
    },
    {
      id: 'writer-handbook-shrestha',
      name: "Civil Engineer's Objective Handbook (Er. Ram Kumar Shrestha)",
      category: 'civil',
      isDefault: true
    },
    {
      id: 'writer-ga-reasoning-parajuli',
      name: 'General Awareness & Reasoning Test (Ramesh Parajuli, Tikaraj Kandel, Harish Chandra Singh Thakuri)',
      category: 'general',
      isDefault: true
    },
    {
      id: 'writer-comp-ga-adhikari',
      name: 'Comprehensive General Awareness & General Ability Test (Kuber Adhikari, Yogesh Panthi, Santosh Khadka)',
      category: 'general',
      isDefault: true
    }
  ];

  let dbInstance = null;

  /**
   * Generates a collision-resistant local unique ID.
   */
  function generateId(prefix = 'id') {
    const rand = Math.random().toString(36).slice(2, 10);
    return `${prefix}-${Date.now()}-${rand}`;
  }

  /**
   * Opens (or creates/upgrades) the IndexedDB database.
   */
  function openDB() {
    if (dbInstance) return Promise.resolve(dbInstance);

    return new Promise((resolve, reject) => {
      if (!global.indexedDB) {
        reject(new Error('IndexedDB is not supported in this browser.'));
        return;
      }

      const request = global.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        // 1. Questions store
        if (!db.objectStoreNames.contains('questions')) {
          const qStore = db.createObjectStore('questions', { keyPath: 'id' });
          qStore.createIndex('chapterId', 'chapterId', { unique: false });
          qStore.createIndex('writerId', 'writerId', { unique: false });
          qStore.createIndex('fingerprint', 'fingerprint', { unique: false });
          qStore.createIndex('chapter_writer', ['chapterId', 'writerId'], { unique: false });
        }

        // 2. Writers store
        if (!db.objectStoreNames.contains('writers')) {
          const wStore = db.createObjectStore('writers', { keyPath: 'id' });
          wStore.createIndex('name', 'name', { unique: false });
        }

        // 3. Test sessions store (Chapter-wise & By-Writer)
        if (!db.objectStoreNames.contains('testSessions')) {
          const sStore = db.createObjectStore('testSessions', { keyPath: 'id' });
          sStore.createIndex('mode', 'mode', { unique: false });
          sStore.createIndex('chapterId', 'chapterId', { unique: false });
          sStore.createIndex('writerId', 'writerId', { unique: false });
          sStore.createIndex('timestamp', 'timestamp', { unique: false });
        }

        // 4. Wrong question log store
        if (!db.objectStoreNames.contains('wrongLog')) {
          const wlStore = db.createObjectStore('wrongLog', { keyPath: 'id' });
          wlStore.createIndex('questionId', 'questionId', { unique: false });
          wlStore.createIndex('chapterId', 'chapterId', { unique: false });
          wlStore.createIndex('writerId', 'writerId', { unique: false });
          wlStore.createIndex('testNumber', 'testNumber', { unique: false });
          wlStore.createIndex('timestamp', 'timestamp', { unique: false });
        }

        // 5. Mock test history store
        if (!db.objectStoreNames.contains('mockHistory')) {
          const mhStore = db.createObjectStore('mockHistory', { keyPath: 'id' });
          mhStore.createIndex('timestamp', 'timestamp', { unique: false });
        }

        // 6. Settings store
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
      };

      request.onsuccess = async (event) => {
        dbInstance = event.target.result;
        dbInstance.onversionchange = () => {
          dbInstance.close();
          dbInstance = null;
        };
        try {
          await seedDefaultWritersIfEmpty();
          resolve(dbInstance);
        } catch (err) {
          resolve(dbInstance);
        }
      };

      request.onerror = () => {
        reject(request.error || new Error('Failed to open IndexedDB.'));
      };
    });
  }

  /**
   * Low-level transaction helper.
   */
  function runTx(storeNames, mode, executor) {
    return openDB().then((db) => new Promise((resolve, reject) => {
      const names = Array.isArray(storeNames) ? storeNames : [storeNames];
      const tx = db.transaction(names, mode);
      let result;

      tx.oncomplete = () => resolve(result);
      tx.onerror = () => reject(tx.error || new Error('IndexedDB transaction failed.'));
      tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted.'));

      try {
        result = executor(tx);
      } catch (err) {
        reject(err);
      }
    }));
  }

  function reqToPromise(req) {
    return new Promise((resolve, reject) => {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  /**
   * Generic CRUD helpers.
   */
  async function getAll(storeName) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async function getById(storeName, key) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async function put(storeName, value) {
    return runTx(storeName, 'readwrite', (tx) => {
      tx.objectStore(storeName).put(value);
      return value;
    });
  }

  async function putMany(storeName, values) {
    if (!values || values.length === 0) return [];
    return runTx(storeName, 'readwrite', (tx) => {
      const store = tx.objectStore(storeName);
      for (const item of values) {
        store.put(item);
      }
      return values;
    });
  }

  async function remove(storeName, key) {
    return runTx(storeName, 'readwrite', (tx) => {
      tx.objectStore(storeName).delete(key);
      return true;
    });
  }

  async function clearStore(storeName) {
    return runTx(storeName, 'readwrite', (tx) => {
      tx.objectStore(storeName).clear();
      return true;
    });
  }

  /**
   * Ensures the default book/writer entries exist without wiping user data.
   * Also cleans up old unused placeholder writers if they have zero questions.
   */
  async function seedDefaultWritersIfEmpty() {
    const existingWriters = await new Promise((resolve, reject) => {
      const tx = dbInstance.transaction('writers', 'readonly');
      const req = tx.objectStore('writers').getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });

    const deletedDefaultIds = await new Promise((resolve) => {
      try {
        const tx = dbInstance.transaction('settings', 'readonly');
        const req = tx.objectStore('settings').get('deletedDefaultWriterIds');
        req.onsuccess = () => resolve(new Set(Array.isArray(req.result?.value) ? req.result.value : []));
        req.onerror = () => resolve(new Set());
      } catch (e) {
        resolve(new Set());
      }
    });

    const existingIds = new Set(existingWriters.map((w) => w.id));
    const missing = DEFAULT_WRITERS.filter((w) => !existingIds.has(w.id) && !deletedDefaultIds.has(w.id));

    if (missing.length > 0) {
      const now = new Date().toISOString();
      await runTx('writers', 'readwrite', (tx) => {
        const store = tx.objectStore('writers');
        for (const w of missing) {
          store.put({ id: w.id, name: w.name, category: w.category || 'civil', isDefault: true, createdAt: now });
        }
      });
    }

    // Safely remove old v1 placeholder writers ONLY if zero questions reference them
    const legacyIds = new Set(['writer-a', 'writer-b', 'writer-standard', 'writer-self']);
    const legacyPresent = existingWriters.filter((w) => legacyIds.has(w.id));
    if (legacyPresent.length > 0) {
      const questions = await new Promise((resolve, reject) => {
        const tx = dbInstance.transaction('questions', 'readonly');
        const req = tx.objectStore('questions').getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => reject(req.error);
      });
      const usedWriterIds = new Set(questions.map((q) => q.writerId));
      const toRemove = legacyPresent.filter((w) => !usedWriterIds.has(w.id));
      if (toRemove.length > 0) {
        await runTx('writers', 'readwrite', (tx) => {
          const store = tx.objectStore('writers');
          for (const w of toRemove) store.delete(w.id);
        });
      }
    }
  }

  // ---------- Writers API ----------

  async function getWriters() {
    const list = await getAll('writers');
    return list.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
  }

  async function addWriter(name, options = {}) {
    const cleanAuthor = (name || '').trim().replace(/\s+/g, ' ');
    const cleanBook = (options.bookName || '').trim().replace(/\s+/g, ' ');
    const category = options.category === 'general' ? 'general' : 'civil';

    if (!cleanAuthor) throw new Error('Writer name cannot be empty.');

    const displayName = cleanBook ? `${cleanBook} (${cleanAuthor})` : cleanAuthor;
    const existing = await getWriters();
    const dup = existing.find((w) => w.name.toLowerCase() === displayName.toLowerCase());
    if (dup) return { writer: dup, existed: true };

    const slug = displayName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'custom';
    const writer = {
      id: `writer-${slug}-${Date.now().toString(36)}`,
      name: displayName,
      authorName: cleanAuthor,
      bookName: cleanBook,
      category,
      isDefault: false,
      createdAt: new Date().toISOString()
    };
    await put('writers', writer);
    return { writer, existed: false };
  }

  async function deleteWriter(writerId, removeQuestions = false) {
    await remove('writers', writerId);
    if (DEFAULT_WRITERS.some((w) => w.id === writerId)) {
      const setting = await getById('settings', 'deletedDefaultWriterIds');
      const ids = new Set(Array.isArray(setting?.value) ? setting.value : []);
      ids.add(writerId);
      await put('settings', { key: 'deletedDefaultWriterIds', value: Array.from(ids) });
    }
    if (removeQuestions) {
      await clearQuestionsByWriter(writerId);
    }
  }

  // ---------- Questions API ----------

  async function getQuestions() {
    return getAll('questions');
  }

  async function getQuestionsByChapter(chapterId) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('questions', 'readonly');
      const idx = tx.objectStore('questions').index('chapterId');
      const req = idx.getAll(Number(chapterId));
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async function getQuestionsByWriter(writerId) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('questions', 'readonly');
      const idx = tx.objectStore('questions').index('writerId');
      const req = idx.getAll(writerId);
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async function clearQuestionsByChapter(chapterId) {
    const list = await getQuestionsByChapter(chapterId);
    if (list.length === 0) return 0;
    await runTx('questions', 'readwrite', (tx) => {
      const store = tx.objectStore('questions');
      for (const q of list) store.delete(q.id);
    });
    return list.length;
  }

  async function clearQuestionsByWriter(writerId) {
    const list = await getQuestionsByWriter(writerId);
    if (list.length === 0) return 0;
    await runTx('questions', 'readwrite', (tx) => {
      const store = tx.objectStore('questions');
      for (const q of list) store.delete(q.id);
    });
    return list.length;
  }

  async function clearQuestionsByChapterAndWriter(chapterId, writerId) {
    const all = await getQuestionsByChapter(chapterId);
    const matching = all.filter((q) => q.writerId === writerId);
    if (matching.length === 0) return 0;
    await runTx('questions', 'readwrite', (tx) => {
      const store = tx.objectStore('questions');
      for (const q of matching) store.delete(q.id);
    });
    return matching.length;
  }

  // ---------- Test Sessions API ----------

  async function getTestSessions() {
    const list = await getAll('testSessions');
    return list.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  async function findTestSession(mode, chapterId, testNumber, writerId = null) {
    const all = await getAll('testSessions');
    return all.find((s) => {
      if (s.mode !== mode) return false;
      if (Number(s.chapterId) !== Number(chapterId)) return false;
      if (Number(s.testNumber) !== Number(testNumber)) return false;
      if (mode === 'writer') return s.writerId === writerId;
      return true;
    }) || null;
  }

  async function saveTestSession(session) {
    return put('testSessions', session);
  }

  // ---------- Wrong Log API ----------

  async function getWrongLog() {
    const list = await getAll('wrongLog');
    return list.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  async function addWrongLogEntry(entry) {
    return put('wrongLog', {
      id: entry.id || generateId('wl'),
      ...entry,
      timestamp: entry.timestamp || new Date().toISOString()
    });
  }

  async function deleteWrongLogEntry(id) {
    return remove('wrongLog', id);
  }

  async function clearWrongLogFiltered(predicate) {
    const all = await getAll('wrongLog');
    const toDelete = all.filter(predicate);
    if (toDelete.length === 0) return 0;
    await runTx('wrongLog', 'readwrite', (tx) => {
      const store = tx.objectStore('wrongLog');
      for (const item of toDelete) store.delete(item.id);
    });
    return toDelete.length;
  }

  // ---------- Mock History API ----------

  async function getMockHistory() {
    const list = await getAll('mockHistory');
    return list.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  async function saveMockHistory(record) {
    return put('mockHistory', record);
  }

  async function deleteMockHistory(id) {
    return remove('mockHistory', id);
  }

  // ---------- Settings API ----------

  async function getSetting(key, fallback = null) {
    const row = await getById('settings', key);
    return row ? row.value : fallback;
  }

  async function setSetting(key, value) {
    return put('settings', { key, value });
  }

  // ---------- Export / Import Backup API ----------

  async function exportAllData() {
    const [questions, writers, testSessions, wrongLog, mockHistory, settings] = await Promise.all([
      getAll('questions'),
      getAll('writers'),
      getAll('testSessions'),
      getAll('wrongLog'),
      getAll('mockHistory'),
      getAll('settings')
    ]);

    return {
      app: 'Civil MCQ Practice & Mock Test',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      data: {
        questions,
        writers,
        testSessions,
        wrongLog,
        mockHistory,
        settings
      }
    };
  }

  /**
   * Imports a backup JSON payload.
   * mode === 'merge'   : Appends/updates records by ID without wiping existing local records.
   * mode === 'replace' : Clears all local stores first, then restores backup cleanly.
   */
  async function importAllData(payload, mode = 'merge') {
    if (!payload || typeof payload !== 'object' || !payload.data) {
      throw new Error('Invalid backup JSON format. Missing "data" object.');
    }

    const storeNames = ['questions', 'writers', 'testSessions', 'wrongLog', 'mockHistory', 'settings'];
    const data = payload.data;

    if (mode === 'replace') {
      await runTx(storeNames, 'readwrite', (tx) => {
        for (const name of storeNames) {
          tx.objectStore(name).clear();
        }
      });
    }

    const counts = {};
    for (const name of storeNames) {
      const rows = Array.isArray(data[name]) ? data[name] : [];
      if (rows.length > 0) {
        await putMany(name, rows);
      }
      counts[name] = rows.length;
    }

    return counts;
  }

  // Expose API globally for vanilla JS usage
  global.CivilDB = {
    DB_NAME,
    DB_VERSION,
    generateId,
    openDB,
    getAll,
    getById,
    put,
    putMany,
    remove,
    clearStore,
    getWriters,
    addWriter,
    deleteWriter,
    getQuestions,
    getQuestionsByChapter,
    getQuestionsByWriter,
    clearQuestionsByChapter,
    clearQuestionsByWriter,
    clearQuestionsByChapterAndWriter,
    getTestSessions,
    findTestSession,
    saveTestSession,
    getWrongLog,
    addWrongLogEntry,
    deleteWrongLogEntry,
    clearWrongLogFiltered,
    getMockHistory,
    saveMockHistory,
    deleteMockHistory,
    getSetting,
    setSetting,
    exportAllData,
    importAllData
  };
})(window);
