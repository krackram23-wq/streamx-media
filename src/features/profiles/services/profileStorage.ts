import type { Profile } from '../types';

const DB='streamx-profiles';const STORE='profiles';const VER=1;
function openDb(){return new Promise<IDBDatabase>((res,rej)=>{const r=indexedDB.open(DB,VER);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains(STORE))d.createObjectStore(STORE,{keyPath:'id'});};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});}
export async function saveProfile(p:Profile){const db=await openDb();return new Promise<void>((res,rej)=>{const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).put(p);tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error);});}
export async function loadProfiles():Promise<Profile[]>{const db=await openDb();return new Promise((res,rej)=>{const tx=db.transaction(STORE,'readonly');const r=tx.objectStore(STORE).getAll();r.onsuccess=()=>res(r.result as Profile[]);r.onerror=()=>rej(r.error);});}
export async function deleteProfile(id:string){const db=await openDb();return new Promise<void>((res,rej)=>{const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).delete(id);tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error);});}
