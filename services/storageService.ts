
import { LibraryItem, CustomStyle, SavedProject } from "../types";

const DB_NAME = "Lens2PromptDB";
const STORE_NAME = "library";
const SETTINGS_STORE = "settings";
const CUSTOM_STYLES_STORE = "customStyles";
const PROJECTS_STORE = "projects";
const DB_VERSION = 4; 

export const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event: any) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(SETTINGS_STORE)) {
        db.createObjectStore(SETTINGS_STORE);
      }
      if (!db.objectStoreNames.contains(CUSTOM_STYLES_STORE)) {
        db.createObjectStore(CUSTOM_STYLES_STORE, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(PROJECTS_STORE)) {
        db.createObjectStore(PROJECTS_STORE, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

export const saveToLibrary = async (item: LibraryItem): Promise<void> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put(item);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

export const getAllLibraryItems = async (): Promise<LibraryItem[]> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readonly");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result.sort((a, b) => b.timestamp - a.timestamp));
    request.onerror = () => reject(request.error);
  });
};

export const deleteLibraryItem = async (id: string): Promise<void> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

export const setAppSetting = async (key: string, value: any): Promise<void> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(SETTINGS_STORE, "readwrite");
    const store = transaction.objectStore(SETTINGS_STORE);
    const request = store.put(value, key);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

export const getAppSetting = async (key: string): Promise<any> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(SETTINGS_STORE, "readonly");
    const store = transaction.objectStore(SETTINGS_STORE);
    const request = store.get(key);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

export const exportLibrary = async (): Promise<string> => {
  const items = await getAllLibraryItems();
  return JSON.stringify(items, null, 2);
};

export const importLibrary = async (jsonData: string): Promise<void> => {
  try {
    const items: LibraryItem[] = JSON.parse(jsonData);
    const db = await openDB();
    const transaction = db.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    
    for (const item of items) {
      store.put(item);
    }
    
    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  } catch (error) {
    throw new Error("O pergaminho está corrompido ou é inválido.");
  }
};

// Custom Styles Persistence
export const saveCustomStyle = async (style: CustomStyle): Promise<void> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(CUSTOM_STYLES_STORE, "readwrite");
    const store = transaction.objectStore(CUSTOM_STYLES_STORE);
    const request = store.put(style);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

export const getAllCustomStyles = async (): Promise<CustomStyle[]> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(CUSTOM_STYLES_STORE, "readonly");
    const store = transaction.objectStore(CUSTOM_STYLES_STORE);
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result.sort((a, b) => b.timestamp - a.timestamp));
    request.onerror = () => reject(request.error);
  });
};

export const deleteCustomStyle = async (id: string): Promise<void> => {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(CUSTOM_STYLES_STORE, "readwrite");
        const store = transaction.objectStore(CUSTOM_STYLES_STORE);
        const request = store.delete(id);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
    });
};

export const exportCustomStyles = async (): Promise<string> => {
  const items = await getAllCustomStyles();
  return JSON.stringify(items, null, 2);
};

export const importCustomStyles = async (jsonData: string): Promise<void> => {
  try {
    const items: CustomStyle[] = JSON.parse(jsonData);
    if (!Array.isArray(items)) throw new Error("JSON inválido.");
    
    const db = await openDB();
    const transaction = db.transaction(CUSTOM_STYLES_STORE, "readwrite");
    const store = transaction.objectStore(CUSTOM_STYLES_STORE);
    
    for (const item of items) {
      if (item.id && item.name && item.description && item.timestamp) {
        store.put(item);
      }
    }
    
    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  } catch (error) {
    throw new Error("O arquivo de estilos alquímicos está corrompido ou é inválido.");
  }
};

// Projects Persistence
export const saveProject = async (project: SavedProject): Promise<void> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(PROJECTS_STORE, "readwrite");
    const store = transaction.objectStore(PROJECTS_STORE);
    const request = store.put(project);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

export const getAllProjects = async (): Promise<SavedProject[]> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(PROJECTS_STORE, "readonly");
    const store = transaction.objectStore(PROJECTS_STORE);
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result.sort((a, b) => b.timestamp - a.timestamp));
    request.onerror = () => reject(request.error);
  });
};

export const deleteProject = async (id: string): Promise<void> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(PROJECTS_STORE, "readwrite");
    const store = transaction.objectStore(PROJECTS_STORE);
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};
