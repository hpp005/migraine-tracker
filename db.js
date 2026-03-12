let db;

const request = indexedDB.open("MigraineDB",1);

request.onupgradeneeded = e=>{
db = e.target.result;
db.createObjectStore("logs",{keyPath:"date"});
};

request.onsuccess = e=>{
db = e.target.result;
};

function saveLog(data){

const tx = db.transaction("logs","readwrite");
const store = tx.objectStore("logs");

store.put(data);

}

function getAllLogs(callback){

const tx = db.transaction("logs","readonly");
const store = tx.objectStore("logs");

const req = store.getAll();

req.onsuccess = ()=>callback(req.result);

}