import { useCallback } from "react";

const DB_NAME = "exam_files_db";
const STORE_NAME = "files_by_question";
const DB_VERSION = 1;

function openDB() {
    return new Promise((resolve, reject) => {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME, { keyPath: "qId" });
            }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
}

export const useIndexedDB = () => {
    const putFiles = useCallback(async (qId, fileArray) => {
        const db = await openDB();
        const tx = db.transaction(STORE_NAME, "readwrite");
        const store = tx.objectStore(STORE_NAME);
        const payload = {
            qId,
            files: await Promise.all(
                fileArray.map(async (f) => ({
                    name: f.name,
                    type: f.type,
                    lastModified: f.lastModified || Date.now(),
                    blob: f,
                }))
            ),
        };
        store.put(payload);
        await tx.done?.catch?.(() => {});
        db.close?.();
    }, []);

    const getAllFiles = useCallback(async () => {
        const db = await openDB();
        const tx = db.transaction(STORE_NAME, "readonly");
        const store = tx.objectStore(STORE_NAME);

        const getAllReq = store.getAll();
        const all = await new Promise((res, rej) => {
            getAllReq.onsuccess = () => res(getAllReq.result || []);
            getAllReq.onerror = () => rej(getAllReq.error);
        });

        db.close?.();

        const result = {};
        for (const rec of all) {
            result[rec.qId] = rec.files.map(
                (f) => new File([f.blob], f.name, { type: f.type, lastModified: f.lastModified })
            );
        }
        return result;
    }, []);

    const clearAll = useCallback(async () => {
        const db = await openDB();
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).clear();
        await tx.done?.catch?.(() => {});
        db.close?.();
    }, []);

    return {
        putFiles,
        getAllFiles,
        clearAll
    };
};