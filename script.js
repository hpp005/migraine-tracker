function populateTimeSelectors(){

for(let i=1;i<=12;i++){

let opt=document.createElement("option")
opt.value=i
opt.text=i

document.getElementById("startHour").appendChild(opt.cloneNode(true))
document.getElementById("endHour").appendChild(opt.cloneNode(true))

}

for(let i=0;i<60;i++){

let num=i<10?"0"+i:i

let opt=document.createElement("option")
opt.value=num
opt.text=num

document.getElementById("startMinute").appendChild(opt.cloneNode(true))
document.getElementById("endMinute").appendChild(opt.cloneNode(true))

}

}


const calendar = document.getElementById("calendar")

let db

let selectedDay = null

const request = indexedDB.open("MigraineDB",1)

request.onupgradeneeded = e=>{
db = e.target.result
db.createObjectStore("days",{keyPath:"date"})
}

request.onsuccess = e=>{
db = e.target.result
generateCalendar()
populateTimeSelectors()
loadMarks()
}

const today = new Date()
const year = today.getFullYear()
const month = today.getMonth()

function generateCalendar(){

const days = new Date(year,month+1,0).getDate()

for(let i=1;i<=days;i++){

const day=document.createElement("div")

day.innerText=i
day.style.border="1px solid black"
day.style.padding="10px"
day.style.display="inline-block"
day.style.margin="5px"
day.style.cursor="pointer"

day.dataset.day=i

day.onclick=()=>openLog(day)

function openLog(day){

selectedDay = day.dataset.day

document.getElementById("popup").style.display="block"

}

calendar.appendChild(day)

}

}

function toggleMigraine(day){

let number = day.dataset.day

if(day.innerText.includes("X")){
day.innerText=number
saveDay(number,false)
}else{
day.innerText=number+" X"
saveDay(number,true)
}

}

function saveDay(day,hasMigraine){

const tx=db.transaction("days","readwrite")
const store=tx.objectStore("days")

store.put({
date:`${year}-${month}-${day}`,
migraine:hasMigraine
})

}

function loadMarks(){

const tx=db.transaction("days","readonly")
const store=tx.objectStore("days")

const request=store.getAll()

request.onsuccess=()=>{

request.result.forEach(entry=>{

if(entry.migraine){

let parts=entry.date.split("-")
let d=parts[2]

let dayBox=document.querySelector(`[data-day='${d}']`)

if(dayBox){
dayBox.innerText=d+" X"
}

}

})

}

}

document.getElementById("saveLog").onclick = function(){

let start = document.getElementById("startTime").value
let end = document.getElementById("endTime").value

let sleep = document.getElementById("sleep").checked
let stress = document.getElementById("stress").checked
let caffeine = document.getElementById("caffeine").checked
let meal = document.getElementById("meal").checked
let light = document.getElementById("light").checked 

let duration = 0

if(start && end){

let s = new Date("1970-01-01T"+start)
let e = new Date("1970-01-01T"+end)

duration = (e - s) / 3600000

}

const tx = db.transaction("days","readwrite")
const store = tx.objectStore("days")

store.put({
date:`${year}-${month}-${selectedDay}`,
migraine:true,
start:start,
end:end,
duration:duration,
sleep:sleep,
stress:stress,
caffeine:caffeine,
meal:meal,
light:light
})

document.getElementById("popup").style.display="none"

location.reload()

}

document.getElementById("summaryBtn").onclick = function(){

const tx = db.transaction("days","readonly")
const store = tx.objectStore("days")

const request = store.getAll()

request.onsuccess = function(){

let migraineDays = 0
let totalHours = 0

let triggers = {
sleep:0,
stress:0,
caffeine:0,
meal:0,
light:0
}

request.result.forEach(entry=>{

if(entry.migraine){

migraineDays++
totalHours += entry.duration || 0

if(entry.sleep) triggers.sleep++
if(entry.stress) triggers.stress++
if(entry.caffeine) triggers.caffeine++
if(entry.meal) triggers.meal++
if(entry.light) triggers.light++

}

})

let avg = migraineDays ? (totalHours/migraineDays).toFixed(2) : 0

document.getElementById("summary").innerHTML = `
<h2>Monthly Migraine Report</h2>

Migraine Days: ${migraineDays}<br>
Total Hours in Pain: ${totalHours.toFixed(2)}<br>
Average Duration: ${avg} hours<br><br>

<h3>Trigger Counts</h3>

Sleep Issues: ${triggers.sleep}<br>
Stress: ${triggers.stress}<br>
Caffeine: ${triggers.caffeine}<br>
Skipped Meals: ${triggers.meal}<br>
Bright Light: ${triggers.light}
`

}

}