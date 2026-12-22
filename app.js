let level=1,xp=0,stage=0,tool="",guide=true,completed=false;
const $=id=>document.getElementById(id), current=()=>levels[level-1], mission=()=>scenarios[current().scenarioIndex];
const toolList=[["Screwdriver","screwdriver"],["Trim tool","trim"],["Fuse puller","puller"],["Multimeter","meter"],["Connector tool","connector"],["10mm spanner","spanner"]];
function renderTools(){$("tools").innerHTML=toolList.map(([label,id])=>'<button class="tool '+(tool===id?'selected':'')+'" onclick="chooseTool(\''+id+'\')">'+label+'<small>Touch to select</small></button>').join("")}
function chooseTool(id){tool=id;renderTools();say("Tool selected: "+toolList.find(x=>x[1]===id)[0]+". Choose the matching work area.","")}
function say(message,type){$("feedback").className="feedback "+(type||"");$("feedback").textContent=message}
function targetArea(){const a=mission().area;return ["underhood","frontlamp"].includes(a)?"hood":"panel"}
function areaName(){return targetArea()==="hood"?"BONNET / ENGINE BAY":"CORRECT ACCESS PANEL"}
function steps(){const guided=current().guided&&guide;const names=["Inspect the vehicle and open the correct access area: "+areaName()+".","Choose the correct screwdriver or trim tool and remove the access cover fasteners.","Select the multimeter and inspect the circuit/connector before repair.","Use the appropriate repair tool to correct the identified "+mission().part+".","Secure the area and perform the final functional test."];return names.map((s,i)=>guided?s:"Mission action "+(i+1)+": work independently and follow safe workshop procedure.")}
function renderSteps(){$("steps").innerHTML=steps().map((s,i)=>'<div class="step '+(i<stage?'done':'')+'"><b>'+(i<stage?'✓':i+1)+'</b><span>'+s+'</span></div>').join("");$("progressText").textContent=stage+" of 5 actions completed";$("progress").style.width=(stage*20)+"%"}
function advance(message){stage++;xp+=10;$("xpPill").textContent="XP "+xp;renderSteps();say("✓ CORRECT: "+message,"good");if(stage===5){completed=true;$("nextBtn").disabled=false;say("✓ MISSION COMPLETE. Repair passed the simulated final test. +50 XP.","good")}}
function reject(message){say("✕ WRONG ACTION: "+message,"bad")}
function warn(message){say("⚠ SAFETY WARNING: "+message,"warn")}
function act(area){
 if(completed)return;
 const target=targetArea(),kind=mission().kind;
 if(stage===0){if(area!==target){reject("That is not the correct access area for this customer's fault.");return}if(area==="hood")$("bonnet").classList.add("open");$("sceneLabel").textContent="Correct vehicle area accessed";advance("You inspected the complaint and opened the correct vehicle access area.");return}
 if(stage===1){if(area!==target&&area!=="access"){reject("Open the correct panel first; do not force another part.");return}if(!["screwdriver","trim"].includes(tool)){reject("Select a screwdriver or trim-removal tool for the cover fasteners.");return}advance("You removed the correct cover fasteners with an appropriate tool.");return}
 if(stage===2){if(area!=="wire"){reject("Test the circuit at its wiring/connector test point.");return}if(tool!=="meter"){reject("Select the multimeter before inspecting the circuit.");return}advance("You performed a simulated electrical inspection before repair.");return}
 if(stage===3){if(area!=="wire"&&area!=="fuse"&&area!=="access"){reject("Work on the identified component, not an unrelated part.");return}const required=kind==="fuse"?"puller":kind==="relay"?"puller":kind==="ground"?"spanner":"connector";if(tool!==required){reject("Wrong tool. For this repair, select the "+({puller:"fuse/relay puller",spanner:"10mm spanner",connector:"connector tool"}[required])+".");return}advance("You repaired or reseated the identified component using the correct tool.");return}
 if(stage===4){if(area!=="test"){reject("Finish securing the repair area, then use TEST VEHICLE.");return}advance("The circuit passed its simulated functional test.");}
}
function nextLevel(){if(level>=50){say("All 50 levels completed. Training record complete.","good");$("nextBtn").disabled=true;return}level++;loadLevel()}
function loadLevel(){stage=0;tool="";completed=false;$("bonnet").classList.remove("open");$("levelPill").textContent="LEVEL "+String(level).padStart(2,"0")+" / 50";$("modePill").textContent=current().mode;$("phase").textContent=level<=34?"CUSTOMER REPAIR TRAINING":"FINAL PRACTICAL EXAM";$("missionTitle").textContent=mission().system+" — customer vehicle";$("complaint").textContent="“"+mission().complaint+"”";$("meaning").textContent="Customer says: "+mission().meaning;$("nextBtn").disabled=true;$("nextBtn").textContent=level===50?"Finish training":"Next level →";$("guideBtn").style.display=current().guided?"inline-block":"none";$("guideBtn").textContent=guide?"Hide guidance":"Show guidance";$("sceneLabel").textContent="Vehicle arrived • inspect the customer's complaint";renderTools();renderSteps();say(current().guided?"NURA, follow the first instruction and inspect the vehicle.":"Independent mission. No step-by-step guidance is available.","")}
function toggleGuide(){guide=!guide;$("guideBtn").textContent=guide?"Hide guidance":"Show guidance";renderSteps()}
function resetStep(){tool="";renderTools();say("Tool selection cleared. Completed actions remain recorded.","")}
function showParts(){openModal("Parts and workshop equipment",'<p><b>Mission component:</b> '+mission().part+'</p><ul><li>Insulated hand tools</li><li>Digital multimeter</li><li>Correct service-information diagram</li><li>Approved replacement part with matching specification</li><li>Fasteners and connector retainers</li></ul><p class="muted">Never substitute a larger fuse or guess a connector pinout.</p>')}
function showLevelMap(){openModal("50-level training map",'<p>Levels 1–34: 17 guided missions, each followed by an independent repeat.</p><p>Levels 35–50: 16 new independent final-exam missions.</p><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:7px">'+levels.map(l=>'<button '+(l.number>level?'disabled':'')+' onclick="jump('+l.number+')">'+l.number+'</button>').join("")+'</div>')}
function jump(n){level=n;closeModal();loadLevel()}
function openModal(title,html){$("modalTitle").textContent=title;$("modalContent").innerHTML=html;$("modal").classList.add("show")}
function closeModal(){$("modal").classList.remove("show")}
function init(){renderTools();loadLevel()}init();
