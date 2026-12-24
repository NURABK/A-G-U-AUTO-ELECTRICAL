let level=1,xp=0,stage=0,tool="",guide=true,completed=false;
let access={screwsOut:0,screwsIn:0,measured:false,partRemoved:false,repaired:false};
const $=id=>document.getElementById(id), current=()=>levels[level-1], mission=()=>scenarios[current().scenarioIndex];
const toolList=[["Screwdriver","screwdriver"],["Trim tool","trim"],["Fuse puller","puller"],["Multimeter","meter"],["Connector tool","connector"],["10mm spanner","spanner"]];
function renderTools(){$("tools").innerHTML=toolList.map(([label,id])=>'<button class="tool '+(tool===id?'selected':'')+'" onclick="chooseTool(\''+id+'\')">'+label+'<small>Touch to select</small></button>').join("")}
function chooseTool(id){tool=id;renderTools();say("Selected "+toolList.find(x=>x[1]===id)[0]+". Use it on the matching workshop item.","")}
function say(message,type){$("feedback").className="feedback "+(type||"");$("feedback").textContent=message}
function saveProgress(){try{localStorage.setItem("agu-auto-electrical-progress",JSON.stringify({level,xp}))}catch(e){}}
function restoreProgress(){try{const saved=JSON.parse(localStorage.getItem("agu-auto-electrical-progress")||"null");if(saved&&Number.isInteger(saved.level)&&saved.level>=1&&saved.level<=50&&Number.isFinite(saved.xp)&&saved.xp>=0){level=saved.level;xp=saved.xp}}catch(e){}}
function advance(message){stage++;xp+=10;$("xpPill").textContent="XP "+xp;renderSteps();saveProgress();say("✓ CORRECT: "+message,"good");if(stage===5){completed=true;$("nextBtn").disabled=false;say("✓ MISSION COMPLETE. Repair passed the simulated functional test. +50 XP.","good")}}
function reject(message){say("✕ WRONG ACTION: "+message,"bad")}
function warn(message){say("⚠ SAFETY WARNING: "+message,"warn")}
function expectedArea(){return ["underhood","frontlamp"].includes(mission().area)?"hood":"panel"}
function renderSteps(){const guided=current().guided&&guide;const hints=["Inspect the customer complaint and open the correct vehicle access area.","Remove both access-cover screws individually with the correct screwdriver.","Use the multimeter test point to inspect the circuit before repair.","Remove and repair the identified component with the correct tool, then refit the cover.","Perform the final functional test and confirm the customer's complaint is resolved."];$("steps").innerHTML=hints.map((s,i)=>'<div class="step '+(i<stage?'done':'')+'"><b>'+(i<stage?'✓':i+1)+'</b><span>'+(guided?s:"Independent task "+(i+1)+": determine the correct procedure from the vehicle and circuit information.")+'</span></div>').join("");$("progressText").textContent=stage+" of 5 actions completed";$("progress").style.width=(stage*20)+"%"}
function act(area){
 if(completed)return;
 if(stage===0){
  if(area!==expectedArea()){reject("Wrong access area. Inspect the customer's complaint and select the correct vehicle area.");return}
  if(area==="hood"){$("bonnet").classList.add("open");$("sceneLabel").textContent="Bonnet open • engine-bay access exposed"}
  else $("sceneLabel").textContent="Correct cabin/body access area selected";
  advance("You selected and opened the correct access area.");
  access={screwsOut:0,screwsIn:0,measured:false,partRemoved:false,repaired:false};
  openAccessBay();return;
 }
 if(area==="test"){
  if(stage!==4){warn("Finish testing, repairing and reassembling the component before the final vehicle test.");return}
  advance("The repaired circuit passed the simulated functional test.");return;
 }
 if(stage===1||stage===2||stage===3){openAccessBay();return}
 reject("Complete the current physical operation in the access workbench first.");
}
function openAccessBay(){drawAccessBay();$("modal").classList.add("show")}
function drawAccessBay(){
 const m=mission();let html='<p class="muted">NURA workbench • '+m.system+' • Component: <b>'+m.part+'</b></p>';
 html+='<div class="mini-panel"><b>Selected tool:</b> '+(toolList.find(x=>x[1]===tool)?.[0]||'None')+'<div class="row" style="margin-top:8px"><button type="button" onclick="selectBenchTool('screwdriver')">🪛 Screwdriver</button><button type="button" onclick="selectBenchTool('meter')">Multimeter</button><button type="button" onclick="selectBenchTool('puller')">Fuse puller</button><button type="button" onclick="selectBenchTool('connector')">Connector tool</button><button type="button" onclick="selectBenchTool('spanner')">10mm spanner</button></div></div>';
 if(stage===1){
  html+='<div class="mini-panel"><div class="mini-title">ACCESS COVER • '+access.screwsOut+'/2 screws removed</div><div class="screw-grid">'+[1,2].map(n=>'<button type="button" onclick="removeScrew('+n+')" class="screw '+(n<=access.screwsOut?'removed':'')+'">'+(n<=access.screwsOut?'✓ REMOVED':'🔩 SCREW '+n)+'</button>').join('')+'</div><p>Choose the screwdriver, then touch each screw separately. The cover opens only after both fasteners are removed.</p></div>';
 }else if(stage===2){
  html+='<div class="mini-panel"><div class="mini-title">ELECTRICAL TEST POINTS</div><div class="test-grid"><button onclick="measurePoint(1)">🔴 Positive test point</button><button onclick="measurePoint(2)">⚫ Ground test point</button></div><p>Choose the multimeter and test the circuit before disturbing the component.</p>'+(access.measured?'<p class="goodline">✓ Simulated reading recorded. Continue to component repair.</p>':'')+'</div>';
 }else if(stage===3){
  html+='<div class="mini-panel"><div class="mini-title">FAULTY COMPONENT • '+(access.repaired?'REPAIRED':'REPAIR IN PROGRESS')+'</div><div class="component-card"><div class="component-icon">'+(m.kind==="fuse"?"▰":m.kind==="relay"?"▣":m.kind==="ground"?"⏚":"◉")+'</div><b>'+m.part+'</b><p>'+(access.repaired?'Component repair recorded. Refit both cover screws.':access.partRemoved?'Component removed. Touch INSTALL / REPAIR to complete the repair.':'Inspect the component. Touch REMOVE COMPONENT using the correct tool.')+'</p><button class="primary" onclick="handlePart()">'+(access.repaired?'REPAIR RECORDED':access.partRemoved?'INSTALL / REPAIR COMPONENT':'REMOVE COMPONENT')+'</button></div>';
  if(access.repaired)html+='<p>Now select the screwdriver and refit both cover screws.</p><div class="screw-grid">'+[1,2].map(n=>'<button class="screw '+(n<=access.screwsIn?'removed':'')+'" onclick="installScrew('+n+')">'+(n<=access.screwsIn?'✓ SECURED':'🔩 REFIT SCREW '+n)+'</button>').join('')+'</div>';
 }else html+='<p>Access work complete. Close this workbench and run the vehicle test.</p>';
 $("modalTitle").textContent=stage===1?"Remove access-cover screws":stage===2?"Test the electrical circuit":stage===3?"Repair the faulty component":"Workshop workbench";
 $("modalContent").innerHTML=html;

}
function selectBenchTool(id){tool=id;renderTools();drawAccessBay();const label=toolList.find(x=>x[1]===id)?.[0]||id;say("Selected "+label+". Now touch the correct workshop item.","good")}
function removeScrew(n){if(stage!==1)return;if(tool!=="screwdriver"){reject("Select the screwdriver. Do not pull or force a screw with pliers.");return}if(n>access.screwsOut+1){reject("Remove the screws one at a time in order.");return}if(n<=access.screwsOut)return;access.screwsOut++;say("✓ Screw "+n+" removed with the correct tool.","good");if(access.screwsOut===2){advance("Both cover screws are removed and the access cover is open.");drawAccessBay()}else drawAccessBay()}
function measurePoint(n){if(stage!==2)return;if(tool!=="meter"){reject("Select the multimeter before touching an electrical test point.");return}if(!access.measured){access.measured=true;advance("You measured the circuit at its test points before repair.");drawAccessBay()}}
function handlePart(){if(stage!==3)return;const required=mission().kind==="fuse"||mission().kind==="relay"?"puller":mission().kind==="ground"?"spanner":"connector";if(tool!==required){reject("Wrong tool. Select the "+({puller:"fuse/relay puller",spanner:"10mm spanner",connector:"connector tool"}[required])+" for this component.");return}if(!access.partRemoved){access.partRemoved=true;say("Component released. Inspect it before installing or reconnecting.","good");drawAccessBay();return}if(!access.repaired){access.repaired=true;say("✓ Component repair/replacement recorded. Refit the cover screws.","good");drawAccessBay()}}
function installScrew(n){if(stage!==3||!access.repaired)return;if(tool!=="screwdriver"){reject("Select the screwdriver to refit the access-cover screws.");return}if(n>access.screwsIn+1){reject("Refit the cover screws one at a time.");return}if(n<=access.screwsIn)return;access.screwsIn++;say("✓ Cover screw "+n+" secured.","good");if(access.screwsIn===2){advance("The repaired component and access cover are secured correctly.");$("modal").classList.remove("show")}else drawAccessBay()}
function closeModal(){$("modal").classList.remove("show")}
function nextLevel(){if(level>=50){say("All 50 levels completed. Training record complete.","good");$("nextBtn").disabled=true;return}level++;saveProgress();loadLevel()}
function loadLevel(){stage=0;tool="";completed=false;access={screwsOut:0,screwsIn:0,measured:false,partRemoved:false,repaired:false};$("bonnet").classList.remove("open");$("levelPill").textContent="LEVEL "+String(level).padStart(2,"0")+" / 50";$("modePill").textContent=current().mode;$("phase").textContent=level<=34?"CUSTOMER REPAIR TRAINING":"FINAL PRACTICAL EXAM";$("missionTitle").textContent=mission().system+" — customer vehicle";$("complaint").textContent="“"+mission().complaint+"”";$("meaning").textContent="Customer says: "+mission().meaning;$("nextBtn").disabled=true;$("nextBtn").textContent=level===50?"Finish training":"Next level →";$("guideBtn").style.display=current().guided?"inline-block":"none";$("guideBtn").textContent=guide?"Hide guidance":"Show guidance";$("sceneLabel").textContent="Vehicle arrived • inspect the customer's complaint";$("modal").classList.remove("show");renderTools();renderSteps();say(current().guided?"NURA, follow the first instruction and inspect the vehicle.":"Independent mission. No step-by-step guidance is available.","")}
function toggleGuide(){guide=!guide;$("guideBtn").textContent=guide?"Hide guidance":"Show guidance";renderSteps()}
function resetStep(){tool="";renderTools();say("Tool selection cleared. Completed physical operations remain recorded.","")}
function showParts(){openModal();$("modalTitle").textContent="Parts and workshop equipment";$("modalContent").innerHTML='<p><b>Mission component:</b> '+mission().part+'</p><ul><li>Insulated hand tools</li><li>Digital multimeter</li><li>Vehicle-specific service diagram</li><li>Correctly specified replacement component</li><li>Fasteners and connector retainers</li></ul><p class="muted">Never substitute a larger fuse or guess connector pinouts.</p>'}
function showLevelMap(){openModal();$("modalTitle").textContent="50-level training map";$("modalContent").innerHTML='<p>Levels 1–34: 17 guided missions, each followed by an independent repeat.</p><p>Levels 35–50: 16 new independent final-exam missions.</p><div class="level-grid">'+levels.map(l=>'<button '+(l.number>level?'disabled':'')+' onclick="jump('+l.number+')">'+l.number+'</button>').join("")+'</div>'}
function jump(n){level=n;saveProgress();loadLevel()}
function openModal(){ $("modal").classList.add("show") }
function init(){renderTools();loadLevel()}restoreProgress();init();
