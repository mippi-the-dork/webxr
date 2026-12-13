import {GUIDED_LESSONS,loadTutorial,saveTutorial,pendingLesson,makeTutorial,tutorialStep,advanceTutorial,recordTutorialEvent} from './guided-tutorial.mjs?v=guided-batch-b2';
import {mobilePlayArea} from './mobile-framing.mjs?v=1';
import {cameraFitDistance,cameraDistanceLimits,cameraDirection} from './camera-framing.mjs?v=1';
import {CameraGesture,FlatCamera,screenToTile,wheelZoomFactor} from './camera-gestures.mjs?v=visual9d';
import {boardCompass,compassBounds,compassRotation,COMPASS_SIZE,paintCompassArrow,paintCompassLetter,paintCompass2D} from './compass.mjs?v=20261208-compass1';
import {campaignBriefing} from './briefing.mjs?v=20261209-practice2';
import {resultReportVisibility} from './attempt-report.mjs?v=20261208-report2';
import {campaignDifficulty} from './campaign-difficulty.mjs?v=20261208-audit1';
import {DEBUG_RATES,debugRate,frameMonitor,diagnosticSnapshot,loadReferencePlans,referenceGame,validateReferences,prepareProgressPreset} from './developer-tools.mjs?v=20261208-persist1';
import {placementCancellation,audioChannel,orderLesson,timingLesson,patternLesson,modifierVisual,mechanicLesson,parkMechanicLessons} from './onboarding.mjs?v=20261209-practice2';
import {ManagedProvider} from '../shared/ar/lifecycle.mjs';
import {SurfaceProvider} from '../shared/ar/surface.mjs';
import {ImageProvider} from '../shared/ar/image.mjs';
import {BrowserARView} from '../shared/ar/browser-view.mjs';
import {cameraAvailable} from '../shared/ar/camera.mjs';
import {nativeSupported,requestNativeSession,createNativeHitSource,readNativeFrame} from '../shared/ar/native.mjs';
import {bonusSolutionCounts,bonusCountLabel} from './bonus-census.mjs?v=20261208-38';
import {PASS_CAP,MASTERY_CAP,sharedCountLabel} from './shared-analysis.mjs?v=20261208-36';
import {gameHelp} from './help-content.mjs?v=20261209-replay1';
import {installContextHelp,createDwellHelp} from './context-help.mjs?v=20261208-guide5';
import {birdDropGeometry} from './bird-drop-geometry.mjs';
import {BIRD_DROP_OFFSET} from './bird-drop.mjs';
import {countStaticLayouts,censusText,censusProgressText} from './creator-census.mjs?v=20261208-28';
import {saveCreatorReport} from './creator-report.mjs?v=20261208-25';
import {VIEW_KEY,preferredView,viewSwitchAllowed,viewTarget,takeViewHandoff} from './view-mode.mjs?v=20261208-25';
import {orderSolutionCounts,formatSolutionCount} from './order-census.mjs?v=20261208-26';
import {isBonusWave,bonusWave,bonusLevelIndex,bonusOrderIndex,bonusOrder,BONUS_PER_LEVEL,BONUS_ORDER_COUNT} from './bonus-orders.mjs';
import {orderBenchmark,referenceBenchmark,goldMastery,levelGold} from './mastery-benchmarks.mjs?v=20261208-25';
import {PATH_IDENTITIES,pathAssignment,gateColor,pathBeatColorHex,serviceSites,servicePaverCells,serviceCellState,paintServiceTile} from './path-visuals.mjs?v=20261208-visual1';
import {Deliveries,deliveryPoint,deliverySample} from './delivery.mjs?v=20261208-25';
import {progressiveHints,ORDER_OF_OPERATIONS} from './hints.mjs?v=20261208-teach2';
import {availablePractice,practicePark,createPracticeGame,practiceAllowed} from './practice.mjs?v=20261209-practice2';
import {diagnoseCone,orderDiagnosis,traceLocations,DIAGNOSIS_LABELS,traceActionLabel} from './learning-feedback.mjs?v=20261208-teach2';
import {createPlaytestLog,reportOrderKey} from './playtest-log.mjs?v=20261208-learning1';
import {parkComplexity,orderComplexity} from './park-design.mjs?v=20261208-learning1';
import {difficultyBadge,difficultyMarkup} from './difficulty.mjs?v=20261208-25';
import {featuredParks} from './park-collection.mjs?v=20261208-25';
import {parkThumbnail} from './park-card.mjs?v=20261208-visual1';
import {visitPark,finishPark,passportEntry,loadPassport,creditText,parkURL,remixURL,parseParkLink,canonicalFragment,shareResultText,saveParkRun,resumeParkRun,discardParkRun,parkRunStatus} from './community.mjs?v=20261209-replay1';
import {Feedback2D,cartMotion,feedbackSample} from './feedback-2d.mjs?v=20261208-25';
import {tileArt,cartArt2D,propArt2D,gateArt2D,logArt2D,birdArt2D,coneArt,arrowArt,animatedCart2D,ghostCone2D,flyingBird2D,scoopEffect2D,splat2D,birdDropArt2D} from './park-2d.mjs?v=visual10c';
import {encodeLevel,decodeLevel} from './level-codec.mjs?v=20261208-25';
import {ACCESS_KEY,canCreate,readShared,proofLayout,recordTest,loadStaticLayout} from './creative-core.mjs?v=20261208-39';
import {stackTransition,scoopPose,carrierPose,StackMotionTracker} from './cone-motion.mjs?v=3';
import {standPose} from './stand-motion.mjs?v=1';
import {animateVegetation,VEGETATION_FINISH} from './vegetation-motion.mjs?v=1';
import {ModelBank,styleModel,releaseModelNode,visibleInTree,namedNode} from './asset-models.mjs?v=visual8g';
import {mountTerrain,mountPaver,setPaverState,styleGateModel} from './terrain-models.mjs?v=visual8g';
import {MODIFIER_LESSONS,modifiersFor,lessonsThrough,loadModifiers,markModifiers,orderSpeedMarkup,orderInputMarkup,orderEntryBeatMarkup} from './modifier-guide.mjs?v=20261209-practice2';
import {segmentDisplay,beatBob,sfxVolume,speedStreakSample,rejectionReason,arrivalMarkers,displayConePosition,interactionCue,cueStyles,cueSample,scoopBurstSample,paintCue,orderSequence} from './presentation.mjs?v=visual10d';
import {CONTROL_GUIDES,loadControlGuide,markControlGuide} from './controls-guide.mjs?v=20261209-replace1';
import {loadProgress,saveProgress,checkpoint,resume,record,bonusUnlocked,canSelectOrder} from './progression.mjs?v=20261209-replay1';
import {DEBUG_PROGRESS_PRESETS,isDebugProgressPreset,presetDetails,saveProgressPreset,debugProgressSummary} from './debug-progress.mjs?v=20261208-persist1';
import {GATE,parkTileColors,artGeometry,cartArt,awningPatterns,gatewayArt,recolorGateGeometry,gateStyle,sharedArtGeometry,propFor,flavorIcon,parkDetails,cartDecorations,roundedTileGeometry,servicePaverGeometry,boardSkirt,boardGround,tileColor,coneGeometry,coneBandGeometry,paintWaffle} from './park-art.mjs?v=visual10c';
import {LEVEL_LESSONS,LEVEL_DEFS} from './campaign.mjs?v=20261208-teach2';
import * as T from 'three';
import {previewConflicts,coverageBandWidth} from './coverage-presentation.mjs?v=1';
import {localContactY,GROUND_SHADOW_Y} from './contact-surfaces.mjs?v=1';
import {parkARFootprint,placementStatus} from './ar-presentation.mjs?v=1';
import {createFountainArt} from './fountain-art.mjs?v=1';
import {fountainRipple} from './fountain-motion.mjs?v=1';
import {OrbitControls} from './vendor/OrbitControls.js';
import {customOrderBudget,resetsCustomLayout,TYPES,WAVES,BEAT,need,flavorOf,isDirty,birdsFor,canFastFinish,cartCount,orderFor,coneSpec,transporterType,testGame,layoutSnapshot,restoreLayout,machineCost,mastery,boardFor,levelIndex,orderIndex,ORDERS_PER_LEVEL,UNLOCK_LEVEL,UPGRADE_LEVEL,upgradesEnabled,unlocked,PATTERNS,patternOptions,footprint,machineCover,canUpgrade,UPGRADE_COST,beatNumber,fresh,freshBonus,isBonus,build,sell,undoSell,upgrade,move,canSwap,swap,start,stop,next,replayOrderAttempt,step,pathAt as pathAtBoard,tileAt as tileAtBoard,isPath,state,tilePulse,pathFlash,pathDirection as pathDirectionBoard,previews,editable,canPlace,canReplace,replacementRefund,placementPreview,placeSelected,placementCost,canBuildPattern,expeditePlanning} from './sim.mjs?v=20261209-replace1';
const $=id=>document.getElementById(id);
let canvas=$('view');const canvasListeners=[];function onCanvas(type,listener){canvasListeners.push([type,listener]);canvas.addEventListener(type,listener);}
const overlay=$('overlay');const dwell=createDwellHelp(2000);let dwellPointer=false,dwellText='',mouseBoard=false;const activePointers=new Set();
function resetDwell(){dwell.reset();if(dwellText){dwellText='';$('ar-dwell-help').hidden=true;}}
function updateDwell(t){const aiming=session?placed&&aimValid:mouseBoard;const id=aiming&&!paused&&!debugOpen&&$('dialog').hidden&&!hold&&!dwellPointer&&!activePointers.size?hoverTile:-1;const ready=dwell.update(id>=0?id:null,t,session?2000:1000);if(!ready){if(dwellText){dwellText='';$('ar-dwell-help').hidden=true;}return;}const info=boardHelpForTile(id),key=info?info.title+' · '+info.body:'';if(key===dwellText)return;dwellText=key;const panel=$('ar-dwell-help');panel.hidden=!info;if(info){panel.firstElementChild.textContent=info.title;panel.lastElementChild.textContent=info.body;}}
const storage=(()=>{try{return window.localStorage}catch{return null}})();let tutorialProgress=loadTutorial(storage),guided=null,titleActive=false;let progressData=loadProgress(storage),controlSeen=loadControlGuide(storage),guideMode=null,guideAfter=null,guideFirst=null;
let sharedPark=null,shareError=null;try{if(location.hash.startsWith('#level='))sharedPark=readShared(location.hash);}catch(e){shareError=e.message;}
const customQuery=new URLSearchParams(location.search),customTestID=customQuery.get('testPark');
const tabStorage=(()=>{try{return window.sessionStorage}catch{return null}})(),viewHandoff=takeViewHandoff(tabStorage,location.href);
const restoredParkRun=sharedPark&&!customTestID?resumeParkRun(storage,sharedPark.level):null,customResults=restoredParkRun?.results||[];
let parkSaveAvailable=true;
const communityFragment=sharedPark?canonicalFragment(sharedPark,location.hash):null;
 let communityResult=null,completionShown=false;
 window.addEventListener('hashchange',()=>location.reload());
 if(sharedPark&&!customTestID)visitPark(storage,sharedPark,communityFragment);
 const testOrderParam=customQuery.has('creatorOrder')?Number(customQuery.get('creatorOrder')):null,creatorOrder=customTestID&&sharedPark&&Number.isInteger(testOrderParam)&&testOrderParam>=0&&testOrderParam<sharedPark.level.orders.length?testOrderParam:null;
let game=sharedPark?(restoredParkRun?.game||fresh(0,sharedPark.level)):resume(progressData),selected=null,inspect=-1,keyTile=-1,hoverTile=-1,paused=false,mult=1,session=null,placed=true,hitSource=null,reticleVisible=false,last=0,acc=0,lastPhase='',uiClock=0;
if(creatorOrder!==null){game.wave=creatorOrder;game.credits=customOrderBudget(game.customLevel,creatorOrder);try{const layout=JSON.parse(customQuery.get('solution')||'null');if(layout){const loaded=loadStaticLayout(game.customLevel,creatorOrder,layout);if(loaded)game=loaded;}}catch{}}
if(viewHandoff){game=viewHandoff.game;customResults.splice(0,customResults.length,...(viewHandoff.customResults||[]));communityResult=viewHandoff.communityResult||null;completionShown=!!viewHandoff.completionShown;mult=viewHandoff.debugSession?debugRate(viewHandoff.mult):[1,2,4].includes(viewHandoff.mult)?viewHandoff.mult:1;}
if(game.customLevel)game.referenceBenchmarks=sharedPark?.verification?.results.map(r=>r.mastery.perfect?[r.cost,r.carts]:null)??[];
function returnToEditor(){const url=new URL('./creative.html',location.href);url.searchParams.set('draft',customTestID);url.searchParams.set('order',game.wave);location.href=url.href;}
let browserAR=null,nativeAvailable=false,arStarting=false,arLeaving=false,arPointer=null,cancelARStart=false;
const arReady=()=>placed&&(!browserAR||aimValid);
let debugTools=!!viewHandoff?.debugTools,arAnchor=null,hintStep=viewHandoff?.hintStep||0,autoFinish=true;
try{autoFinish=storage?.getItem('ice-cream-park-auto')!=='off';}catch{}
let modifierSeen=loadModifiers(storage),pendingModifiers=[];
let deliveryAuto=false;
const autoActive=()=>autoFinish&&(canFastFinish(game)||game.phase!=='run'&&deliveries.items.length>0&&deliveryAuto);
const activeRate=()=>testOriginal?4:autoActive()?Math.max(4,mult):mult;
let testOriginal=null,testManual=false,testIndex=0,previewConfirmed=-1,undoLayouts=viewHandoff?.undoLayouts||[],redoLayouts=viewHandoff?.redoLayouts||[],traceResult=null,debugSession=!!viewHandoff?.debugSession;
let perfVisible=!!viewHandoff?.perfVisible,perfClock=0,validationReport=null,debugGeneration=0,validationBusy=false;
const perfFrames=frameMonitor();$('debug-perf').hidden=!perfVisible;
const debugView=()=>session?(browserAR?'Browser AR':'Native AR'):renderer?'3D':'2D';
function currentDiagnostics(){return diagnosticSnapshot(game,{view:debugView(),rate:activeRate(),frames:perfFrames.stats(),render:renderer?.info.render,art:models.stats(),progress:progressData,validation:validationReport});}
function updatePerf(dt,ms){if(!perfVisible)return;perfFrames.add(ms);perfClock+=dt;if(perfClock<.4)return;perfClock=0;const d=currentDiagnostics(),f=d.frames;const panel=$('debug-perf');panel.textContent=d.view+' · '+(f.fps??'–')+' FPS · '+(f.p95Ms??'–')+' ms p95\n'+(d.render?d.render.calls+' draws · '+d.render.triangles+' triangles\n':'')+d.order.stands+' stands · '+d.order.activeCones+' cones · '+d.rate+'×';}
function togglePerf(){perfVisible=!perfVisible;perfFrames.clear();perfClock=.4;$('debug-perf').hidden=!perfVisible;}
function exportDiagnostics(){const blob=new Blob([JSON.stringify(currentDiagnostics(),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='scoop-loop-diagnostics.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
const playtestLog=createPlaytestLog(storage),traceHighlights=new Set(),birdWarnings=new Set();
let liveBirds=[],logLevel,logWave,logKey,logVisit=null,logClock=0,practiceSession=null;
function logPlaytest(field,n=1){if(!playtestLog.enabled||practiceSession||testOriginal||debugSession||customTestID)return;if(logLevel!==game.customLevel||logWave!==game.wave){logLevel=game.customLevel;logWave=game.wave;logKey=reportOrderKey(game,logLevel?encodeLevel(logLevel):'');}if(logVisit!==logKey){logVisit=logKey;playtestLog.add(logKey,'visits');}playtestLog.add(logKey,field,n);}
function samplePlaytest(dt){if(!playtestLog.enabled||document.hidden||paused||!arReady()||$('dialog').hidden&&!['plan','run','failed'].includes(game.phase))return;logPlaytest(!$('dialog').hidden?'guideSeconds':game.phase==='run'?'productionSeconds':'planningSeconds',dt);logClock+=dt;if(logClock>=10){playtestLog.flush();logClock=0;}}
window.addEventListener('pagehide',()=>playtestLog.flush());document.addEventListener('visibilitychange',()=>{if(document.hidden)playtestLog.flush();});
const featureHighlights=new Set();
const traceMarked=id=>traceHighlights.has(id)||featureHighlights.has(id);
const persist=()=>{if(practiceSession||testOriginal||debugSession)return;if(game.customLevel){if(!customTestID)parkSaveAvailable=saveParkRun(storage,game,customResults);}else{checkpoint(progressData,game);saveProgress(storage,progressData);}};
function restartCustomPark(){if(customTestID){location.reload();return;}if(discardParkRun(storage,game.customLevel))location.reload();else msg('Could not clear the saved park. Check browser storage and try again.');}
function remember(){if(['plan','failed'].includes(game.phase)&&!testOriginal){undoLayouts.push(layoutSnapshot(game));if(undoLayouts.length>40)undoLayouts.shift();redoLayouts=[];}}
function clearHistory(){undoLayouts=[];redoLayouts=[];}
let board=boardFor(game),TILES=board.tiles,PATH=board.path,paverSites=servicePaverCells(serviceSites(board,pathAtBoard,deliveryPoint)),compass=boardCompass(board,paverSites);
const gateScale=()=>.84+.16*Math.min(1,board.index/5);
const pathAt=(s,route=0)=>pathAtBoard(s,board.routes[route]||board),tileAt=(x,z)=>tileAtBoard(x,z,board),pathDirection=t=>pathDirectionBoard(t,board);
let renderer,hold=null,lastTap=null,upgradeChoice=null,hoverPattern=null,selectedPattern='area',paletteHold=null,suppressPaletteClick=false;const HOLD=650,DOUBLE=330;
// Force the same Canvas 2D fallback on WebGL-capable devices for playtesting.
let force2D=preferredView(location.search,storage)==='2d';
function newViewCanvas(flat){const c=document.createElement('canvas');c.id='view';c.tabIndex=0;c.setAttribute('aria-label',flat?'Interactive top-down park':'Interactive three-dimensional ice cream park');return c;}
function newRenderer(c){const r=new T.WebGLRenderer({canvas:c,antialias:true,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio,1.7));r.xr.enabled=true;r.xr.setReferenceSpaceType('local');r.setClearColor(0xbddfef,0);r.outputColorSpace=T.SRGBColorSpace;return r;}
renderer=null;
if(!force2D)try{renderer=newRenderer(canvas);}catch{renderer=null;const replacement=newViewCanvas(true);canvas.replaceWith(replacement);canvas=replacement;}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.025,250),controls=new OrbitControls(camera,canvas);
controls.enableDamping=true;controls.dampingFactor=.085;controls.enablePan=true;controls.minDistance=5;controls.maxDistance=150;controls.maxPolarAngle=Math.PI*.46;controls.minPolarAngle=.16;controls.enabled=!!renderer;
let viewportW=0,viewportH=0,fitPending=true,viewFrame=null,framePending=false,defaultFitDistance=1;
const flatCamera=new FlatCamera(),flatGesture=new CameraGesture(9);
// Fit the board between the actual HUD rectangles, not the full-screen camera.
function playArea(w,h){
 const rect=id=>$(id)?.getBoundingClientRect();
 return mobilePlayArea(w,h,{top:rect('top-hud'),bottom:$('bottom-hud').querySelector('.controls')?.getBoundingClientRect(),order:rect('order-panel'),stats:rect('park-sidebar'),header:rect('instructions-hud')},board.width,board.height);
}
function updateViewFrame(){if(session)return;const w=viewportW||innerWidth,h=viewportH||innerHeight;if(w<1||h<1)return;const a=viewFrame=playArea(w,h);camera.setViewOffset(w,h,w/2-a.cx,h/2-a.cy,w,h);camera.updateProjectionMatrix();framePending=false;}
function fit(){if(session)return;const w=viewportW||innerWidth,h=viewportH||innerHeight;if(w<1||h<1)return;
 const a=viewFrame=playArea(w,h),approaches=board.routes.flatMap((_,i)=>[pathAt(-2,i),{x:deliveryPoint(board,i).toX,z:deliveryPoint(board,i).toZ}]),bounds=compassBounds(compass),minX=Math.min(bounds.minX,board.minX-.57,...approaches.map(q=>q.x-.5)),maxX=Math.max(bounds.maxX,board.maxX+.57,...approaches.map(q=>q.x+.5)),minZ=Math.min(bounds.minZ,board.minZ-.57,...approaches.map(q=>q.z-.5)),maxZ=Math.max(bounds.maxZ,board.maxZ+.57,...approaches.map(q=>q.z+.5));
 const target=new T.Vector3((minX+maxX)/2,.40,(minZ+maxZ)/2),dir=new T.Vector3().copy(cameraDirection(a.portrait,a.compact)).normalize(),right=new T.Vector3(0,1,0).cross(dir).normalize(),up=dir.clone().cross(right).normalize(),tan=Math.tan(camera.fov*Math.PI/360);
 const halfX=tan*a.w/h*.94,halfY=tan*a.h/h*.94,points=[];
 for(const x of [minX,maxX])for(const z of [minZ,maxZ])points.push(new T.Vector3(x,.08,z));
 for(const p of compass)for(const dx of [-COMPASS_SIZE/2,COMPASS_SIZE/2])for(const dz of [-COMPASS_SIZE/2,COMPASS_SIZE/2])points.push(new T.Vector3(p.x+dx,.12+COMPASS_SIZE/2,p.z+dz));
 for(const t of TILES)if(t.kind==='entrance'||t.kind==='exit')for(const x of [-.84,.84])for(const z of [-.84,.84])points.push(new T.Vector3(t.x+x,GATE.top*gateScale(),t.z+z));
 for(const t of TILES)if(t.kind==='empty'||t.kind==='obstacle'||t.kind==='lawn')points.push(new T.Vector3(t.x,1.65,t.z));
 const distance=cameraFitDistance(points,target,dir,right,up,halfX,halfY),limits=cameraDistanceLimits(distance,board.width,board.height);defaultFitDistance=distance;controls.minDistance=limits.min;controls.maxDistance=limits.max;camera.far=Math.max(250,limits.max*2);
 camera.setViewOffset(w,h,w/2-a.cx,h/2-a.cy,w,h);camera.zoom=1;camera.updateProjectionMatrix();
 // Discard pending orbit inertia before positioning the reset view.
 const damping=controls.enableDamping;controls.enableDamping=false;controls.update();controls.target.copy(target);camera.position.copy(target).addScaledVector(dir,distance);controls.update();controls.enableDamping=damping;camera.updateMatrixWorld(true);fitPending=false;framePending=false;
}

scene.add(new T.HemisphereLight(0xfff8ed,0x9aa478,1.05));const sun=new T.DirectionalLight(0xffe6c5,2.35);sun.position.set(-6,10,4);scene.add(sun);const rimLight=new T.DirectionalLight(0xc4e8ff,.65);rimLight.position.set(5,6,-7);scene.add(rimLight);
const root=new T.Group();scene.add(root);const boardGroup=new T.Group();root.add(boardGroup);
const models=new ModelBank({onError:(id,err)=>console.warn('Artwork fallback:',id,err.message||err)});
function modelSlot(key,parent,fallback,opts){return models.mount(key,parent,fallback,opts);}
// Read-only imported art diagnostics, including actual renderer statistics.
window.iceCreamArtStats=()=>{const slots={imported:0,loading:0,fallback:0},keys={};root.traverse(o=>{if(o.userData?.modelKey&&visibleInTree(o)){slots[o.userData.assetSource]++;keys[o.userData.modelKey]=o.userData.assetSource;}});return {...models.stats(),slots,keys,render:renderer?{...renderer.info.render}:null,memory:renderer?{...renderer.info.memory}:null};};
const mat=(c,rough=.65)=>new T.MeshStandardMaterial({color:c,roughness:rough,metalness:.04});
const dark=mat(0x86603f),base=mat(parkTileColors.path);const parkMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.87});
const shapeM=Object.fromEntries(Object.entries(TYPES).map(([k,v])=>[k,mat(v.color)]));
const ghostM=Object.fromEntries(Object.entries(TYPES).map(([k,v])=>[k,new T.MeshStandardMaterial({color:v.color,transparent:true,opacity:.35,depthWrite:false})]));
const ghostWhite=new T.MeshStandardMaterial({color:0xd7e4e7,transparent:true,opacity:.33,depthWrite:false});
const fountainArt=createFountainArt();
let sceneryClock=0;

// A single low-poly scooped shape: rounded dome, irregular scalloped skirt, flat underside.
const scoopGeo=new T.LatheGeometry([[0,-.18],[.17,-.18],[.235,-.14],[.245,-.095],[.225,-.045],[.229,.015],[.212,.095],[.16,.17],[.08,.21],[0,.22]].map(([x,y])=>new T.Vector2(x,y)),24);
{const p=scoopGeo.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(y<-.035){const a=Math.atan2(z,x),r=1+Math.sin(a*9)*.085+Math.cos(a*5)*.045;p.setXYZ(i,x*r,y+.018*Math.sin(a*9)+.007*Math.cos(a*5),z*r);}}p.needsUpdate=true;scoopGeo.computeVertexNormals();}
const stemGeo=new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(0,0,0),new T.Vector3(-.025,.10,.015),new T.Vector3(.065,.16,0)),7,.013,5,false),stemMat=mat(0x486b32);
const dirtGeo=new T.SphereGeometry(.10,9,6),dirtMat=mat(0xfffaf2),windGeo=new T.CylinderGeometry(.019,.002,1,5).rotateZ(-Math.PI/2),windMat=new T.MeshBasicMaterial({color:0xfff8db,transparent:true,opacity:.92,depthWrite:false});
const birdBody=new T.SphereGeometry(.22,10,7),birdMat=mat(0xfff8e9),wingGeo=new T.SphereGeometry(.17,8,5),wingMat=mat(0xb8b1a2),beakGeo=new T.ConeGeometry(.055,.16,8).rotateZ(-Math.PI/2),beakMat=mat(0xf9b859),splatGeo=new T.CircleGeometry(.21,13).rotateX(-Math.PI/2);
const flagGeo=new T.BoxGeometry(.25,.105,.025).translate(.125,0,0),flagM=PATH_IDENTITIES.map(p=>({entrance:mat(p.entrance),exit:mat(p.exit)}));
const scoopSparkGeo=new T.RingGeometry(.16,.20,12).rotateX(-Math.PI/2);
const shadowGeo=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
const shadowMaterial=new T.MeshBasicMaterial({color:0x4d3825,transparent:true,opacity:.48,depthWrite:false});
function initShadowTexture(){if(shadowMaterial.map)return;const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,3,64,64,62);g.addColorStop(0,'#fff');g.addColorStop(.24,'#ffffffed');g.addColorStop(.55,'#ffffff78');g.addColorStop(1,'#ffffff00');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);shadowMaterial.map=new T.CanvasTexture(c);}
const extraGeo=new Set([shadowGeo,scoopSparkGeo,flagGeo,stemGeo,dirtGeo,windGeo,birdBody,wingGeo,beakGeo,splatGeo,birdDropGeometry]);
const cherryGeo=new T.SphereGeometry(.115,12,8),coneGeo=coneGeometry;
const geo=Object.fromEntries(Object.keys(TYPES).map(k=>[k,k==='reclaim'?new T.TorusGeometry(.20,.055,8,24):k==='cherry'?cherryGeo:scoopGeo]));
const coneMaterial=mat(0xffffff,.88);
function initConeTexture(){if(coneMaterial.map)return;const c=document.createElement('canvas');c.width=256;c.height=128;paintWaffle(c.getContext('2d'),c.width,c.height);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.RepeatWrapping;coneMaterial.map=tex;}
const scoopM=Object.fromEntries(Object.entries(shapeM).map(([k,m])=>[k,m.clone()]));
function initScoopTexture(){if(scoopM.mango.map)return;const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#fffaf3';ctx.fillRect(0,0,128,128);let seed=27;const random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);for(let i=0;i<280;i++){const x=random()*128,y=random()*128,r=.6+random()*1.6;ctx.fillStyle=i%3?'#c4a89428':'#fffceab0';ctx.beginPath();ctx.ellipse(x,y,r*1.5,r,random()*Math.PI,0,Math.PI*2);ctx.fill();}const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.RepeatWrapping;for(const [k,m] of Object.entries(scoopM))if(k!=='cherry'&&k!=='reclaim'){m.map=tex;m.roughness=.88;}scoopM.cherry.roughness=.37;}
function init3DTextures(){initShadowTexture();initConeTexture();initScoopTexture();}
if(renderer)init3DTextures();
const ghostCone=new T.MeshStandardMaterial({color:0xc98d49,transparent:true,opacity:.30,depthWrite:false});
const tileGeo=roundedTileGeometry,outlineGeo=new T.PlaneGeometry(1,1),rimGeo=coneBandGeometry;
function mesh(g,m,p,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o;}
function contactShadow(p,x=1,z=1,opacity=1){let o=p.children.find(n=>n.userData.contactShadow);if(!o){o=mesh(shadowGeo,opacity===1?shadowMaterial:shadowMaterial.clone(),p,0,GROUND_SHADOW_Y,0);o.name='soft-contact-shadow';o.userData.contactShadow=true;o.userData.ownedShadowMaterial=opacity!==1;o.material.opacity=.48*opacity;o.renderOrder=-1;o.raycast=()=>{};}o.scale.set(x,1,z);return o;}
function box(p,w,h,d,m,x,y,z){return mesh(new T.BoxGeometry(w,h,d),m,p,x,y,z);}
function cyl(p,r,h,m,x,y,z){return mesh(new T.CylinderGeometry(r,r,h,24),m,p,x,y,z);}
const deliveryStampTextures=new Map();
function deliveryStamp(ok){let tex=deliveryStampTextures.get(ok);if(!tex){const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');ctx.fillStyle=ok?'#39794c':'#ae464b';ctx.strokeStyle='#fff4d9';ctx.lineWidth=7;ctx.beginPath();ctx.arc(64,64,53,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.lineWidth=10;ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();if(ok){ctx.moveTo(36,64);ctx.lineTo(55,82);ctx.lineTo(91,44);}else{ctx.moveTo(44,44);ctx.lineTo(84,84);ctx.moveTo(84,44);ctx.lineTo(44,84);}ctx.stroke();tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;deliveryStampTextures.set(ok,tex);}const sprite=new T.Sprite(new T.SpriteMaterial({map:tex,depthTest:false,transparent:true}));sprite.userData.sharedSpriteTexture=true;sprite.scale.set(.64,.64,1);return sprite;}
function label(txt,fg='#e8eef4',scale=.36){let c=document.createElement('canvas');c.width=256;c.height=128;let ctx=c.getContext('2d');ctx.font='bold 54px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg;ctx.fillText(txt,128,64);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;let s=new T.Sprite(new T.SpriteMaterial({map:tex,depthTest:false,transparent:true}));s.scale.set(scale*2,scale,1);return s;}
const serviceTextures=new Map();
function serviceMaterial(ok){const key=ok===undefined?'neutral':ok?'pass':'fail';if(!serviceTextures.has(key)){const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#777b76';ctx.fillRect(0,0,128,128);ctx.translate(64,64);ctx.scale(128,128);paintServiceTile(ctx,0,0,ok);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;serviceTextures.set(key,new T.MeshStandardMaterial({map:tex,roughness:.92}));}return serviceTextures.get(key);}
const serviceBase=mat(0x838980);
function servicePad(parent,x,z){return mountPaver(models,parent,x,z,{fallback:()=>new T.Mesh(servicePaverGeometry(),[serviceBase,serviceMaterial()])});}
const visibleShadowPavers=[];
const serviceViews=[],serviceDetailViews=new Map(),tileViews=[],machineViews=new Map(),carrierViews=new Map(),machineBlinks=new Map(),conflictTiles=new Map();
function compassSprite(painter){const c=document.createElement('canvas');c.width=c.height=160;const ctx=c.getContext('2d');ctx.translate(80,80);ctx.scale(160/COMPASS_SIZE,160/COMPASS_SIZE);painter(ctx);const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;const sprite=new T.Sprite(new T.SpriteMaterial({map:texture,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));sprite.scale.set(COMPASS_SIZE,COMPASS_SIZE,1);return sprite;}
function mountCompass(){
 const group=new T.Group();group.name='park-compass';boardGroup.add(group);
 for(const marker of compass){
  const anchor=new T.Group();anchor.name='compass-'+marker.key;anchor.position.set(marker.x,.12,marker.z);group.add(anchor);
  const arrow=compassSprite(paintCompassArrow),letter=compassSprite(c=>paintCompassLetter(c,marker.letter));arrow.renderOrder=10;letter.renderOrder=11;anchor.add(arrow,letter);
  const center=new T.Vector3(),outward=new T.Vector3();
  arrow.onBeforeRender=(_renderer,_scene,viewCamera)=>{
   center.set(0,0,0).applyMatrix4(anchor.matrixWorld).project(viewCamera);
   outward.set(marker.dx,0,marker.dz).applyMatrix4(anchor.matrixWorld).project(viewCamera);
   // NDC axes have different magnitudes on wide screens; correct to pixel aspect.
   const e=viewCamera.projectionMatrix.elements,aspect=Math.abs(e[5]/e[0]);
   arrow.material.rotation=compassRotation((outward.x-center.x)*aspect,outward.y-center.y);
  };
 }
}
function buildBoard(){if(!renderer)return;
 mountCompass();
 const serviceIds=new Set(paverSites.map(p=>p.id).filter(id=>id!==undefined));
 // A single reusable GLB kit supplies every campaign, bonus and custom board.
 // The original geometry is only constructed if the kit actually fails to load.
 const fallback=()=>{const terrain=new T.Group();box(terrain,board.width-.12,.20,board.height-.12,dark,(board.minX+board.maxX)/2,-.14,(board.minZ+board.maxZ)/2);mesh(boardSkirt(board),parkMaterial,terrain);mesh(boardGround(board),parkMaterial,terrain);mesh(parkDetails(TILES.filter(t=>!serviceIds.has(t.id)),!!board.lots),parkMaterial,terrain);
  for(const id of serviceIds){const t=TILES[id];if(!['empty','lawn','obstacle'].includes(t.kind))continue;serviceDetailViews.set(id,mesh(parkDetails([t],!!board.lots),parkMaterial,terrain));}return terrain;};
 mountTerrain(models,boardGroup,board,{serviceIds,onDetails:details=>{serviceDetailViews.clear();for(const [id,detail] of details)serviceDetailViews.set(id,detail);},fallback});
 for(const t of TILES){const g=new T.Group();g.position.set(t.x,0,t.z);boardGroup.add(g);const halo=mesh(new T.PlaneGeometry(.91,.91),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}),g,0,.068,0);halo.rotation.x=-Math.PI/2;halo.visible=false;const outlines=[];const previewHalo=mesh(new T.PlaneGeometry(.94,.94),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}),g,0,.071,0);previewHalo.rotation.x=-Math.PI/2;previewHalo.visible=false;tileViews.push({g,halo,outlines,previewHalo});
 if(t.kind==='obstacle'){const type=propFor(board,t),prop=modelSlot('prop/'+type,g,()=>new T.Mesh(artGeometry[type],parkMaterial)).group;prop.name='park-prop-'+type;prop.rotation.y=((t.id+board.index)%4)*Math.PI/2;if(VEGETATION_FINISH[type])tileViews[t.id].vegetation={group:prop,type};contactShadow(g,1.12,1.02);if(type==='fountain')tileViews[t.id].water=fountainArt.mount(g,t.id);}
 if(t.kind==='entrance'||t.kind==='exit'){const style=board.gateStyle??gateStyle(board.index),route=t.route||0,view=tileViews[t.id],fallback=()=>{const g=new T.Group();mesh(recolorGateGeometry(gatewayArt[style][t.kind],t.kind,style,route),parkMaterial,g);view.flag=mesh(flagGeo,flagM[route][t.kind],g,-.16,GATE.flagY,0);return g;};const arch=modelSlot('gate/'+t.kind+'/'+(style+1),g,fallback,{mutable:true,onAttach:o=>{view.flag=styleGateModel(o,t.kind,style,route,gateColor(route,t.kind))||null;}}).group;arch.name='park-arch-'+t.kind;arch.scale.y=gateScale();const direction=t.kind==='entrance'?pathDirection(t):pathDirection(TILES.find(q=>q.route===t.route&&q.s===board.routes[t.route].length-1));arch.rotation.y=Math.abs(direction?.dx??0)>0?Math.PI/2:0;const shade=contactShadow(g,1.16,.63);shade.rotation.y=arch.rotation.y;}
 if(isPath(t)&&t.kind==='path'){const d=pathDirection(t),px=-d.dz,pz=d.dx;const v=(along,side)=>[d.dx*along+px*side,.105,d.dz*along+pz*side];const points=[...v(-.16,.15),...v(.16,0),...v(-.16,-.15),...v(-.16,.15),...v(-.08,0),...v(.16,0),...v(-.16,-.15),...v(.16,0),...v(-.08,0)];const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(points.slice(9),3));tileViews[t.id].indicator=mesh(geometry,new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,transparent:true,opacity:.32,depthWrite:false}),g);}

 if(t.kind==='entrance'||t.kind==='exit'){const circle=mesh(new T.CircleGeometry(.38,32),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide}),g,0,.105,0);circle.rotation.x=-Math.PI/2;tileViews[t.id].indicator=circle;}
 }
 for(const l of board.logs){const v=tileViews[l.tile],t=TILES[l.tile],d=pathDirection(t)||{dx:1,dz:0};const log=modelSlot('prop/fallenLog',v.g,()=>new T.Mesh(artGeometry.fallenLog,parkMaterial)).group;log.position.y=.06;log.rotation.y=Math.abs(d.dx)>0?Math.PI/2:0;const ground=new T.Group();v.g.add(ground);const shade=contactShadow(ground,1.02,.48);shade.rotation.y=log.rotation.y;v.log=log;}
 for(const b of board.birds)for(const s of b.drops){const q=pathAt(s,b.route||0),t=tileAt(q.x,q.z),v=tileViews[t.id];if(v.dropMark)continue;v.dropMark=mesh(birdDropGeometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),v.g,BIRD_DROP_OFFSET[0],.116,BIRD_DROP_OFFSET[1]);}
 // Distinct pebble pavers at both preview positions and at the result apron.
 for(const site of paverSites){const pad=servicePad(boardGroup,site.x,site.z);pad.visible=false;serviceViews.push({site,pad});}
}
buildBoard();
function warmModels(){for(const key of Object.keys(models.files))if(key.startsWith('cart/')||key.startsWith('scoop/')||key.startsWith('cone/'))models.load(key);}
if(renderer)warmModels();
function disposeView(obj){obj.removeFromParent();const released=new Set();obj.traverse(o=>{releaseModelNode(o,released);if(o.userData.ownedShadowMaterial)o.material.dispose();if(o.isMesh&&!released.has(o.geometry)&&!models.sharedGeometry.has(o.geometry)&&!Object.values(geo).includes(o.geometry)&&o.geometry!==tileGeo&&o.geometry!==coneGeo&&o.geometry!==outlineGeo&&o.geometry!==rimGeo&&!o.userData.sharedFountainGeometry&&!extraGeo.has(o.geometry)&&!sharedArtGeometry.has(o.geometry)){released.add(o.geometry);o.geometry.dispose();}if(o.isSprite){if(!o.userData.sharedSpriteTexture)o.material.map?.dispose();o.material.dispose();}});}
const birdViews=new Map(),hazardFX=[],cueFX=[],cueTextures=new Map(),fallbackFeedback=new Feedback2D();
function clearCueFX(){for(const f of cueFX){f.sprite?.removeFromParent();f.sprite?.material.dispose();}cueFX.length=0;}
function cueCanvas(kind){const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d');ctx.translate(32,32);paintCue(ctx,kind);return c;}
function cueTexture(kind){if(!cueTextures.has(kind)){const tex=new T.CanvasTexture(cueCanvas(kind));tex.colorSpace=T.SRGBColorSpace;cueTextures.set(kind,tex);}return cueTextures.get(kind);}
function removeCue(i){const f=cueFX[i];f.sprite?.removeFromParent();f.sprite?.material.dispose();cueFX.splice(i,1);}
function playCue(e){
 const kind=interactionCue(e);if(!kind)return;const tile=TILES[e.tile];if(!tile)return;
 const c=game.carriers.find(c=>c.id===e.carrier),p=c?displayConePosition(c,game.carriers,pathAt):tile;
 // OUT may resolve in the same simulation step as the cart action, so
 // use the delivered stack's height when the carrier has already exited.
 const stack=c?.stack??game.results.find(r=>r.id===e.carrier)?.stack;
 const f={kind,x:p.x,z:p.z,height:Math.min(3.1,.99+(stack?.length||0)*.36),age:0,carrier:e.carrier};
 // Simultaneous cues must not hide each other; replace duplicates on a cone.
 for(let i=cueFX.length-1;i>=0;i--)if(cueFX[i].carrier===f.carrier&&cueFX[i].kind===kind)removeCue(i);
 if(cueFX.length>=20){const low=cueFX.findIndex(q=>q.kind.startsWith('add:')||q.kind==='empty');if(low>=0)removeCue(low);else if(kind.startsWith('add:')||kind==='empty')return;else removeCue(0);}
 const nearby=cueFX.filter(q=>Math.hypot(q.x-f.x,q.z-f.z)<.45);if(nearby.length){f.height+=Math.min(.60,nearby.length*.35);f.x+=nearby.length%2?.20:-.20;}
 if(renderer){f.sprite=new T.Sprite(new T.SpriteMaterial({map:cueTexture(kind),transparent:true,depthTest:false,depthWrite:false}));f.sprite.position.set(f.x,f.height,f.z);f.sprite.scale.set(.4,.4,1);root.add(f.sprite);}
 cueFX.push(f);
}
function syncCues(dt){if(!cueFX.length)return;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;for(let i=cueFX.length-1;i>=0;i--){const f=cueFX[i];f.age+=dt;if(f.age>=cueStyles[f.kind].life){removeCue(i);continue;}const sample=cueSample(f.kind,f.age,reduced);if(f.sprite){f.sprite.material.opacity=sample.alpha;f.sprite.scale.set(sample.size,sample.size,1);f.sprite.position.y=f.height+sample.rise;}}}

function clearBirdViews(){fallbackFeedback.clear();clearCueFX();for(const v of birdViews.values()){disposeView(v.g);disposeView(v.ground);}birdViews.clear();for(const fx of hazardFX){disposeView(fx.o);fx.o.material?.dispose();}hazardFX.length=0;}
const flatStackMotion=new StackMotionTracker();
function clearCarrierViews(){flatStackMotion.clear();for(const v of carrierViews.values())disposeView(v.g);carrierViews.clear();}
function rebuildBoard(){featureHighlights.clear();featureBoard=null;flatCamera.reset();flatGesture.reset();previewConfirmed=-1;for(const v of machineViews.values()){disposeView(v.g);v.material.dispose();v.baseMaterial.dispose();v.ring.material.dispose();v.bar.material.dispose();}machineViews.clear();clearCarrierViews();clearBirdViews();for(const v of tileViews){v.halo.material.dispose();v.previewHalo.material.dispose();v.indicator?.material.dispose();v.dropMark?.material.dispose();for(const outline of v.outlines)outline.material.dispose();}for(const child of [...boardGroup.children])disposeView(child);tileViews.length=0;serviceViews.length=0;serviceDetailViews.clear();board=boardFor(game);TILES=board.tiles;PATH=board.path;paverSites=servicePaverCells(serviceSites(board,pathAtBoard,deliveryPoint));compass=boardCompass(board,paverSites);buildBoard();if(session&&placed&&arAnchor)placeARBoard();fitPending=true;}
function cartVisual(type,parent,ghost=false){
 const material=ghost?ghostM[type].clone():shapeM[type].clone(),baseMaterial=parkMaterial.clone();
 if(ghost){baseMaterial.transparent=true;baseMaterial.opacity=.35;baseMaterial.depthWrite=false;}
 const fallback=()=>{const g=new T.Group();mesh(cartArt[type].base,baseMaterial,g);mesh(cartArt[type].color,material,g);mesh(cartDecorations[type],baseMaterial,g);if(type==='cherry'||type==='reclaim')mesh(artGeometry[type+'Crest'],baseMaterial,g);return g;};
 const slot=modelSlot('cart/'+type,parent,fallback,{mutable:true,ghost});
 return {slot,cart:slot.group,material,baseMaterial,type};
}
function machineView(id,m){const g=new T.Group();g.name='ice-cream-cart';tileViews[id].g.add(g);
 contactShadow(g,1.12,.96);
 const visual=cartVisual(m.type,g);
 if(m.fixed){modelSlot('prop/fixturePlinth',g,()=>new T.Mesh(artGeometry.fixturePlinth,parkMaterial));visual.cart.position.y=.15;}
 const ring=mesh(new T.RingGeometry(.40,.445,48),new T.MeshBasicMaterial({color:0xffd695,side:T.DoubleSide,transparent:true,opacity:1}),g,0,.105,0);ring.rotation.x=-Math.PI/2;
 const bar=box(g,.65,.035,.055,new T.MeshBasicMaterial({color:0xfcca75}),0,m.fixed?1.91:1.76,0);bar.visible=false;return {g,...visual,ring,bar,uid:m.uid};}
const selectionMarker=new T.Group();root.add(selectionMarker);selectionMarker.visible=false;const selectDark=new T.MeshBasicMaterial({color:0x273b48,depthWrite:false,depthTest:false}),selectLight=new T.MeshBasicMaterial({color:0x8fffea,depthWrite:false,depthTest:false});for(const [dx,dz] of [[-1,-1],[-1,1],[1,-1],[1,1]]){for(const [w,d,x,z] of [[.30,.105,dx*.34,dz*.47],[.105,.30,dx*.47,dz*.34]]){const a=box(selectionMarker,w,.025,d,selectDark,x,.13,z);a.renderOrder=30;const b=box(selectionMarker,w-.035,.025,d-.035,selectLight,x,.15,z);b.renderOrder=31;}}const selectArrow=mesh(new T.ConeGeometry(.15,.25,4),selectLight,selectionMarker,0,2.15,0);selectArrow.rotation.z=Math.PI;selectArrow.renderOrder=31;
const placementGhost=new T.Group();placementGhost.name='placement-preview';root.add(placementGhost);placementGhost.visible=false;
let previewVisual=null;
const previewRing=mesh(new T.RingGeometry(.40,.445,48),new T.MeshBasicMaterial({transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide}),placementGhost,0,.107,0);previewRing.name='placement-timing-ring';previewRing.rotation.x=-Math.PI/2;
const previewWhite=new T.Color(0xffffff);
function currentPreview(){if(upgradeChoice&&hoverPattern){const id=upgradeChoice.id,m=game.machines[id];if(m&&m.uid===upgradeChoice.uid){const tiles=footprint(id,hoverPattern,board);return {id,type:m.type,valid:true,upgrade:true,footprint:tiles.map(t=>t.id),affected:tiles.filter(isPath).map(t=>t.id),timing:tilePulse(m.type,game.pulse,game.beatTime/BEAT)};}}if(placed&&$('dialog').hidden&&inspect>=0&&!selected&&hoverTile!==inspect&&game.machines[inspect]&&!game.machines[inspect].fixed&&canPlace(game,hoverTile)){const m=game.machines[inspect],tiles=footprint(hoverTile,m.pattern,board);return {id:hoverTile,type:m.type,valid:state(game,m)==='ready',moveFrom:inspect,footprint:tiles.map(t=>t.id),affected:tiles.filter(isPath).map(t=>t.id),timing:tilePulse(m.type,game.pulse,game.beatTime/BEAT)};}const p=placed&&$('dialog').hidden?placementPreview(game,hoverTile,selected,selectedPattern):null;return p?.valid?{...p,timing:tilePulse(p.type,game.pulse,game.beatTime/BEAT)}:p;}
function syncPlacementPreview(p){if(!renderer)return;placementGhost.visible=!!p?.valid&&!p.upgrade;if(!placementGhost.visible)return;const t=TILES[p.id];
 if(previewVisual?.type!==p.type){if(previewVisual){disposeView(previewVisual.cart);previewVisual.material.dispose();previewVisual.baseMaterial.dispose();}previewVisual=cartVisual(p.type,placementGhost,true);}
 placementGhost.position.set(t.x,0,t.z);previewVisual.material.color.setHex(TYPES[p.type].color);previewVisual.material.opacity=.35;previewVisual.baseMaterial.opacity=.35;styleModel(previewVisual.slot,{ghost:true,flash:0});previewRing.material.color.setHex(TYPES[p.type].color);const {progress,flash}=p.timing;previewRing.material.opacity=.48+.30*flash;previewRing.geometry.setDrawRange(0,flash>0?288:Math.max(0,Math.floor(progress*48)*6));}
function progress(m){if(state(game,m)==='building')return Math.max(0,Math.min(1,(game.pulse+game.beatTime/BEAT-m.begin)/(m.finish-m.begin)));return 1;}
function holdProgress(id){return hold?.id===id&&!hold.cancelled&&!hold.fired&&game.machines[id]&&hold.uid===game.machines[id].uid?Math.max(0,Math.min(1,(performance.now()-hold.time)/HOLD)):0;}
let potentialConflictTiles=new Set();
function coverage(preview){potentialConflictTiles=previewConflicts(preview,game.machines,TYPES,(id,m)=>machineCover(id,m,board));const result=new Map();game.machines.forEach((m,id)=>{if(!m||preview?.valid&&(preview.upgrade||preview.replacement)&&preview.id===id||preview?.valid&&preview.moveFrom===id)return;const active=state(game,m)==='ready',selectedHere=id===inspect;if(!active&&!selectedHere)return;
 const timing=tilePulse(m.type,game.pulse,game.beatTime/BEAT);const v={type:m.type,color:TYPES[m.type].color,progress:active?timing.progress:0,flash:active?timing.flash:0,active,selected:selectedHere};
 for(const t of machineCover(id,m,board)){if(!result.has(t.id))result.set(t.id,new Map());const entries=result.get(t.id),old=entries.get(m.type);if(!old||active&&!old.active)entries.set(m.type,v);else if(selectedHere)old.selected=true;}});if(preview?.valid){const v={type:preview.type,color:TYPES[preview.type].color,progress:0,flash:0,active:false,preview:true};for(const id of preview.affected){if(!result.has(id))result.set(id,new Map());const entries=result.get(id);if(!entries.has(v.type))entries.set(v.type,v);}}return result;}
const emptyOutlineBands=Object.freeze([]);
function outlineBands(covers,id){const tileCoverage=covers.get(id);if(!tileCoverage?.size)return emptyOutlineBands;const entries=[...tileCoverage.values()].sort((a,b)=>TYPES[a.type].beat-TYPES[b.type].beat);const spacing=Math.min(.19,.66/Math.max(1,entries.length-1));return entries.map((a,i)=>({...a,size:.91-i*spacing,width:coverageBandWidth(a.progress,entries.length,spacing,a.preview)}));}
function indicatorAlpha(t){return .32+.63*pathFlash(t,game.pulse,game.beatTime/BEAT,game);}
function createOutline(g,i){const material=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9,depthWrite:false,side:T.DoubleSide});const edges=Array.from({length:4},()=>{const edge=mesh(outlineGeo,material,g,0,.075+i*.002,0);edge.rotation.x=-Math.PI/2;return edge;});return {material,edges};}
function renderTile(t,v,covers,p){const inPreview=p?.valid&&p.footprint.includes(t.id),affected=inPreview&&p.affected.includes(t.id);v.previewHalo.material.color.setHex(p&&!p.valid?0xff526b:p?TYPES[p.type].color:0xffffff);v.previewHalo.material.opacity=p&&!p.valid&&p.id===t.id?.5:inPreview?(affected?.46:p.id===t.id?.29:.12):0;v.previewHalo.visible=v.previewHalo.material.opacity>0;if(v.indicator)v.indicator.material.opacity=indicatorAlpha(t);const bands=outlineBands(covers,t.id);const flash=bands.find(a=>a.flash>0);const potential=potentialConflictTiles.has(t.id);const clash=conflictTiles.get(t.id)??0;v.halo.material.color.setHex(clash>0?0xff435b:birdWarnings.has(t.id)?0xffd459:potential?0xff435b:flash?.color??(traceMarked(t.id)?0xffffff:t.id===keyTile?0xffffff:0xfcca75));v.halo.material.opacity=clash>0?Math.min(.85,clash*2):birdWarnings.has(t.id)?.75:potential?.28:flash?flash.flash*(flash.preview?.36:.9):traceMarked(t.id)?.7:t.id===keyTile||session&&hoverTile===t.id?.30:t.id===inspect?.28:0;v.halo.visible=v.halo.material.opacity>0;
 for(let i=0;i<Math.max(bands.length,v.outlines.length);i++){const b=bands[i];if(!b){const o=v.outlines[i];if(o)for(const edge of o.edges)edge.removeFromParent();continue;}const o=v.outlines[i]??(v.outlines[i]=createOutline(v.g,i));o.material.opacity=b.preview?.48:b.active?.9:.32;o.material.color.setHex(b.color);const {size,width}=b,s=(size-width)/2;for(let k=0;k<4;k++){const e=o.edges[k];if(!e.parent)v.g.add(e);if(k<2){e.scale.set(size,width,1);e.position.set(0,.075+i*.002,k===0?-s:s);}else{e.scale.set(width,Math.max(0,size-2*width),1);e.position.set(k===2?-s:s,.075+i*.002,0);}}}

}
function syncMachines(covers,preview){if(!renderer)return;const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;const chosen=TILES[inspect];selectionMarker.visible=!!chosen&&!!game.machines[inspect]&&!selected;if(selectionMarker.visible){selectionMarker.position.set(chosen.x,0,chosen.z);selectArrow.position.y=2.15+(reducedMotion?0:Math.sin(performance.now()/220)*.075);}for(const [i,v] of machineViews){const m=game.machines[i];if(!m||m.uid!==v.uid){disposeView(v.g);v.material.dispose();v.baseMaterial.dispose();v.ring.material.dispose();v.bar.material.dispose();machineViews.delete(i);}}
 for(const t of TILES){const m=game.machines[t.id],v=tileViews[t.id];renderTile(t,v,covers,preview);if(!m)continue;
 if(!machineViews.has(t.id))machineViews.set(t.id,machineView(t.id,m));const a=machineViews.get(t.id),st=state(game,m),p=progress(m),hp=holdProgress(t.id);const timing=tilePulse(m.type,game.pulse,game.beatTime/BEAT),blink=Math.max(machineBlinks.get(m.uid)??0,timing.flash*.15*(st==='ready'?1:0)),charge=st==='ready'?timing.progress:0;a.material.color.setHex(blink>0?0xffffff:TYPES[m.type].color);a.material.emissive.setHex(blink>0?0xffffff:0x000000);a.material.emissiveIntensity=blink>0?.25:0;a.material.transparent=st==='building';a.material.opacity=st==='building'?.25+.65*p:1;a.material.depthWrite=st!=='building';a.baseMaterial.transparent=st==='building';a.baseMaterial.opacity=a.material.opacity;a.baseMaterial.depthWrite=st!=='building';a.baseMaterial.emissive.setHex(blink>0?0xffffff:0x000000);a.baseMaterial.emissiveIntensity=blink>0?.32:0;styleModel(a.slot,{blink,building:st==='building',progress:p});const pose=standPose({building:st==='building',progress:p,charge,flash:st==='ready'?timing.flash:0,actionLife:st==='ready'?machineBlinks.get(m.uid)??0:0,upgrade:m.action==='upgrade',reduced:reducedMotion});a.cart.scale.set(pose.x,pose.y,pose.z);a.cart.position.y=(m.fixed?.15:0)+pose.lift;a.ring.material.color.setHex(hp?0x70ffd4:st!=='ready'?0xfcca75:t.id===inspect?0xffdf9a:TYPES[m.type].color);a.ring.material.opacity=hp||st!=='ready'||t.id===inspect||m.level===2?1:.45;a.ring.geometry.setDrawRange(0,Math.max(0,Math.floor((hp||p)*48)*6));a.bar.visible=st!=='ready'||hp>0;a.bar.scale.x=Math.max(.01,hp||p);a.bar.material.color.setHex(hp?0x70ffd4:0xfcca75);
 }}
const carrierAccent={express:mat(0xffb54a),cluster:mat(0xa795ff),preloaded:mat(0x55e0b8),standard:mat(0xe4bf86)};const ghostAccent=Object.fromEntries(Object.entries(carrierAccent).map(([k,m])=>[k,new T.MeshStandardMaterial({color:m.color,transparent:true,opacity:.45,depthWrite:false})]));
function carrierView(c,ghost){const g=new T.Group();root.add(g);const shadow=contactShadow(g,.72,.72,ghost?.38:1);const body=new T.Group();g.add(body);modelSlot('cone/'+c.type,body,()=>{const f=new T.Group();mesh(coneGeo,ghost?ghostCone:coneMaterial,f,0,.39,0);mesh(rimGeo,ghost?ghostAccent[c.type]:carrierAccent[c.type],f,0,.675,0);return f;},{ghost});const stack=new T.Group();body.add(stack);const wind=new T.Group();g.add(wind);if(!ghost&&c.type==='express')for(let i=0;i<3;i++)mesh(windGeo,windMat,wind);return {g,body,stack,wind,shadow,signature:null};}
const scoopY=(k,i)=>flavorOf(k)==='cherry'?.79+i*.36-.12:.79+i*.36;
function syncCarriers(){if(!renderer)return;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;const list=[...game.carriers.map(c=>({...c,ghost:false})),...deliveries.items.map(c=>({...c,ghost:false,delivery:true})),...previews(game).map((c,i)=>({...c,ghost:true,rank:i}))],alive=new Set(list.map(c=>(c.ghost?'p':'c')+c.id));for(const [id,v] of carrierViews)if(!alive.has(id)){disposeView(v.g);carrierViews.delete(id);}for(const c of list){let key=(c.ghost?'p':'c')+c.id;if(!carrierViews.has(key))carrierViews.set(key,carrierView(c,c.ghost));const v=carrierViews.get(key),p=c.delivery?deliverySample(c.point,c.age):c.ghost?pathAt(c.s,c.route):displayConePosition(c,game.carriers,pathAt);v.g.position.set(p.x,0,p.z);const pose=carrierPose(game.beatTime/BEAT,{ghost:c.ghost,delivery:c.delivery,reduced});v.body.position.y=pose.lift;v.body.scale.set(pose.x,pose.y,pose.z);v.g.scale.setScalar(c.delivery?p.scale:c.ghost&&c.rank===1?.84:1);v.shadow.position.y=localContactY(p.x,p.z,v.g.scale.x,visibleShadowPavers);v.wind.visible=!c.delivery&&!reduced;for(const [i,line] of (v.wind.visible?v.wind.children:[]).entries()){const q=speedStreakSample(game.pulse+game.beatTime/BEAT,i),a=pathAt(c.s-q.lag,c.route),b=pathAt(c.s-q.lag-q.length,c.route),dx=a.x-b.x,dz=a.z-b.z,len=Math.hypot(dx,dz)||.001;line.position.set((a.x+b.x)/2-p.x-dz/len*(q.side+(p.side||0)),q.height,(a.z+b.z)/2-p.z+dx/len*(q.side+(p.side||0)));line.rotation.y=-Math.atan2(dz,dx);line.scale.set(len,q.fade,q.fade);}const sig=c.stack.join(',');if(v.signature!==sig){v.transition=stackTransition(v.previousStack,c.stack);v.previousStack=c.stack.slice();v.changedAt=game.pulse+game.beatTime/BEAT;for(const child of [...v.stack.children])disposeView(child);c.stack.forEach((k,i)=>{const f=flavorOf(k),layer=new T.Group();v.stack.add(layer);layer.position.y=scoopY(k,i);modelSlot('scoop/'+f,layer,()=>{const g=new T.Group();mesh(geo[f],c.ghost?ghostM[f]:scoopM[f],g);if(f==='cherry')mesh(stemGeo,stemMat,g,0,.08,0);return g;},{ghost:c.ghost});if(isDirty(k)){const blot=mesh(dirtGeo,dirtMat,layer,.02,f==='cherry'?.085:.19,.015);blot.scale.set(1.5,.45,1.3);}});v.signature=sig;}
 const age=game.pulse+game.beatTime/BEAT-v.changedAt;
 for(const [i,layer] of v.stack.children.entries()){const q=scoopPose(v.transition,i,age,{cherry:flavorOf(c.stack[i])==='cherry',reduced:reduced||c.ghost||c.delivery});layer.position.y=scoopY(c.stack[i],i)+q.lift+(c.delivery?p.pulse:0);layer.scale.set(q.x,q.y,q.z);}
 v.stack.scale.setScalar(1);
}}
function syncBirds(){if(!renderer)return;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,list=liveBirds,ids=new Set(list.map(b=>b.id));for(const [id,v] of birdViews)if(!ids.has(id)){disposeView(v.g);disposeView(v.ground);birdViews.delete(id);}for(const b of list){if(!birdViews.has(b.id)){const g=new T.Group();root.add(g);const ground=new T.Group();root.add(ground);contactShadow(ground,.92,.64,.45);const view={g,ground,wings:[]},fallback=()=>{const f=new T.Group();mesh(birdBody,birdMat,f,0,0,0).scale.set(1.25,.68,.75);mesh(beakGeo,beakMat,f,.26,0,0);view.wings=[-.23,.23].map(z=>mesh(wingGeo,wingMat,f,0,0,z));for(const w of view.wings)w.scale.set(1.2,.25,1.5);mesh(wingGeo,wingMat,f,-.27,.03,0).scale.set(.65,.2,.9);return f;};modelSlot('prop/bird',g,fallback,{validate:o=>!!namedNode(o,'Left wing')&&!!namedNode(o,'Right wing'),onAttach:o=>{view.wings=[namedNode(o,'Left wing'),namedNode(o,'Right wing')];}});birdViews.set(b.id,view);}const v=birdViews.get(b.id),p=pathAt(b.s,b.route);v.g.position.set(p.x,2.13+(reduced?0:beatBob(game.beatTime/BEAT,.20)),p.z);v.g.rotation.y=Math.PI-Math.atan2(p.dz,p.dx);v.ground.position.set(p.x,0,p.z);const shade=v.ground.children.find(n=>n.userData.contactShadow);if(shade)shade.position.y=localContactY(p.x,p.z,1,visibleShadowPavers);v.ground.rotation.y=v.g.rotation.y;v.wings.forEach((w,i)=>w.rotation.x=reduced?0:Math.sin((game.pulse+game.beatTime)*12)*(i?1:-1)*.6);}}
function makeHazardFX(tile,kind,removed){if(!renderer)return;const t=TILES[tile],color=kind==='log'&&TYPES[flavorOf(removed)]?TYPES[flavorOf(removed)].color:0xfff9e9;const o=mesh(kind==='drop'?dirtGeo:splatGeo,new T.MeshBasicMaterial({color,transparent:true,opacity:.9,depthWrite:false}),root,t.x,kind==='drop'?2.05:.13,t.z);hazardFX.push({o,kind,life:kind==='drop'?.38:1.1});}
// Original, quiet procedural one-shot sounds. The browser unlocks audio on a user gesture.
const AUDIO_MIX={sfx:.16,metro:.22,music:.055,recorded:.72};
let musicDuck=null,duckUntil=0;
const activeAudioVoices=new Set(),MAX_SFX_VOICES=24,MAX_METRO_VOICES=4,MAX_MUSIC_VOICES=8;
function clearAudioVoices(){for(const v of activeAudioVoices){try{v.o.stop();}catch{}v.o.disconnect();v.g.disconnect();}activeAudioVoices.clear();}
function reserveAudioVoice(master,priority){const cap=master===metronomeMaster?MAX_METRO_VOICES:master===musicMaster?MAX_MUSIC_VOICES:MAX_SFX_VOICES;let count=0,victim=null;for(const v of activeAudioVoices)if(v.master===master){count++;if(v.priority<=priority&&(!victim||v.priority<victim.priority))victim=v;}if(count<cap)return true;if(!victim)return false;try{victim.o.stop();}catch{}victim.o.disconnect();victim.g.disconnect();activeAudioVoices.delete(victim);return true;}
function trackAudioVoice(o,g,master,priority){const v={o,g,master,priority};activeAudioVoices.add(v);o.onended=()=>{activeAudioVoices.delete(v);o.disconnect();g.disconnect();};}
let audioCtx=null,audioMaster=null,musicMaster=null,metronomeMaster=null,metronomeMuted=!!viewHandoff?.metronomeMuted,muted=!!viewHandoff?.muted,musicMuted=!!viewHandoff?.musicMuted;
function unlockAudio(){if(paused)return;if(!audioCtx||audioCtx.state==='closed'){clearAudioVoices();lastInteractionAt=-Infinity;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{audioCtx=new C();audioMaster=audioCtx.createGain();audioMaster.gain.value=muted?0:.16;audioMaster.connect(audioCtx.destination);metronomeMaster=audioCtx.createGain();metronomeMaster.gain.value=metronomeMuted?0:AUDIO_MIX.metro;metronomeMaster.connect(audioCtx.destination);musicMaster=audioCtx.createGain();musicMaster.gain.value=musicMuted?0:AUDIO_MIX.music;musicDuck=audioCtx.createGain();musicDuck.gain.value=1;duckUntil=0;musicMaster.connect(musicDuck).connect(audioCtx.destination);}catch{audioCtx=audioMaster=metronomeMaster=musicMaster=null;return;}}if(audioCtx.state!=='running')audioCtx.resume().catch(()=>{});}
// Recover interrupted audio on normal interactions (including touch release).
// Support handoffs saved by older builds that reloaded the document.
if(viewHandoff)queueMicrotask(unlockAudio);
for(const event of ['pointerdown','pointerup','click','keydown'])window.addEventListener(event,unlockAudio,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopAmbience();stopSoundtrack();clearAudioVoices();}else if(audioCtx)unlockAudio();});
const speakerIcon=muted=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/>'+ (muted?'<path d="m16 9 6 6m0-6-6 6"/>':'<path d="M15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>')+'</svg>';
function updateAudioButton(){const b=$('audio');b.innerHTML=speakerIcon(muted);b.title=muted?'Unmute sound effects':'Mute sound effects';b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(muted));}
$('audio').onclick=()=>{if(paused)return;unlockAudio();muted=!muted;if(muted)stopAmbience();if(audioMaster)audioMaster.gain.setTargetAtTime(muted?0:.16,audioCtx.currentTime,.025);updateAudioButton();};updateAudioButton();
function updateMetronome(){const b=$('metronome');b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3h8l4 18H4zM12 17l5-10"/><circle cx="12" cy="17" r="1"/>'+(metronomeMuted?'<path d="M3 3l18 18"/>':'')+'</svg>';b.title=metronomeMuted?'Unmute metronome':'Mute metronome';b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(metronomeMuted));}
$('metronome').onclick=()=>{if(paused)return;unlockAudio();metronomeMuted=!metronomeMuted;if(metronomeMaster)metronomeMaster.gain.setTargetAtTime(metronomeMuted?0:AUDIO_MIX.metro,audioCtx.currentTime,.025);updateMetronome();};updateMetronome();
function updateMusic(){const b=$('music');b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 17V5l11-2v12M9 6l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="17" cy="16" rx="3" ry="2"/>'+(musicMuted?'<path d="M3 3l18 18"/>':'')+'</svg>';b.setAttribute('aria-pressed',String(musicMuted));b.title=musicMuted?'Unmute music':'Mute music';b.setAttribute('aria-label',b.title);}
$('music').onclick=()=>{if(paused)return;unlockAudio();musicMuted=!musicMuted;if(musicMuted)stopSoundtrack();if(musicMaster)musicMaster.gain.setTargetAtTime(musicMuted?0:.055,audioCtx.currentTime,.03);updateMusic();};updateMusic();
// Original 8-bar melody over D-major / B-minor / G-major / A-major. Each note locks to the simulation beat.
const melody=[62,66,69,66,64,66,71,69,62,66,69,74,73,69,66,64,59,62,66,69,67,71,74,71,69,66,64,67,69,64,66,62];
const bass=[50,50,52,57,47,43,45,50];
function musicTone(note,at,dur,vol,wave){if(!reserveAudioVoice(musicMaster,1))return;const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=wave;o.frequency.value=440*Math.pow(2,(note-69)/12);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+.018);g.gain.exponentialRampToValueAtTime(.0001,at+Math.max(.04,dur));o.connect(g).connect(musicMaster);o.start(at);o.stop(at+dur+.02);trackAudioVoice(o,g,musicMaster,1);}
// Persist a shuffled seven-track cycle; each campaign level retains its arrangement.
const soundtrackLength=128,soundtrackKey='scoop-loop-soundtrack-v1';
let soundtrackPlaylist;try{soundtrackPlaylist=JSON.parse(storage?.getItem(soundtrackKey)||'null');}catch{}
if(!Array.isArray(soundtrackPlaylist)||soundtrackPlaylist.length!==7||new Set(soundtrackPlaylist).size!==7||!soundtrackPlaylist.every(n=>Number.isInteger(n)&&n>=1&&n<=7)){
 soundtrackPlaylist=[1,2,3,4,5,6,7];for(let i=6;i>0;i--){const j=Math.floor(Math.random()*(i+1));[soundtrackPlaylist[i],soundtrackPlaylist[j]]=[soundtrackPlaylist[j],soundtrackPlaylist[i]];}try{storage?.setItem(soundtrackKey,JSON.stringify(soundtrackPlaylist));}catch{}
}
let soundtrackBuffer=null,soundtrackSource=null,soundtrackGain=null,soundtrackContext=null,soundtrackRequest=null,soundtrackTrack=0,soundtrackEpoch=0,soundtrackRate=1,soundtrackBaseRate=1,soundtrackStart=0,soundtrackOffset=0,soundtrackCustom=null,soundtrackCustomTrack=0,soundtrackGame=null;
let soundtrackBufferSpeed=1,soundtrackVariantRequest=null,soundtrackVariantEpoch=0,soundtrackVariantWanted=1;
function selectedSoundtrack(){
 if(practiceSession||testOriginal)return 0;
 if(game.customLevel){if(soundtrackCustom!==game.customLevel){soundtrackCustom=game.customLevel;soundtrackCustomTrack=1+Math.floor(Math.random()*7);}return soundtrackCustomTrack;}
 return soundtrackPlaylist[levelIndex(game)%7];
}
// Fade retired sources instead of disconnecting them mid-waveform. Audio time
// drives cleanup even when simulation is paused.
function stopSoundtrack(fade=.045){
 const source=soundtrackSource,gain=soundtrackGain;if(!source)return;
 soundtrackSource=soundtrackGain=null;
 const ctx=source.context,now=ctx.currentTime;
 if(!gain||ctx.state!=='running'){try{source.stop();}catch{}source.disconnect();gain?.disconnect();return;}
 gain.gain.cancelScheduledValues(now);gain.gain.setTargetAtTime(0,now,fade/5);
 source.onended=()=>{source.disconnect();gain.disconnect();};
 try{source.stop(now+fade);}catch{source.disconnect();gain.disconnect();}
}
function loadSoundtrack(track){
 soundtrackVariantRequest?.abort();soundtrackVariantRequest=null;soundtrackVariantEpoch++;soundtrackVariantWanted=1;soundtrackBufferSpeed=1;soundtrackNormalBuffer=null;
 stopSoundtrack();soundtrackRequest?.abort();soundtrackRequest=null;soundtrackTrack=track;soundtrackBuffer=null;const epoch=++soundtrackEpoch,ctx=audioCtx;soundtrackContext=ctx;if(!track||!ctx)return;const request=new AbortController();soundtrackRequest=request;
 const name='./assets/music/Scoop_Loop_Arrangement_'+String(track).padStart(2,'0');
 (async()=>{for(const ext of ['ogg','mp3']){try{const response=await fetch(name+'.'+ext,{signal:request.signal});if(!response.ok)throw Error('HTTP '+response.status);const buffer=await ctx.decodeAudioData(await response.arrayBuffer());if(Math.abs(buffer.duration-soundtrackLength)>.001)throw Error('Unexpected loop duration '+buffer.duration);if(epoch===soundtrackEpoch&&ctx===audioCtx){soundtrackNormalBuffer=buffer;if(soundtrackBufferSpeed===1)soundtrackBuffer=buffer;}return;}catch(error){if(epoch!==soundtrackEpoch||request.signal.aborted)return;console.warn('Soundtrack '+ext+' unavailable',error);}}})();
}
// Accelerated masters preserve the original key. The normal master remains
// usable during a variant download or if a browser cannot decode that variant.
let soundtrackNormalBuffer=null;
function requestSoundtrackVariant(speed){
 if(speed===soundtrackVariantWanted)return;
 soundtrackVariantWanted=speed;soundtrackVariantRequest?.abort();
 if(soundtrackBufferSpeed!==1&&soundtrackNormalBuffer){stopSoundtrack();soundtrackBuffer=soundtrackNormalBuffer;soundtrackBufferSpeed=1;}
 const epoch=++soundtrackVariantEpoch,track=soundtrackTrack,ctx=audioCtx;
 if(speed===1){if(soundtrackNormalBuffer){stopSoundtrack();soundtrackBuffer=soundtrackNormalBuffer;soundtrackBufferSpeed=1;}return;}
 const request=new AbortController();soundtrackVariantRequest=request;
 const name='./assets/music/Scoop_Loop_Arrangement_'+String(track).padStart(2,'0')+'_'+speed+'x';
 (async()=>{for(const ext of ['ogg','mp3']){try{
 const response=await fetch(name+'.'+ext,{signal:request.signal});if(!response.ok)throw Error('HTTP '+response.status);
 const buffer=await ctx.decodeAudioData(await response.arrayBuffer());
 if(Math.abs(buffer.duration-soundtrackLength/speed)>.001)throw Error('Unexpected accelerated loop length');
 if(epoch===soundtrackVariantEpoch&&track===soundtrackTrack&&ctx===audioCtx&&!request.signal.aborted){
 stopSoundtrack();soundtrackBuffer=buffer;soundtrackBufferSpeed=speed;
 }return;
 }catch(error){if(request.signal.aborted||epoch!==soundtrackVariantEpoch)return;console.warn('Accelerated soundtrack unavailable',ext,error);}}})();
}
function syncSoundtrack(running){
 if(!audioCtx||!musicMaster)return;
 const track=selectedSoundtrack();if(track!==soundtrackTrack||soundtrackContext!==audioCtx)loadSoundtrack(track);
 if(!running||document.hidden||paused||musicMuted||!soundtrackBuffer||audioCtx.state!=='running'||game.pulse<1){stopSoundtrack();return;}
 const rate=activeRate(),offset=((game.pulse-1+game.beatTime/BEAT)%soundtrackLength+soundtrackLength)%soundtrackLength,now=audioCtx.currentTime;
 requestSoundtrackVariant(rate===2||rate===4?rate:1);
 const predicted=(soundtrackOffset+(now-soundtrackStart)*soundtrackRate)%soundtrackLength;
 const error=((offset-predicted+soundtrackLength*1.5)%soundtrackLength)-soundtrackLength/2;
 // Small errors are corrected by a bounded playback-rate adjustment, not
 // repeated seeks. Large clock discontinuities need a short crossfade.
 if(soundtrackSource&&soundtrackGame===game&&Math.abs(error)<.18){
  const correction=Math.abs(error)<.018?0:Math.max(-.025,Math.min(.025,error*.35));
  const nextRate=rate*(1+correction);
  if(soundtrackBaseRate!==rate||Math.abs(nextRate-soundtrackRate)>.003){
   soundtrackSource.playbackRate.setValueAtTime(nextRate/soundtrackBufferSpeed,now);
   soundtrackOffset=predicted;soundtrackStart=now;soundtrackRate=nextRate;soundtrackBaseRate=rate;
  }
  return;
 }
 stopSoundtrack();const source=audioCtx.createBufferSource(),gain=audioCtx.createGain();
 source.buffer=soundtrackBuffer;source.loop=true;source.loopStart=0;source.loopEnd=soundtrackLength/soundtrackBufferSpeed;source.playbackRate.value=rate/soundtrackBufferSpeed;
 gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(AUDIO_MIX.recorded,now+.045);
 source.connect(gain).connect(musicMaster);source.start(now,offset/soundtrackBufferSpeed);
 soundtrackSource=source;soundtrackGain=gain;soundtrackStart=now;soundtrackOffset=offset;soundtrackRate=soundtrackBaseRate=rate;soundtrackGame=game;
}
function musicBeat(p){if(soundtrackBuffer&&soundtrackTrack===selectedSoundtrack())return;if(!musicMaster||musicMuted||paused||document.hidden||audioCtx.state!=='running')return;const i=(p-1)%melody.length,n=audioCtx.currentTime,d=BEAT/activeRate();musicTone(melody[i],n,d*.73,.40,'sine');if(i%4===0)musicTone(bass[Math.floor(i/4)],n,d*1.5,.27,'triangle');if(i%4===2)musicTone(melody[i]-12,n,d*.55,.16,'sine');}
const soundProfiles={levelPass:{wave:'sine',start:1046.50,end:1046.50,len:.62,volume:.20},parkBird:{wave:'sine',start:1900,end:2500,len:.085,volume:.019},mango:{wave:'triangle',start:293.66,end:293.66,len:.15,volume:.17,attack:.008,accent:[587.33,.045,.23]},blackberry:{wave:'triangle',start:185,end:185,len:.21,volume:.17,attack:.018,accent:[369.99,.095,.32]},apple:{wave:'sine',start:369.99,end:440,len:.13,volume:.17,attack:.006,accent:[880,.035,.18]},strawberry:{wave:'triangle',start:739.99,end:440,len:.19,volume:.14,attack:.014,accent:[1174.66,.075,.24]},blueberry:{wave:'sine',start:440,end:293.66,len:.19,volume:.17,attack:.022,accent:[587.33,.095,.18]},tangerine:{wave:'triangle',start:587.33,end:880,len:.11,volume:.14,attack:.005,accent:[1760,.038,.20]},cherry:{wave:'sine',start:1174.66,end:1174.66,len:.095,volume:.15,attack:.004,accent:[2349.32,.035,.15]},reclaim:{wave:'triangle',start:293.66,end:73.42,len:.21,volume:.18,attack:.009,accent:[146.83,.10,.27]},conflict:{wave:'triangle',start:185,end:155.56,len:.19,volume:.19,accent:[233.08,.14,.40]},birdSpoil:{wave:'sine',start:980,end:190,len:.22,volume:.19,accent:[146.83,.15,.28]},logLoss:{wave:'triangle',start:146.83,end:65.41,len:.17,volume:.18,accent:[73.42,.075,.35]},tick:{wave:'triangle',start:1100,end:700,len:.035,volume:.032},tickEnd:{wave:'triangle',start:720,end:390,len:.065,volume:.05},orderPass1:{wave:'sine',start:523.25,end:523.25,len:.19,volume:.24},orderPass2:{wave:'sine',start:659.25,end:659.25,len:.19,volume:.24},orderPass3:{wave:'sine',start:783.99,end:783.99,len:.45,volume:.25},orderFail1:{wave:'triangle',start:330,end:330,len:.19,volume:.20},orderFail2:{wave:'triangle',start:247,end:247,len:.22,volume:.20},orderFail3:{wave:'sine',start:165,end:130,len:.40,volume:.23},enter:{wave:'sine',start:290,end:490,len:.12,volume:.16},success:{wave:'sine',start:520,end:960,len:.20,volume:.19},failure:{wave:'triangle',start:230,end:95,len:.22,volume:.15}};
// Critical feedback briefly makes room in the music, without changing its clock.
function duckMusic(type,t,duration){
 if(!musicDuck||musicMuted)return;
 const critical=/^(conflict|birdSpoil|logLoss|failure|orderFail[123]|orderPass[123]|levelPass|success)$/.test(type);
 if(!critical)return;
 const now=audioCtx.currentTime,end=Math.max(duckUntil,t+duration+.08);
 duckUntil=end;const param=musicDuck.gain;
 if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(now);else{const held=param.value;param.cancelScheduledValues(now);param.setValueAtTime(held,now);}
 param.setTargetAtTime(.48,Math.max(now,t),.018);
 param.setTargetAtTime(1,end,.12);
}
// Short pitched transients give each machine a distinct timbre and register.
// Keep all layers on the same onset so the production beat remains legible.
function playSoundVoice(master,at,duration,volume,wave,start,end,attack=.012,priority=1){
 if(!reserveAudioVoice(master,priority))return;
 const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=wave;
 o.frequency.setValueAtTime(start,at);o.frequency.exponentialRampToValueAtTime(end,at+duration);
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(Math.max(.00011,volume),at+Math.min(attack,duration*.35));g.gain.exponentialRampToValueAtTime(.0001,at+duration);
 o.connect(g).connect(master);o.start(at);o.stop(at+duration+.015);trackAudioVoice(o,g,master,priority);
}
// Scenery audio runs on real time, independent of the production rate.
let ambience=null,ambienceBoard=null,ambienceBirdTime=0,ambienceClock=0,ambienceNoise=null,ambienceNoiseContext=null,ambienceMixTime=0;
function stopAmbience(){
 if(!ambience)return;
 const a=ambience;ambience=null;
 const now=a.source.context.currentTime;
 a.gain.gain.setTargetAtTime(0,now,.035);
 a.source.onended=()=>{for(const node of [a.source,a.wind,a.water,a.windGain,a.waterGain,a.gain])node.disconnect();};
 try{a.source.stop(now+.18);}catch{for(const node of [a.source,a.wind,a.water,a.windGain,a.waterGain,a.gain])node.disconnect();}
}
function createAmbience(){
 const ctx=audioCtx;
 if(ambienceNoiseContext!==ctx||!ambienceNoise){const frames=ctx.sampleRate*4,buffer=ctx.createBuffer(1,frames,ctx.sampleRate),data=buffer.getChannelData(0);
 // Periodic low-level noise; smooth the wrap rather than introducing a click.
 let low=0;for(let i=0;i<frames;i++){low=.86*low+.14*(Math.random()*2-1);data[i]=low;}
 const seam=Math.min(256,frames>>1);for(let i=0;i<seam;i++){const f=i/seam;data[i]*=f;data[frames-1-i]*=f;}
 ambienceNoise=buffer;ambienceNoiseContext=ctx;}
 const source=ctx.createBufferSource(),wind=ctx.createBiquadFilter(),water=ctx.createBiquadFilter(),windGain=ctx.createGain(),waterGain=ctx.createGain(),gain=ctx.createGain();
 source.buffer=ambienceNoise;source.loop=true;wind.type='lowpass';wind.frequency.value=460;water.type='bandpass';water.frequency.value=1250;water.Q.value=.55;
 windGain.gain.value=0;waterGain.gain.value=0;gain.gain.value=0;
 source.connect(wind).connect(windGain).connect(gain);source.connect(water).connect(waterGain).connect(gain);gain.connect(audioMaster);
 source.start();gain.gain.setTargetAtTime(1,ctx.currentTime,.12);
 return {source,wind,water,windGain,waterGain,gain,trees:0,fountains:0};
}
function syncAmbience(dt){
 if(!audioCtx||audioCtx.state!=='running'||muted||paused||titleActive||document.hidden||!arReady()||!$('dialog').hidden||testOriginal){stopAmbience();return;}
 if(ambience&&ambience.source.context!==audioCtx)stopAmbience();
 if(!ambience){ambience=createAmbience();ambienceBoard=null;ambienceMixTime=0;}
 if(ambienceBoard!==board){
  ambienceBoard=board;ambience.trees=0;ambience.fountains=0;
  for(const t of TILES)if(t.kind==='obstacle'){const type=propFor(board,t);if(type==='fountain')ambience.fountains++;if(VEGETATION_FINISH[type])ambience.trees++;}
  ambienceBirdTime=6+Math.random()*8;
 }
 ambienceClock+=dt;ambienceBirdTime-=dt;
 const now=audioCtx.currentTime,windLevel=.018+Math.min(6,ambience.trees)*.004;
 // Bounded gain; additional props change character, not the overall loudness.
 if(now>=ambienceMixTime){ambienceMixTime=now+.15;ambience.windGain.gain.setTargetAtTime(windLevel*(.8+.2*Math.sin(ambienceClock*.6)),now,.35);ambience.waterGain.gain.setTargetAtTime(Math.min(2,ambience.fountains)*.055,now,.35);}
 if(ambienceBirdTime<=0){ambienceBirdTime=14+Math.random()*15;if(ambience.trees){sound('parkBird');sound('parkBird',.17);}}
}
function sound(type,delay=0,tempo=1){
 const metro=audioChannel(type)==='metronome',master=metro?metronomeMaster:audioMaster;
 if(paused||document.hidden||(metro?metronomeMuted:muted)||!audioCtx||audioCtx.state!=='running'||!master)return;
 const p=soundProfiles[type];if(!p)return;
 const volume=sfxVolume(type,p.volume,musicMuted),duration=Math.max(.025,p.len/tempo),t=audioCtx.currentTime+delay;
 duckMusic(type,t,duration);
 const priority=metro||/^(conflict|birdSpoil|logLoss|failure|orderFail[123]|orderPass[123]|levelPass|success)$/.test(type)?3:type==='parkBird'?0:2;
 playSoundVoice(master,t,duration,volume,p.wave,p.start,p.end,p.attack,priority);
 if(p.accent){const [hz,len,level]=p.accent;playSoundVoice(master,t,Math.max(.018,len/tempo),volume*level,'sine',hz,hz,.004,0);}
}
// Interaction cues are quieter and shorter than production feedback.
// Play only after a confirmed action, never on hover or refresh.
const interactionSounds={
 select:[587.33,587.33,.055,.075],
 cancel:[440,293.66,.065,.065],
 place:[293.66,587.33,.12,.13],
 move:[369.99,440,.085,.10],
 swap:[440,369.99,.10,.11],
 upgrade:[587.33,880,.15,.12],
 sell:[587.33,293.66,.12,.11],
 invalid:[185,155.56,.085,.095],
 pattern:[440,587.33,.075,.08]
};
let lastInteractionAt=-Infinity;
function interactionSound(type){
 if(paused||document.hidden||muted||!audioMaster||audioCtx?.state!=='running')return;
 const p=interactionSounds[type];if(!p)return;
 const now=audioCtx.currentTime;if(now-lastInteractionAt<.035&&type!=='invalid')return;lastInteractionAt=now;
 const [start,end,duration,volume]=p;
 playSoundVoice(audioMaster,now,duration,volume,type==='invalid'?'triangle':'sine',start,end,.005);
 if(['place','upgrade','sell'].includes(type))playSoundVoice(audioMaster,now,.042,volume*.24,'triangle',end*2,end*2,.004);
}
const deliveries=new Deliveries();let pendingOrderFeedback=null;
function disposeDelivery(d){if(d.stamp)disposeView(d.stamp);}
function revealDelivery(d,rate){sound(d.ok?'success':'failure',0,rate);if(renderer){const p=d.point,q=deliverySample(p,d.age);d.stamp=deliveryStamp(d.ok);d.stamp.position.set(q.x,1.12+d.stack.length*.36,q.z);root.add(d.stamp);}updateStats();}

function apronState(route){const current=deliveries.items.filter(d=>d.route===route&&d.point.full),last=current.filter(d=>d.revealed).at(-1);const p=deliveryPoint(board,route,game.machines),tile=tileAt(p.toX,p.toZ);return {visible:current.length>0||p.full&&(game.phase==='run'||!tile||tile.kind==='lawn'),ok:last?.ok};}
function syncAprons(){if(!renderer)return;visibleShadowPavers.length=0;const covered=new Set();for(const {site,pad} of serviceViews){const a=serviceCellState(site,game.machines,apronState);pad.visible=a.visible;if(a.visible){if(pad.userData.modelSlot?.imported||pad.userData.modelSlot?.fallback)visibleShadowPavers.push(site);covered.add(site.id);setPaverState(pad,a.ok);const f=pad.userData.modelSlot.fallback;if(f?.material)f.material[1]=serviceMaterial(a.ok);}}for(const [id,detail] of serviceDetailViews)detail.visible=!covered.has(id);}
function syncDeliveries(dt,rate=activeRate()){if(!deliveries.items.length&&!pendingOrderFeedback)return;deliveries.tick(dt,d=>revealDelivery(d,rate),disposeDelivery);for(const d of deliveries.items)if(d.stamp)d.stamp.material.opacity=deliverySample(d.point,d.age).opacity;if(pendingOrderFeedback&&!deliveries.items.length){showOrderFeedback(pendingOrderFeedback,activeRate());pendingOrderFeedback=null;updateViewButton();}}
let reportCollapsed=false,orderToastLife=0;let feedbackLife=0;const soundedMachines=new Set();
function renderAttemptReport(){
 const state=resultReportVisibility(game.phase,reportCollapsed),panel=$('results'),button=$('order-report-open');
 panel.hidden=!state.panel;button.hidden=!state.button;panel.dataset.outcome=button.dataset.outcome=state.outcome;
 button.setAttribute('aria-expanded',String(state.panel));
}
function clearOrderFeedback(){
 reportCollapsed=false;$('results').hidden=true;$('order-report-open').hidden=true;
 orderToastLife=0;$('order-toast').hidden=true;$('confetti').replaceChildren();
}
$('order-report-close').onclick=()=>{if(paused)return;reportCollapsed=true;renderAttemptReport();closeTrace();$('order-report-open').focus({preventScroll:true});};
$('order-report-open').onclick=()=>{if(paused)return;reportCollapsed=false;renderAttemptReport();$('order-report-close').focus({preventScroll:true});};
function showOrderFeedback(e,rate=activeRate()){
 const toast=$('order-toast'),milestone=e.ok&&(e.won&&creatorOrder===null||!game.customLevel&&orderIndex(game)===ORDERS_PER_LEVEL-1),perfect=e.ok&&e.correct===e.total;
 const gold=e.ok&&goldMastery(game);const starredLevel=e.ok&&milestone&&!game.customLevel&&!isBonus(game)&&levelGold(progressData.records,levelIndex(game));toast.dataset.outcome=e.ok?'pass':'fail';toast.dataset.milestone=milestone?'true':'false';
 const icon=$('order-toast-icon');if(e.ok)icon.textContent=milestone?'★':'✓';else icon.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6L18 18M18 6L6 18" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>';
 $('order-toast-title').textContent=practiceSession&&e.ok?'PRACTICE COMPLETE!':isBonus(game)&&e.won?'BONUS COMPLETE!':e.won&&creatorOrder===null?'PARK COMPLETE!':milestone?'LEVEL COMPLETE!':e.ok?'ORDER PASSED':'ORDER FAILED';
 $('order-toast-detail').textContent=e.correct+' / '+e.total+' cones accepted'+(e.ok?'':' · '+e.required+' required');
 $('order-toast-ribbon').hidden=!milestone;$('order-toast-ribbon').textContent=e.won?(game.customLevel?(game.customLevel.orders.length===1?'ORDER SERVED':'ALL '+game.customLevel.orders.length+' ORDERS SERVED'):isBonus(game)?'BONUS '+String(orderIndex(game)+1).padStart(2,'0')+' SERVED':bonusUnlocked(progressData)?'30 BONUS ORDERS UNLOCKED':'ALL 50 ORDERS SERVED'):LEVEL_DEFS[levelIndex(game)].name+' · 5 ORDERS SERVED';
 $('order-toast-perfect').hidden=!perfect;$('order-toast-perfect').textContent='PERFECT SERVICE';$('order-toast-gold').hidden=!(gold||starredLevel);$('order-toast-gold').textContent=gold?'★ BEAT THE BENCHMARK':'★ GOLD STAR LEVEL';
 toast.hidden=false;orderToastLife=milestone?4:2.6;
 const confetti=$('confetti');confetti.replaceChildren();
 if(e.ok&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const count=milestone?28:12,colors=['#e7657b','#f4bd49','#82bc58','#6bb9ef','#9974d7'];for(let i=0;i<count;i++){const el=document.createElement('i'),angle=(i/count)*Math.PI*2,reach=milestone?150+(i%4)*20:78+(i%3)*15;el.style.setProperty('--x',Math.cos(angle)*reach+'px');el.style.setProperty('--y',Math.sin(angle)*reach+'px');el.style.setProperty('--spin',((i%2?1:-1)*(180+i*13))+'deg');el.style.setProperty('--confetti-color',colors[i%colors.length]);el.style.setProperty('--delay',(i%4)*.035+'s');confetti.append(el);}}
 const notes=e.ok?(milestone?['orderPass1','orderPass2','orderPass3','levelPass']:['orderPass1','orderPass2','orderPass3']):['orderFail1','orderFail2','orderFail3'];notes.forEach((n,i)=>sound(n,i*BEAT/(4*rate),rate));
}
function effect(e){if(guided)recordTutorialEvent(guided,e);
 if(!renderer&&e.kind!=='exit'){const c=game.carriers.find(c=>c.id===(e.carrier??e.id)),tile=TILES[e.tile],route=e.route??c?.route??0;let at=c?displayConePosition(c,game.carriers,pathAt):tile;if(e.kind==='exit')at=pathAt(board.routes[route].length,route);if(e.kind==='enter'&&c)at=pathAt(0,route);fallbackFeedback.event(e,at?{x:at.x,z:at.z,height:Math.max(0,((c?.stack??game.results.find(r=>r.id===e.carrier)?.stack)?.length||0)-1)*.28}:null);}
 playCue(e);
 if(e.kind==='beat'){musicBeat(e.pulse);soundedMachines.clear();sound(beatNumber(e.pulse)===4?'tickEnd':'tick');return;}
 if(e.kind==='orderResult'){if(!testOriginal){logPlaytest(e.ok?'passed':'failed');playtestLog.flush();pendingOrderFeedback=e;if(practiceSession)return;if(game.customLevel&&customTestID)saveCreatorReport(storage,customTestID,encodeLevel(game.customLevel),game);if(game.customLevel&&e.ok){customResults[game.wave]={mastery:{...mastery(game),...(goldMastery(game)?{gold:true}:{})},correct:game.correct,total:e.total};if(customTestID&&!game.runEdits)recordTest(storage,customTestID,encodeLevel(game.customLevel),game.wave,proofLayout(game));if(e.won&&!customTestID)communityResult=finishPark(storage,sharedPark,communityFragment,customResults,game.attempts);if(!customTestID)persist();}else if(!debugSession&&!game.customLevel){record(progressData,game);persist();}else if(game.customLevel&&!customTestID)persist();}return;}
 if(e.kind==='enter'){sound('enter');return;}
 if(e.kind==='drop'){makeHazardFX(e.tile,'drop');return;}if(e.kind==='hazard'){if(e.hazard==='log'&&e.changed){makeHazardFX(e.tile,'log',e.removed);if(renderer&&e.removed){const t=TILES[e.tile],c=game.carriers.find(c=>c.id===e.carrier),p=c?displayConePosition(c,game.carriers,pathAt):t,f=flavorOf(e.removed),height=scoopY(e.removed,c?.stack.length||0);const o=modelSlot('scoop/'+f,root,()=>{const g=new T.Group();mesh(geo[f],scoopM[f],g);if(f==='cherry')mesh(stemGeo,stemMat,g,0,.08,0);return g;}).group;o.position.set(p.x,height,p.z);hazardFX.push({o,kind:'toss',life:.44,x:p.x,z:p.z,height,dx:.32,dz:.14});}}if(e.changed){const cue=e.hazard==='bird'?'birdSpoil':'logLoss';if(!soundedMachines.has(cue)){soundedMachines.add(cue);sound(cue,0,activeRate());}}return;}
 if(e.kind==='conflict'){if(!soundedMachines.has('conflict')){soundedMachines.add('conflict');sound('conflict',0,activeRate());}conflictTiles.set(e.tile,.42);return;}
 if(e.kind==='process'){if(!e.conflict)machineBlinks.set(e.uid,.18);if(e.changed&&!e.conflict&&renderer&&e.type!=='reclaim'){const c=game.carriers.find(c=>c.id===e.carrier);if(c||TILES[e.tile]){const p=c?pathAt(c.s,c.route):TILES[e.tile],o=mesh(scoopSparkGeo,new T.MeshBasicMaterial({color:TYPES[e.type].color,transparent:true,opacity:.8,depthWrite:false,side:T.DoubleSide}),root,p.x,.30,p.z);hazardFX.push({o,kind:'scoop',life:.32});}}if(e.changed&&!e.conflict&&!soundedMachines.has(e.type)){soundedMachines.add(e.type);sound(e.type,0,activeRate());};return;}
 if(e.kind==='exit'){const result=game.results.find(r=>r.id===e.id);if(result){logPlaytest(result.ok?'accepted':'rejected');if(!result.ok)logPlaytest(diagnoseCone(result).kind);}deliveries.add(e,board,game.machines,transporterType(orderFor(game),e.id),coneSpec(orderFor(game),e.id,game.routeChoice).pace);}
}
function syncFX(dt,ambientDt=dt){for(let i=hazardFX.length-1;i>=0;i--){const f=hazardFX[i];f.life-=dt;if(f.kind==='drop'){f.o.position.y=Math.max(.13,2.05*f.life/.38);f.o.scale.set(1,1.4,1);}else if(f.kind==='toss'){const a=1-Math.max(0,f.life/.44);f.o.position.set(f.x+f.dx*a,Math.max(.14,f.height*(1-a)+Math.sin(Math.PI*a)*.20),f.z+f.dz*a);f.o.rotation.z=a*2.8;f.o.scale.set(1,1-.55*a,1);}else if(f.kind==='scoop'){const q=scoopBurstSample(.32-f.life,matchMedia('(prefers-reduced-motion: reduce)').matches);f.o.material.opacity=q.opacity;f.o.scale.setScalar(q.scale);}else f.o.material.opacity=Math.max(0,f.life);if(f.life<=0){if(f.kind==='drop'){const t=tileAt(f.o.position.x,f.o.position.z);if(t)makeHazardFX(t.id,'bird');}disposeView(f.o);f.o.material?.dispose();hazardFX.splice(i,1);}}const reducedScenery=matchMedia('(prefers-reduced-motion: reduce)').matches;if(!reducedScenery)sceneryClock+=Math.min(.1,ambientDt);const phase=sceneryClock*Math.PI*2;for(const [i,v] of tileViews.entries()){if(v.vegetation)animateVegetation(v.vegetation.group,v.vegetation.type,sceneryClock,i,reducedScenery);if(v.water)fountainArt.animate(v.water,sceneryClock,reducedScenery);if(v.flag){v.flag.rotation.y=reducedScenery?0:Math.sin(phase*.21+i*.71)*.16;v.flag.rotation.z=reducedScenery?0:Math.sin(phase*.13+i*.53)*.045;}}for(const [id,life] of conflictTiles){if(life<=dt)conflictTiles.delete(id);else conflictTiles.set(id,life-dt);}for(const [uid,life] of machineBlinks){if(life<=dt)machineBlinks.delete(uid);else machineBlinks.set(uid,life-dt);}}
function clearFX(){clearBirdViews();deliveries.clear(disposeDelivery);pendingOrderFeedback=null;deliveryAuto=false;machineBlinks.clear();conflictTiles.clear();}
const icons=Object.fromEntries(Object.entries(TYPES).map(([key,t])=>[key,flavorIcon(key,t.color)]));
const shape=k=>'<span class="shape '+(isDirty(k)?'dirty':'')+'" role="img" aria-label="'+(isDirty(k)?'Spoiled ':'')+(TYPES[flavorOf(k)]?.name||k)+'" title="'+(isDirty(k)?'Spoiled ':'')+(TYPES[flavorOf(k)]?.name||k)+'"><svg viewBox="0 0 28 30" aria-hidden="true">'+(icons[flavorOf(k)]||'')+(isDirty(k)?'<path d="M7 6q6-5 10 1t1 8l-4-3-5 3z" fill="#fff" stroke="#927e70"/>':'')+'</svg></span>';
function msg(t){$('feedback').textContent=t;$('feedback').hidden=false;feedbackLife=3.2;}
const lockIcon='<svg class="lock-icon" viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="7" width="9" height="7" rx="1.3"/><path d="M5.5 7V4.5a2.5 2.5 0 0 1 5 0V7"/></svg>';
function palette(){const button=([k,v])=>{const locked=!unlocked(game,k),patterns=!locked&&upgradesEnabled(game);return '<button '+(patterns?'title="Hold to choose a pattern" ':'')+'data-type="'+k+'" style="--flavor:#'+v.color.toString(16).padStart(6,'0')+'" class="'+(locked?'locked':selected===k&&inspect<0?'selected':'')+'" aria-pressed="'+(selected===k&&inspect<0)+'" '+(paused||locked||!editable(game)?'disabled':'')+'>'+ (locked?'<span class="locked-shape">'+shape(k)+lockIcon+'</span>':shape(k))+(patterns?'<svg class="pattern-badge" viewBox="0 0 12 12" aria-hidden="true"><path d="M1 1h4v4H1zM7 1h4v4H7zM1 7h4v4H1z"/><circle cx="9" cy="9" r="2"/></svg>':'')+'<span>'+v.name+' <small>'+(locked?(game.customLevel?'UNAVAILABLE':'REACH LVL '+UNLOCK_LEVEL[k]):'$'+placementCost(k,selected===k?selectedPattern:'area'))+'</small></span></button>';};
 $('palette').innerHTML=Array.from({length:4},(_,i)=>'<section class="machine-pair" role="group" aria-label="Beat '+(i+1)+' Ice Cream Stands"><small class="pair-beat">BEAT '+(i+1)+'</small><div class="pair-pulse" aria-hidden="true"><i id="pair-flash-'+(i+1)+'"></i></div><div class="pair-buttons">'+Object.entries(TYPES).filter(([,v])=>v.beat===i+1).map(button).join('')+'</div></section>').join('');
 updatePaletteTiming();}
function updatePaletteTiming(){const timing=segmentDisplay(game.pulse,game.beatTime/BEAT);updateFeatureTiming(timing);const fill=$('segment-fill');fill.style.width=(timing.fill*100)+'%';fill.classList.toggle('segment-complete',timing.complete);const track=fill.parentElement,beat=String(timing.beat);if(track.dataset.beat!==beat){track.dataset.beat=beat;track.setAttribute('aria-label',timing.beat?'Production beat '+beat+' of 4':'Four-beat segment ready');}for(let i=0;i<4;i++){const flash=$('pair-flash-'+(i+1));flash.style.opacity=String(timing.flashes[i]);flash.closest('.machine-pair').classList.toggle('current-beat',timing.beat===i+1);}}
$('palette').addEventListener('click',e=>{if(paused||suppressPaletteClick){suppressPaletteClick=false;return;}const b=e.target.closest('[data-type]');if(!b||!unlocked(game,b.dataset.type))return;cancelUpgrade();previewConfirmed=-1;selected=selected===b.dataset.type?null:b.dataset.type;selectedPattern='area';inspect=-1;lastTap=null;hoverTile=-1;interactionSound(selected?'select':'cancel');msg(selected?(session?'Aim at grass or a movable stand, then tap to place ':'Click grass or a movable stand (tap twice on touch) to place ')+TYPES[selected].name+'.':'Selection cleared.');refresh();});
let inspectionKey='';
function inspection(){const el=$('inspect'),m=game.machines[inspect];el.hidden=!m;if(!m){inspectionKey='';return;}const st=state(game,m),pattern=PATTERNS[m.pattern||'area'].name,upgradeAvailable=!m.fixed&&m.level!==2&&upgradesEnabled(game);const key=[inspect,m.uid,st,m.action,pattern,upgradeAvailable].join(':');if(key===inspectionKey)return;inspectionKey=key;const text=st==='building'?(m.action==='upgrade'?'Upgrading':'Building'):'Ready';el.innerHTML='<strong>'+TYPES[m.type].name+'</strong><span>'+text+' · '+pattern+'</span><span class="gesture-hints">'+(m.fixed?'<span>◆ Fixed stand</span>':'<span><b>↗</b> Tap empty: move</span><span><b>⇄</b> Tap stand: swap</span>'+(upgradeAvailable?'<span><b>◉</b> Hold: pattern</span>':'')+'<span><b>••</b> Double tap: sell</span>')+'</span>';}

function clearBoardSelection(){const hadSelection=!!selected||inspect>=0||!!upgradeChoice||previewConfirmed>=0;cancelUpgrade();cancelPaletteHold();selected=null;selectedPattern='area';inspect=keyTile=hoverTile=-1;previewConfirmed=-1;hold=lastTap=null;resetDwell();if(hadSelection){interactionSound('cancel');msg('Selection cleared.');}refresh();}
function selectTile(id){if(paused||testOriginal||!guidedAllowsTile(id))return;if(upgradeChoice){clearBoardSelection();return;}const tile=TILES[id];if(!tile){clearBoardSelection();return;}
 if(!editable(game)){interactionSound('invalid');msg('Advance to the next order to edit.');return;}if(!selected&&inspect>=0&&inspect!==id&&game.machines[inspect]&&game.machines[id]){if(!canSwap(game,inspect,id)){interactionSound('invalid');msg(game.machines[inspect].fixed||game.machines[id].fixed?'Fixed stands cannot swap.':'Both stands must finish building before swapping.');return;}remember();if(swap(game,inspect,id)){interactionSound('swap');logPlaytest('moves');inspect=id;previewConfirmed=-1;lastTap=null;msg(game.phase==='run'?'Stands swapped. Both trigger on their beats in the next segment.':'Stands swapped. Ready in a moment.');persist();refresh();}return;}if(selected&&game.machines[id]){const old=game.machines[id],type=selected;if(!canReplace(game,id,type,selectedPattern)){interactionSound('invalid');msg(old.fixed?'Fixed stands cannot be replaced.':game.credits+replacementRefund(game,id)<placementCost(type,selectedPattern)?'Not enough money after refunding this stand.':'This stand or pattern is unavailable.');return;}remember();const result=placeSelected(game,id,type,selectedPattern);if(result.placed){logPlaytest('placements');selected=null;selectedPattern='area';inspect=-1;hoverTile=-1;previewConfirmed=-1;lastTap=null;interactionSound('place');msg(TYPES[old.type].name+' replaced with '+TYPES[type].name+(game.phase==='run'?'. Triggers next segment.':'.'));persist();refresh();}return;}if(placementCancellation(game.machines[id],selected,inspect,id)){selected=null;selectedPattern='area';inspect=-1;hoverTile=-1;previewConfirmed=-1;lastTap=null;interactionSound('cancel');msg('Placement canceled.');refresh();return;}if(game.machines[id]){if(inspect!==id)interactionSound('select');selected=null;inspect=id;const m=game.machines[id];msg(m.fixed?'Fixed level stand. Cannot be moved, upgraded or sold.':machineCover(id,m,board).length?'Selected. Colored path tiles show its pattern. Tap empty grass to move or another stand to swap.':'Selected. This stand cannot reach the path.');}
 else if(tile.kind!=='empty'){if(selected||inspect>=0)interactionSound('invalid');msg(tile.kind==='lawn'?'Tall grass is protected. Build on the light, marked plots.':tile.kind==='obstacle'?'Obstacle: cannot place a stand here.':'Build on light grass, not the path.');}
 else if(inspect>=0&&game.machines[inspect]){if(canPlace(game,id)&&!game.machines[inspect].fixed&&state(game,game.machines[inspect])==='ready')remember();if(move(game,inspect,id)){interactionSound('move');logPlaytest('moves');inspect=id;msg(game.phase==='run'?'Moving. Triggers on its beat in the next segment.':'Stand moved. Ready in a moment.');}else{interactionSound('invalid');msg(game.machines[inspect].fixed?'Fixed level stand cannot move.':'Wait for construction to finish.');}}
 else if(!selected){msg('Choose an Ice Cream Stand from the menu first.');}else{const type=selected;if(canPlace(game,id)&&game.credits>=placementCost(type,selectedPattern)&&canBuildPattern(game,type,selectedPattern))remember();const result=placeSelected(game,id,type,selectedPattern);selected=result.selected;if(result.placed){logPlaytest('placements');selectedPattern='area';hoverTile=-1;previewConfirmed=-1;interactionSound('place');msg(game.phase==='run'?TYPES[type].name+' building. Triggers next segment.':TYPES[type].name+' stand placed.');}else{interactionSound('invalid');msg(game.credits<placementCost(type,selectedPattern)?'Not enough money. Sell a player stand or choose a cheaper one.':'This stand or pattern is unavailable here.');}}persist();refresh();}
function patternDiagram(id,type){const p=PATTERNS[id],color='#'+TYPES[type].color.toString(16).padStart(6,'0');return '<span class="pattern-grid" style="--pattern-color:'+color+'" aria-hidden="true">'+Array.from({length:9},(_,i)=>{const x=i%3,z=Math.floor(i/3);return '<i class="'+(x===p.anchor[0]&&z===p.anchor[1]?'anchor':p.cells.some(([a,b])=>a===x&&b===z)?'filled':'')+'"></i>';}).join('')+'</span>';}
function cancelUpgrade(){upgradeChoice=null;hoverPattern=null;$('pattern-picker').hidden=true;}
function upgradeMachine(id){if(paused)return;const m=game.machines[id];if(!canUpgrade(game,id)){interactionSound('invalid');msg(m?.fixed?'Fixed level stand cannot be upgraded.':!upgradesEnabled(game)?(game.customLevel?'Upgrades are disabled in this park.':'Reach LVL '+UPGRADE_LEVEL+' to unlock upgrades.'):m?.level===2?'Pattern already upgraded.':'Upgrade requires $'+UPGRADE_COST+' and an operational stand.');return;}selected=null;inspect=id;lastTap=null;upgradeChoice={id,uid:m.uid};hoverPattern=null;const picker=$('pattern-picker');picker.innerHTML='<small>$'+UPGRADE_COST+'</small>'+patternOptions(m.type).map(p=>'<button data-pattern="'+p+'" aria-label="'+PATTERNS[p].name+' pattern, $'+UPGRADE_COST+'">'+patternDiagram(p,m.type)+'</button>').join('')+'<button class="pattern-cancel" data-pattern-cancel>Cancel</button>';picker.hidden=false;interactionSound('pattern');msg('Choose a pattern. Match N/E/S/W to the map. Hover to preview; tap elsewhere to cancel.');refresh();}
const picker=$('pattern-picker');
function showBuildPatterns(type){
 if(paused||!editable(game)||!unlocked(game,type))return;
 cancelUpgrade();selected=null;inspect=-1;hoverTile=-1;previewConfirmed=-1;lastTap=null;upgradeChoice={mode:'build',type};
 const options=['area',...patternOptions(type)];
 picker.innerHTML='<small>'+ (!upgradesEnabled(game)?(game.customLevel?'LOCKED':'LVL '+UPGRADE_LEVEL):'$'+TYPES[type].cost+' / +$'+UPGRADE_COST)+'</small>'+options.map(p=>'<button data-pattern="'+p+'" aria-label="'+PATTERNS[p].name+', $'+placementCost(type,p)+'" '+(!canBuildPattern(game,type,p)||game.credits+Math.max(0,...game.machines.map((_,id)=>replacementRefund(game,id)))<placementCost(type,p)?'disabled':'')+'>'+patternDiagram(p,type)+'</button>').join('')+'<button class="pattern-cancel" data-pattern-cancel>Cancel</button>';
 picker.hidden=false;interactionSound('pattern');msg(!upgradesEnabled(game)?(game.customLevel?'Upgrades are disabled in this park.':'Preview patterns. Upgrades unlock at Level '+UPGRADE_LEVEL+'.'):'Choose a pattern using the map’s N/E/S/W markers, then place the stand. Pay only when you build.');refresh();
}
function cancelPaletteHold(){if(paletteHold){clearTimeout(paletteHold.timer);paletteHold.button?.classList.remove('pattern-holding');paletteHold=null;}}
$('palette').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-type]');if(paused||!b||b.disabled||e.button!==0)return;cancelPaletteHold();suppressPaletteClick=false;const type=b.dataset.type;const h={id:e.pointerId,x:e.clientX,y:e.clientY,button:b,type};paletteHold=h;b.classList.add('pattern-holding');h.timer=setTimeout(()=>{if(paletteHold!==h||paused)return;cancelPaletteHold();suppressPaletteClick=true;showBuildPatterns(type);},HOLD);});
window.addEventListener('pointermove',e=>{if(paletteHold?.id===e.pointerId&&Math.hypot(e.clientX-paletteHold.x,e.clientY-paletteHold.y)>9)cancelPaletteHold();});
window.addEventListener('pointerup',cancelPaletteHold);window.addEventListener('pointercancel',cancelPaletteHold);window.addEventListener('blur',cancelPaletteHold);
$('palette').addEventListener('contextmenu',e=>e.preventDefault());
$('palette').addEventListener('keydown',e=>{const b=e.target.closest('[data-type]');if(!paused&&b&&!b.disabled&&e.key.toLowerCase()==='u'){e.preventDefault();showBuildPatterns(b.dataset.type);}});
function previewPattern(e){if(paused)return;const p=e.target.closest?.('[data-pattern]')?.dataset.pattern;hoverPattern=upgradeChoice&&p&&PATTERNS[p]?p:null;}
picker.addEventListener('pointerover',previewPattern);picker.addEventListener('pointerdown',previewPattern);picker.addEventListener('pointercancel',()=>{hoverPattern=null;});picker.addEventListener('focusin',previewPattern);picker.addEventListener('pointerleave',()=>{hoverPattern=null;});picker.addEventListener('focusout',()=>{hoverPattern=null;});
picker.addEventListener('click',e=>{if(paused||!upgradeChoice)return;if(e.target.closest?.('[data-pattern-cancel]')?.dataset?.patternCancel!==undefined){cancelUpgrade();inspect=-1;interactionSound('cancel');msg('Upgrade canceled.');refresh();return;}const b=e.target.closest?.('[data-pattern]');if(!b)return;const {id,uid,mode,type}=upgradeChoice,p=b.dataset.pattern;if(mode==='build'){if(!canBuildPattern(game,type,p)||game.credits+Math.max(0,...game.machines.map((_,id)=>replacementRefund(game,id)))<placementCost(type,p))return;cancelUpgrade();selected=type;selectedPattern=p;inspect=-1;hoverTile=-1;previewConfirmed=-1;interactionSound('select');msg(TYPES[type].name+' · '+PATTERNS[p].name+' · $'+placementCost(type,p)+'. Choose a tile.');refresh();return;}if(game.machines[id]?.uid===uid&&canUpgrade(game,id))remember();if(game.machines[id]?.uid===uid&&upgrade(game,id,p)){interactionSound('upgrade');logPlaytest('upgrades');cancelUpgrade();inspect=id;msg('Upgrading to '+PATTERNS[p].name+' coverage.');persist();refresh();}else{cancelUpgrade();interactionSound('invalid');msg('Upgrade is no longer available.');refresh();}});
let dismissPatternClick=false;
window.addEventListener('pointerdown',e=>{dismissPatternClick=false;if(upgradeChoice&&!e.target.closest?.('#pattern-picker')&&!e.target.closest?.('#guided-card')&&tutorialStep(guided)?.action!=='pattern'){cancelUpgrade();inspect=-1;selected=null;hold=null;lastTap=null;previewConfirmed=-1;hoverTile=-1;interactionSound('cancel');msg('Pattern selection canceled.');refresh();dismissPatternClick=true;e.preventDefault();e.stopPropagation();}},{capture:true});
window.addEventListener('click',e=>{if(dismissPatternClick){dismissPatternClick=false;e.preventDefault();e.stopPropagation();}},{capture:true});
function sellMachine(id){if(paused)return;if(game.machines[id]?.fixed){interactionSound('invalid');msg('Fixed level stand cannot be sold.');return;}if(game.machines[id]&&!game.machines[id].fixed&&editable(game))remember();if(sell(game,id)){interactionSound('sell');logPlaytest('sales');if(inspect===id)inspect=-1;msg('Stand sold. Undo available while planning.');persist();refresh();}}
$('undo').onclick=()=>{if(paused||testOriginal)return;if(game.undo)remember();if(undoSell(game)){logPlaytest('undo');msg('Sale undone.');persist();refresh();}else msg('Unable to undo: tile occupied, money spent or time expired.');};
function tap(id){if(paused||testOriginal||pendingOrderFeedback)return;closeTrace();if(upgradeChoice){clearBoardSelection();return;}const m=game.machines[id],now=performance.now();if(!selected&&m&&inspect===id&&lastTap?.uid===m.uid&&now-lastTap.time<=DOUBLE){lastTap=null;sellMachine(id);return;}selectTile(id);lastTap=!selected&&m&&inspect===id?{uid:m.uid,time:now}:null;}
function downAt(id,source,x=0,y=0,pointerId=null){if(paused||testOriginal||!guidedAllowsTile(id))return;if(hold){hold.cancelled=true;return;}const m=game.machines[id];hold={id,uid:selected||(inspect>=0&&inspect!==id)||m?.fixed?null:m?.uid,source,x,y,pointerId,time:performance.now(),cancelled:false,fired:false};}
function releaseAt(id,source,pointerId=null,touch=false){if(paused||!hold||hold.source!==source||hold.pointerId!==pointerId)return;const h=hold;hold=null;if(h.cancelled||h.fired||id!==h.id){lastTap=null;if(touch){previewConfirmed=-1;hoverTile=-1;}return;}if(touch&&source!=='xr'&&selected&&!placementPreview(game,id,selected,selectedPattern)?.valid)previewConfirmed=-1;if(touch&&source!=='xr'&&selected&&placementPreview(game,id,selected,selectedPattern)?.valid){if(previewConfirmed!==id){previewConfirmed=id;hoverTile=id;interactionSound('select');msg('Tap again to '+(game.machines[id]?'replace '+TYPES[game.machines[id].type].name+' with ':'place ')+TYPES[selected].name+'.');return;}previewConfirmed=-1;}tap(id);}
function updateHold(){if((guided&&tutorialStep(guided)?.action!=='hold')||paused||!hold||hold.cancelled||hold.fired||!hold.uid||game.machines[hold.id]?.uid!==hold.uid)return;if(performance.now()-hold.time>=HOLD){hold.fired=true;lastTap=null;upgradeMachine(hold.id);}}
let orderResultsKey='';
const stackText=stack=>stack.length?stack.map(shape).join('<span class="stack-arrow">›</span>'):'<span class="empty-cone">EMPTY</span>';
const specKey=s=>JSON.stringify(s);
function specsFor(w){return Array.from({length:w.count},(_,i)=>({i,...coneSpec(w,i,game.routeChoice)})).filter((s,i,a)=>a.findIndex(x=>specKey({...x,i:0})===specKey({...s,i:0}))===i);}
function describeSpeed(p){return p===1?'Normal':p<1?'Slow '+p+'×':'Fast '+p+'×';}
function trace(x){traceResult=x;traceHighlights.clear();const diagnosis=diagnoseCone(x);const el=$('trace');el.hidden=false;el.innerHTML='<div class="trace-heading"><strong>'+(x.ok?'✓ Accepted':'× Rejected')+' · Cone '+(x.id+1)+'</strong><button data-close-trace aria-label="Close cone history">×</button></div>'+(x.ok?'':'<p class="rejection-reason">'+'<strong>'+diagnosis.title+'</strong> · '+diagnosis.detail+'</p>')+(diagnosis.causes?.length?'<div class="trace-causes"><small>Observed during this attempt</small>'+diagnosis.causes.map((c,i)=>'<button data-trace-cause="'+i+'">'+c.label+'</button>').join('')+'</div>':'')+'<div class="trace-stacks"><small>IN</small><div class="trace-stack">'+stackText(x.input||[])+'</div><small>OUT</small><div class="trace-stack">'+stackText(x.stack)+'</div><small>GOAL</small><div class="trace-stack">'+stackText(x.expected||orderFor(game).recipe)+'</div></div><div class="trace-events">'+(x.history.length?x.history.map((h,i)=>'<button data-trace="'+i+'">'+(TYPES[h.type]?shape(h.type):'<span class="hazard-icon">'+(h.type==='log'?'🪵':'🕊')+'</span>')+'<span>'+(TYPES[h.type]?.name||(h.type==='log'?'Log':'Bird'))+' · Beat '+h.beat+' · '+(traceActionLabel(h))+'<small>'+stackText(h.before||[])+' → '+stackText(h.after||[])+'</small></span></button>').join(''):'<p>No stand or hazard affected this cone.</p>')+'</div><small>Tap an action to highlight its tile.</small>';}
function closeTrace(){traceResult=null;traceHighlights.clear();$('trace').hidden=true;}
$('trace').onclick=e=>{if(paused)return;if(e.target.closest('[data-close-trace]')){closeTrace();return;}const b=e.target.closest('[data-trace],[data-trace-cause]');if(!b||!traceResult)return;const h=traceResult.history,indices=b.hasAttribute('data-trace-cause')?diagnoseCone(traceResult).causes[Number(b.dataset.traceCause)]?.indices:[Number(b.dataset.trace)];if(!indices)return;const ids=indices.flatMap(i=>h[i]?.reason==='clash'?h.flatMap((x,j)=>x.reason==='clash'&&x.pulse===h[i].pulse&&x.tile===h[i].tile?[j]:[]):[i]);traceHighlights.clear();for(const id of traceLocations(h,ids))traceHighlights.add(id);for(const btn of $('trace').querySelectorAll('[data-trace],[data-trace-cause]')){btn.classList.toggle('chosen',btn===b);btn.setAttribute('aria-pressed',String(btn===b));}};
function finishTest(){if(!testOriginal)return;const result=game.results[0];game=testOriginal;testOriginal=null;testManual=false;acc=0;clearFX();clearCarrierViews();refresh();if(result){trace(result);msg(result.ok?'Test cone matched! No money or progress changed.':'Test cone did not match. Inspect its history.');}else msg('Test stopped. Layout unchanged.');}
$('test').onclick=()=>{if(paused||!placed)return;if(testOriginal){testManual=!testManual;refresh();return;}if(!['plan','failed'].includes(game.phase))return;closeTrace();cancelUpgrade();selected=null;inspect=-1;hoverTile=-1;testOriginal=game;game=testGame(game,testIndex);testManual=true;acc=0;refresh();msg('STEP one beat, RUN TEST at 4×, or show RESULT.');};
$('test-step').onclick=()=>{if(!testOriginal||paused)return;const elapsed=BEAT-game.beatTime;syncDeliveries(elapsed);step(game,elapsed);game.events.forEach(effect);if(game.phase==='run')refresh();};
$('test-skip').onclick=()=>{if(!testOriginal||paused)return;for(let i=0;i<1000&&game.phase==='run';i++)step(game,BEAT-game.beatTime);finishTest();};
function historyChange(from,to){if(paused||!['plan','failed'].includes(game.phase)||!from.length)return;const snapshot=from.pop();to.push(layoutSnapshot(game));restoreLayout(game,snapshot);logPlaytest('undo');selected=null;inspect=-1;hoverTile=-1;closeTrace();persist();refresh();}
$('layout-undo').onclick=()=>historyChange(undoLayouts,redoLayouts);$('layout-redo').onclick=()=>historyChange(redoLayouts,undoLayouts);
$('clear-layout').onclick=()=>{if(paused||!['plan','failed'].includes(game.phase))return;remember();game.machines.forEach((m,id)=>{if(m&&!m.fixed&&sell(game,id))logPlaytest('sales');});game.undo=null;selected=null;inspect=-1;closeTrace();persist();refresh();msg('Layout cleared. All stand money returned.');};
function choosePath(route){if(paused||!placed||testOriginal||!['plan','failed'].includes(game.phase)||!pathAssignment(orderFor(game),game.routeChoice,coneSpec).selectable||game.routeChoice===route)return;remember();game.routeChoice=route;interactionSound('select');refresh();persist();msg('Path '+PATH_IDENTITIES[route].letter+' selected. Preview cones moved to that entrance.');}
$('route-a').onclick=()=>choosePath(0);$('route-b').onclick=()=>choosePath(1);
function refreshPathPanel(w,planning){const panel=$('route-panel'),dual=board.routes.length>1;if(panel.hidden||panel.classList.contains('single')===dual)framePending=true;panel.hidden=false;panel.classList.toggle('single',!dual);$('route-b').hidden=!dual;const a=pathAssignment(w,game.routeChoice,coneSpec),editable=dual&&planning&&!paused&&placed&&a.selectable;
 $('route-heading').textContent=a.selectable?(planning?'CHOOSE A PATH':'SELECTED PATH'):'PATH ASSIGNMENT';
 $('route-status').textContent=!dual?'Only path':editable?'Select before starting':a.selectable?(game.phase==='run'?'Locked during order':'Order path'):'Set by order';
 for(let r=0;r<2;r++){const id=r?'route-b':'route-a',b=$(id),selected=a.selectable?a.choice===r:a.counts[r]>0;b.disabled=!editable;b.setAttribute('aria-pressed',String(selected));b.dataset.active=String(a.counts[r]>0);b.setAttribute('aria-label',PATH_IDENTITIES[r].name+', '+a.counts[r]+' '+(a.counts[r]===1?'cone':'cones')+(selected?', selected':'')+(!editable?', assigned by order or locked':''));$(id+'-count').textContent=a.counts[r]+' '+(a.counts[r]===1?'cone':'cones');}
}
$('test-variant').onclick=()=>{if(paused||testOriginal||!['plan','failed'].includes(game.phase))return;const specs=specsFor(orderFor(game));testIndex=specs[(specs.findIndex(s=>s.i===testIndex)+1)%specs.length].i;refresh();};
// Shared parks have a separate player flow. Names and credits are always text nodes.
function menuNode(tag,text='',cls=''){const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n;}
function menuButton(parent,label,fn,cls=''){const b=menuNode('button',label,cls);b.type='button';b.onclick=fn;parent.append(b);return b;}
function menuBase(kicker,title){cancelUpgrade();$('dialog-kicker').textContent=kicker;$('dialog-title').textContent=title;const b=$('dialog-body');b.replaceChildren();b.classList.add('custom-park-menu');return b;}
function parkName(level){return level.creator?'By '+level.creator:'Community park';}
function shareBox(body){const area=menuNode('textarea','','park-share-output');area.readOnly=true;area.hidden=true;area.rows=3;area.setAttribute('aria-label','Share text');const status=menuNode('p','','park-share-status');status.setAttribute('role','status');body.append(area,status);return async(text)=>{try{await navigator.clipboard.writeText(text);status.textContent='Copied!';}catch{area.value=text;area.hidden=false;area.focus();area.select();status.textContent='Select and copy the text above.';}};}
function statCards(parent,stats){const wrap=menuNode('div','','park-stats');for(const [title,value] of stats){const card=menuNode('div');card.append(menuNode('strong',String(value)),menuNode('small',title));wrap.append(card);}parent.append(wrap);}
function openParkFragment(fragment){const href=parkURL(location.href,fragment,force2D?'2d':null),next=new URL(href),current=new URL(location.href);if(next.pathname===current.pathname&&next.search===current.search){if(next.hash===current.hash)location.reload();else location.hash=next.hash;}else location.href=href;}
function difficultyChip(level){return difficultyBadge(parkComplexity(level));}
function currentDifficulty(){return game.customLevel?orderComplexity(game.customLevel,game.wave):campaignDifficulty(game.wave);}
function parkSaveText(status){return 'Order '+status.order+' of '+status.total+' · Layout saved';}
function showPassport(){
 if(paused||game.phase==='run')return;
 const body=menuBase('YOUR PARK PASSPORT','Community parks');
 body.append(menuNode('p','Open a park link or revisit a park you have played. Progress and records are saved on this device.'));
 const form=menuNode('form','','park-open-form'),input=menuNode('input');input.type='text';input.placeholder='Paste park link or code';input.setAttribute('aria-label','Park link or code');const submit=menuNode('button','Open');submit.type='submit';form.append(input,submit);const status=menuNode('p','','park-share-status');status.setAttribute('role','status');form.onsubmit=e=>{e.preventDefault();try{const {fragment}=parseParkLink(input.value);openParkFragment(fragment);}catch(err){status.textContent=err.message;}};body.append(form,status);
 body.append(menuNode('h3','Featured parks'));
 const featured=menuNode('div','','passport-list');
 for(const p of featuredParks()){const card=menuNode('section','','passport-card featured-card'),info=menuNode('div');info.append(menuNode('strong',p.level.name),difficultyChip(p.level),menuNode('p',p.description),menuNode('small',p.level.orders.length+' '+(p.level.orders.length===1?'order':'orders')+' · ★ Creator perfect'));const saved=parkRunStatus(storage,encodeLevel(p.level));if(saved)info.append(menuNode('p',parkSaveText(saved),'park-credit'));card.append(parkThumbnail(p.level),info);menuButton(card,(saved?'Continue ':'Play ')+p.level.name,()=>openParkFragment(p.fragment));featured.append(card);}
 body.append(featured,menuNode('h3','Your recent parks'));
 const entries=loadPassport(storage);if(!entries.length)body.append(menuNode('p','No parks visited yet. A shared link is all you need.','park-credit'));
 const list=menuNode('div','','passport-list');
 for(const e of entries){const card=menuNode('section','','passport-card');card.append(menuNode('strong',e.name));try{card.append(difficultyChip(decodeLevel(e.code)));}catch{}card.append(menuNode('small', (e.creator?'By '+e.creator+' · ':'')+(e.verification==='perfect'?'★ Creator perfect':e.verification==='verified'?'✓ Creator verified':'Unverified park')));if(e.best)card.append(menuNode('p',e.best.correct+'/'+e.best.total+' accepted · '+e.best.perfect+'/'+e.best.orders.length+' perfect · '+e.completions+' '+(e.completions===1?'completion':'completions')));else card.append(menuNode('p','Not completed yet'));const saved=parkRunStatus(storage,e.code);if(saved)card.append(menuNode('p',parkSaveText(saved),'park-credit'));menuButton(card,saved?'Continue park':e.best?'Play again':'Play park',()=>{openParkFragment(e.fragment);});list.append(card);}
 body.append(list);const filter=menuNode('input');filter.type='search';filter.placeholder='Filter parks by name, difficulty or theme';filter.setAttribute('aria-label','Filter community parks');body.insertBefore(filter,featured.previousElementSibling);filter.oninput=()=>{const query=filter.value.trim().toLowerCase();for(const c of [...featured.children,...list.children])c.hidden=!c.textContent.toLowerCase().includes(query);};if(game.customLevel)menuButton(body,'Return to this park',()=>{$('dialog').hidden=true;customMenu();});$('closeHelp').textContent='CLOSE';$('dialog').hidden=false;
}
function customMenu(initial=false){if(practiceSession){showPracticeBrief();return;}
 if(paused||!$('dialog').hidden||game.phase==='run')return;
 const level=game.customLevel,complete=game.phase==='won'&&creatorOrder===null,summary=communityResult?.summary;
 if(complete&&!customTestID)completionShown=true;
 const verified=sharedPark.verification?.perfect?'★ CREATOR PERFECT':sharedPark.verification?'✓ CREATOR VERIFIED':'UNVERIFIED PARK';
 const body=menuBase(customTestID?'CREATOR PLAYTEST':complete?'PARK COMPLETE!':verified,level.name);
 body.append(menuNode('p',parkName(level)+(complete&&!customTestID?' · '+verified:''),'park-byline'));
 if(level.remixOf)body.append(menuNode('p',creditText(level),'park-credit'));if(!complete&&!customTestID){body.append(difficultyChip(level),menuNode('small','Estimated difficulty of the hardest order','park-credit'));const d=parkComplexity(level);const orderRatings=menuNode('div','','park-difficulty-list');d.orders.forEach((rating,i)=>{const item=menuNode('div','','park-difficulty-order');item.append(menuNode('small','Order '+(i+1)),difficultyBadge(rating,{compact:true}));orderRatings.append(item);});body.append(orderRatings);if(d.reasons.length)body.append(menuNode('p',d.reasons.join(' · '),'park-credit'));}
 if(complete&&!customTestID&&summary){
  body.append(menuNode('div',summary.perfect===level.orders.length?'★ Perfect service!':'✓ All orders served!','park-award'));
  statCards(body,[['Orders',summary.orders.length+'/'+level.orders.length],['Cones accepted',summary.correct+'/'+summary.total],['Perfect orders',summary.perfect+'/'+level.orders.length],['Bonuses',summary.medals+'/'+(level.orders.length*4)]]);
  const details=menuNode('div','','park-order-results');summary.orders.forEach((r,i)=>{const row=menuNode('div','','park-order-result');row.append(menuNode('strong','Order '+String(i+1).padStart(2,'0')),menuNode('span',r.correct+'/'+r.total+' accepted'),menuNode('span',r.mastery.gold?'★ Gold':r.mastery.perfect?'★':'✓','park-pass'),menuNode('small',['efficient','compact','steady'].map((k,j)=>r.mastery[k]?['$','▪','◇'][j]:'·').join(' ')));details.append(row);});body.append(details);
  body.append(menuNode('p',summary.attempts+' '+(summary.attempts===1?'attempt':'attempts')+(communityResult.saved?(communityResult.newBest?' · New personal best!':' · Personal best retained'):' · Record could not be saved.'),'park-credit'));
  menuButton(body,'Replay park',restartCustomPark,'primary');
 }else{
  statCards(body,[['Orders',level.orders.length],['Starting money','$'+customOrderBudget(level,0)],['Board',level.width+' × '+level.height]]);
  const rules=menuNode('p',[(level.extraPaths?.length?'2 routes':'1 route'),level.fixtures.length?level.fixtures.length+' fixed stands':'',level.logs?.length?'Logs':'',level.birds?.length?'Birds':'',level.upgrades===false?'No upgrades':'Upgrades allowed'].filter(Boolean).join(' · '),'park-credit');body.append(rules);
  if(!customTestID){const best=passportEntry(storage,level)?.best;if(best)body.append(menuNode('p','Personal best: '+best.correct+'/'+best.total+' cones · '+best.perfect+'/'+best.orders.length+' perfect orders · '+best.medals+' bonuses','park-best'));}
  if(complete&&customTestID)body.append(menuNode('p','All orders served. Return to the workshop to review verification.'));
  if(creatorOrder!==null)body.append(menuNode('p','Testing order '+(creatorOrder+1)+' only. Passing a steady layout records this order in the workshop.'));
  if(!customTestID){
   const saved=parkRunStatus(storage,encodeLevel(level));
   if(saved){body.append(menuNode('p',parkSaveText(saved)+' · '+(saved.order-1)+' completed','park-best'));if(initial)body.append(menuNode('p','Resume from planning with your saved stands. Interrupted orders restart from the beginning.','park-credit'));}
   if(!parkSaveAvailable)body.append(menuNode('p','This device could not save the current layout.','park-credit'));
   if(!initial||saved)menuButton(body,'Restart park',()=>{if(confirm('Restart this park from order 1? Your unfinished run will be cleared.'))restartCustomPark();});
  }
 }
 if(customTestID)menuButton(body,'Return to editor',returnToEditor);
 else{
  const actions=menuNode('div','','park-menu-actions');
  const url=parkURL(location.href,communityFragment);
  let copy;menuButton(actions,'Copy park link',()=>copy(url));
  if(complete&&summary)menuButton(actions,'Copy results',()=>copy(shareResultText(level,summary)+'\n'+url));
  menuButton(actions,'Remix park',()=>location.href=remixURL(location.href,communityFragment));
  menuButton(actions,'Park passport',showPassport);body.append(actions);copy=shareBox(body);
 }
 menuButton(body,'Return to campaign',()=>openParkFragment(''));
 if(initial&&['plan','failed'].includes(game.phase)){const brief=()=>showGuide(true);guideAfter=()=>!controlSeen.standard?showControls(renderer?'standard':'flat',brief,true):brief();}
 $('closeHelp').textContent=initial?(restoredParkRun?'CONTINUE ORDER '+String(game.wave+1).padStart(2,'0'):'LET’S PLAY'):complete?'VIEW PARK':'CLOSE';$('dialog').hidden=false;
}
function levelOrderMedals(record,locked){
 if(!record)return '<small class="level-order-medals">'+(locked?'🔒':'·')+'</small>';
 const medals=[['perfect','✓','Perfect'],['efficient','$','Within budget'],['compact','▪','Stand limit'],['steady','◇','No changes during production'],['gold','★','Beat the reference layout']];
 return '<small class="level-order-medals">'+medals.filter(([key])=>record[key]).map(([key,symbol,label])=>'<span class="level-medal'+(key==='gold'?' gold-star':key==='compact'?' stand-limit-medal':'')+'" title="'+label+'" aria-label="'+label+'">'+symbol+'</span>').join('')+'</small>';
}
function drawLevels(mode){if(practiceSession){exitPractice();return;}
 if(paused||!$('dialog').hidden||testOriginal)return;if(game.customLevel){customMenu();return;}cancelUpgrade();
 const access=bonusUnlocked(progressData),bonus=access&&(typeof mode==='string'?mode==='bonus':isBonus(game)||game.wave===49&&game.phase==='won');
 const completed=Array.from({length:BONUS_ORDER_COUNT},(_,i)=>progressData.records[50+i]).filter(Boolean).length;
 $('dialog-kicker').textContent='PROGRESS';$('dialog-title').textContent=bonus?'Bonus orders':'Choose Order';
 $('dialog-body').innerHTML='<div class="order-picker-tabs"><button data-picker="campaign" aria-pressed="'+!bonus+'">CAMPAIGN</button><button data-picker="bonus" aria-pressed="'+bonus+'" '+(access?'':'disabled')+'>'+(access?'':'🔒 ')+'BONUS ORDERS</button></div>'+
 (bonus?'<p class="bonus-banner"><b>'+completed+' / 30 complete</b> · All carts and patterns available. Every cone must be correct. Each order starts with its own budget.</p>':access?'<p class="bonus-banner">30 bonus orders unlocked! Try the Bonus Orders tab.</p>':'<p class="bonus-banner">Finish the campaign to unlock 30 bonus orders.</p>')+
 '<p class="difficulty-legend">Difficulty: 1 Gentle · 2 Moderate · 3 Tricky · 4 Hard · 5 Expert (estimated)</p>'+
 '<p>✓ Perfect · $ Within budget · <span class="cart-limit-medal">▪</span> Cart limit · ◇ No changes during production · <span class="gold-star">★</span> Beat the reference layout</p><p>Gold: every cone correct, fewer carts or less peak spending than the reference, without exceeding either limit. Live changes are allowed.</p>'+
 '<div class="level-select '+(bonus?'bonus-level-select':'')+'">'+Array.from({length:10},(_,l)=>'<section><strong><span class="campaign-level-number">'+String(l+1).padStart(2,'0')+'</span> '+LEVEL_DEFS[l].name+(!bonus&&levelGold(progressData.records,l)?' <span class="gold-star" title="Gold star earned">★</span>':'')+'</strong><div>'+Array.from({length:bonus?BONUS_PER_LEVEL:5},(_,o)=>{const i=bonus?bonusWave(l,o):l*5+o,r=progressData.records[i],locked=!canSelectOrder(progressData,i);return '<button data-order="'+i+'" '+(locked?'disabled':'')+'>'+(bonus?'B'+(o+1)+'<small>'+bonusOrder(i).title+'</small>':o+1)+difficultyMarkup(campaignDifficulty(i),{compact:true})+levelOrderMedals(r,locked)+'</button>';}).join('')+'</div></section>').join('')+'</div>'+
 (canCreate(progressData)?'<button id="creative-entry" class="primary">BUILD A PARK</button>':'<p>🔒 Build a Park unlocks after completing the campaign.</p>');
 $('closeHelp').textContent='CLOSE';$('dialog').hidden=false;
 for(const b of $('dialog-body').querySelectorAll('[data-picker]'))b.onclick=()=>{$('dialog').hidden=true;drawLevels(b.dataset.picker);};
 const entry=$('creative-entry');if(entry)entry.onclick=()=>{location.href='./creative.html';};menuButton($('dialog-body'),'COMMUNITY PARKS',showPassport);$('dialog-body').scrollTop=0;
}
$('levels').onclick=drawLevels;
$('dialog-body').addEventListener('click',e=>{const b=e.target.closest('[data-order]');if(!b||paused)return;const i=Number(b.dataset.order);if(!canSelectOrder(progressData,i)||game.phase==='run')return;titleSubmenu=false;if(titleActive)leaveTitleScreen();if(i===game.wave&&['plan','failed'].includes(game.phase)){$('dialog').hidden=true;showGuide(true);return;}if(game.phase==='run')return;clearHistory();closeTrace();clearFX();clearOrderFeedback();debugSession=false;if(!debugSession&&mult>4)mult=1;hintStep=0;game=isBonusWave(i)?freshBonus(bonusLevelIndex(i),bonusOrderIndex(i)):fresh(Math.floor(i/5));if(!isBonusWave(i)){game.wave=i;game.credits+=i%ORDERS_PER_LEVEL;}selected=null;inspect=-1;hoverTile=-1;testIndex=0;rebuildBoard();$('dialog').hidden=true;persist();refresh();msg('Order selected. Build a new layout.');showGuide(true);});

function updateOrderResults(){
 const w=orderFor(game),required=need(w),shown=deliveries.visible(game.results),states=arrivalMarkers(shown,w.count);
 const key=game.wave+':'+required+'/'+w.count+':'+states.map(r=>r.state+':'+r.id).join(',');if(key===orderResultsKey)return;orderResultsKey=key;
 const markers=states.map(({state,id},i)=>{const text='Arrival '+(i+1)+': '+(state==='pending'?'pending':('Cone '+(id+1)+' '+(state==='pass'?'accepted':'rejected'))),tag=state==='pending'?'span':'button';return '<'+tag+' class="order-marker '+state+'" '+(state==='pending'?'role="img"':'type="button" data-arrival="'+id+'"')+' aria-label="'+text+'" title="'+text+(state==='pending'?'':' · Tap to inspect')+'">'+(state==='pending'?'':'<svg viewBox="0 0 12 12" aria-hidden="true"><path d="'+(state==='pass'?'M2.5 6 5 8.5 9.5 3.5':'M3 3 9 9 M9 3 3 9')+'"/></svg>')+'</'+tag+'>';});
 const el=$('order-results');el.innerHTML='<span class="quota-label" title="Any '+required+' accepted cones pass the order">NEED '+required+'/'+w.count+'</span><span class="order-marker-group" aria-label="All '+w.count+' arrivals, in exit order">'+markers.join('')+'</span>';
 el.setAttribute('aria-label',shown.filter(r=>r.ok).length+' accepted, '+shown.filter(r=>!r.ok).length+' rejected, '+required+' of '+w.count+' required');
}
$('order-results').addEventListener('click',e=>{if(paused||testOriginal)return;const b=e.target.closest('[data-arrival]');if(!b)return;const r=game.results.find(r=>r.id===Number(b.dataset.arrival));if(r)trace(r);});
function updateStats(){const shown=deliveries.visible(game.results);for(const [id,value] of [['credits','$'+game.credits],['good',String(shown.filter(r=>r.ok).length)],['bad',String(shown.filter(r=>!r.ok).length)]]){const el=$(id);if(el.textContent!==value)el.textContent=value;}updateOrderResults();}

let featureBoard=null,featureRows=[],featureSelected=-1,featureHover=-1;
function featureHighlight(){featureHighlights.clear();const r=featureRows[featureHover>=0?featureHover:featureSelected];if(r&&!paused)for(const id of r.tiles)featureHighlights.add(id);}
function refreshParkFeatures(){
 const panel=$('park-features');if(featureBoard!==board){
  featureBoard=board;featureSelected=featureHover=-1;featureHighlights.clear();
  const pathTile=(route,s)=>{const p=pathAtBoard(s,board.routes[route||0]);return tileAtBoard(p.x,p.z,board)?.id;};
  featureRows=[
   ...board.fixtures.map(f=>{const id=tileAtBoard(f.x,f.z,board).id;return {name:'Fixed '+TYPES[f.type].name,icon:shape(f.type),beat:TYPES[f.type].beat,summary:PATTERNS[f.pattern||'area'].name+' · Fixed',detail:'Cannot be moved, sold or upgraded. Triggers on Beat '+TYPES[f.type].beat+'.',tiles:[id,...footprint(id,f.pattern||'area',board).map(t=>t.id)]};}),
   ...board.logs.map((l,i)=>({name:board.logs.length>1?'Log '+(i+1):'Fallen log',icon:'<span class="feature-symbol" aria-hidden="true">🪵</span>',summary:'On crossing · Removes top scoop',detail:'Removes one top layer once per cone. Empty cones are safe. Logs act before stands.',tiles:[l.tile]})),
   ...board.birds.map((b,i)=>({name:'Bird '+(i+1)+(board.routes.length>1?' · Path '+(b.route?'B':'A'):''),icon:'<span class="feature-symbol" aria-hidden="true">🕊</span>',beat:b.phase,launch:true,summary:'Repeats every '+(b.period||8)+' beats',detail:'Launches from OUT on Beat '+b.phase+' initially, repeating every '+(b.period||8)+' beats. Drops occur at marked tiles as the bird reaches them. Spoils the top scoop, but not empty cones. Birds act before stands.',tiles:b.drops.map(s=>pathTile(b.route,s)).filter(Number.isInteger)}))
  ];
  panel.hidden=!featureRows.length;
  $('feature-list').innerHTML=featureRows.map((r,i)=>'<button type="button" class="feature-row" data-feature="'+i+'" aria-pressed="false" title="'+r.detail+'">'+r.icon+'<span class="feature-copy"><span class="feature-name">'+r.name+'</span><span class="feature-summary">'+r.summary+'</span>'+(r.beat?'<span class="feature-beats"><span>'+(r.launch?'Launch':'Trigger')+'</span>'+[1,2,3,4].map(b=>'<i class="'+(b===r.beat?'feature-beat chosen':'feature-beat')+'" data-beat="'+b+'">'+b+'</i>').join('')+'</span>':'')+'</span></button>').join('');
  $('feature-priority').hidden=!board.logs.length&&!board.birds.length;
  $('feature-detail').hidden=true;framePending=true;
 }
}
function updateFeatureTiming(timing){for(const el of $('feature-list').querySelectorAll('.feature-beat.chosen'))el.style.setProperty('--feature-flash',String(timing.flashes[Number(el.dataset.beat)-1]||0));}
function bindParkFeatures(){
 const list=$('feature-list');
 const choose=e=>{const b=e.target.closest('[data-feature]');return b?Number(b.dataset.feature):-1;};
 list.addEventListener('pointerover',e=>{if(paused||e.pointerType==='touch')return;featureHover=choose(e);featureHighlight();});
 list.addEventListener('pointerleave',()=>{featureHover=-1;featureHighlight();});
 list.addEventListener('focusin',e=>{if(paused)return;featureHover=choose(e);featureHighlight();});
 list.addEventListener('focusout',()=>{featureHover=-1;featureHighlight();});
 list.addEventListener('click',e=>{if(paused)return;const i=choose(e);if(i<0)return;featureSelected=featureSelected===i?-1:i;featureHighlight();for(const b of list.querySelectorAll('[data-feature]'))b.setAttribute('aria-pressed',String(Number(b.dataset.feature)===featureSelected));const detail=$('feature-detail');detail.hidden=featureSelected<0;detail.textContent=featureSelected<0?'':featureRows[featureSelected].detail;framePending=true;});
 $('park-features').addEventListener('toggle',()=>{if(!$('park-features').open){featureHover=featureSelected=-1;featureHighlights.clear();$('feature-detail').hidden=true;for(const b of list.querySelectorAll('[data-feature]'))b.setAttribute('aria-pressed','false');}framePending=true;});
 if(matchMedia('(max-width: 600px), (max-height: 500px)').matches)$('park-features').open=false;
}
bindParkFeatures();

function refresh(){updateViewButton();if(pendingOrderFeedback&&game.phase!=='run')return;const w=orderFor(game);const planning=['plan','failed'].includes(game.phase)&&!testOriginal;const specs=specsFor(w);if(!testOriginal&&!specs.some(s=>s.i===testIndex))testIndex=0;
 const multi=specs.length>1||board.routes.length>1;const modifier=s=>[orderInputMarkup(s.stack,shape),orderEntryBeatMarkup(s.phase,s.route),board.routes.length>1?'<span class="order-path path-'+(s.route===0?'a':'b')+'">PATH '+PATH_IDENTITIES[s.route].letter+'</span>':''].filter(Boolean).join(' · ');
 refreshParkFeatures();$('recipe').classList.toggle('multi-recipe',multi);$('recipe').innerHTML=specs.map((s,i)=>'<section class="order-spec" style="--scoops:'+s.recipe.length+'"><div class="lane-recipe"><small class="recipe-goal-label">OUT</small>'+(multi?'<b>'+String(i+1)+'</b>':'')+stackText(s.recipe)+'</div><div class="order-modifiers">'+(multi?'<b>'+String(i+1)+'</b>':'')+modifier(s)+'</div>'+orderSpeedMarkup(s.pace)+'</section>').join('');
 const sequence=orderSequence(Array.from({length:w.count},(_,i)=>coneSpec(w,i,game.routeChoice))).map(v=>String(v.charCodeAt(0)-64));
 $('incoming').hidden=specs.length<2;
 $('incoming').innerHTML=specs.length<2?'':'<span class="queue-label">CONE ORDER</span><span class="queue-chips" aria-label="Spawn sequence '+sequence.join(', ')+'">'+sequence.map(v=>'<b>'+v+'</b>').join('')+'</span>';
 const masteryRunning=game.phase==='run',masteryCost=masteryRunning?Math.max(machineCost(game),game.peakCost??0):machineCost(game),masteryCarts=masteryRunning?Math.max(cartCount(game),game.peakCarts??0):cartCount(game);
 $('mastery').innerHTML=testOriginal?'TEST · NO COST':'<span class="mastery-label">MASTERY</span><span class="mastery-chip"><b>$</b> '+masteryCost+'/'+w.par+'</span><span class="mastery-chip"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 7h10v6H3zm-1 0 2-4h8l2 4M6 3v4m4-4v4M4 13v1m8-1v1"/></svg> '+masteryCarts+'/'+w.cartPar+'</span>'; $('mastery').setAttribute('aria-label',(masteryRunning?'Peak during production: ':'')+'Stand value $'+masteryCost+' of $'+w.par+' target. '+masteryCarts+' of '+w.cartPar+' stand target.');$('mastery').title='Optional mastery: all cones correct, peak player stand value at most $'+w.par+' and peak player stand count at most '+w.cartPar+', no changes during production. Fixed stands do not count.'+(referenceBenchmark(game)?' Gold star: all cones correct; beat the reference ($'+referenceBenchmark(game)[0]+', '+referenceBenchmark(game)[1]+' stands) without exceeding either. Live edits allowed.':'');
 $('test').hidden=!debugTools&&!testOriginal;$('test').disabled=paused||!placed||(!planning&&!testOriginal);$('test').textContent=testOriginal?(testManual?'RUN TEST':'MANUAL'):'TEST CONE';$('test-step').hidden=!testOriginal;$('test-step').disabled=paused;$('test-skip').hidden=!testOriginal;$('test-skip').disabled=paused;$('test-variant').hidden=!debugTools||!!testOriginal||specs.length<2;$('test-variant').disabled=!planning;$('test-variant').textContent='INPUT '+(specs.findIndex(s=>s.i===testIndex)+1); $('layout-undo').hidden=!planning;$('layout-redo').hidden=!planning;$('clear-layout').hidden=!planning;$('levels').hidden=!practiceSession&&(!!testOriginal||game.phase==='run');$('layout-undo').disabled=!planning||!undoLayouts.length;$('layout-redo').disabled=!planning||!redoLayouts.length;$('clear-layout').disabled=!planning;$('levels').disabled=paused||!!testOriginal||!practiceSession&&game.phase==='run';refreshPathPanel(w,planning);
 $('level').textContent=game.customLevel?game.customLevel.name:'LEVEL '+String(levelIndex(game)+1).padStart(2,'0');$('park-title').hidden=!!game.customLevel&&!w.title;$('park-title').textContent=game.customLevel?(w.title||''):LEVEL_DEFS[levelIndex(game)].name+(isBonus(game)?' · '+w.title:'');$('levels').textContent=game.customLevel?'PARK':'LEVELS';$('wave').textContent=(isBonus(game)?'BONUS ':'ORDER ')+String(orderIndex(game)+1).padStart(2,'0');const d=currentDifficulty();$('order-difficulty').innerHTML=difficultyMarkup(d);$('order-difficulty').hidden=!!practiceSession;$('practice-objective').hidden=!practiceSession;$('practice-objective').textContent=practiceSession?.lesson.prompt||'';$('mastery').hidden=!!practiceSession;if(practiceSession){$('level').textContent='SUNDAE SCHOOL';$('wave').textContent='PRACTICE';$('park-title').hidden=false;$('park-title').textContent=practiceSession.lesson.title;$('levels').textContent='EXIT PRACTICE';}$('order-info').hidden=!!practiceSession||!!testOriginal||(!game.customLevel&&!isBonus(game)&&!orderSolutionCounts(game));$('order-info').disabled=paused||!!practiceSession||!!testOriginal;updateStats();palette();inspection();
 const replay=$('replay-order');replay.hidden=!!testOriginal||!['complete','won'].includes(game.phase);replay.disabled=paused||!arReady();const b=$('start');b.hidden=game.phase==='run'&&!testOriginal;b.textContent=testOriginal?'TESTING':({plan:'START ORDER',run:game.spawned===0?'PREPARING…':'IN PRODUCTION',failed:'RETRY ORDER',complete:!game.customLevel&&orderIndex(game)===ORDERS_PER_LEVEL-1?'NEXT LEVEL':'NEXT ORDER',won:game.customLevel?'PARK RESULTS':!isBonus(game)&&bonusUnlocked(progressData)?'BONUS ORDERS':'LEVELS'})[game.phase];if(practiceSession&&game.phase==='won')b.textContent='RETURN TO PARK';else if(creatorOrder!==null&&['complete','won'].includes(game.phase))b.textContent='RETURN TO EDITOR';b.disabled=paused||!!testOriginal||game.phase==='run'||!arReady();$('pause').hidden=game.phase!=='run';$('stop').hidden=game.phase!=='run';$('pause').disabled=game.phase!=='run';$('stop').disabled=paused||game.phase!=='run';for(const id of ['speed','fit','ar','audio','metronome','music','reset','help','welcome','hint','undo'])$(id).disabled=paused||(!!testOriginal&&['reset','help','welcome','hint','ar'].includes(id));$('hint').disabled=paused||!!testOriginal||!['plan','run','failed'].includes(game.phase);$('pause').textContent=paused?'▶':'Ⅱ';$('pause').setAttribute('aria-label',paused?'Resume':'Pause');$('speed-value').textContent=mult+'×';$('speed').setAttribute('aria-label','Game speed '+mult+'×. Change speed');$('auto').hidden=game.phase!=='run'||!!testOriginal;$('auto').disabled=paused;$('auto').setAttribute('aria-pressed',String(autoFinish));document.body.dataset.phase=game.phase;document.body.classList.toggle('custom-park',!!game.customLevel);document.body.classList.toggle('practice-park',!!practiceSession);$('reset').title=practiceSession?'Restart practice park':game.customLevel?'Restart this park':'Restart campaign';$('reset').setAttribute('aria-label',$('reset').title);document.body.classList.toggle('test-active',!!testOriginal);$('planning-tools-placeholder')?.remove();
 renderAttemptReport();if(['failed','complete','won'].includes(game.phase)){$('results-content').innerHTML='<strong>'+ (game.phase==='won'?(practiceSession?'✓ Practice complete!':isBonus(game)?'✓ Bonus order passed!':game.customLevel?'✓ All orders complete!':'✓ Campaign complete!'):game.phase==='complete'?'✓ Order passed.':'× Order failed. NEED can no longer be met. Select a rejected cone to see why.')+'</strong> '+game.correct+'/'+w.count+' correct.'+((game.phase==='complete'||game.phase==='won')&&!practiceSession&&!(game.customLevel&&game.customLevel.orders[game.wave+1]?.money!==undefined)?' +$'+1:'')+(game.phase!=='failed'&&!practiceSession?'<span class="earned"> · '+[['perfect','✓ Perfect'],['efficient','$ Budget'],['compact','▪ Compact'],['steady','◇ Steady']].map(([k,v])=>'<span class="mastery-badge '+(mastery(game)[k]?'earned-badge':'missed-badge')+'">'+v+'</span>').join('')+(goldMastery(game)?'<span class="mastery-badge gold-star" title="Beat the reference layout">★ Gold</span>':'')+'</span>':'')+(game.results.some(x=>!x.ok)?'<div class="diagnosis-summary">'+Object.entries(orderDiagnosis(game.results)).map(([k,n])=>DIAGNOSIS_LABELS[k]+' · '+n).join(' / ')+'</div>':'')+'<div class="resultlist">'+game.results.map(x=>'<button class="'+(x.ok?'pass':'fail')+'" data-result="'+x.id+'" title="Cone '+(x.id+1)+' · '+(x.ok?'accepted':rejectionReason(x))+'">'+(x.stack.length?x.stack.map(shape).join(''):'EMPTY')+'</button>').join('')+'</div>';}
}
$('results').addEventListener('click',e=>{if(paused)return;let b=e.target.closest('[data-result]');if(!b)return;let x=game.results.find(x=>x.id===Number(b.dataset.result));if(x)trace(x);});
function modifierMarkup(keys,w=null){return keys.map(k=>'<section class="guide-lesson"><h3>'+MODIFIER_LESSONS[k][0]+'</h3><p>'+MODIFIER_LESSONS[k][1]+'</p>'+modifierVisual(k,stackText,w)+'</section>').join('');}

function guidedAllowsTile(id){if(titleActive)return false;const st=tutorialStep(guided);return !guided||['tile','hold'].includes(st?.action)&&tileAt(st.target.x,st.target.z)?.id===id;}
function guidedFrozen(){return tutorialStep(guided)?.action==='observe'&&guided.observed&&game.phase==='run';}
function hideGuided(){const el=$('guided-overlay');el.hidden=true;lastGuidedStep=null;}
function completeGuided(){if(!guided||game.phase!=='won')return;if(!tutorialProgress.done.includes(guided.id))tutorialProgress.done.push(guided.id);saveTutorial(storage,tutorialProgress);exitPractice();}
function skipGuided(){if(!guided)return;if(guided.mandatory){tutorialProgress.skipped=true;saveTutorial(storage,tutorialProgress);}exitPractice();}
function guidedRect(target){
 if(target.coverage){const t=tileAt(...target.coverage),m=game.machines[t?.id];if(!t||!m)return null;const rects=[t,...machineCover(t.id,m,board)].map(q=>guidedRect({x:q.x,z:q.z})).filter(Boolean);if(!rects.length)return null;const x=Math.min(...rects.map(r=>r.x)),y=Math.min(...rects.map(r=>r.y)),right=Math.max(...rects.map(r=>r.x+r.w)),bottom=Math.max(...rects.map(r=>r.y+r.h));return {x,y,w:right-x,h:bottom-y};}
 if(target.selector){const el=document.querySelector(target.selector);if(!el||el.closest('[hidden]'))return null;const r=el.getBoundingClientRect();return r.width&&r.height?{x:r.left-5,y:r.top-5,w:r.width+10,h:r.height+10}:null;}
 const t=target.eventTile?TILES[guided.eventTile]:tileAt(target.x,target.z);if(!t)return null;
 const bounds=canvas.getBoundingClientRect();if(!renderer){const p=fallbackLayout(),k=p.k;return {x:bounds.left+p.x+(t.x-.55)*k,y:bounds.top+p.y+(t.z-.55)*k,w:k*1.1,h:k*1.1};}
 root.updateMatrixWorld(true);camera.updateMatrixWorld(true);const points=[];
 for(const x of [-.52,.52])for(const z of [-.52,.52])for(const y of [0,game.machines[t.id]?1.85:target.eventTile ? .9 : .15]){const v=new T.Vector3(t.x+x,y,t.z+z);root.localToWorld(v);v.project(camera);points.push({x:bounds.left+(v.x+1)*bounds.width/2,y:bounds.top+(1-v.y)*bounds.height/2});}
 const xs=points.map(p=>p.x),ys=points.map(p=>p.y);return {x:Math.min(...xs)-5,y:Math.min(...ys)-5,w:Math.max(...xs)-Math.min(...xs)+10,h:Math.max(...ys)-Math.min(...ys)+10};
}
let lastGuidedStep=null;
function showGuidedRecovery(st){$('guided-overlay').hidden=false;$('guided-mask').setAttribute('d','');$('guided-spot').hidden=true;$('guided-card').style.left='8px';$('guided-card').style.top='8px';$('guided-step').textContent='SUNDAE SCHOOL';$('guided-title').textContent=st.title;$('guided-body').textContent=st.body+' Re-centering the park…';$('guided-next').hidden=true;lastGuidedStep=null;}
function updateGuided(){
 if(!guided||!$('dialog').hidden){hideGuided();return;}
 let st=tutorialStep(guided);if(!st){hideGuided();return;}
 if(st.action==='route'&&game.routeChoice===1){advanceTutorial(guided,'route');st=tutorialStep(guided);}
 if(st.action==='palette'&&selected==='mango'){advanceTutorial(guided,'palette');st=tutorialStep(guided);}
 if(st.action==='hold'&&upgradeChoice?.uid){advanceTutorial(guided,'hold');st=tutorialStep(guided);}if(st.action==='pattern'&&game.machines[tileAt(-3,2)?.id]?.pattern==='north'){advanceTutorial(guided,'pattern');st=tutorialStep(guided);}
 if(st.action==='tile'){const t=tileAt(st.target.x,st.target.z),m=game.machines[t?.id],e=st.expect;if(t&&(e.inspect?inspect===t.id:m?.type===e.type&&(!e.empty||!game.machines[tileAt(...e.empty)?.id]))){advanceTutorial(guided,'tile');st=tutorialStep(guided);}}
 if(st.action==='start'&&['run','won'].includes(game.phase)){advanceTutorial(guided,'start');st=tutorialStep(guided);}if(st.action==='observe'&&game.phase==='won'){advanceTutorial(guided,'observe');st=tutorialStep(guided);}
 if(game.phase==='failed'&&!pendingOrderFeedback&&!deliveries.items.length){const mandatory=guided.mandatory;switchPracticeBoard(createPracticeGame(guided.id));guided=makeTutorial(guided.id);guided.mandatory=mandatory;lastGuidedStep=null;st=tutorialStep(guided);}
 if(!st||game.phase==='run'&&!(st.action==='observe'&&guided.observed)||st.action==='finish'&&(game.phase!=='won'||pendingOrderFeedback||deliveries.items.length)){hideGuided();return;}
 const el=$('guided-overlay'),r=guidedRect(st.target);if(!r){if(st.action==='observe'){advanceTutorial(guided,'observe');hideGuided();return;}fitPending=true;showGuidedRecovery(st);return;}
 el.hidden=false;const w=innerWidth,h=innerHeight,x=Math.max(0,r.x),y=Math.max(0,r.y),right=Math.min(w,r.x+r.w),bottom=Math.min(h,r.y+r.h);if(right<=x||bottom<=y){if(st.action==='observe')advanceTutorial(guided,'observe');else{fitPending=true;showGuidedRecovery(st);return;}hideGuided();return;}
 $('guided-mask').setAttribute('d','M0 0H'+w+'V'+h+'H0Z M'+x+' '+y+'H'+right+'V'+bottom+'H'+x+'Z');
 const spot=$('guided-spot');spot.hidden=false;Object.assign(spot.style,{left:x+'px',top:y+'px',width:(right-x)+'px',height:(bottom-y)+'px'});spot.classList.toggle('action',!['continue','observe'].includes(st.action));
 const card=$('guided-card');if(lastGuidedStep!==st){lastGuidedStep=st;$('guided-step').textContent='SUNDAE SCHOOL · '+(guided.index+1)+' / '+GUIDED_LESSONS[guided.id].length;$('guided-title').textContent=st.title;$('guided-body').textContent=st.body;$('guided-next').hidden=!['continue','observe'].includes(st.action);$('guided-next').textContent=st.action==='observe'?'KEEP WATCHING':'CONTINUE';if(['continue','observe'].includes(st.action))$('guided-next').focus({preventScroll:true});else if(['tile','hold'].includes(st.action)){keyTile=tileAt(st.target.x,st.target.z)?.id??-1;canvas.focus({preventScroll:true});}else document.querySelector(st.target.selector)?.focus({preventScroll:true});}
 const cw=card.offsetWidth,ch=card.offsetHeight;const left=Math.max(8,Math.min(w-cw-8,(x+right-cw)/2));const below=bottom+14,above=y-ch-14;let top=below+ch<=h-8?below:above>=8?above:Math.max(8,Math.min(h-ch-8,(h-ch)/2));Object.assign(card.style,{left:left+'px',top:top+'px'});
}
function guidedInput(e){if(titleActive){const modalOpen=!$('dialog').hidden;if(!(modalOpen?e.target.closest?.('#dialog'):e.target.closest?.('#title-screen'))&&e.key!=='Tab'&&!(modalOpen&&e.key==='Escape')){e.preventDefault();e.stopImmediatePropagation();}return;}if(!guided||!$('dialog').hidden)return;const st=tutorialStep(guided);if(!st)return;const target=e.target;if(target.closest?.('#guided-card'))return;if(e.type==='keydown'&&e.key==='Tab')return;if(e.type==='pointerup'&&target===canvas)return;if(['tile','hold'].includes(st.action)&&target===canvas){if(e.type==='keydown'&&!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','Tab',...(st.action==='hold'?['u','U']:[])].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();}return;}if(['palette','start','finish','pattern','route'].includes(st.action)&&target.closest?.(st.target.selector))return;e.preventDefault();e.stopImmediatePropagation();}
for(const type of ['pointerdown','pointerup','click','keydown'])window.addEventListener(type,guidedInput,true);
$('guided-next').onclick=()=>{const st=tutorialStep(guided);if(st&&['continue','observe'].includes(st.action)){advanceTutorial(guided,st.action);updateGuided();}};
$('guided-skip').onclick=()=>{if(confirm(guided?.mandatory?'Skip guided lessons and return to the campaign?':'Leave this guided practice?'))skipGuided();};


let titlePresentation=null,titlePresentationEpoch=0;
function stopTitlePresentation(){titlePresentationEpoch++;titlePresentation?.();titlePresentation=null;}
function startTitlePresentation(){stopTitlePresentation();const epoch=titlePresentationEpoch;import('./title-presentation.mjs?v=visual10c').then(mod=>{if(titleActive&&epoch===titlePresentationEpoch)titlePresentation=mod.mountTitlePresentation($('title-park'));}).catch(error=>{console.warn('Title presentation unavailable',error);});}
function showTitleScreen(){
 if(game.customLevel||practiceSession||session||game.phase==='run')return;
 titleActive=true;document.body.classList.add('title-active');canvas.inert=true;controls.enabled=false;
 const done=Object.keys(progressData.records||{}).filter(k=>Number(k)<50).length,hasProgress=done>0||!!progressData.checkpoint||tutorialProgress.done.length>0;
 $('title-play').textContent=hasProgress?'CONTINUE':'PLAY';
 $('title-progress').textContent=hasProgress?(isBonus(game)?'Bonus Order '+(orderIndex(game)+1):'Level '+(levelIndex(game)+1)+' · Order '+(orderIndex(game)+1)):'Build stands. Catch the beat.';$('title-meter').value=done;$('title-count').textContent=done+' / 50 campaign orders complete';
 $('title-creator').disabled=!canCreate(progressData);$('title-creator-note').textContent=canCreate(progressData)?'Create and share your own park':'Complete the campaign to unlock';$('title-creator').title=canCreate(progressData)?'Create and share a park':'Complete the campaign to unlock';
 $('title-screen').hidden=false;startTitlePresentation();
}
let titleSubmenu=false;
function leaveTitleScreen(){titleSubmenu=false;$('title-screen').inert=false;stopTitlePresentation();titleActive=false;document.body.classList.remove('title-active');$('title-screen').hidden=true;canvas.inert=false;controls.enabled=!!renderer&&!session;fitPending=true;}
$('title-play').onclick=()=>{leaveTitleScreen();if(['plan','failed'].includes(game.phase)){if(pendingLesson(tutorialProgress,game.wave,progressData.records)){showGuide(true);}else if(!controlSeen.standard&&!tutorialProgress.done.length&&!tutorialProgress.skipped)showControls(renderer?'standard':'flat',()=>showGuide(true),true);else showGuide(true);}else refresh();};
$('title-practice').onclick=()=>{titleSubmenu=true;renderPractice();};
$('title-orders').onclick=()=>{titleSubmenu=true;drawLevels('campaign');};
$('title-creator').onclick=()=>{if(canCreate(progressData))location.href='./creative.html';};
$('title-community').onclick=()=>{titleSubmenu=true;showPassport();};

function showModifierIntro(){showGuide(true,false,false);}
function guideSteps(steps){return '<ul class="guide-steps">'+steps.map(step=>'<li>'+step+'</li>').join('')+'</ul>';}
$('welcome').onclick=()=>{if(!paused&&!testOriginal&&$('dialog').hidden){logPlaytest('welcome');showGuide(true,true);}};
function showGuide(intro=false,replay=false,includeLevel=true){if(intro&&!replay&&!practiceSession&&!game.customLevel&&!isBonus(game)&&!debugSession&&!session&&['plan','failed'].includes(game.phase)){const id=pendingLesson(tutorialProgress,game.wave,progressData.records);if(id&&canEnterPractice()){enterPractice(id,true);return;}}if(practiceSession){showPracticeBrief(!intro);return;}
 if(paused||debugOpen||testOriginal)return;if(!intro){logPlaytest('guide');hold=null;lastTap=null;guideFirst=null;guideAfter=null;guideMode='rules';renderRules(false);return;}guideMode=null;guideAfter=null;guideFirst=null;renderOrderBrief(replay,includeLevel);
}
function rhythmGuide(){return '<div class="rhythm-guide" aria-label="Four repeating tile colors, one per beat"><strong>Watch the four beats</strong><div class="rhythm-tiles">'+Array.from({length:8},(_,i)=>'<span style="--sand:'+pathBeatColorHex(i)+'">'+(i%4+1)+'</span>').join('')+'</div><p>Each color repeats every four tiles. Flashes show the 1×, Beat 1 reference, not a prediction. All cones land on a beat; speed and entry beat change which tiles they reach.</p></div>';}
function cueGuide(){
 const items=[['add:mango','Scoop added (flavor color)',0],['capped','Cherry blocked a scoop',1],['clash','Two stands cancelled',0],['empty','Empty cone · nothing to process',1],['removed','Top scoop removed',4],['log','Log knocked off a scoop',board.logs.length?0:99],['ruined','Bird spoiled a scoop',board.birds.length?0:99]].filter(([key,,level])=>key==='log'?board.logs.length:key==='ruined'?board.birds.length:game.customLevel?(['capped','empty'].includes(key)?unlocked(game,'cherry')||unlocked(game,'reclaim')||board.fixtures.some(f=>f.type==='cherry'||f.type==='reclaim'):key==='removed'?unlocked(game,'reclaim')||board.fixtures.some(f=>f.type==='reclaim'):true):(isBonus(game)?9:levelIndex(game))>=level);
 return items.length?'<h3>What happened?</h3><div class="cue-guide">'+items.map(([k,label])=>'<div><img alt="" src="'+cueCanvas(k).toDataURL()+'"><span>'+label+'</span></div>').join('')+'</div>':'';
}
// One route through the briefing for sequential progression, order picker, resume and welcome replay.
function renderOrderBrief(replay=false,includeLevel=true){
 const body=$('dialog-body'),w=orderFor(game),special=!!game.customLevel||isBonus(game),index=levelIndex(game),lesson=LEVEL_LESSONS[index];
 const brief=special?null:campaignBriefing(game.wave,modifierSeen,{replay,includeLevel});
 const keys=modifiersFor(w),detail=brief?brief.detailed:keys,reminders=brief?brief.reminders:[];
 previewConfirmed=-1;hold=lastTap=null;cancelUpgrade();body.classList.remove('custom-park-menu');
 $('dialog-kicker').textContent=(game.customLevel?'CUSTOM PARK':isBonus(game)?'BONUS · '+LEVEL_DEFS[index].name:'LEVEL '+String(index+1).padStart(2,'0')+' · '+LEVEL_DEFS[index].name)+' · ORDER '+String(orderIndex(game)+1).padStart(2,'0');
 $('dialog-title').textContent=brief?.order===0?lesson.title:brief?.first.length===1?MODIFIER_LESSONS[brief.first[0]][0]:'Ready to scoop?';
 const focus=brief?.focus||(isBonus(game)?w.idea:'Each park has its own stands, money and rules. Compare IN and OUT before building.');
 body.innerHTML='<p class="brief-focus">'+focus+'</p>'+orderLesson(w,stackText,game.routeChoice)+modifierMarkup(detail,w);
 // Familiar rules are short reminders, while a first use always has its full visual.
 if(reminders.length)body.insertAdjacentHTML('beforeend','<section class="guide-lesson"><h3>Remember</h3>'+guideSteps(reminders.map(k=>MODIFIER_LESSONS[k][1]))+'</section>');
 if(brief?.levelLesson){
  body.insertAdjacentHTML('beforeend',guideSteps(lesson.steps)+(index===0?'<div data-timing-demo>'+timingLesson()+'</div>'+patternLesson(patternDiagram,false):index===9?'':mechanicLesson(index,stackText,patternDiagram)));
 }
 if(brief?.first.includes('slow')||brief?.first.includes('fast')||brief?.practice)body.insertAdjacentHTML('beforeend',practiceLink(brief.practice));
 if(special){
  if(game.customLevel&&game.wave>0&&resetsCustomLayout(game.customLevel,game.wave))body.insertAdjacentHTML('beforeend','<p class="brief-focus">Fresh layout for this order: player stands reset, fixed stands remain. Starting budget: $'+customOrderBudget(game.customLevel,game.wave)+'.</p>');
  if(game.customLevel)body.insertAdjacentHTML('beforeend','<div data-timing-demo>'+timingLesson()+'</div>'+(upgradesEnabled(game)?'':patternLesson(patternDiagram,false)));
  for(const i of parkMechanicLessons(w,board,{cherry:unlocked(game,'cherry'),unscoop:unlocked(game,'reclaim'),upgrades:upgradesEnabled(game)}))body.insertAdjacentHTML('beforeend',mechanicLesson(i,stackText,patternDiagram));
 }
 pendingModifiers=keys;$('closeHelp').textContent=replay?'CLOSE':"LET'S PLAY";$('dialog').hidden=false;body.scrollTop=0;
}
function renderRules(){if(practiceSession){showPracticeBrief(true);return;}$('dialog-body').classList.remove('custom-park-menu');
 previewConfirmed=-1;hold=null;lastTap=null; cancelUpgrade();const index=levelIndex(game),w=orderFor(game),quota='Get '+need(w)+' of '+w.count+' cones right.';
 $('dialog-kicker').textContent='HELP';
 $('dialog-title').textContent='How to play';
 $('dialog-body').innerHTML=(game.customLevel?'<p>Complete all orders in this custom park.</p>':isBonus(game)?'<p>Get all six cones right using any stand or pattern. Bonus orders have separate budgets.</p>':'<p>Finish five orders to reach the next level.</p>')+(game.customLevel?parkMechanicLessons(w,board,{cherry:unlocked(game,'cherry'),unscoop:unlocked(game,'reclaim'),upgrades:upgradesEnabled(game),reference:true}).filter(i=>i!==6).map(i=>mechanicLesson(i,stackText,patternDiagram)).join(''):LEVEL_LESSONS.slice(0,isBonus(game)?10:index+1).map((l,i)=>'<section class="guide-lesson"><small>LEVEL '+String(i+1).padStart(2,'0')+' · '+LEVEL_DEFS[i].name+'</small><h3>'+l.title+'</h3>'+guideSteps(l.steps)+mechanicLesson(i,stackText,patternDiagram)+'</section>').join(''))+'<h3>Order of operations</h3>'+ORDER_OF_OPERATIONS.map(([t,desc],i)=>'<section class="operation-step"><b>'+(i+1)+'</b><div><strong>'+t+'</strong><p>'+desc+'</p></div></section>').join('')+'<p>Need a hand? Use the question mark for the guide, chat bubble for the order introduction, and lightbulb for a hint.</p><h3>Remember</h3>'+guideSteps([
 quota,
 'AUTO speeds up travel to 4× when no remaining stand or hazard can affect a cone. Turn it off to keep your chosen playback speed.',
 'Mastery is optional. Perfect: all cones correct. Budget: peak player stand value $'+w.par+' or less. Compact: peak player stand count '+w.cartPar+' or fewer. Steady: no placement, movement, swap, sale or upgrade during production. Fixed stands count toward neither limit.',
 'Pass an order to earn $1. Selling or clearing player stands refunds their full cost; a move or swap is free.',
 ...(referenceBenchmark(game)?['Gold: every cone correct and improve the reference layout’s spending or stand count without exceeding either. Live edits are allowed.']:[]),
 'Transparent cones before IN show the upcoming cones and their incoming scoops. They hop on the same beat as moving cones, but stands cannot serve them until they enter. Gray pavers after OUT are delivery spaces.',
 'Start Order waits for current construction to finish and the first cone’s entry beat. If too many cones are rejected to meet NEED, the order stops early. Retry with the same layout and money.',
 'During an order, new or moved stands trigger starting in the next four-beat segment.',
 'If two or more stands target the same cone on the same beat, none works, even if one would do nothing.',
 'The segment bar shows four beats; the timing groups flash when their stands trigger. Cones are lowest in their hop on the beat; a stand still needs its own trigger beat and reach.',
 'Ticket stopwatch: ½×, 1× or 2× is movement in tiles per beat. Playback stopwatch beside the camera: 1×, 2× or 4× changes the game clock only.',
 'Select a result to inspect the cone’s history. Close the attempt report with × and reopen it with the report icon. Undo and redo layout changes while planning.',
 'STOP ends the current attempt. You keep your stands and money. Start Order or Retry Order begins a new attempt.',
 ...(game.customLevel?['Some custom orders reset the player layout or set a new budget, overriding money carried forward. Check the order introduction.']:['Each new level has a new board and starting money.']),
 'Sound effects, Metronome and Music have separate mute buttons. Beat ticks get louder when music is muted.'
 ])+'<h3>Other controls</h3>'+guideSteps([
 'Keyboard: arrows to move, Enter to act, Delete to sell, Escape to clear.',
 'AR: scan a surface or aim at the printed target, then tap the green marker. Reset Camera lets you place the park again.',
 'Help appears at the top of the screen. Hover or keyboard-focus controls; rest the mouse over a tile for one second, or aim the AR reticle for two seconds. Move away or interact to dismiss.'
 ]);
 const basics=orderLesson(w,stackText,game.routeChoice)+'<div data-timing-demo>'+timingLesson()+'</div>'+patternLesson(patternDiagram,upgradesEnabled(game));
 $('dialog-body').insertAdjacentHTML('beforeend','<h3>Cone modifiers</h3>'+modifierMarkup(game.customLevel?modifiersFor(w):isBonus(game)?[...new Set(WAVES.flatMap(modifiersFor))]:lessonsThrough(game.wave),game.customLevel?w:null));
 $('dialog-body').insertAdjacentHTML('afterbegin',guideTabs('rules')+basics+rhythmGuide()+cueGuide());
 $('closeHelp').textContent='CLOSE';$('dialog').hidden=false;$('dialog-body').scrollTop=0;
}
const controlIcons={
 orbit:'<path d="M5 8a8 8 0 1 1 0 8m0-8V3M5 8h5"/>',
 scan:'<path d="M4 7V4h4m8 0h4v4m0 8v4h-4m-8 0H4v-4"/><ellipse cx="12" cy="12" rx="5" ry="3"/>',
 place:'<path d="M4 14 12 10l8 4-8 4-8-4Zm0 0v4l8 4 8-4v-4M12 3v7m-3-4 3-3 3 3"/>',
 move:'<path d="M4 12h16M4 12l4-4m-4 4 4 4m12-4-4-4m4 4-4 4"/>',
 hold:'<circle cx="12" cy="12" r="9" stroke-dasharray="4 2"/><circle cx="12" cy="12" r="4" fill="currentColor"/>',
 double:'<path d="M8 5v4m-2-2h4m7-2v4m-2-2h4M5 14l3 5h8l3-5M8 19v2m8-2v2"/><circle cx="8" cy="12" r="1.5"/><circle cx="17" cy="12" r="1.5"/>',
 play:'<path d="m8 5 12 7-12 7Z" fill="currentColor"/>'
};
function practiceChoices(){return availablePractice(levelIndex(game),orderIndex(game),!!game.customLevel||isBonus(game));}
function canEnterPractice(){return !practiceSession&&practiceAllowed(game,{paused,debug:debugOpen,test:!!testOriginal,pending:!!pendingOrderFeedback||deliveries.items.length>0,creator:!!customTestID});}
function practiceLink(id){if(practiceSession||customTestID||!id)return '';const latest=practiceChoices().find(x=>x.id===id);return latest?'<button class="practice-launch" data-practice-open="'+latest.id+'" '+(!canEnterPractice()?'disabled':'')+'>PLAY A PRACTICE PARK · '+latest.title+'</button><p class="control-intro">Try the mechanic in a short, real park. Your current layout and progress stay safe.</p>':'';}
function renderPractice(){if(practiceSession){showPracticeBrief(true);return;}guideMode='practice';guideFirst=null;guideAfter=null;const body=menuBase('SUNDAE SCHOOL','Practice parks');const choices=practiceChoices(),allowed=canEnterPractice();body.innerHTML=guideTabs('practice')+'<p class="control-intro">Learn by playing! Each park is a short order using the real stands, cones, paths, and controls. Return to your own park any time.</p>';
 if(!allowed)body.append(menuNode('p','Finish or stop the current order before starting practice. Practice is unavailable during creator tests.','control-intro'));
 const list=menuNode('div','','practice-list');for(const e of choices){const button=menuNode('button','','practice-card'),desc=menuNode('span','','practice-card-copy');button.dataset.practiceOpen=e.id;button.disabled=!allowed;desc.append(menuNode('strong',e.title),menuNode('small',e.prompt));button.append(parkThumbnail(practicePark(e.id)),desc);list.append(button);}body.append(list);menuButton(body,'RESET GUIDED LESSONS',()=>{if(confirm('Reset guided lesson progress? Campaign progress is unchanged.')){tutorialProgress={done:[],skipped:false};saveTutorial(storage,tutorialProgress);renderPractice();}});
 $('closeHelp').textContent=titleActive?'CLOSE':'BACK TO PARK';$('dialog').hidden=false;body.scrollTop=0;
}
function showPracticeBrief(tabs=false){if(!practiceSession||paused)return;const e=practiceSession.lesson;guideMode='practice';guideFirst=null;guideAfter=null;const body=menuBase('SUNDAE SCHOOL · PRACTICE',e.title);if(tabs)body.insertAdjacentHTML('beforeend',guideTabs('practice'));body.append(menuNode('p',e.prompt,'practice-brief-goal'));body.insertAdjacentHTML('beforeend',orderLesson(orderFor(game),stackText,game.routeChoice));body.append(menuNode('p',e.tip),menuNode('p','Use the regular game controls. There is no penalty for a missed order; adjust the layout and try again.','control-intro'));menuButton(body,'RETURN TO MY PARK',exitPractice);$('closeHelp').textContent=game.phase==='won'?'REVIEW PARK':'LET’S PLAY';$('dialog').hidden=false;body.scrollTop=0;}
function switchPracticeBoard(g){cancelUpgrade();clearOrderFeedback();clearFX();clearHistory();closeTrace();selected=null;selectedPattern='area';inspect=keyTile=hoverTile=-1;hold=lastTap=null;previewConfirmed=-1;hintStep=testIndex=0;acc=0;lastPhase='';birdWarnings.clear();liveBirds=[];game=g;rebuildBoard();refresh();}
function enterPractice(id,mandatory=false){if(!canEnterPractice())return;const fromTitle=titleActive&&titleSubmenu;const lesson=practiceChoices().find(e=>e.id===id);if(!lesson)return;const training=createPracticeGame(id);titleSubmenu=false;if(titleActive)leaveTitleScreen();logPlaytest('practice');persist();guideAfter=null;closeDialog();practiceSession={lesson,game,fromTitle,reportCollapsed,selected,selectedPattern,inspect,keyTile,hoverTile,undoLayouts,redoLayouts,traceResult,traceHighlights:[...traceHighlights],hintStep,testIndex,debugTools,mult,autoFinish};debugTools=false;mult=1;autoFinish=false;switchPracticeBoard(training);msg('Practice park · '+lesson.prompt);if(!session&&GUIDED_LESSONS[id]){guided=makeTutorial(id);guided.mandatory=mandatory;updateGuided();}else{showPracticeBrief();$('dialog-title').focus({preventScroll:true});}}
function exitPractice(){if(!practiceSession||paused)return;const saved=practiceSession,mandatory=guided?.mandatory;guided=null;hideGuided();guideAfter=null;closeDialog();practiceSession=null;switchPracticeBoard(saved.game);reportCollapsed=saved.reportCollapsed;({selected,selectedPattern,inspect,keyTile,hoverTile,undoLayouts,redoLayouts,hintStep,testIndex,debugTools,mult,autoFinish}=saved);if(saved.traceResult){trace(saved.traceResult);for(const id of saved.traceHighlights)traceHighlights.add(id);}refresh();msg('Back to your park. Your layout, money and progress are unchanged.');if(!session)canvas.focus({preventScroll:true});if(saved.fromTitle)showTitleScreen();else if(mandatory)showGuide(true);}
function resetPractice(){if(!practiceSession||paused)return;const mandatory=guided?.mandatory;switchPracticeBoard(createPracticeGame(practiceSession.lesson.id));msg('Practice restarted. Your original park is unchanged.');if(guided){guided=makeTutorial(practiceSession.lesson.id);guided.mandatory=mandatory;updateGuided();}else showPracticeBrief();}
function renderPlaytest(){guideMode='playtest';guideAfter=null;guideFirst=null;const body=menuBase('OPTIONAL · LOCAL ONLY','Playtest report'),report=playtestLog.snapshot();body.innerHTML=guideTabs('playtest')+'<p>Help find confusing orders by recording anonymous counts and time spent in this browser. Off by default. Nothing is sent automatically. No layouts, personal details, or timestamps are recorded.</p><p><strong>'+(report.enabled?'Recording enabled':'Recording off')+'</strong> · '+report.orders.length+' orders recorded</p>';
 menuButton(body,report.enabled?'STOP RECORDING':'ENABLE RECORDING',()=>{const ok=playtestLog.setEnabled(!playtestLog.enabled);logVisit=null;renderPlaytest();if(!ok)$('dialog-body').append(menuNode('p','Storage unavailable. Export before closing.'));});
 menuButton(body,'DOWNLOAD PLAYTEST REPORT',()=>{playtestLog.flush();const blob=new Blob([JSON.stringify(playtestLog.snapshot(),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='scoop-loop-playtest.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
 menuButton(body,'CLEAR LOCAL REPORT',()=>{if(confirm('Clear recorded playtest data? Game progress will not change.')){playtestLog.clear();logVisit=null;renderPlaytest();}});
 $('closeHelp').textContent='BACK TO PARK';$('dialog').hidden=false;body.scrollTop=0;
}
$('dialog-body').addEventListener('click',e=>{const button=e.target.closest('[data-practice-open]');if(button&&!button.disabled)enterPractice(button.dataset.practiceOpen);});
function guideTabs(active){return '<nav class="guide-tabs" aria-label="Help topics">'+[['standard','3D'],['flat','2D'],['ar','AR'],['rules','Game Rules'],['practice','Practice'],['playtest','Playtest']].map(([id,name])=>'<button data-guide-tab="'+id+'" aria-pressed="'+(active===id)+'">'+name+'</button>').join('')+'</nav>';}
function showControls(mode,after=null,first=false){
 previewConfirmed=-1;
 if(!CONTROL_GUIDES[mode]||paused||debugOpen||testOriginal)return;
 cancelUpgrade();hold=null;lastTap=null;hoverTile=-1;guideMode=mode;guideAfter=after;guideFirst=first?mode:null;renderControls(mode);
}
function renderControls(mode){$('dialog-body').classList.remove('custom-park-menu');
 guideMode=mode;const g=CONTROL_GUIDES[mode];$('dialog-kicker').textContent=guideFirst?'GETTING STARTED':'HELP';$('dialog-title').textContent=g.title;
 $('dialog-body').innerHTML=(guideFirst?'':guideTabs(mode))+(guideFirst&&mode!=='ar'?'<p class="control-intro">Your goal: build Ice Cream Stands so enough cones match OUT on the order ticket.</p>':'')+'<p class="control-intro">'+g.intro+'</p><p class="control-intro">Tips appear at the top when you hover or keyboard-focus controls. Use ? for this guide, the chat bubble for your order introduction, and the lightbulb for hints.</p><div class="control-guide">'+g.rows.filter(([icon])=>!guideFirst||['scan','orbit','place','play'].includes(icon)).map(([icon,title,body])=>'<section class="control-row"><div class="control-illustration"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+controlIcons[icon]+'</svg></div><div><h3>'+title+'</h3><p>'+body+'</p></div></section>').join('')+'</div>';
 $('closeHelp').textContent=guideFirst?(mode==='ar'?'ENTER AR':"LET’S PLAY"):'CLOSE';$('dialog').hidden=false;
}

function reset(){if(debugSession){debugReplaceGame(fresh());showGuide(true);return;}cancelUpgrade();clearOrderFeedback();clearFX();hold=null;lastTap=null;game=fresh();hintStep=0;clearHistory();closeTrace();debugSession=false;testIndex=0;progressData={version:3,unlocked:0,records:{},checkpoint:null};persist();rebuildBoard();selected=null;inspect=-1;hoverTile=-1;previewConfirmed=-1;keyTile=-1;paused=false;mult=1;acc=0;syncCarriers();msg('Choose an Ice Cream Stand, then tap an empty grass tile.');refresh();showGuide(true);}
$('replay-order').onclick=()=>{if(paused||!arReady()||!$('dialog').hidden||pendingOrderFeedback||testOriginal||!replayOrderAttempt(game))return;clearHistory();closeTrace();cancelUpgrade();clearOrderFeedback();clearFX();clearCarrierViews();inspect=keyTile=hoverTile=-1;selected=null;hold=lastTap=null;previewConfirmed=-1;hintStep=testIndex=0;acc=0;lastPhase='';persist();refresh();msg('Replay this order. Your stands and money are kept. Adjust the layout, then start again.');};
$('start').onclick=()=>{if(paused||!arReady()||!$('dialog').hidden||pendingOrderFeedback)return;if(practiceSession&&game.phase==='won'){if(guided){if(tutorialStep(guided)?.action!=='finish')return;completeGuided();}else exitPractice();return;}if(creatorOrder!==null&&['complete','won'].includes(game.phase)){returnToEditor();return;}if(game.phase==='won'){drawLevels();return;}if(game.phase==='complete'){clearHistory();closeTrace();testIndex=0;hintStep=0;cancelUpgrade();clearOrderFeedback();clearFX();const before=levelIndex(game);next(game);clearCarrierViews();inspect=-1;selected=null;keyTile=-1;hoverTile=-1;hold=null;lastTap=null;if(levelIndex(game)!==before){rebuildBoard();msg('New level. Build your layout for the first order.');showGuide(true);}else{framePending=true;msg('Review the new order. Reconfigure your stands.');showModifierIntro();}}else if(start(game)){if(guided&&tutorialStep(guided)?.action==='start')advanceTutorial(guided,'start');logPlaytest('attempts');clearFX();previewConfirmed=-1;hoverTile=-1;closeTrace();persist();cancelUpgrade();clearOrderFeedback();inspect=-1;selected=null;selectedPattern='area';hold=lastTap=null;paused=false;acc=0;msg('Production starts on the next eligible beat.');}persist();refresh();};
$('stop').onclick=()=>{if(paused)return;if(testOriginal){finishTest();return;}if(!stop(game))return;logPlaytest('stopped');cancelUpgrade();clearFX();hold=null;lastTap=null;paused=false;acc=0;syncCarriers();msg('Order stopped. Your layout and money are kept. Start again when ready.');persist();refresh();};
function setPaused(value){flatGesture.reset();previewConfirmed=-1;cancelHelpHold(true);cancelPaletteHold();paused=value;if(paused){stopSoundtrack();stopAmbience();clearAudioVoices();}else unlockAudio();hold=null;lastTap=null;hoverTile=-1;cancelUpgrade();canvas.inert=paused;controls.enabled=!!renderer&&!session&&!paused;$('pause-shield').hidden=!paused;$('pause-notice').hidden=!paused;if(paused)overlay.classList.add('game-paused');else overlay.classList.remove('game-paused');if(audioMaster)audioMaster.gain.setTargetAtTime(paused||muted?0:.16,audioCtx.currentTime,.025);if(metronomeMaster)metronomeMaster.gain.setTargetAtTime(paused||metronomeMuted?0:AUDIO_MIX.metro,audioCtx.currentTime,.025);if(musicMaster)musicMaster.gain.setTargetAtTime(paused||musicMuted?0:.055,audioCtx.currentTime,.025);refresh();$('pause').focus?.();}
$('auto').onclick=()=>{if(paused)return;autoFinish=!autoFinish;if(!practiceSession)try{storage?.setItem('ice-cream-park-auto',autoFinish?'on':'off');}catch{}refresh();};$('speed').onclick=()=>{if(paused)return;mult=mult===1?2:mult===2?4:1;refresh();};$('pause').onclick=()=>{if(game.phase==='run'&&$('dialog').hidden)setPaused(!paused);};$('reset').onclick=()=>{if(paused)return;if(practiceSession){if(confirm('Restart this practice park? Your original park is unchanged.'))resetPractice();return;}if(game.customLevel){if(confirm('Restart this custom park? Your unfinished run will be cleared.'))restartCustomPark();return;}if(confirm('Restart from Level 1, Order 1 and clear all stands?'))reset();};const helpButton=$('help');let debugOpen=false,helpHold=null,suppressHelpClick=false;
function cancelHelpHold(suppress=false){if(!helpHold)return;clearTimeout(helpHold.timer);helpHold=null;if(suppress)suppressHelpClick=true;}
function debugStatus(){const status=$('debug-status');if(!status)return;const d=debugProgressSummary(progressData);status.textContent='Phase: '+game.phase+' · Segment: '+(Math.floor(game.pulse/4)+1)+' · Pulse: '+(game.pulse?beatNumber(game.pulse):0)+' · Active cones: '+game.carriers.length+' · Art: '+models.stats().mode+' ('+models.stats().loaded+' loaded, '+models.stats().fallback+' fallback)';$('debug-progress-mode').textContent=debugSession?'Isolated playtest (saved progression unchanged)':'Saved progression';$('debug-progress-summary').textContent='Campaign '+d.campaign.passed+'/50 passed · '+d.campaign.mastery+'/50 mastery · '+d.goldParks+'/10 Gold parks · '+d.campaign.gold+'/50 Gold orders. Bonus '+d.bonus.passed+'/30 passed · '+d.bonus.mastery+'/30 mastery · '+d.bonus.gold+'/30 Gold.';$('debug-restore').disabled=!debugSession;}
function debugProgressDescription(){const p=DEBUG_PROGRESS_PRESETS.find(p=>p.id===$('debug-progress-preset')?.value);if(p)$('debug-progress-description').textContent=p.detail;}
function debugReplaceGame(g){cancelUpgrade();clearOrderFeedback();clearFX();hold=lastTap=null;selected=null;selectedPattern='area';inspect=hoverTile=keyTile=-1;acc=0;hintStep=testIndex=0;lastPhase='';clearHistory();closeTrace();birdWarnings.clear();liveBirds=[];game=g;rebuildBoard();syncCarriers();refresh();if(debugOpen){$('debug-level').value=String(levelIndex(game));$('debug-order').value=String(isBonus(game)?0:orderIndex(game));$('debug-bonus').value=String(isBonus(game)?orderIndex(game):0);debugStatus();}}
async function applyDebugProgress(id){
 if(!isDebugProgressPreset(id)||validationBusy)return false;
 const generation=debugGeneration,original=game,status=$('debug-progress-mode');
 validationBusy=true;status.textContent='Preparing saved progression…';
 const active=()=>debugOpen&&debugGeneration===generation&&game===original;
 try{
  const d=presetDetails(id),plans=d.count>=WAVES.length?await loadReferencePlans():null;
  if(!active())return false;
  const prepared=prepareProgressPreset(id,plans);
  if(!saveProgressPreset(storage,id,prepared)){status.textContent='Unable to save progression. Your campaign was not replaced.';return false;}
  // The ordinary startup path reads this same save. No playtest flags survive.
  try{tabStorage?.removeItem(ACCESS_KEY);}catch{}
  location.reload();return true;
 }catch(e){if(active())status.textContent='Unable to prepare preset: '+e.message;return false;}
 finally{if(debugOpen&&debugGeneration===generation)validationBusy=false;}
}
function restoreDebugProgress(){if(!debugSession)return;const p=loadProgress(storage);debugSession=false;if(mult>4)mult=1;progressData=p;modifierSeen=loadModifiers(storage);pendingModifiers=[];controlSeen=loadControlGuide(storage);debugReplaceGame(resume(p));}
function openDebug(){if(practiceSession){showPracticeBrief(true);return;}if(paused||testOriginal||!$('dialog').hidden)return;if(game.customLevel){customMenu();return;}cancelUpgrade();hold=null;lastTap=null;hoverTile=-1;guideMode=null;guideAfter=null;guideFirst=null;debugOpen=true;debugGeneration++;canvas.inert=true;controls.enabled=false;
 $('dialog-kicker').textContent='PLAYTEST';$('dialog-title').textContent='Debug menu';
 const options=(n,current)=>Array.from({length:n},(_,i)=>'<option value="'+i+'"'+(i===current?' selected':'')+'>'+String(i+1).padStart(2,'0')+'</option>').join('');
 $('dialog-body').innerHTML='<div class="debug-tools"><section class="debug-progress-section"><h3>Progression presets</h3><p id="debug-progress-mode"></p><p id="debug-progress-summary"></p><label for="debug-progress-preset">Choose a saved progression state</label><select id="debug-progress-preset">'+DEBUG_PROGRESS_PRESETS.map(p=>'<option value="'+p.id+'" '+(p.id==='campaign'?'selected':'')+'>'+p.label+'</option>').join('')+'</select><p id="debug-progress-description"></p><button data-debug="progress">APPLY PROGRESSION PRESET</button><button id="debug-restore" data-debug="restore-progress">RETURN TO SAVED CAMPAIGN</button><p>Applying a preset replaces the saved campaign and reloads the game. It persists just like normal progress. Other order playtest tools remain isolated.</p></section><h3>Order playtest</h3><div class="debug-select"><label>Level<select id="debug-level">'+options(LEVEL_LESSONS.length,levelIndex(game))+'</select></label><label>Order<select id="debug-order">'+options(ORDERS_PER_LEVEL,orderIndex(game))+'</select></label></div><label>Bonus order<select id="debug-bonus">'+options(BONUS_PER_LEVEL,orderIndex(game))+'</select></label><button data-debug="bonus">Jump to bonus order</button><button data-debug="creative">Build a Park · unlock test</button><button data-debug="jump">Jump to order</button><button data-debug="money">Add $10</button><button data-debug="retry">Restart order · keep carts</button><button data-debug="clear">Reset layout and money</button><button data-debug="step">Advance one pulse</button><button data-debug="test-tools">Toggle test-cone tools</button><p id="debug-status" role="status"></p><section class="debug-progress-section"><h3>Validation &amp; diagnostics</h3><label for="debug-rate">Simulation speed (isolated playtest)</label><select id="debug-rate">'+DEBUG_RATES.map(r=>'<option value="'+r+'" '+(r===mult?'selected':'')+'>'+r+'×</option>').join('')+'</select><button data-debug="rate">Apply playtest speed</button><button data-debug="replay">Replay current verified order</button><button data-debug="validate">Validate all 80 reference orders</button><button data-debug="celebration">Preview completion celebration</button><button data-debug="perf">'+(perfVisible?'Hide':'Show')+' performance overlay</button><button data-debug="diagnostics">Export diagnostic report</button><p id="debug-validation" role="status">'+(validationReport?validationReport.checked+'/'+validationReport.total+' references passed.':'Reference layouts are for developer testing only. No campaign progress is saved.')+'</p></section></div>';
 $('closeHelp').textContent='CLOSE';$('dialog').hidden=false;$('debug-progress-preset').onchange=debugProgressDescription;debugProgressDescription();debugStatus();$('dialog-body').scrollTop=0;
}
async function runDebugReference(action){
 if(validationBusy)return;const generation=debugGeneration,original=game,status=$('debug-validation');validationBusy=true;status.textContent='Loading verified layouts…';
 const active=()=>debugOpen&&debugGeneration===generation;
 try{const plans=await loadReferencePlans();if(!active())return;
  if(action==='replay'){if(game!==original){status.textContent='Order changed; try again.';return;}if(!arReady()){status.textContent='Place the park before replaying.';return;}const replay=referenceGame(game.wave,plans);debugSession=true;debugReplaceGame(replay);closeDialog();$('start').click();return;}
  const report=await validateReferences(plans,{cancelled:()=>!active(),yieldControl:()=>new Promise(r=>setTimeout(r,0)),onProgress:r=>{if(active())status.textContent='Validated '+r.checked+'/'+r.total+' orders…';}});
  if(active()){validationReport=report;const r=report;status.textContent=r.failures.length?'Stopped: '+r.failures[0].message:r.checked+'/'+r.total+' passed · '+r.cones+' cones · '+(r.progress.campaign.mastery+r.progress.bonus.mastery)+' full mastery. No saved progress changed.';}
 }catch(err){if(active())status.textContent='Validation unavailable: '+err.message;}finally{if(active())validationBusy=false;}
}
function debugJump(level,order,bonus=false){if(!Number.isInteger(level)||level<0||level>=LEVEL_LESSONS.length||!Number.isInteger(order)||order<0||order>=(bonus?BONUS_PER_LEVEL:ORDERS_PER_LEVEL))return false;cancelUpgrade();clearOrderFeedback();clearFX();hold=null;lastTap=null;selected=null;inspect=-1;hoverTile=-1;keyTile=-1;acc=0;debugSession=true;hintStep=0;clearHistory();closeTrace();game=bonus?freshBonus(level,order):fresh(level);if(!bonus){game.wave=level*ORDERS_PER_LEVEL+order;game.credits+=order;}rebuildBoard();syncCarriers();msg('Order selected. Build a new layout.');refresh();return true;}
$('dialog-body').addEventListener('click',e=>{const beat=e.target.closest?.('[data-lesson-beat]');if(beat){const demo=beat.closest('[data-timing-demo]');if(demo){demo.innerHTML=timingLesson(Number(beat.dataset.lessonBeat));demo.querySelector('[aria-pressed=true]')?.focus();}return;}const tab=e.target.closest?.('[data-guide-tab]')?.dataset.guideTab;if(tab){if(tab==='rules'){guideMode='rules';renderRules(false);}else if(tab==='practice'){renderPractice();}else if(tab==='playtest')renderPlaytest();else renderControls(tab);$('dialog-body').querySelector('[data-guide-tab][aria-pressed=true]')?.focus({preventScroll:true});return;}if(!debugOpen||paused)return;const action=e.target.closest?.('[data-debug]')?.dataset.debug;if(action==='progress'){applyDebugProgress($('debug-progress-preset').value);return;}else if(action==='restore-progress'){restoreDebugProgress();}else if(action==='creative'){try{sessionStorage.setItem(ACCESS_KEY,'1');}catch{}location.href='./creative.html';return;}else if(action==='jump'){debugJump(Number($('debug-level').value),Number($('debug-order').value));}
 else if(action==='bonus'){debugJump(Number($('debug-level').value),Number($('debug-bonus').value),true);}
 else if(action==='rate'){debugSession=true;mult=debugRate(Number($('debug-rate').value));refresh();}
 else if(action==='perf'){togglePerf();e.target.closest('button').textContent=(perfVisible?'Hide':'Show')+' performance overlay';}
 else if(action==='diagnostics'){exportDiagnostics();}
 else if(action==='replay'||action==='validate'){runDebugReference(action);return;}
 else if(action==='celebration'){if(!['complete','won'].includes(game.phase)){ $('debug-validation').textContent='Apply a completed progression preset or finish a reference replay first.';return;}closeDialog();showOrderFeedback({ok:true,won:game.phase==='won',correct:game.correct,total:orderFor(game).count,required:need(orderFor(game))});return;}
 else if(action==='test-tools'){debugTools=!debugTools;refresh();$('closeHelp').click();return;}
 else if(action==='money'){debugSession=true;game.credits+=10;refresh();}
 else if(action==='clear'){debugJump(levelIndex(game),orderIndex(game),isBonus(game));}
 else if(action==='retry'){debugSession=true;cancelUpgrade();clearOrderFeedback();clearFX();hold=null;lastTap=null;selected=null;inspect=-1;hoverTile=-1;keyTile=-1;acc=0;Object.assign(game,{phase:'plan',time:0,spawned:0,carriers:[],correct:0,failed:0,results:[],events:[],nextSpawn:0,undo:null});expeditePlanning(game);syncCarriers();refresh();msg('Order reset. Stands retained.');}
 else if(action==='step'){if(placed){debugSession=true;step(game,BEAT-game.beatTime);game.events.forEach(effect);refresh();}}
 debugStatus();
});
helpButton.addEventListener('pointerdown',e=>{if(paused||!$('dialog').hidden||e.button!==0||helpHold)return;suppressHelpClick=false;const id=e.pointerId;helpHold={id,x:e.clientX,y:e.clientY,timer:setTimeout(()=>{if(helpHold?.id!==id)return;helpHold=null;suppressHelpClick=true;openDebug();},10000)};helpButton.setPointerCapture?.(id);});
window.addEventListener('pointermove',e=>{if(helpHold&&helpHold.id===e.pointerId&&Math.hypot(e.clientX-helpHold.x,e.clientY-helpHold.y)>12)cancelHelpHold(true);});
window.addEventListener('pointerup',e=>{if(helpHold&&helpHold.id===e.pointerId)cancelHelpHold();});
window.addEventListener('pointercancel',()=>cancelHelpHold(true));window.addEventListener('blur',()=>cancelHelpHold(true));
helpButton.addEventListener('contextmenu',e=>e.preventDefault());
$('order-info').onclick=()=>{
 if(paused||testOriginal||!$('dialog').hidden)return;
 const sharedCounts=game.customLevel?sharedPark?.analysis?.[game.wave]:null,bonusCounts=bonusSolutionCounts(game),counts=sharedCounts?{passing:sharedCounts[0],mastery:sharedCounts[1]}:bonusCounts??orderSolutionCounts(game);if(!counts&&!isBonus(game)&&!game.customLevel)return;
 const w=orderFor(game),budget=game.customLevel?customOrderBudget(game.customLevel,game.wave):isBonus(game)?w.money:board.money+orderIndex(game);
 guideMode=null;guideAfter=()=>$('order-info').focus?.();guideFirst=null;
 const body=menuBase('POSSIBLE SOLUTIONS',game.customLevel?(w.title||game.customLevel.name)+' · Order '+String(game.wave+1):'Level '+String(levelIndex(game)+1).padStart(2,'0')+(isBonus(game)?' · Bonus ':' · Order ')+String(orderIndex(game)+1).padStart(2,'0'));
 body.append(difficultyBadge(currentDifficulty()));
 const cards=menuNode('div','','solution-counts');
 for(const [label,value,detail] of [
  ['Passing layouts',counts?.passing,'At least '+need(w)+'/'+w.count+' cones correct, within $'+budget+'.'],
  ['Full mastery',counts?.mastery,'All '+w.count+' cones correct, at most $'+w.par+' and '+w.cartPar+' '+(w.cartPar===1?'stand':'stands')+'.']
 ]){
  const card=menuNode('section','','solution-count-card');card.append(menuNode('h3',label),menuNode('strong',value===undefined?(game.customLevel?'Not counted':'1+ verified'):sharedCounts?sharedCountLabel(value,label==='Passing layouts'?PASS_CAP:MASTERY_CAP,sharedCounts[label==='Passing layouts'?2:3]):bonusCounts?bonusCountLabel(bonusCounts,label==='Passing layouts'?'passing':'mastery'):formatSolutionCount(value)),menuNode('p',detail));cards.append(card);
 }
 body.append(cards,menuNode('p','Only static layouts count. No moving, adding, selling or upgrading stands during production. Different path-reaching tiles and patterns count separately, even if they do the same thing. Stands that cannot reach any playable path are excluded. '+(sharedCounts?'Creator analysis: counts are capped at 100,000+ passing and 1,000+ mastery. ≥ means the search was stopped or incomplete.':bonusCounts?'Bonus census: counts are capped at 100,000+ passing and 1,000+ mastery. ≥ means the count is a confirmed lower bound.':'Counts above one million display as 1,000,000+.'),'solution-count-note'));
 if(!counts&&!game.customLevel)body.append(menuNode('p','At least one full-mastery static layout has been verified. The total number of layouts has not yet been counted.','solution-count-note'));
 if(w.inputs?.some(s=>s.route==='choice'))body.append(menuNode('p','Both selectable paths are included.','solution-count-note'));
 if(game.customLevel&&!sharedCounts){let running=false,stop=false,last='';const count=menuButton(body,'Count static layouts',async()=>{if(running){stop=true;count.disabled=true;count.textContent='Stopping…';return;}running=true;stop=false;last='';count.textContent='Cancel counting';out.textContent='Counting layouts…';try{const r=await countStaticLayouts(game.customLevel,game.wave,{cancel:()=>stop||$('dialog').hidden||!out.isConnected,onProgress:(n,t,kind,p)=>{last=censusProgressText(p);out.textContent=last;}});if(out.isConnected)out.textContent=(r.cancelled?'Counting stopped. ':'')+censusText(r);}catch(e){out.textContent='Counting interrupted: '+e.message+(last?' · '+last:'');}finally{running=false;count.disabled=false;count.textContent='Count static layouts';}});const out=menuNode('p','Counts run in the background. Large parks may take time.','solution-count-note');out.setAttribute('role','status');body.append(out);}
 const reference=referenceBenchmark(game);if(reference){const [referenceCost,referenceCarts]=reference,gold=menuNode('section','','solution-count-gold');
 gold.append(menuNode('h3','★ Go for Gold!'),menuNode('p','Get every cone right and beat the verified reference ($'+referenceCost+', '+referenceCarts+' '+(referenceCarts===1?'stand':'stands')+'). Spend less or use fewer stands without exceeding either peak limit. Live changes are allowed.'));
 body.append(gold);}

 $('closeHelp').textContent='BACK TO PARK';$('dialog').hidden=false;$('closeHelp').focus?.();
};
function renderHint(){if(practiceSession){showPracticeBrief();return;}guideMode='hint';guideAfter=null;guideFirst=null;const body=menuBase('A LITTLE HINT',(isBonus(game)?'Bonus ':'Order ')+String(orderIndex(game)+1).padStart(2,'0'));const hints=progressiveHints(game,orderFor(game),board);hints.slice(0,hintStep).forEach((h,i)=>{const section=menuNode('section','','hint-tier');section.append(menuNode('small','HINT '+(i+1)+' · '+h.label),menuNode('p',h.text));body.append(section);});if(hintStep<hints.length)menuButton(body,'REVEAL ANOTHER HINT',()=>{hintStep++;logPlaytest('hints'+hintStep);renderHint();});body.append(menuNode('p','Hints explain what to consider, not where to place a stand.','control-intro'));$('closeHelp').textContent='BACK TO PARK';$('dialog').hidden=false;}
$('hint').onclick=()=>{if(paused||testOriginal||!$('dialog').hidden||!['plan','run','failed'].includes(game.phase))return;if(!hintStep){hintStep=1;logPlaytest('hints1');}renderHint();};
helpButton.onclick=()=>{if(suppressHelpClick){suppressHelpClick=false;return;}if(!debugOpen)showGuide(false);};
function closeDialog(outside=false){if(paused||$('dialog').hidden)return;hold=null;lastTap=null;$('dialog').hidden=true;$('dialog-body').classList.remove('custom-park-menu');if(debugOpen){debugOpen=false;debugGeneration++;validationBusy=false;canvas.inert=false;controls.enabled=!!renderer&&!session;suppressHelpClick=false;}const seen=guideFirst,after=guideAfter;guideMode=null;guideFirst=null;guideAfter=null;if(seen)controlSeen=markControlGuide(debugSession?null:storage,controlSeen,seen==='flat'?'standard':seen);if(pendingModifiers.length){modifierSeen=markModifiers(debugSession?null:storage,modifierSeen,pendingModifiers);pendingModifiers=[];}if(after&&!(outside&&seen==='ar'))after();else if(titleSubmenu&&!practiceSession){titleSubmenu=false;if(!titleActive)showTitleScreen();}}
$('closeHelp').onclick=()=>closeDialog();
$('dialog').addEventListener('click',e=>{if(e.target===$('dialog'))closeDialog(true);});
const dialog=$('dialog');let dialogReturnFocus=null,dialogWasOpen=false;
$('dialog-title').tabIndex=-1;
new MutationObserver(()=>{const open=!dialog.hidden;if(open&&!dialogWasOpen){dialogReturnFocus=document.activeElement;if(titleActive)$('title-screen').inert=true;$('dialog-title').focus({preventScroll:true});}else if(!open&&dialogWasOpen){$('title-screen').inert=false;if(dialogReturnFocus?.isConnected&&!dialogReturnFocus.disabled&&!dialogReturnFocus.closest('[hidden]'))dialogReturnFocus.focus({preventScroll:true});dialogReturnFocus=null;}dialogWasOpen=open;}).observe(dialog,{attributes:true,attributeFilter:['hidden']});
dialog.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const nodes=[...dialog.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href]')].filter(n=>!n.closest('[hidden]')&&n.getClientRects().length);if(!nodes.length)return;const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&(!nodes.includes(document.activeElement)||document.activeElement===first)){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}});
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('dialog').hidden){e.preventDefault();closeDialog(true);}});
window.addEventListener('click',e=>{if(!$('trace').hidden&&!e.target.closest?.('#trace,[data-arrival],[data-result]'))closeTrace();});

const ray=new T.Raycaster(),pointer=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,1,0),0),localPoint=new T.Vector3();
function hitRay(){root.updateMatrixWorld(true);const targets=[...machineViews.entries()].map(([id,v])=>({id,hit:ray.intersectObject(v.g,true).find(x=>x.object!==v.ring&&x.object!==v.bar&&x.object.geometry!==shadowGeo&&visibleInTree(x.object))})).filter(x=>x.hit).sort((a,b)=>a.hit.distance-b.hit.distance);if(targets.length)return targets[0].id;const inv=new T.Matrix4().copy(root.matrixWorld).invert(),localRay=ray.ray.clone().applyMatrix4(inv);if(!localRay.intersectPlane(plane,localPoint))return -1;return tileAt(localPoint.x,localPoint.z)?.id??-1;}
function fallbackBase(){const a=viewFrame||playArea(viewportW||innerWidth,viewportH||innerHeight),points=board.routes.flatMap((_,i)=>{const p=deliveryPoint(board,i);return [pathAt(-2,i),{x:p.toX,z:p.toZ}];}),bounds=compassBounds(compass),minX=Math.min(bounds.minX,board.minX-.6,...points.map(p=>p.x-.6)),maxX=Math.max(bounds.maxX,board.maxX+.6,...points.map(p=>p.x+.6)),minZ=Math.min(bounds.minZ,board.minZ-.6,...points.map(p=>p.z-.6)),maxZ=Math.max(bounds.maxZ,board.maxZ+.6,...points.map(p=>p.z+.6)),normalK=Math.min(a.w/(maxX-minX),a.h/(maxZ-minZ))*.95,k=normalK<18?Math.min(Math.max(10,a.w-24)/(maxX-minX),Math.max(10,a.h-14)/(maxZ-minZ))*.95:normalK;return {k,x:a.cx-(minX+maxX)*k/2,y:a.cy-(minZ+maxZ)*k/2,frame:a,width:maxX-minX,height:maxZ-minZ};}
function fallbackLayout(){return flatCamera.layout(fallbackBase());}
function hitScreen(x,y){const bounds=canvas.getBoundingClientRect?.();x-=bounds?.left||0;y-=bounds?.top||0;if(!renderer){const p=screenToTile(fallbackLayout(),x,y);return tileAt(p.x,p.z)?.id??-1;}pointer.set(x/(viewportW||innerWidth)*2-1,-y/(viewportH||innerHeight)*2+1);ray.setFromCamera(pointer,camera);return hitRay();}
const canNavigateFlat=()=>!renderer&&!paused&&!debugOpen&&!session&&$('dialog').hidden;
function clearCameraTap(){hold=null;lastTap=null;previewConfirmed=-1;hoverTile=-1;resetDwell();}
function moveFlatCamera(move){const b=canvas.getBoundingClientRect(),local=p=>({x:p.x-b.left,y:p.y-b.top});flatCamera.transform(fallbackBase(),local(move.from),local(move.to),move.scale);clearCameraTap();}
onCanvas('pointerdown',e=>{
 if(paused||debugOpen||session||!$('dialog').hidden)return;
 if(!renderer){
  if(![0,1,2].includes(e.button))return;
  const tap=flatGesture.start(e);canvas.setPointerCapture?.(e.pointerId);
  if(!tap){clearCameraTap();return;}
 }else if(e.button!==0)return;
 hoverTile=hitScreen(e.clientX,e.clientY);downAt(hoverTile,'pointer',e.clientX,e.clientY,e.pointerId);
});
onCanvas('pointermove',e=>{
 if(paused)return;
 if(!renderer&&flatGesture.has(e.pointerId)){
  if(!canNavigateFlat()){flatGesture.reset();clearCameraTap();return;}
  const move=flatGesture.move(e);if(move){moveFlatCamera(move);return;}
  if(flatGesture.dragging)return;
 }
 if(!session)hoverTile=hitScreen(e.clientX,e.clientY);
 if(hold?.source==='pointer'&&hold.pointerId===e.pointerId&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>9)hold.cancelled=true;
});
onCanvas('wheel',e=>{
 if(!canNavigateFlat())return;e.preventDefault();
 const b=canvas.getBoundingClientRect(),p={x:e.clientX-b.left,y:e.clientY-b.top};
 flatCamera.transform(fallbackBase(),p,p,wheelZoomFactor(e.deltaY,e.deltaMode,b.height));clearCameraTap();
});
window.addEventListener('pointerup',e=>{
 if(!renderer){if(!flatGesture.has(e.pointerId))return;const tap=flatGesture.end(e);if(!tap){clearCameraTap();return;}}
 if(!paused&&!session&&$('dialog').hidden){releaseAt(hitScreen(e.clientX,e.clientY),'pointer',e.pointerId,e.pointerType==='touch');if(e.pointerType==='touch'&&previewConfirmed<0)hoverTile=-1;}
});
onCanvas('pointerleave',e=>{hoverTile=e.pointerType==='touch'&&selected&&previewConfirmed>=0?previewConfirmed:-1;});
onCanvas('lostpointercapture',e=>{if(!renderer&&flatGesture.has(e.pointerId)){flatGesture.reset();clearCameraTap();}});
window.addEventListener('pointercancel',()=>{flatGesture.reset();hold=null;lastTap=null;hoverTile=-1;previewConfirmed=-1;});
window.addEventListener('blur',()=>{flatGesture.reset();hold=null;lastTap=null;hoverTile=-1;previewConfirmed=-1;});
onCanvas('contextmenu',e=>e.preventDefault());
onCanvas('keydown',e=>{if(paused||session||!$('dialog').hidden)return;let t=TILES[keyTile]||TILES[0],d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(d){keyTile=tileAt(t.x+d[0],t.z+d[1])?.id??t.id;hoverTile=keyTile;e.preventDefault();}else if(e.key==='Enter'){selectTile(keyTile<0?0:keyTile);e.preventDefault();}else if(e.key.toLowerCase()==='u'&&(inspect>=0||tutorialStep(guided)?.action==='hold')){const id=tutorialStep(guided)?.action==='hold'?keyTile:inspect;if(guidedAllowsTile(id))upgradeMachine(id);e.preventDefault();}else if(e.key==='Delete'&&inspect>=0){sellMachine(inspect);e.preventDefault();}else if(e.key==='Escape'){clearBoardSelection();e.preventDefault();}});
function resize(){if(session)return;const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;if(w<=0||h<=0)return;viewportW=w;viewportH=h;if(renderer)renderer.setSize(w,h,false);else{canvas.width=w*devicePixelRatio;canvas.height=h*devicePixelRatio;}camera.clearViewOffset();camera.aspect=w/h;camera.updateProjectionMatrix();fitPending=true;}window.addEventListener('resize',resize);window.addEventListener('orientationchange',resize);resize();
const reticle=new T.Group();reticle.matrixAutoUpdate=false;reticle.visible=false;scene.add(reticle);
const placementMat=new T.MeshBasicMaterial({color:0x68ffbf,side:T.DoubleSide,transparent:true,opacity:.86,depthWrite:false});
const placementEdgeGeo=new T.BoxGeometry(1,1,1),placementEdges=Array.from({length:4},()=>{const o=new T.Mesh(placementEdgeGeo,placementMat);o.raycast=()=>{};reticle.add(o);return o;});
const placementCenter=new T.Mesh(new T.RingGeometry(.012,.017,32).rotateX(-Math.PI/2),placementMat);placementCenter.position.y=.003;reticle.add(placementCenter);
function arFootprint(){return parkARFootprint(board,browserAR?.provider.mode==='image'?browserAR.provider.widthMeters:null);}
function updatePlacementPreview(matrix){const f=arFootprint(),thickness=Math.max(.003,Math.min(.008,Math.min(f.width,f.height)*.012));for(const [i,o] of placementEdges.entries()){const horizontal=i<2,sign=i%2?1:-1;o.position.set(f.x+(horizontal?0:sign*f.width/2),.004,f.z+(horizontal?sign*f.height/2:0));o.scale.set(horizontal?f.width:thickness,.003,horizontal?thickness:f.height);}reticle.matrix.fromArray(matrix);reticle.matrixWorldNeedsUpdate=true;}
let controller=null;
const aimOrigin=new T.Vector3(),aimDirection=new T.Vector3(0,0,-1);let aimValid=false;
function xrHit(){if(!aimValid)return -1;ray.set(aimOrigin,aimDirection);return hitRay();}
function placeARBoard(){if(!arAnchor)return;const scale=arFootprint().scale;root.position.copy(arAnchor.position);root.quaternion.copy(arAnchor.quaternion);root.scale.setScalar(scale);root.position.add(new T.Vector3(0,.24*scale,0).applyQuaternion(root.quaternion));root.updateMatrixWorld(true);}
function arPress(){dwellPointer=true;resetDwell();unlockAudio();if(!paused&&!debugOpen&&$('dialog').hidden&&session&&arReady()){hoverTile=xrHit();downAt(hoverTile,'xr');}}
function arRelease(){dwellPointer=false;resetDwell();if(!paused&&!debugOpen&&$('dialog').hidden&&session&&arReady()){releaseAt(xrHit(),'xr');if(previewConfirmed<0)hoverTile=-1;}else hold=null;}
function scanMessage(){return placementStatus(reticleVisible,browserAR?.provider.mode==='image');}
function placeAR(){if(paused||debugOpen||!$('dialog').hidden||!session||placed)return;if(!reticleVisible){msg(browserAR?.provider.mode==='image'?'Keep the printed target in view.':'Move your phone slowly to find a flat surface.');return;}const position=new T.Vector3(),quaternion=new T.Quaternion(),scale=new T.Vector3();reticle.matrix.decompose(position,quaternion,scale);arAnchor={position,quaternion};placeARBoard();root.visible=true;placed=true;hold=null;reticle.visible=false;$('mode').textContent='AIM AT A TILE · TAP TO SELECT · HOLD TO UPGRADE';msg('Aim the center dot at the park, then tap anywhere outside the UI.');$('aim-crosshair').hidden=false;refresh();}
function attachXRController(){if(controller)scene.remove(controller);controller=renderer?.xr.getController(0)||null;if(!controller)return;scene.add(controller);controller.addEventListener('selectstart',()=>{if(!browserAR)arPress();});controller.addEventListener('selectend',()=>{if(!browserAR)arRelease();});controller.addEventListener('select',()=>{if(!browserAR)placeAR();});}
attachXRController();
onCanvas('pointerdown',e=>{if(!browserAR||arStarting||arLeaving||paused||debugOpen||!$('dialog').hidden||e.button!==0||arPointer!==null)return;arPointer=e.pointerId;canvas.setPointerCapture?.(e.pointerId);arPress();});
window.addEventListener('pointerup',e=>{if(!browserAR||arPointer!==e.pointerId)return;arPointer=null;const wasPlaced=placed;arRelease();if(!wasPlaced)placeAR();});
for(const event of ['pointercancel','blur'])window.addEventListener(event,()=>{arPointer=null;hold=null;dwellPointer=false;});
overlay.addEventListener('beforexrselect',e=>{resetDwell();if(paused||debugOpen||e.target.closest('button,.panel,.modal'))e.preventDefault();});
$('fit').onclick=()=>{if(paused||arStarting)return;if(session){placed=false;root.visible=false;reticleVisible=false;reticle.visible=false;$('aim-crosshair').hidden=true;$('mode').textContent=scanMessage();msg(browserAR?.provider.mode==='image'?'Point at the printed target to place the park again.':'Move the phone until a surface marker appears.');refresh();}else{flatCamera.reset();flatGesture.reset();clearCameraTap();fit();}};
function canSwitchView(){return !practiceSession&&!arStarting&&!arLeaving&&viewSwitchAllowed(game,{paused,ar:!!session,test:!!testOriginal,pending:!!pendingOrderFeedback||deliveries.items.length>0});}
function updateViewButton(){const button=$('view-mode'),target=renderer?'2D':'3D';button.textContent=target;button.disabled=!canSwitchView();button.title=practiceSession?'Return to your park to change view':button.disabled?'Switch views between orders (exit AR first)':'Switch to '+target+' view';button.setAttribute('aria-label',button.title);}
// Swap only the rendering surface; the live simulation, audio graph, progress,
// and UI state remain in this document. No autoplay permission is lost.
let fallbackFrame=0;
function stopViewLoop(){if(renderer)renderer.setAnimationLoop(null);if(fallbackFrame)cancelAnimationFrame(fallbackFrame);fallbackFrame=0;}
function startViewLoop(){last=0;if(renderer){renderer.setAnimationLoop(tick);return;}canvas.setAttribute('aria-label','Interactive top-down park');const loop=t=>{fallbackFrame=0;tick(t);if(!renderer)fallbackFrame=requestAnimationFrame(loop);};fallbackFrame=requestAnimationFrame(loop);}
function swapViewCanvas(next){controls.disconnect();for(const [type,listener] of canvasListeners)canvas.removeEventListener(type,listener);canvas.replaceWith(next);canvas=next;controls.connect(canvas);for(const [type,listener] of canvasListeners)canvas.addEventListener(type,listener);controls.enabled=!!renderer;}
$('view-mode').onclick=()=>{
 if(!canSwitchView()||!$('dialog').hidden)return;
 const mode=renderer?'2d':'3d',next=newViewCanvas(mode==='2d');let nextRenderer=null;
 const focus=renderer?{x:controls.target.x,z:controls.target.z,zoom:defaultFitDistance/Math.max(.001,camera.position.distanceTo(controls.target))}:flatCamera.focus(fallbackBase());
 if(mode==='3d')try{nextRenderer=newRenderer(next);}catch{msg('3D is unavailable on this device. Continue in 2D.');return;}
 unlockAudio();persist();stopViewLoop();const oldRenderer=renderer;renderer=nextRenderer;
 cancelUpgrade();cancelPaletteHold();hold=lastTap=null;hoverTile=keyTile=-1;previewConfirmed=-1;mouseBoard=false;resetDwell();placementGhost.visible=false;activePointers.clear();
 swapViewCanvas(next);attachXRController();if(renderer){init3DTextures();warmModels();}rebuildBoard();
 if(oldRenderer){oldRenderer.dispose();oldRenderer.forceContextLoss();}
 force2D=mode==='2d';try{storage?.setItem(VIEW_KEY,mode);}catch{}
 try{history.replaceState(history.state,'',viewTarget(location.href,mode));}catch{}
 resize();refresh();fit();
 if(renderer){const offset=camera.position.clone().sub(controls.target),distance=Math.max(controls.minDistance,Math.min(controls.maxDistance,defaultFitDistance/Math.max(.001,focus.zoom)));controls.target.x=focus.x;controls.target.z=focus.z;camera.position.copy(controls.target).add(offset.setLength(distance));controls.update();camera.updateMatrixWorld(true);}else flatCamera.restore(fallbackBase(),focus);
 msg(renderer?'3D view':'2D view');arSupport();startViewLoop();
};
async function arSupport(){const current=renderer,supported=!!current&&await nativeSupported();if(renderer!==current)return;nativeAvailable=supported;if(!current||(!nativeAvailable&&!cameraAvailable()))$('ar').dataset.unsupported='true';else delete $('ar').dataset.unsupported;}
arSupport();
function openARPicker(){
 if(paused||session||!$('dialog').hidden)return;
 if(!renderer){msg('AR is unavailable in 2D mode. Tap 3D to switch views first.');return;}
 if(!nativeAvailable&&!cameraAvailable()){msg('AR needs a compatible browser and secure camera access. You can continue in 3D.');return;}
 const body=menuBase('AUGMENTED REALITY','Choose how to play');
 const choose=(label,description,available,fn)=>{const b=menuButton(body,label,()=>{$('closeHelp').click();fn();});b.disabled=!available;body.append(menuNode('p',description,'ar-option-note'));};
 choose('Surface tracking · WebXR'+(nativeAvailable?' (recommended)':''),nativeAvailable?'Place the park on a table or floor using built-in device tracking.':'Not supported in this browser.',nativeAvailable,startNativeAR);
 choose('Surface tracking · Experimental','Camera and motion tracking for compatible devices without WebXR. Needs a textured, well-lit surface and motion permission.',cameraAvailable()&&!!globalThis.DeviceMotionEvent,()=>startBrowserAR('surface'));
 const target=menuNode('a','Download / print the tracking image');target.href='../ar-lab/target.png';target.target='_blank';target.rel='noopener';body.append(target);
 const label=menuNode('label','Printed image width (cm) ','ar-target-width'),width=document.createElement('input');width.type='number';width.min='5';width.max='100';width.step='0.1';width.value='15';label.append(width);body.append(label);
 choose('Image tracking · Experimental','Point at the printed image on a flat surface. Keep it visible while playing.',cameraAvailable(),()=>startBrowserAR('image',Math.max(5,Math.min(100,Number(width.value)||15))/100));
 body.append(menuNode('p','Experimental modes are not yet validated on physical iOS or Android devices. You can return to 3D without losing your park.','ar-option-note'));
 $('closeHelp').textContent='BACK TO PARK';$('dialog').hidden=false;
}
function prepareAR(){hoverTile=-1;hold=null;lastTap=null;resetDwell();aimValid=false;camera.clearViewOffset();renderer.setClearColor(0,0);controls.enabled=false;document.body.classList.add('ar-active');placed=false;root.visible=false;reticleVisible=false;$('aim-crosshair').hidden=true;$('ar').setAttribute('aria-pressed','true');$('ar').setAttribute('aria-label','Exit augmented reality');$('ar').title='Exit augmented reality';$('mode').textContent='STARTING AR…';refresh();}
async function startNativeAR(){
 if(session||arStarting)return;arStarting=true;let s;
 try{s=await requestNativeSession(overlay);session=s;prepareAR();s.addEventListener('end',exitAR,{once:true});await renderer.xr.setSession(s);hitSource=await createNativeHitSource(s);$('mode').textContent=scanMessage();msg('Look at a well-lit table or floor and tap the green surface marker.');refresh();}
 catch(e){if(s)try{await s.end();}catch{}exitAR();msg('AR session could not start: '+e.message+' · Continue in 3D.');}
 finally{arStarting=false;}
}
async function startBrowserAR(mode,widthMeters=.15){
 if(session||arStarting)return;
 const options={THREE:T,container:$('game')},provider=new ManagedProvider(mode==='image'?new ImageProvider({...options,targetUrl:'../ar-lab/target.mind',widthMeters}):new SurfaceProvider(options));
 if(!provider.available()){msg('Camera or motion tracking is unavailable. Continue in 3D.');return;}
 arStarting=true;cancelARStart=false;session=provider;browserAR=new BrowserARView({THREE:T,provider,canvas,renderer});prepareAR();renderer.xr.enabled=false;document.body.classList.add('ar-browser');
 try{await provider.start();if(cancelARStart){await provider.stop();exitAR();return;}$('mode').textContent=scanMessage();msg(mode==='image'?'Point at the printed target and tap the green marker.':'Move slowly to find a flat surface.');}
 catch(e){try{await provider.stop();}catch(cleanupError){console.error('AR cleanup error',cleanupError);}exitAR();msg(cancelARStart?'AR startup canceled. Continue in 3D.':'Experimental AR could not start: '+e.message+' · Continue in 3D.');}
 finally{arStarting=false;cancelARStart=false;}
}
async function leaveAR(){
 if(arStarting){if(browserAR){cancelARStart=true;$('mode').textContent='CANCELING AR…';await browserAR.provider.stop();}return;}
 if(arLeaving)return;arLeaving=true;try{if(browserAR){try{await browserAR.provider.stop();}finally{exitAR();}}else if(session)await session.end();}catch(e){console.error('AR cleanup error',e);msg('AR ended with a cleanup error.');}finally{arLeaving=false;}
}
$('ar').onclick=()=>{if(paused)return;if(session){leaveAR();return;}if(arStarting)return;if($('ar').dataset.unsupported||controlSeen.ar){openARPicker();return;}showControls('ar',openARPicker,true);};
window.addEventListener('pagehide',()=>{if(browserAR){leaveAR();}});
function exitAR(){activePointers.clear();dwellPointer=false;mouseBoard=false;resetDwell();previewConfirmed=-1;hold=null;lastTap=null;arPointer=null;arAnchor=null;aimValid=false;$('aim-crosshair').hidden=true;$('ar').setAttribute('aria-pressed','false');$('ar').setAttribute('aria-label','Enter augmented reality');$('ar').title='Enter augmented reality';hoverTile=-1;hitSource?.cancel();hitSource=null;session=null;browserAR=null;placed=true;root.visible=true;root.position.set(0,0,0);root.quaternion.identity();root.scale.setScalar(1);reticle.visible=false;reticleVisible=false;renderer.xr.enabled=true;renderer.setClearColor(0xbddfef,0);controls.enabled=!paused;document.body.classList.remove('ar-active','ar-browser');$('ar').textContent='AR';$('mode').textContent='';resize();refresh();msg('Choose an Ice Cream Stand, then tap an empty grass tile.');fit();}
function updateBrowserAR(){
 if(!browserAR||arStarting||arLeaving)return;
 let f;try{f=browserAR.sample();}catch(e){console.error('AR tracking error',e);f={tracking:'restart required',ray:null};void leaveAR().then(()=>msg('AR tracking failed. Continue in 3D.'));}const was=aimValid;aimValid=!!f.ray;
 root.visible=placed&&aimValid;reticleVisible=!placed&&aimValid&&!!f.placementMatrix;reticle.visible=reticleVisible;
 if(reticleVisible)updatePlacementPreview(f.placementMatrix);
 if(aimValid){aimOrigin.copy(f.ray.origin);aimDirection.copy(f.ray.direction);}
 else{hold=null;lastTap=null;arPointer=null;hoverTile=-1;resetDwell();}
 $('aim-crosshair').hidden=!placed||!aimValid;
 const status=f.tracking==='restart required'?'CAMERA CHANGED · EXIT AR AND RESTART':placed?(aimValid?'AIM AT A TILE · TAP TO SELECT · HOLD TO UPGRADE':'TRACKING LOST · ORDER PAUSED'):scanMessage();
 if($('mode').textContent!==status)$('mode').textContent=status;
 if(was!==aimValid)refresh();
}
function drawFallback(covers,preview){const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,stackClock=game.pulse+game.beatTime/BEAT;flatStackMotion.retain(game.carriers.map(c=>c.id));const ctx=canvas.getContext('2d'),d=devicePixelRatio;ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,viewportW||innerWidth,viewportH||innerHeight);const p=fallbackLayout(),k=p.k;ctx.save();ctx.translate(p.x,p.y);ctx.scale(k,k);
 const rr=(x,y,w,h,r,fill,stroke)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.035;ctx.stroke();}};
 const circ=(x,y,r,fill,stroke)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.045;ctx.stroke();}};
 const hex=c=>'#'+c.toString(16).padStart(6,'0');
 const ring=(x,y,r,amount,color,width=.035,alpha=1,dash=false)=>{ctx.save();ctx.globalAlpha*=alpha;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';if(dash)ctx.setLineDash([.075,.055]);ctx.beginPath();ctx.arc(x,y,r,-Math.PI/2,-Math.PI/2+2*Math.PI*Math.max(.001,amount));ctx.stroke();ctx.restore();};
 rr(board.minX-.56,board.minZ-.56,board.width+.12,board.height+.12,.14,'#9d704d','#795436');
 const visiblePavers=paverSites.map(site=>({...site,...serviceCellState(site,game.machines,apronState)})).filter(site=>site.visible),paversById=new Map(visiblePavers.filter(site=>site.id!==undefined).map(site=>[site.id,site]));
 for(const t of TILES){const paver=paversById.get(t.id);if(paver)paintServiceTile(ctx,t.x,t.z,paver.ok);else tileArt(ctx,t.x,t.z,t.bare?'bare':t.kind,tileColor(t),t.id);if(birdWarnings.has(t.id)){ctx.strokeStyle='#ffcf55';ctx.lineWidth=.075;ctx.strokeRect(t.x-.43,t.z-.43,.86,.86);}if(traceMarked(t.id)||[inspect,keyTile].includes(t.id)){ctx.strokeStyle=t.id===inspect?'#fcca75':'#fff';ctx.lineWidth=.035;ctx.strokeRect(t.x-.46,t.z-.46,.92,.92);}if(!paver&&board.lots&&t.kind==='empty'){for(const dx of [-1,1])for(const dz of [-1,1]){rr(t.x+dx*.38-.06,t.z+dz*.43-.014,.12,.028,.008,'#ffe4a1');rr(t.x+dx*.43-.014,t.z+dz*.38-.06,.028,.12,.008,'#ffe4a1');}}if(preview?.valid&&preview.footprint.includes(t.id)){ctx.globalAlpha=preview.affected.includes(t.id)?.46:preview.id===t.id?.29:.12;rr(t.x-.46,t.z-.46,.92,.92,.04,hex(TYPES[preview.type].color));ctx.globalAlpha=1;}else if(preview&&!preview.valid&&preview.id===t.id){ctx.globalAlpha=.5;rr(t.x-.46,t.z-.46,.92,.92,.04,'#ff526b');ctx.globalAlpha=1;}const bands=outlineBands(covers,t.id);const flash=bands.find(a=>a.flash>0);const clash=conflictTiles.get(t.id)??0,potential=potentialConflictTiles.has(t.id);if(clash>0||potential&&!birdWarnings.has(t.id)){ctx.globalAlpha=clash>0?Math.min(.85,clash*2):.32;rr(t.x-.46,t.z-.46,.92,.92,.04,'#ff435b');ctx.globalAlpha=1;}else if(flash&&!birdWarnings.has(t.id)){ctx.globalAlpha=Math.min(1,flash.flash*(flash.preview?.42:.85));rr(t.x-.46,t.z-.46,.92,.92,.04,hex(flash.color));ctx.globalAlpha=1;}for(const a of bands){ctx.globalAlpha=a.preview?.48:a.active?.95:.35;ctx.strokeStyle=hex(a.color);ctx.lineWidth=a.width;const size=a.size-a.width;ctx.strokeRect(t.x-size/2,t.z-size/2,size,size);ctx.globalAlpha=1;}if(t.kind==='obstacle'){const type=propFor(board,t);propArt2D(ctx,type,t.x,t.z);if(type==='fountain'){for(let j=0;j<2;j++){const q=fountainRipple(sceneryClock,j,t.id);ring(t.x,t.z+.02,q.radius*.85,1,'#e2ffff',.013,q.alpha);}}}if(isPath(t)&&t.kind==='path'){const dir=pathDirection(t);arrowArt(ctx,t.x,t.z,dir.dx,dir.dz,indicatorAlpha(t),pathFlash(t,game.pulse,game.beatTime/BEAT,game));}else if(t.kind==='entrance'||t.kind==='exit'){ctx.globalAlpha=indicatorAlpha(t);circ(t.x,t.z,.38,'#ffffff');ctx.globalAlpha=1;}}
 for(const p of visiblePavers)if(p.id===undefined)paintServiceTile(ctx,p.x,p.z,p.ok);
 for(const t of TILES){const m=game.machines[t.id];if(!m)continue;const st=state(game,m),p=progress(m),hp=holdProgress(t.id),timing=tilePulse(m.type,game.pulse,game.beatTime/BEAT),motion=cartMotion({building:st==='building',progress:p,charge:st==='ready'?timing.progress:0,flash:st==='ready'&&game.pulse>0?timing.flash:0,hit:fallbackFeedback.hit(m.uid)});if(m.fixed)rr(t.x-.45,t.z-.43,.90,.86,.06,'#c8bdab','#877b64');if(st==='building')ring(t.x,t.z,.43,1,'#fff0cb',.025,.7,true);animatedCart2D(ctx,m.type,t.x,t.z,motion);
 const selectedHere=t.id===inspect&&!selected;if(selectedHere){ctx.save();ctx.lineCap='round';for(const [dx,dz] of [[-1,-1],[-1,1],[1,-1],[1,1]]){for(const [color,width] of [['#273b48',.105],['#8fffea',.055]]){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(t.x+dx*.21,t.z+dz*.47);ctx.lineTo(t.x+dx*.47,t.z+dz*.47);ctx.lineTo(t.x+dx*.47,t.z+dz*.21);ctx.stroke();}}ctx.restore();}ring(t.x,t.z,.43,hp||p,hp?'#70ffd4':st==='building'?'#fcca75':selectedHere?'#fff2b1':hex(TYPES[m.type].color),hp?.08:st==='building'?.05:.035,hp||st==='building'||selectedHere?1:.55);
 if(motion.white>0)ring(t.x,t.z,.46+(.08*(1-motion.white)),1,'#fff',.035,motion.white);if(st==='building'||hp){rr(t.x-.31,t.z-.49,.62,.078,.035,'#765137');rr(t.x-.29,t.z-.475,.58*(hp||p),.047,.022,hp?'#70ffd4':'#ffd273');}
 if(m.fixed){for(const dx of [-.37,.37])for(const dz of [-.33,.33])circ(t.x+dx,t.z+dz,.048,'#d3b271','#77664c');}else if(m.level===2){ctx.fillStyle='#ffe0a0';ctx.font='bold .18px system-ui';ctx.textAlign='center';ctx.fillText('◆',t.x+.27,t.z-.27);}}
 if(preview?.valid&&!preview.upgrade){const t=TILES[preview.id];ring(t.x,t.z,.44,1,'#fff4d7',.035,.85,true);animatedCart2D(ctx,preview.type,t.x,t.z,cartMotion({charge:0,flash:0,ghost:true}));const {progress,flash}=preview.timing;ring(t.x,t.z,.47,flash>0?1:progress,hex(TYPES[preview.type].color),.045,.48+.30*flash);if(previewConfirmed===t.id){ring(t.x,t.z,.54,1,'#fff9df',.045,1,true);}}else if(preview&&!preview.valid&&TILES[preview.id]){const t=TILES[preview.id];ctx.save();ctx.strokeStyle='#b82943';ctx.lineWidth=.065;ctx.beginPath();ctx.moveTo(t.x-.20,t.z-.20);ctx.lineTo(t.x+.20,t.z+.20);ctx.moveTo(t.x+.20,t.z-.20);ctx.lineTo(t.x-.20,t.z+.20);ctx.stroke();ctx.restore();}
 for(const l of board.logs){const t=TILES[l.tile];logArt2D(ctx,t.x,t.z,pathDirection(t)?.dx);}
 {const seen=new Set();for(const b of board.birds)for(const s of b.drops){const t=pathAt(s,b.route||0),key=t.x+','+t.z;if(seen.has(key))continue;seen.add(key);birdDropArt2D(ctx,t.x+BIRD_DROP_OFFSET[0],t.z+BIRD_DROP_OFFSET[1]);}}
 for(const bird of liveBirds){const t=pathAt(bird.s,bird.route);flyingBird2D(ctx,t.x,t.z,t.dx,t.dz,reduced?0:game.pulse+game.beatTime/BEAT);}
 for(const c of [...previews(game).map((c,i)=>({...c,ghost:true,opacity:i?.25:.49})),...game.carriers]){const at=c.ghost?pathAt(c.s,c.route):displayConePosition(c,game.carriers,pathAt);ctx.globalAlpha=c.ghost?c.opacity:1;const x=at.x,y=at.z;const rim={express:'#ffb54a',cluster:'#a795ff',preloaded:'#55e0b8',standard:'#e4bf86'}[c.type];if(!reduced&&!c.ghost&&c.type==='express'){ctx.strokeStyle='#fff9de';ctx.lineCap='round';for(let i=0;i<3;i++){const q=speedStreakSample(game.pulse+game.beatTime/BEAT,i),a=pathAt(c.s-q.lag,c.route),b=pathAt(c.s-q.lag-q.length,c.route),dx=a.x-b.x,dz=a.z-b.z,len=Math.hypot(dx,dz)||.001;ctx.globalAlpha=q.fade;ctx.lineWidth=.045*q.fade;ctx.beginPath();ctx.moveTo(a.x-dz/len*(q.side+(at.side||0)),a.z+dx/len*(q.side+(at.side||0)));ctx.lineTo(b.x-dz/len*(q.side+(at.side||0)),b.z+dx/len*(q.side+(at.side||0)));ctx.stroke();}ctx.globalAlpha=1;}const f=game.beatTime/BEAT,pose=carrierPose(f,{ghost:c.ghost,reduced}),opts={rim,flavor:flavorOf,dirty:isDirty};if(c.ghost){ctx.globalAlpha=1;const rank=c.opacity<.4;ring(x,y+.10,.34,1,'#fff6da',.024,rank?.33:.70,true);ghostCone2D(ctx,x,y,c.stack,opts,rank?.32:.62,rank?.84:1,pose.lift);}else{const state=flatStackMotion.observe(c.id,c.stack,stackClock);coneArt(ctx,x,y,c.stack,{...opts,lift:pose.lift,scoopAnimation:i=>scoopPose(state.transition,i,stackClock-state.changedAt,{cherry:flavorOf(c.stack[i])==='cherry',reduced})});}ctx.globalAlpha=1;}
 for(const t of TILES.filter(t=>t.kind==='entrance'||t.kind==='exit')){const color=gateColor(t.route,t.kind),d=t.kind==='entrance'?pathDirection(t):pathDirection(TILES.find(q=>q.route===t.route&&q.s===board.routes[t.route].length-1));gateArt2D(ctx,t.x,t.z,d?.dx,t.kind==='entrance',t.route);ctx.save();ctx.translate(t.x,t.z);if(d?.dx)ctx.rotate(Math.PI/2);const wave=reduced?0:Math.sin(sceneryClock*Math.PI*2*.21+t.id*.71)*.035;ctx.strokeStyle='#805b42';ctx.lineWidth=.025;ctx.beginPath();ctx.moveTo(-.40,-.25);ctx.lineTo(-.40,-.51);ctx.stroke();ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(-.40,-.51);ctx.lineTo(-.17,-.49+wave);ctx.lineTo(-.21,-.41+wave);ctx.lineTo(-.40,-.43);ctx.closePath();ctx.fill();ctx.restore();}
 for(const e of fallbackFeedback.effects){const q=feedbackSample(e.kind,e.age),x=e.x,y=e.z;ctx.save();ctx.globalAlpha=q.opacity;if(e.kind==='add'){ring(x,y+.12,q.radius,1,hex(TYPES[e.type].color),.045,q.fade);for(let i=0;i<5;i++){const a=i*Math.PI*2/5+q.u;circ(x+Math.cos(a)*q.radius,y+Math.sin(a)*q.radius-.12,.038*q.fade,hex(TYPES[e.type].color),'#fff5d7');}}else if(e.kind==='remove'||e.kind==='log'){const typ=flavorOf(e.removed);if(q.u<.72&&TYPES[typ])scoopEffect2D(ctx,typ,x+.42*q.u,y-.18-e.height*(1-q.u)-q.rise,.15*(1-.30*q.u));else if(TYPES[typ])splat2D(ctx,x+.42,y+.16,hex(TYPES[typ].color),.8);ring(x,y+.10,q.radius,1,e.kind==='log'?'#a16b45':'#b8e4dc',.045,q.fade);}else if(e.kind==='drop'){if(q.u<.65){ctx.beginPath();ctx.moveTo(x,y-.85*(1-q.u/.65));ctx.lineTo(x,y-.85*(1-q.u/.65)-.16);ctx.strokeStyle='#fff9e9';ctx.lineWidth=.055;ctx.lineCap='round';ctx.stroke();circ(x,y-.85*(1-q.u/.65),.065,'#fff9e9','#bcad94');}else splat2D(ctx,x,y,'#fff8e8',.8+q.u*.35);}else if(e.kind==='clash'||e.kind==='ruined'){ring(x,y,q.radius,1,e.kind==='clash'?'#ff4059':'#fff8e8',.07,q.fade);}else if(e.kind==='enter'||e.kind==='exit'){ring(x,y,q.radius,1,e.kind==='enter'?'#fff9dd':e.ok?'#4fc674':'#f24962',.055,q.fade);}ctx.restore();}
 for(const d of deliveries.items){const q=deliverySample(d.point,d.age),x=q.x,z=q.z,rim={express:'#ffb54a',cluster:'#a795ff',preloaded:'#55e0b8',standard:'#e4bf86'}[d.type];coneArt(ctx,x,z,d.stack,{rim,scale:q.scale,flavor:flavorOf,dirty:isDirty});if(!q.revealed)continue;const ringAge=Math.min(1,q.stampAge/BEAT);ring(x,z,.18+.48*ringAge,1,d.ok?'#4fc674':'#f24962',.055,1-ringAge);ctx.save();ctx.globalAlpha=q.opacity;const y=z-.46-d.stack.length*.28;circ(x,y,.23,d.ok?'#39794c':'#ae464b','#fff4d9');ctx.strokeStyle='#fff4d9';ctx.lineWidth=.041;ctx.lineCap='round';ctx.beginPath();if(d.ok){ctx.moveTo(x-.11,y);ctx.lineTo(x-.03,y+.08);ctx.lineTo(x+.12,y-.09);}else{ctx.moveTo(x-.085,y-.085);ctx.lineTo(x+.085,y+.085);ctx.moveTo(x+.085,y-.085);ctx.lineTo(x-.085,y+.085);}ctx.stroke();ctx.restore();}
 for(const f of cueFX){const q=cueSample(f.kind,f.age,reduced);ctx.save();ctx.translate(f.x+.32,f.z-.27-Math.max(0,(f.height-.99)*.78)-q.rise*.35);ctx.scale(q.size/64,q.size/64);ctx.globalAlpha=q.alpha;paintCue(ctx,f.kind);ctx.restore();}
 for(const marker of compass)paintCompass2D(ctx,marker,k);
 ctx.restore();}
function tick(t,frame){const ms=last?t-last:0,dt=Math.min(.25,ms/1000||0);last=t;updatePerf(dt,ms);samplePlaytest(dt);if(!session){const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;if(w!==viewportW||h!==viewportH)resize();if(fitPending)fit();else if(framePending)updateViewFrame();}if(browserAR)updateBrowserAR();if(paused){stopSoundtrack();stopAmbience();resetDwell();if(renderer)renderer.render(scene,browserAR?.camera||camera);return;}if(feedbackLife>0){feedbackLife-=dt;if(feedbackLife<=0)$('feedback').hidden=true;}if(orderToastLife>0){orderToastLife-=dt;if(orderToastLife<=0){$('order-toast').hidden=true;$('confetti').replaceChildren();}}updateHold();let arFrame=null;if(session&&frame&&!browserAR){arFrame=readNativeFrame(frame,renderer.xr.getReferenceSpace(),placed?null:hitSource);const vp=arFrame.pose;aimValid=!!vp;if(vp){const p=vp.transform.position,q=vp.transform.orientation;aimOrigin.set(p.x,p.y,p.z);aimDirection.set(0,0,-1).applyQuaternion(new T.Quaternion(q.x,q.y,q.z,q.w)).normalize();}}if(session&&placed&&aimValid){hoverTile=xrHit();if(hold?.source==='xr'&&hold.id!==hoverTile)hold.cancelled=true;const valid=hoverTile>=0&&(!selected||placementPreview(game,hoverTile,selected,selectedPattern)?.valid);$('aim-crosshair').classList.toggle('on-tile',valid);$('aim-crosshair').classList.toggle('invalid-tile',hoverTile>=0&&!valid);}updateDwell(t);
 if(session&&frame&&hitSource&&!placed){reticleVisible=!!arFrame?.placementMatrix;reticle.visible=reticleVisible;if(reticleVisible)updatePlacementPreview(arFrame.placementMatrix);const status=scanMessage();if($('mode').textContent!==status)$('mode').textContent=status;}
 const soundtrackRunning=!document.hidden&&!titleActive&&!paused&&!arLeaving&&arReady()&&$('dialog').hidden&&!guidedFrozen()&&(!testOriginal||!testManual||game.phase!=='run');
 if(soundtrackRunning){
  const rate=activeRate();if(game.phase==='run')deliveryAuto=autoActive();
  acc+=dt*rate;while(acc>=1/60){syncDeliveries(1/60,rate);step(game,1/60);game.events.forEach(effect);acc-=1/60;if(guidedFrozen()){acc=0;break;}}
 }
 syncSoundtrack(soundtrackRunning);syncAmbience(dt);
 if(testOriginal&&game.phase!=='run'&&!deliveries.items.length)finishTest();
 if(!practiceSession&&communityResult&&!completionShown&&game.phase==='won'&&!pendingOrderFeedback&&!deliveries.items.length&&orderToastLife<=0&&$('dialog').hidden)customMenu();
 if(game.phase==='run'&&!testOriginal&&game.spawned>0&&$('start').textContent!=='IN PRODUCTION')$('start').textContent='IN PRODUCTION';
 if(lastPhase!==game.phase&&!(deliveries.items.length&&game.phase!=='run')){lastPhase=game.phase;if(!editable(game)||game.phase==='failed')cancelUpgrade();refresh();if(game.phase==='failed')msg('Too many cones were rejected to meet NEED. Open the report, adjust your stands, then retry.');if(game.phase==='complete')msg('Enough cones matched OUT! Review the report or start the next order.');if(game.phase==='won')msg(practiceSession?'Practice complete! Return to your park or review the cones.':creatorOrder!==null?'Playtest passed. Return to the workshop.':game.customLevel?'Custom park complete!':isBonus(game)?'Bonus order fulfilled!':'All 50 orders fulfilled.');}
 birdWarnings.clear();liveBirds=birdsFor(game);if(game.phase==='run')for(const b of liveBirds)for(const drop of b.drops)if(b.s>=drop&&b.s-drop<=.7){const t=pathAt(drop,b.route);const tile=tileAt(t.x,t.z);if(tile)birdWarnings.add(tile.id);}const autoNow=autoActive();if(!$('auto').hidden){const label=autoFinish?(autoNow?'AUTO '+activeRate()+'×':'AUTO ON'):'AUTO OFF';if($('auto').textContent!==label)$('auto').textContent=label;}updatePaletteTiming();const preview=currentPreview(),covers=coverage(preview);syncPlacementPreview(preview);syncMachines(covers,preview);syncAprons();syncCarriers();syncBirds();syncFX(browserAR&&!aimValid?0:deliveries.items.length?dt:dt*activeRate(),browserAR&&!aimValid?0:dt);syncCues(browserAR&&!aimValid?0:dt);if(!renderer)fallbackFeedback.tick(dt);
 $('undo').hidden=true;
 uiClock+=dt;if(uiClock>.12){updateStats();inspection();uiClock=0;}if(renderer){if(!session)controls.update();renderer.render(scene,browserAR?.camera||camera);}else drawFallback(covers,preview);updateGuided();}
function boardHelpForTile(id){
 const t=TILES[id],m=game.machines[id];
 if(!t)return null;
 if(m){const v=TYPES[m.type],p=PATTERNS[m.pattern||'area'];return {title:v.name+' · '+(m.fixed?'Fixed stand':'Player stand'),body:'Beat '+v.beat+' · '+p.name+'. '+(m.fixed?'Cannot be moved, sold or upgraded.':'Select to see reach. Tap empty grass to move or another ready stand to swap for free. Double tap to sell. Hold to change pattern when unlocked.')};}
 if(isPath(t)){const hazards=[];if(board.logs.some(l=>(l.route||0)===t.route&&l.s===t.s))hazards.push('Log: removes the top scoop once per cone.');if(board.birds.some(b=>(b.route||0)===t.route&&b.drops.includes(t.s)))hazards.push('Bird drop: spoils the top scoop if a bird and cone meet here.');const title=t.kind==='entrance'?'Entrance':t.kind==='exit'?'Exit':'Path '+(t.route?'B':'A')+' · Tile '+t.s;return {title,body:hazards.join(' ')||(t.kind==='entrance'?'The transparent cones show what enters next. They land on the beat but can only receive scoops once they enter.':t.kind==='exit'?'The order checks the final scoop stack here.':'Tile flashes show the 1×, Beat 1 reference. A cone’s entry beat and speed change when it reaches this tile. Stands act on their own beat.')};}
 return {title:t.kind==='empty'?'Buildable grass':t.kind==='lawn'?'Restricted grass':t.kind==='obstacle'?'Scenery':'Park terrain',body:t.kind==='empty'?'Player stands can be built here. Pick a flavor and preview its coverage.':'This tile cannot hold a player stand.'};
}
installContextHelp({root:overlay,strip:$('context-strip'),hoverDelay:225,resolver:gameHelp,context:()=>({unlocked:k=>unlocked(game,k),custom:!!game.customLevel,upgrades:upgradesEnabled(game)})});onCanvas('pointermove',e=>{mouseBoard=e.pointerType==='mouse'&&!e.buttons;});onCanvas('pointerleave',()=>{mouseBoard=false;resetDwell();});window.addEventListener('pointerdown',e=>{activePointers.add(e.pointerId);mouseBoard=false;resetDwell();},true);for(const type of ['pointerup','pointercancel'])window.addEventListener(type,e=>{activePointers.delete(e.pointerId);mouseBoard=false;resetDwell();},true);for(const type of ['keydown','click'])window.addEventListener(type,()=>{mouseBoard=false;resetDwell();},true);window.addEventListener('blur',()=>{activePointers.clear();dwellPointer=false;mouseBoard=false;resetDwell();});clearOrderFeedback();reportCollapsed=!!viewHandoff?.reportCollapsed;refresh();
if(game.layoutRefund){persist();msg('Restricted lots updated. $'+game.layoutRefund+' refunded for stands outside the new plots.');}feedbackLife=3.2;if(shareError){msg(shareError);$('dialog-kicker').textContent='INVALID PARK';$('dialog-title').textContent='This park cannot be loaded';$('dialog-body').textContent=shareError;$('closeHelp').textContent='RETURN TO CAMPAIGN';guideAfter=()=>openParkFragment('');$('dialog').hidden=false;}else if(viewHandoff){msg(renderer?'3D view':'2D view');if(!renderer&&!force2D)msg('3D is unavailable on this device. Continue in 2D.');}else if(game.customLevel){customMenu(true);}else showTitleScreen();if(!session)fit();startViewLoop();
+masteryCost+' of );$('mastery').title='Optional mastery: all cones correct, peak player stand value at most $'+w.par+' and peak player stand count at most '+w.cartPar+', no changes during production. Fixed stands do not count.'+(referenceBenchmark(game)?' Gold star: all cones correct; beat the reference ($'+referenceBenchmark(game)[0]+', '+referenceBenchmark(game)[1]+' stands) without exceeding either. Live edits allowed.':'');
 $('test').hidden=!debugTools&&!testOriginal;$('test').disabled=paused||!placed||(!planning&&!testOriginal);$('test').textContent=testOriginal?(testManual?'RUN TEST':'MANUAL'):'TEST CONE';$('test-step').hidden=!testOriginal;$('test-step').disabled=paused;$('test-skip').hidden=!testOriginal;$('test-skip').disabled=paused;$('test-variant').hidden=!debugTools||!!testOriginal||specs.length<2;$('test-variant').disabled=!planning;$('test-variant').textContent='INPUT '+(specs.findIndex(s=>s.i===testIndex)+1); $('layout-undo').hidden=!planning;$('layout-redo').hidden=!planning;$('clear-layout').hidden=!planning;$('levels').hidden=!practiceSession&&(!!testOriginal||game.phase==='run');$('layout-undo').disabled=!planning||!undoLayouts.length;$('layout-redo').disabled=!planning||!redoLayouts.length;$('clear-layout').disabled=!planning;$('levels').disabled=paused||!!testOriginal||!practiceSession&&game.phase==='run';refreshPathPanel(w,planning);
 $('level').textContent=game.customLevel?game.customLevel.name:'LEVEL '+String(levelIndex(game)+1).padStart(2,'0');$('park-title').hidden=!!game.customLevel&&!w.title;$('park-title').textContent=game.customLevel?(w.title||''):LEVEL_DEFS[levelIndex(game)].name+(isBonus(game)?' · '+w.title:'');$('levels').textContent=game.customLevel?'PARK':'LEVELS';$('wave').textContent=(isBonus(game)?'BONUS ':'ORDER ')+String(orderIndex(game)+1).padStart(2,'0');const d=currentDifficulty();$('order-difficulty').innerHTML=difficultyMarkup(d);$('order-difficulty').hidden=!!practiceSession;$('practice-objective').hidden=!practiceSession;$('practice-objective').textContent=practiceSession?.lesson.prompt||'';$('mastery').hidden=!!practiceSession;if(practiceSession){$('level').textContent='SUNDAE SCHOOL';$('wave').textContent='PRACTICE';$('park-title').hidden=false;$('park-title').textContent=practiceSession.lesson.title;$('levels').textContent='EXIT PRACTICE';}$('order-info').hidden=!!practiceSession||!!testOriginal||(!game.customLevel&&!isBonus(game)&&!orderSolutionCounts(game));$('order-info').disabled=paused||!!practiceSession||!!testOriginal;updateStats();palette();inspection();
 const replay=$('replay-order');replay.hidden=!!testOriginal||!['complete','won'].includes(game.phase);replay.disabled=paused||!arReady();const b=$('start');b.hidden=game.phase==='run'&&!testOriginal;b.textContent=testOriginal?'TESTING':({plan:'START ORDER',run:game.spawned===0?'PREPARING…':'IN PRODUCTION',failed:'RETRY ORDER',complete:!game.customLevel&&orderIndex(game)===ORDERS_PER_LEVEL-1?'NEXT LEVEL':'NEXT ORDER',won:game.customLevel?'PARK RESULTS':!isBonus(game)&&bonusUnlocked(progressData)?'BONUS ORDERS':'LEVELS'})[game.phase];if(practiceSession&&game.phase==='won')b.textContent='RETURN TO PARK';else if(creatorOrder!==null&&['complete','won'].includes(game.phase))b.textContent='RETURN TO EDITOR';b.disabled=paused||!!testOriginal||game.phase==='run'||!arReady();$('pause').hidden=game.phase!=='run';$('stop').hidden=game.phase!=='run';$('pause').disabled=game.phase!=='run';$('stop').disabled=paused||game.phase!=='run';for(const id of ['speed','fit','ar','audio','metronome','music','reset','help','welcome','hint','undo'])$(id).disabled=paused||(!!testOriginal&&['reset','help','welcome','hint','ar'].includes(id));$('hint').disabled=paused||!!testOriginal||!['plan','run','failed'].includes(game.phase);$('pause').textContent=paused?'▶':'Ⅱ';$('pause').setAttribute('aria-label',paused?'Resume':'Pause');$('speed-value').textContent=mult+'×';$('speed').setAttribute('aria-label','Game speed '+mult+'×. Change speed');$('auto').hidden=game.phase!=='run'||!!testOriginal;$('auto').disabled=paused;$('auto').setAttribute('aria-pressed',String(autoFinish));document.body.dataset.phase=game.phase;document.body.classList.toggle('custom-park',!!game.customLevel);document.body.classList.toggle('practice-park',!!practiceSession);$('reset').title=practiceSession?'Restart practice park':game.customLevel?'Restart this park':'Restart campaign';$('reset').setAttribute('aria-label',$('reset').title);document.body.classList.toggle('test-active',!!testOriginal);$('planning-tools-placeholder')?.remove();
 renderAttemptReport();if(['failed','complete','won'].includes(game.phase)){$('results-content').innerHTML='<strong>'+ (game.phase==='won'?(practiceSession?'✓ Practice complete!':isBonus(game)?'✓ Bonus order passed!':game.customLevel?'✓ All orders complete!':'✓ Campaign complete!'):game.phase==='complete'?'✓ Order passed.':'× Order failed. NEED can no longer be met. Select a rejected cone to see why.')+'</strong> '+game.correct+'/'+w.count+' correct.'+((game.phase==='complete'||game.phase==='won')&&!practiceSession&&!(game.customLevel&&game.customLevel.orders[game.wave+1]?.money!==undefined)?' +$'+1:'')+(game.phase!=='failed'&&!practiceSession?'<span class="earned"> · '+[['perfect','✓ Perfect'],['efficient','$ Budget'],['compact','▪ Compact'],['steady','◇ Steady']].map(([k,v])=>'<span class="mastery-badge '+(mastery(game)[k]?'earned-badge':'missed-badge')+'">'+v+'</span>').join('')+(goldMastery(game)?'<span class="mastery-badge gold-star" title="Beat the reference layout">★ Gold</span>':'')+'</span>':'')+(game.results.some(x=>!x.ok)?'<div class="diagnosis-summary">'+Object.entries(orderDiagnosis(game.results)).map(([k,n])=>DIAGNOSIS_LABELS[k]+' · '+n).join(' / ')+'</div>':'')+'<div class="resultlist">'+game.results.map(x=>'<button class="'+(x.ok?'pass':'fail')+'" data-result="'+x.id+'" title="Cone '+(x.id+1)+' · '+(x.ok?'accepted':rejectionReason(x))+'">'+(x.stack.length?x.stack.map(shape).join(''):'EMPTY')+'</button>').join('')+'</div>';}
}
$('results').addEventListener('click',e=>{if(paused)return;let b=e.target.closest('[data-result]');if(!b)return;let x=game.results.find(x=>x.id===Number(b.dataset.result));if(x)trace(x);});
function modifierMarkup(keys,w=null){return keys.map(k=>'<section class="guide-lesson"><h3>'+MODIFIER_LESSONS[k][0]+'</h3><p>'+MODIFIER_LESSONS[k][1]+'</p>'+modifierVisual(k,stackText,w)+'</section>').join('');}

function guidedAllowsTile(id){if(titleActive)return false;const st=tutorialStep(guided);return !guided||['tile','hold'].includes(st?.action)&&tileAt(st.target.x,st.target.z)?.id===id;}
function guidedFrozen(){return tutorialStep(guided)?.action==='observe'&&guided.observed&&game.phase==='run';}
function hideGuided(){const el=$('guided-overlay');el.hidden=true;lastGuidedStep=null;}
function completeGuided(){if(!guided||game.phase!=='won')return;if(!tutorialProgress.done.includes(guided.id))tutorialProgress.done.push(guided.id);saveTutorial(storage,tutorialProgress);exitPractice();}
function skipGuided(){if(!guided)return;if(guided.mandatory){tutorialProgress.skipped=true;saveTutorial(storage,tutorialProgress);}exitPractice();}
function guidedRect(target){
 if(target.coverage){const t=tileAt(...target.coverage),m=game.machines[t?.id];if(!t||!m)return null;const rects=[t,...machineCover(t.id,m,board)].map(q=>guidedRect({x:q.x,z:q.z})).filter(Boolean);if(!rects.length)return null;const x=Math.min(...rects.map(r=>r.x)),y=Math.min(...rects.map(r=>r.y)),right=Math.max(...rects.map(r=>r.x+r.w)),bottom=Math.max(...rects.map(r=>r.y+r.h));return {x,y,w:right-x,h:bottom-y};}
 if(target.selector){const el=document.querySelector(target.selector);if(!el||el.closest('[hidden]'))return null;const r=el.getBoundingClientRect();return r.width&&r.height?{x:r.left-5,y:r.top-5,w:r.width+10,h:r.height+10}:null;}
 const t=target.eventTile?TILES[guided.eventTile]:tileAt(target.x,target.z);if(!t)return null;
 const bounds=canvas.getBoundingClientRect();if(!renderer){const p=fallbackLayout(),k=p.k;return {x:bounds.left+p.x+(t.x-.55)*k,y:bounds.top+p.y+(t.z-.55)*k,w:k*1.1,h:k*1.1};}
 root.updateMatrixWorld(true);camera.updateMatrixWorld(true);const points=[];
 for(const x of [-.52,.52])for(const z of [-.52,.52])for(const y of [0,game.machines[t.id]?1.85:target.eventTile ? .9 : .15]){const v=new T.Vector3(t.x+x,y,t.z+z);root.localToWorld(v);v.project(camera);points.push({x:bounds.left+(v.x+1)*bounds.width/2,y:bounds.top+(1-v.y)*bounds.height/2});}
 const xs=points.map(p=>p.x),ys=points.map(p=>p.y);return {x:Math.min(...xs)-5,y:Math.min(...ys)-5,w:Math.max(...xs)-Math.min(...xs)+10,h:Math.max(...ys)-Math.min(...ys)+10};
}
let lastGuidedStep=null;
function showGuidedRecovery(st){$('guided-overlay').hidden=false;$('guided-mask').setAttribute('d','');$('guided-spot').hidden=true;$('guided-card').style.left='8px';$('guided-card').style.top='8px';$('guided-step').textContent='SUNDAE SCHOOL';$('guided-title').textContent=st.title;$('guided-body').textContent=st.body+' Re-centering the park…';$('guided-next').hidden=true;lastGuidedStep=null;}
function updateGuided(){
 if(!guided||!$('dialog').hidden){hideGuided();return;}
 let st=tutorialStep(guided);if(!st){hideGuided();return;}
 if(st.action==='route'&&game.routeChoice===1){advanceTutorial(guided,'route');st=tutorialStep(guided);}
 if(st.action==='palette'&&selected==='mango'){advanceTutorial(guided,'palette');st=tutorialStep(guided);}
 if(st.action==='hold'&&upgradeChoice?.uid){advanceTutorial(guided,'hold');st=tutorialStep(guided);}if(st.action==='pattern'&&game.machines[tileAt(-3,2)?.id]?.pattern==='north'){advanceTutorial(guided,'pattern');st=tutorialStep(guided);}
 if(st.action==='tile'){const t=tileAt(st.target.x,st.target.z),m=game.machines[t?.id],e=st.expect;if(t&&(e.inspect?inspect===t.id:m?.type===e.type&&(!e.empty||!game.machines[tileAt(...e.empty)?.id]))){advanceTutorial(guided,'tile');st=tutorialStep(guided);}}
 if(st.action==='start'&&['run','won'].includes(game.phase)){advanceTutorial(guided,'start');st=tutorialStep(guided);}if(st.action==='observe'&&game.phase==='won'){advanceTutorial(guided,'observe');st=tutorialStep(guided);}
 if(game.phase==='failed'&&!pendingOrderFeedback&&!deliveries.items.length){const mandatory=guided.mandatory;switchPracticeBoard(createPracticeGame(guided.id));guided=makeTutorial(guided.id);guided.mandatory=mandatory;lastGuidedStep=null;st=tutorialStep(guided);}
 if(!st||game.phase==='run'&&!(st.action==='observe'&&guided.observed)||st.action==='finish'&&(game.phase!=='won'||pendingOrderFeedback||deliveries.items.length)){hideGuided();return;}
 const el=$('guided-overlay'),r=guidedRect(st.target);if(!r){if(st.action==='observe'){advanceTutorial(guided,'observe');hideGuided();return;}fitPending=true;showGuidedRecovery(st);return;}
 el.hidden=false;const w=innerWidth,h=innerHeight,x=Math.max(0,r.x),y=Math.max(0,r.y),right=Math.min(w,r.x+r.w),bottom=Math.min(h,r.y+r.h);if(right<=x||bottom<=y){if(st.action==='observe')advanceTutorial(guided,'observe');else{fitPending=true;showGuidedRecovery(st);return;}hideGuided();return;}
 $('guided-mask').setAttribute('d','M0 0H'+w+'V'+h+'H0Z M'+x+' '+y+'H'+right+'V'+bottom+'H'+x+'Z');
 const spot=$('guided-spot');spot.hidden=false;Object.assign(spot.style,{left:x+'px',top:y+'px',width:(right-x)+'px',height:(bottom-y)+'px'});spot.classList.toggle('action',!['continue','observe'].includes(st.action));
 const card=$('guided-card');if(lastGuidedStep!==st){lastGuidedStep=st;$('guided-step').textContent='SUNDAE SCHOOL · '+(guided.index+1)+' / '+GUIDED_LESSONS[guided.id].length;$('guided-title').textContent=st.title;$('guided-body').textContent=st.body;$('guided-next').hidden=!['continue','observe'].includes(st.action);$('guided-next').textContent=st.action==='observe'?'KEEP WATCHING':'CONTINUE';if(['continue','observe'].includes(st.action))$('guided-next').focus({preventScroll:true});else if(['tile','hold'].includes(st.action)){keyTile=tileAt(st.target.x,st.target.z)?.id??-1;canvas.focus({preventScroll:true});}else document.querySelector(st.target.selector)?.focus({preventScroll:true});}
 const cw=card.offsetWidth,ch=card.offsetHeight;const left=Math.max(8,Math.min(w-cw-8,(x+right-cw)/2));const below=bottom+14,above=y-ch-14;let top=below+ch<=h-8?below:above>=8?above:Math.max(8,Math.min(h-ch-8,(h-ch)/2));Object.assign(card.style,{left:left+'px',top:top+'px'});
}
function guidedInput(e){if(titleActive){const modalOpen=!$('dialog').hidden;if(!(modalOpen?e.target.closest?.('#dialog'):e.target.closest?.('#title-screen'))&&e.key!=='Tab'&&!(modalOpen&&e.key==='Escape')){e.preventDefault();e.stopImmediatePropagation();}return;}if(!guided||!$('dialog').hidden)return;const st=tutorialStep(guided);if(!st)return;const target=e.target;if(target.closest?.('#guided-card'))return;if(e.type==='keydown'&&e.key==='Tab')return;if(e.type==='pointerup'&&target===canvas)return;if(['tile','hold'].includes(st.action)&&target===canvas){if(e.type==='keydown'&&!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','Tab',...(st.action==='hold'?['u','U']:[])].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();}return;}if(['palette','start','finish','pattern','route'].includes(st.action)&&target.closest?.(st.target.selector))return;e.preventDefault();e.stopImmediatePropagation();}
for(const type of ['pointerdown','pointerup','click','keydown'])window.addEventListener(type,guidedInput,true);
$('guided-next').onclick=()=>{const st=tutorialStep(guided);if(st&&['continue','observe'].includes(st.action)){advanceTutorial(guided,st.action);updateGuided();}};
$('guided-skip').onclick=()=>{if(confirm(guided?.mandatory?'Skip guided lessons and return to the campaign?':'Leave this guided practice?'))skipGuided();};


let titlePresentation=null,titlePresentationEpoch=0;
function stopTitlePresentation(){titlePresentationEpoch++;titlePresentation?.();titlePresentation=null;}
function startTitlePresentation(){stopTitlePresentation();const epoch=titlePresentationEpoch;import('./title-presentation.mjs?v=visual10c').then(mod=>{if(titleActive&&epoch===titlePresentationEpoch)titlePresentation=mod.mountTitlePresentation($('title-park'));}).catch(error=>{console.warn('Title presentation unavailable',error);});}
function showTitleScreen(){
 if(game.customLevel||practiceSession||session||game.phase==='run')return;
 titleActive=true;document.body.classList.add('title-active');canvas.inert=true;controls.enabled=false;
 const done=Object.keys(progressData.records||{}).filter(k=>Number(k)<50).length,hasProgress=done>0||!!progressData.checkpoint||tutorialProgress.done.length>0;
 $('title-play').textContent=hasProgress?'CONTINUE':'PLAY';
 $('title-progress').textContent=hasProgress?(isBonus(game)?'Bonus Order '+(orderIndex(game)+1):'Level '+(levelIndex(game)+1)+' · Order '+(orderIndex(game)+1)):'Build stands. Catch the beat.';$('title-meter').value=done;$('title-count').textContent=done+' / 50 campaign orders complete';
 $('title-creator').disabled=!canCreate(progressData);$('title-creator-note').textContent=canCreate(progressData)?'Create and share your own park':'Complete the campaign to unlock';$('title-creator').title=canCreate(progressData)?'Create and share a park':'Complete the campaign to unlock';
 $('title-screen').hidden=false;startTitlePresentation();
}
let titleSubmenu=false;
function leaveTitleScreen(){titleSubmenu=false;$('title-screen').inert=false;stopTitlePresentation();titleActive=false;document.body.classList.remove('title-active');$('title-screen').hidden=true;canvas.inert=false;controls.enabled=!!renderer&&!session;fitPending=true;}
$('title-play').onclick=()=>{leaveTitleScreen();if(['plan','failed'].includes(game.phase)){if(pendingLesson(tutorialProgress,game.wave,progressData.records)){showGuide(true);}else if(!controlSeen.standard&&!tutorialProgress.done.length&&!tutorialProgress.skipped)showControls(renderer?'standard':'flat',()=>showGuide(true),true);else showGuide(true);}else refresh();};
$('title-practice').onclick=()=>{titleSubmenu=true;renderPractice();};
$('title-orders').onclick=()=>{titleSubmenu=true;drawLevels('campaign');};
$('title-creator').onclick=()=>{if(canCreate(progressData))location.href='./creative.html';};
$('title-community').onclick=()=>{titleSubmenu=true;showPassport();};

function showModifierIntro(){showGuide(true,false,false);}
function guideSteps(steps){return '<ul class="guide-steps">'+steps.map(step=>'<li>'+step+'</li>').join('')+'</ul>';}
$('welcome').onclick=()=>{if(!paused&&!testOriginal&&$('dialog').hidden){logPlaytest('welcome');showGuide(true,true);}};
function showGuide(intro=false,replay=false,includeLevel=true){if(intro&&!replay&&!practiceSession&&!game.customLevel&&!isBonus(game)&&!debugSession&&!session&&['plan','failed'].includes(game.phase)){const id=pendingLesson(tutorialProgress,game.wave,progressData.records);if(id&&canEnterPractice()){enterPractice(id,true);return;}}if(practiceSession){showPracticeBrief(!intro);return;}
 if(paused||debugOpen||testOriginal)return;if(!intro){logPlaytest('guide');hold=null;lastTap=null;guideFirst=null;guideAfter=null;guideMode='rules';renderRules(false);return;}guideMode=null;guideAfter=null;guideFirst=null;renderOrderBrief(replay,includeLevel);
}
function rhythmGuide(){return '<div class="rhythm-guide" aria-label="Four repeating tile colors, one per beat"><strong>Watch the four beats</strong><div class="rhythm-tiles">'+Array.from({length:8},(_,i)=>'<span style="--sand:'+pathBeatColorHex(i)+'">'+(i%4+1)+'</span>').join('')+'</div><p>Each color repeats every four tiles. Flashes show the 1×, Beat 1 reference, not a prediction. All cones land on a beat; speed and entry beat change which tiles they reach.</p></div>';}
function cueGuide(){
 const items=[['add:mango','Scoop added (flavor color)',0],['capped','Cherry blocked a scoop',1],['clash','Two stands cancelled',0],['empty','Empty cone · nothing to process',1],['removed','Top scoop removed',4],['log','Log knocked off a scoop',board.logs.length?0:99],['ruined','Bird spoiled a scoop',board.birds.length?0:99]].filter(([key,,level])=>key==='log'?board.logs.length:key==='ruined'?board.birds.length:game.customLevel?(['capped','empty'].includes(key)?unlocked(game,'cherry')||unlocked(game,'reclaim')||board.fixtures.some(f=>f.type==='cherry'||f.type==='reclaim'):key==='removed'?unlocked(game,'reclaim')||board.fixtures.some(f=>f.type==='reclaim'):true):(isBonus(game)?9:levelIndex(game))>=level);
 return items.length?'<h3>What happened?</h3><div class="cue-guide">'+items.map(([k,label])=>'<div><img alt="" src="'+cueCanvas(k).toDataURL()+'"><span>'+label+'</span></div>').join('')+'</div>':'';
}
// One route through the briefing for sequential progression, order picker, resume and welcome replay.
function renderOrderBrief(replay=false,includeLevel=true){
 const body=$('dialog-body'),w=orderFor(game),special=!!game.customLevel||isBonus(game),index=levelIndex(game),lesson=LEVEL_LESSONS[index];
 const brief=special?null:campaignBriefing(game.wave,modifierSeen,{replay,includeLevel});
 const keys=modifiersFor(w),detail=brief?brief.detailed:keys,reminders=brief?brief.reminders:[];
 previewConfirmed=-1;hold=lastTap=null;cancelUpgrade();body.classList.remove('custom-park-menu');
 $('dialog-kicker').textContent=(game.customLevel?'CUSTOM PARK':isBonus(game)?'BONUS · '+LEVEL_DEFS[index].name:'LEVEL '+String(index+1).padStart(2,'0')+' · '+LEVEL_DEFS[index].name)+' · ORDER '+String(orderIndex(game)+1).padStart(2,'0');
 $('dialog-title').textContent=brief?.order===0?lesson.title:brief?.first.length===1?MODIFIER_LESSONS[brief.first[0]][0]:'Ready to scoop?';
 const focus=brief?.focus||(isBonus(game)?w.idea:'Each park has its own stands, money and rules. Compare IN and OUT before building.');
 body.innerHTML='<p class="brief-focus">'+focus+'</p>'+orderLesson(w,stackText,game.routeChoice)+modifierMarkup(detail,w);
 // Familiar rules are short reminders, while a first use always has its full visual.
 if(reminders.length)body.insertAdjacentHTML('beforeend','<section class="guide-lesson"><h3>Remember</h3>'+guideSteps(reminders.map(k=>MODIFIER_LESSONS[k][1]))+'</section>');
 if(brief?.levelLesson){
  body.insertAdjacentHTML('beforeend',guideSteps(lesson.steps)+(index===0?'<div data-timing-demo>'+timingLesson()+'</div>'+patternLesson(patternDiagram,false):index===9?'':mechanicLesson(index,stackText,patternDiagram)));
 }
 if(brief?.first.includes('slow')||brief?.first.includes('fast')||brief?.practice)body.insertAdjacentHTML('beforeend',practiceLink(brief.practice));
 if(special){
  if(game.customLevel&&game.wave>0&&resetsCustomLayout(game.customLevel,game.wave))body.insertAdjacentHTML('beforeend','<p class="brief-focus">Fresh layout for this order: player stands reset, fixed stands remain. Starting budget: $'+customOrderBudget(game.customLevel,game.wave)+'.</p>');
  if(game.customLevel)body.insertAdjacentHTML('beforeend','<div data-timing-demo>'+timingLesson()+'</div>'+(upgradesEnabled(game)?'':patternLesson(patternDiagram,false)));
  for(const i of parkMechanicLessons(w,board,{cherry:unlocked(game,'cherry'),unscoop:unlocked(game,'reclaim'),upgrades:upgradesEnabled(game)}))body.insertAdjacentHTML('beforeend',mechanicLesson(i,stackText,patternDiagram));
 }
 pendingModifiers=keys;$('closeHelp').textContent=replay?'CLOSE':"LET'S PLAY";$('dialog').hidden=false;body.scrollTop=0;
}
function renderRules(){if(practiceSession){showPracticeBrief(true);return;}$('dialog-body').classList.remove('custom-park-menu');
 previewConfirmed=-1;hold=null;lastTap=null; cancelUpgrade();const index=levelIndex(game),w=orderFor(game),quota='Get '+need(w)+' of '+w.count+' cones right.';
 $('dialog-kicker').textContent='HELP';
 $('dialog-title').textContent='How to play';
 $('dialog-body').innerHTML=(game.customLevel?'<p>Complete all orders in this custom park.</p>':isBonus(game)?'<p>Get all six cones right using any stand or pattern. Bonus orders have separate budgets.</p>':'<p>Finish five orders to reach the next level.</p>')+(game.customLevel?parkMechanicLessons(w,board,{cherry:unlocked(game,'cherry'),unscoop:unlocked(game,'reclaim'),upgrades:upgradesEnabled(game),reference:true}).filter(i=>i!==6).map(i=>mechanicLesson(i,stackText,patternDiagram)).join(''):LEVEL_LESSONS.slice(0,isBonus(game)?10:index+1).map((l,i)=>'<section class="guide-lesson"><small>LEVEL '+String(i+1).padStart(2,'0')+' · '+LEVEL_DEFS[i].name+'</small><h3>'+l.title+'</h3>'+guideSteps(l.steps)+mechanicLesson(i,stackText,patternDiagram)+'</section>').join(''))+'<h3>Order of operations</h3>'+ORDER_OF_OPERATIONS.map(([t,desc],i)=>'<section class="operation-step"><b>'+(i+1)+'</b><div><strong>'+t+'</strong><p>'+desc+'</p></div></section>').join('')+'<p>Need a hand? Use the question mark for the guide, chat bubble for the order introduction, and lightbulb for a hint.</p><h3>Remember</h3>'+guideSteps([
 quota,
 'AUTO speeds up travel to 4× when no remaining stand or hazard can affect a cone. Turn it off to keep your chosen playback speed.',
 'Mastery is optional. Perfect: all cones correct. Budget: peak player stand value $'+w.par+' or less. Compact: peak player stand count '+w.cartPar+' or fewer. Steady: no placement, movement, swap, sale or upgrade during production. Fixed stands count toward neither limit.',
 'Pass an order to earn $1. Selling or clearing player stands refunds their full cost; a move or swap is free.',
 ...(referenceBenchmark(game)?['Gold: every cone correct and improve the reference layout’s spending or stand count without exceeding either. Live edits are allowed.']:[]),
 'Transparent cones before IN show the upcoming cones and their incoming scoops. They hop on the same beat as moving cones, but stands cannot serve them until they enter. Gray pavers after OUT are delivery spaces.',
 'Start Order waits for current construction to finish and the first cone’s entry beat. If too many cones are rejected to meet NEED, the order stops early. Retry with the same layout and money.',
 'During an order, new or moved stands trigger starting in the next four-beat segment.',
 'If two or more stands target the same cone on the same beat, none works, even if one would do nothing.',
 'The segment bar shows four beats; the timing groups flash when their stands trigger. Cones are lowest in their hop on the beat; a stand still needs its own trigger beat and reach.',
 'Ticket stopwatch: ½×, 1× or 2× is movement in tiles per beat. Playback stopwatch beside the camera: 1×, 2× or 4× changes the game clock only.',
 'Select a result to inspect the cone’s history. Close the attempt report with × and reopen it with the report icon. Undo and redo layout changes while planning.',
 'STOP ends the current attempt. You keep your stands and money. Start Order or Retry Order begins a new attempt.',
 ...(game.customLevel?['Some custom orders reset the player layout or set a new budget, overriding money carried forward. Check the order introduction.']:['Each new level has a new board and starting money.']),
 'Sound effects, Metronome and Music have separate mute buttons. Beat ticks get louder when music is muted.'
 ])+'<h3>Other controls</h3>'+guideSteps([
 'Keyboard: arrows to move, Enter to act, Delete to sell, Escape to clear.',
 'AR: scan a surface or aim at the printed target, then tap the green marker. Reset Camera lets you place the park again.',
 'Help appears at the top of the screen. Hover or keyboard-focus controls; rest the mouse over a tile for one second, or aim the AR reticle for two seconds. Move away or interact to dismiss.'
 ]);
 const basics=orderLesson(w,stackText,game.routeChoice)+'<div data-timing-demo>'+timingLesson()+'</div>'+patternLesson(patternDiagram,upgradesEnabled(game));
 $('dialog-body').insertAdjacentHTML('beforeend','<h3>Cone modifiers</h3>'+modifierMarkup(game.customLevel?modifiersFor(w):isBonus(game)?[...new Set(WAVES.flatMap(modifiersFor))]:lessonsThrough(game.wave),game.customLevel?w:null));
 $('dialog-body').insertAdjacentHTML('afterbegin',guideTabs('rules')+basics+rhythmGuide()+cueGuide());
 $('closeHelp').textContent='CLOSE';$('dialog').hidden=false;$('dialog-body').scrollTop=0;
}
const controlIcons={
 orbit:'<path d="M5 8a8 8 0 1 1 0 8m0-8V3M5 8h5"/>',
 scan:'<path d="M4 7V4h4m8 0h4v4m0 8v4h-4m-8 0H4v-4"/><ellipse cx="12" cy="12" rx="5" ry="3"/>',
 place:'<path d="M4 14 12 10l8 4-8 4-8-4Zm0 0v4l8 4 8-4v-4M12 3v7m-3-4 3-3 3 3"/>',
 move:'<path d="M4 12h16M4 12l4-4m-4 4 4 4m12-4-4-4m4 4-4 4"/>',
 hold:'<circle cx="12" cy="12" r="9" stroke-dasharray="4 2"/><circle cx="12" cy="12" r="4" fill="currentColor"/>',
 double:'<path d="M8 5v4m-2-2h4m7-2v4m-2-2h4M5 14l3 5h8l3-5M8 19v2m8-2v2"/><circle cx="8" cy="12" r="1.5"/><circle cx="17" cy="12" r="1.5"/>',
 play:'<path d="m8 5 12 7-12 7Z" fill="currentColor"/>'
};
function practiceChoices(){return availablePractice(levelIndex(game),orderIndex(game),!!game.customLevel||isBonus(game));}
function canEnterPractice(){return !practiceSession&&practiceAllowed(game,{paused,debug:debugOpen,test:!!testOriginal,pending:!!pendingOrderFeedback||deliveries.items.length>0,creator:!!customTestID});}
function practiceLink(id){if(practiceSession||customTestID||!id)return '';const latest=practiceChoices().find(x=>x.id===id);return latest?'<button class="practice-launch" data-practice-open="'+latest.id+'" '+(!canEnterPractice()?'disabled':'')+'>PLAY A PRACTICE PARK · '+latest.title+'</button><p class="control-intro">Try the mechanic in a short, real park. Your current layout and progress stay safe.</p>':'';}
function renderPractice(){if(practiceSession){showPracticeBrief(true);return;}guideMode='practice';guideFirst=null;guideAfter=null;const body=menuBase('SUNDAE SCHOOL','Practice parks');const choices=practiceChoices(),allowed=canEnterPractice();body.innerHTML=guideTabs('practice')+'<p class="control-intro">Learn by playing! Each park is a short order using the real stands, cones, paths, and controls. Return to your own park any time.</p>';
 if(!allowed)body.append(menuNode('p','Finish or stop the current order before starting practice. Practice is unavailable during creator tests.','control-intro'));
 const list=menuNode('div','','practice-list');for(const e of choices){const button=menuNode('button','','practice-card'),desc=menuNode('span','','practice-card-copy');button.dataset.practiceOpen=e.id;button.disabled=!allowed;desc.append(menuNode('strong',e.title),menuNode('small',e.prompt));button.append(parkThumbnail(practicePark(e.id)),desc);list.append(button);}body.append(list);menuButton(body,'RESET GUIDED LESSONS',()=>{if(confirm('Reset guided lesson progress? Campaign progress is unchanged.')){tutorialProgress={done:[],skipped:false};saveTutorial(storage,tutorialProgress);renderPractice();}});
 $('closeHelp').textContent=titleActive?'CLOSE':'BACK TO PARK';$('dialog').hidden=false;body.scrollTop=0;
}
function showPracticeBrief(tabs=false){if(!practiceSession||paused)return;const e=practiceSession.lesson;guideMode='practice';guideFirst=null;guideAfter=null;const body=menuBase('SUNDAE SCHOOL · PRACTICE',e.title);if(tabs)body.insertAdjacentHTML('beforeend',guideTabs('practice'));body.append(menuNode('p',e.prompt,'practice-brief-goal'));body.insertAdjacentHTML('beforeend',orderLesson(orderFor(game),stackText,game.routeChoice));body.append(menuNode('p',e.tip),menuNode('p','Use the regular game controls. There is no penalty for a missed order; adjust the layout and try again.','control-intro'));menuButton(body,'RETURN TO MY PARK',exitPractice);$('closeHelp').textContent=game.phase==='won'?'REVIEW PARK':'LET’S PLAY';$('dialog').hidden=false;body.scrollTop=0;}
function switchPracticeBoard(g){cancelUpgrade();clearOrderFeedback();clearFX();clearHistory();closeTrace();selected=null;selectedPattern='area';inspect=keyTile=hoverTile=-1;hold=lastTap=null;previewConfirmed=-1;hintStep=testIndex=0;acc=0;lastPhase='';birdWarnings.clear();liveBirds=[];game=g;rebuildBoard();refresh();}
function enterPractice(id,mandatory=false){if(!canEnterPractice())return;const fromTitle=titleActive&&titleSubmenu;const lesson=practiceChoices().find(e=>e.id===id);if(!lesson)return;const training=createPracticeGame(id);titleSubmenu=false;if(titleActive)leaveTitleScreen();logPlaytest('practice');persist();guideAfter=null;closeDialog();practiceSession={lesson,game,fromTitle,reportCollapsed,selected,selectedPattern,inspect,keyTile,hoverTile,undoLayouts,redoLayouts,traceResult,traceHighlights:[...traceHighlights],hintStep,testIndex,debugTools,mult,autoFinish};debugTools=false;mult=1;autoFinish=false;switchPracticeBoard(training);msg('Practice park · '+lesson.prompt);if(!session&&GUIDED_LESSONS[id]){guided=makeTutorial(id);guided.mandatory=mandatory;updateGuided();}else{showPracticeBrief();$('dialog-title').focus({preventScroll:true});}}
function exitPractice(){if(!practiceSession||paused)return;const saved=practiceSession,mandatory=guided?.mandatory;guided=null;hideGuided();guideAfter=null;closeDialog();practiceSession=null;switchPracticeBoard(saved.game);reportCollapsed=saved.reportCollapsed;({selected,selectedPattern,inspect,keyTile,hoverTile,undoLayouts,redoLayouts,hintStep,testIndex,debugTools,mult,autoFinish}=saved);if(saved.traceResult){trace(saved.traceResult);for(const id of saved.traceHighlights)traceHighlights.add(id);}refresh();msg('Back to your park. Your layout, money and progress are unchanged.');if(!session)canvas.focus({preventScroll:true});if(saved.fromTitle)showTitleScreen();else if(mandatory)showGuide(true);}
function resetPractice(){if(!practiceSession||paused)return;const mandatory=guided?.mandatory;switchPracticeBoard(createPracticeGame(practiceSession.lesson.id));msg('Practice restarted. Your original park is unchanged.');if(guided){guided=makeTutorial(practiceSession.lesson.id);guided.mandatory=mandatory;updateGuided();}else showPracticeBrief();}
function renderPlaytest(){guideMode='playtest';guideAfter=null;guideFirst=null;const body=menuBase('OPTIONAL · LOCAL ONLY','Playtest report'),report=playtestLog.snapshot();body.innerHTML=guideTabs('playtest')+'<p>Help find confusing orders by recording anonymous counts and time spent in this browser. Off by default. Nothing is sent automatically. No layouts, personal details, or timestamps are recorded.</p><p><strong>'+(report.enabled?'Recording enabled':'Recording off')+'</strong> · '+report.orders.length+' orders recorded</p>';
 menuButton(body,report.enabled?'STOP RECORDING':'ENABLE RECORDING',()=>{const ok=playtestLog.setEnabled(!playtestLog.enabled);logVisit=null;renderPlaytest();if(!ok)$('dialog-body').append(menuNode('p','Storage unavailable. Export before closing.'));});
 menuButton(body,'DOWNLOAD PLAYTEST REPORT',()=>{playtestLog.flush();const blob=new Blob([JSON.stringify(playtestLog.snapshot(),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='scoop-loop-playtest.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
 menuButton(body,'CLEAR LOCAL REPORT',()=>{if(confirm('Clear recorded playtest data? Game progress will not change.')){playtestLog.clear();logVisit=null;renderPlaytest();}});
 $('closeHelp').textContent='BACK TO PARK';$('dialog').hidden=false;body.scrollTop=0;
}
$('dialog-body').addEventListener('click',e=>{const button=e.target.closest('[data-practice-open]');if(button&&!button.disabled)enterPractice(button.dataset.practiceOpen);});
function guideTabs(active){return '<nav class="guide-tabs" aria-label="Help topics">'+[['standard','3D'],['flat','2D'],['ar','AR'],['rules','Game Rules'],['practice','Practice'],['playtest','Playtest']].map(([id,name])=>'<button data-guide-tab="'+id+'" aria-pressed="'+(active===id)+'">'+name+'</button>').join('')+'</nav>';}
function showControls(mode,after=null,first=false){
 previewConfirmed=-1;
 if(!CONTROL_GUIDES[mode]||paused||debugOpen||testOriginal)return;
 cancelUpgrade();hold=null;lastTap=null;hoverTile=-1;guideMode=mode;guideAfter=after;guideFirst=first?mode:null;renderControls(mode);
}
function renderControls(mode){$('dialog-body').classList.remove('custom-park-menu');
 guideMode=mode;const g=CONTROL_GUIDES[mode];$('dialog-kicker').textContent=guideFirst?'GETTING STARTED':'HELP';$('dialog-title').textContent=g.title;
 $('dialog-body').innerHTML=(guideFirst?'':guideTabs(mode))+(guideFirst&&mode!=='ar'?'<p class="control-intro">Your goal: build Ice Cream Stands so enough cones match OUT on the order ticket.</p>':'')+'<p class="control-intro">'+g.intro+'</p><p class="control-intro">Tips appear at the top when you hover or keyboard-focus controls. Use ? for this guide, the chat bubble for your order introduction, and the lightbulb for hints.</p><div class="control-guide">'+g.rows.filter(([icon])=>!guideFirst||['scan','orbit','place','play'].includes(icon)).map(([icon,title,body])=>'<section class="control-row"><div class="control-illustration"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+controlIcons[icon]+'</svg></div><div><h3>'+title+'</h3><p>'+body+'</p></div></section>').join('')+'</div>';
 $('closeHelp').textContent=guideFirst?(mode==='ar'?'ENTER AR':"LET’S PLAY"):'CLOSE';$('dialog').hidden=false;
}

function reset(){if(debugSession){debugReplaceGame(fresh());showGuide(true);return;}cancelUpgrade();clearOrderFeedback();clearFX();hold=null;lastTap=null;game=fresh();hintStep=0;clearHistory();closeTrace();debugSession=false;testIndex=0;progressData={version:3,unlocked:0,records:{},checkpoint:null};persist();rebuildBoard();selected=null;inspect=-1;hoverTile=-1;previewConfirmed=-1;keyTile=-1;paused=false;mult=1;acc=0;syncCarriers();msg('Choose an Ice Cream Stand, then tap an empty grass tile.');refresh();showGuide(true);}
$('replay-order').onclick=()=>{if(paused||!arReady()||!$('dialog').hidden||pendingOrderFeedback||testOriginal||!replayOrderAttempt(game))return;clearHistory();closeTrace();cancelUpgrade();clearOrderFeedback();clearFX();clearCarrierViews();inspect=keyTile=hoverTile=-1;selected=null;hold=lastTap=null;previewConfirmed=-1;hintStep=testIndex=0;acc=0;lastPhase='';persist();refresh();msg('Replay this order. Your stands and money are kept. Adjust the layout, then start again.');};
$('start').onclick=()=>{if(paused||!arReady()||!$('dialog').hidden||pendingOrderFeedback)return;if(practiceSession&&game.phase==='won'){if(guided){if(tutorialStep(guided)?.action!=='finish')return;completeGuided();}else exitPractice();return;}if(creatorOrder!==null&&['complete','won'].includes(game.phase)){returnToEditor();return;}if(game.phase==='won'){drawLevels();return;}if(game.phase==='complete'){clearHistory();closeTrace();testIndex=0;hintStep=0;cancelUpgrade();clearOrderFeedback();clearFX();const before=levelIndex(game);next(game);clearCarrierViews();inspect=-1;selected=null;keyTile=-1;hoverTile=-1;hold=null;lastTap=null;if(levelIndex(game)!==before){rebuildBoard();msg('New level. Build your layout for the first order.');showGuide(true);}else{framePending=true;msg('Review the new order. Reconfigure your stands.');showModifierIntro();}}else if(start(game)){if(guided&&tutorialStep(guided)?.action==='start')advanceTutorial(guided,'start');logPlaytest('attempts');clearFX();previewConfirmed=-1;hoverTile=-1;closeTrace();persist();cancelUpgrade();clearOrderFeedback();inspect=-1;selected=null;selectedPattern='area';hold=lastTap=null;paused=false;acc=0;msg('Production starts on the next eligible beat.');}persist();refresh();};
$('stop').onclick=()=>{if(paused)return;if(testOriginal){finishTest();return;}if(!stop(game))return;logPlaytest('stopped');cancelUpgrade();clearFX();hold=null;lastTap=null;paused=false;acc=0;syncCarriers();msg('Order stopped. Your layout and money are kept. Start again when ready.');persist();refresh();};
function setPaused(value){flatGesture.reset();previewConfirmed=-1;cancelHelpHold(true);cancelPaletteHold();paused=value;if(paused){stopSoundtrack();stopAmbience();clearAudioVoices();}else unlockAudio();hold=null;lastTap=null;hoverTile=-1;cancelUpgrade();canvas.inert=paused;controls.enabled=!!renderer&&!session&&!paused;$('pause-shield').hidden=!paused;$('pause-notice').hidden=!paused;if(paused)overlay.classList.add('game-paused');else overlay.classList.remove('game-paused');if(audioMaster)audioMaster.gain.setTargetAtTime(paused||muted?0:.16,audioCtx.currentTime,.025);if(metronomeMaster)metronomeMaster.gain.setTargetAtTime(paused||metronomeMuted?0:AUDIO_MIX.metro,audioCtx.currentTime,.025);if(musicMaster)musicMaster.gain.setTargetAtTime(paused||musicMuted?0:.055,audioCtx.currentTime,.025);refresh();$('pause').focus?.();}
$('auto').onclick=()=>{if(paused)return;autoFinish=!autoFinish;if(!practiceSession)try{storage?.setItem('ice-cream-park-auto',autoFinish?'on':'off');}catch{}refresh();};$('speed').onclick=()=>{if(paused)return;mult=mult===1?2:mult===2?4:1;refresh();};$('pause').onclick=()=>{if(game.phase==='run'&&$('dialog').hidden)setPaused(!paused);};$('reset').onclick=()=>{if(paused)return;if(practiceSession){if(confirm('Restart this practice park? Your original park is unchanged.'))resetPractice();return;}if(game.customLevel){if(confirm('Restart this custom park? Your unfinished run will be cleared.'))restartCustomPark();return;}if(confirm('Restart from Level 1, Order 1 and clear all stands?'))reset();};const helpButton=$('help');let debugOpen=false,helpHold=null,suppressHelpClick=false;
function cancelHelpHold(suppress=false){if(!helpHold)return;clearTimeout(helpHold.timer);helpHold=null;if(suppress)suppressHelpClick=true;}
function debugStatus(){const status=$('debug-status');if(!status)return;const d=debugProgressSummary(progressData);status.textContent='Phase: '+game.phase+' · Segment: '+(Math.floor(game.pulse/4)+1)+' · Pulse: '+(game.pulse?beatNumber(game.pulse):0)+' · Active cones: '+game.carriers.length+' · Art: '+models.stats().mode+' ('+models.stats().loaded+' loaded, '+models.stats().fallback+' fallback)';$('debug-progress-mode').textContent=debugSession?'Isolated playtest (saved progression unchanged)':'Saved progression';$('debug-progress-summary').textContent='Campaign '+d.campaign.passed+'/50 passed · '+d.campaign.mastery+'/50 mastery · '+d.goldParks+'/10 Gold parks · '+d.campaign.gold+'/50 Gold orders. Bonus '+d.bonus.passed+'/30 passed · '+d.bonus.mastery+'/30 mastery · '+d.bonus.gold+'/30 Gold.';$('debug-restore').disabled=!debugSession;}
function debugProgressDescription(){const p=DEBUG_PROGRESS_PRESETS.find(p=>p.id===$('debug-progress-preset')?.value);if(p)$('debug-progress-description').textContent=p.detail;}
function debugReplaceGame(g){cancelUpgrade();clearOrderFeedback();clearFX();hold=lastTap=null;selected=null;selectedPattern='area';inspect=hoverTile=keyTile=-1;acc=0;hintStep=testIndex=0;lastPhase='';clearHistory();closeTrace();birdWarnings.clear();liveBirds=[];game=g;rebuildBoard();syncCarriers();refresh();if(debugOpen){$('debug-level').value=String(levelIndex(game));$('debug-order').value=String(isBonus(game)?0:orderIndex(game));$('debug-bonus').value=String(isBonus(game)?orderIndex(game):0);debugStatus();}}
async function applyDebugProgress(id){
 if(!isDebugProgressPreset(id)||validationBusy)return false;
 const generation=debugGeneration,original=game,status=$('debug-progress-mode');
 validationBusy=true;status.textContent='Preparing saved progression…';
 const active=()=>debugOpen&&debugGeneration===generation&&game===original;
 try{
  const d=presetDetails(id),plans=d.count>=WAVES.length?await loadReferencePlans():null;
  if(!active())return false;
  const prepared=prepareProgressPreset(id,plans);
  if(!saveProgressPreset(storage,id,prepared)){status.textContent='Unable to save progression. Your campaign was not replaced.';return false;}
  // The ordinary startup path reads this same save. No playtest flags survive.
  try{tabStorage?.removeItem(ACCESS_KEY);}catch{}
  location.reload();return true;
 }catch(e){if(active())status.textContent='Unable to prepare preset: '+e.message;return false;}
 finally{if(debugOpen&&debugGeneration===generation)validationBusy=false;}
}
function restoreDebugProgress(){if(!debugSession)return;const p=loadProgress(storage);debugSession=false;if(mult>4)mult=1;progressData=p;modifierSeen=loadModifiers(storage);pendingModifiers=[];controlSeen=loadControlGuide(storage);debugReplaceGame(resume(p));}
function openDebug(){if(practiceSession){showPracticeBrief(true);return;}if(paused||testOriginal||!$('dialog').hidden)return;if(game.customLevel){customMenu();return;}cancelUpgrade();hold=null;lastTap=null;hoverTile=-1;guideMode=null;guideAfter=null;guideFirst=null;debugOpen=true;debugGeneration++;canvas.inert=true;controls.enabled=false;
 $('dialog-kicker').textContent='PLAYTEST';$('dialog-title').textContent='Debug menu';
 const options=(n,current)=>Array.from({length:n},(_,i)=>'<option value="'+i+'"'+(i===current?' selected':'')+'>'+String(i+1).padStart(2,'0')+'</option>').join('');
 $('dialog-body').innerHTML='<div class="debug-tools"><section class="debug-progress-section"><h3>Progression presets</h3><p id="debug-progress-mode"></p><p id="debug-progress-summary"></p><label for="debug-progress-preset">Choose a saved progression state</label><select id="debug-progress-preset">'+DEBUG_PROGRESS_PRESETS.map(p=>'<option value="'+p.id+'" '+(p.id==='campaign'?'selected':'')+'>'+p.label+'</option>').join('')+'</select><p id="debug-progress-description"></p><button data-debug="progress">APPLY PROGRESSION PRESET</button><button id="debug-restore" data-debug="restore-progress">RETURN TO SAVED CAMPAIGN</button><p>Applying a preset replaces the saved campaign and reloads the game. It persists just like normal progress. Other order playtest tools remain isolated.</p></section><h3>Order playtest</h3><div class="debug-select"><label>Level<select id="debug-level">'+options(LEVEL_LESSONS.length,levelIndex(game))+'</select></label><label>Order<select id="debug-order">'+options(ORDERS_PER_LEVEL,orderIndex(game))+'</select></label></div><label>Bonus order<select id="debug-bonus">'+options(BONUS_PER_LEVEL,orderIndex(game))+'</select></label><button data-debug="bonus">Jump to bonus order</button><button data-debug="creative">Build a Park · unlock test</button><button data-debug="jump">Jump to order</button><button data-debug="money">Add $10</button><button data-debug="retry">Restart order · keep carts</button><button data-debug="clear">Reset layout and money</button><button data-debug="step">Advance one pulse</button><button data-debug="test-tools">Toggle test-cone tools</button><p id="debug-status" role="status"></p><section class="debug-progress-section"><h3>Validation &amp; diagnostics</h3><label for="debug-rate">Simulation speed (isolated playtest)</label><select id="debug-rate">'+DEBUG_RATES.map(r=>'<option value="'+r+'" '+(r===mult?'selected':'')+'>'+r+'×</option>').join('')+'</select><button data-debug="rate">Apply playtest speed</button><button data-debug="replay">Replay current verified order</button><button data-debug="validate">Validate all 80 reference orders</button><button data-debug="celebration">Preview completion celebration</button><button data-debug="perf">'+(perfVisible?'Hide':'Show')+' performance overlay</button><button data-debug="diagnostics">Export diagnostic report</button><p id="debug-validation" role="status">'+(validationReport?validationReport.checked+'/'+validationReport.total+' references passed.':'Reference layouts are for developer testing only. No campaign progress is saved.')+'</p></section></div>';
 $('closeHelp').textContent='CLOSE';$('dialog').hidden=false;$('debug-progress-preset').onchange=debugProgressDescription;debugProgressDescription();debugStatus();$('dialog-body').scrollTop=0;
}
async function runDebugReference(action){
 if(validationBusy)return;const generation=debugGeneration,original=game,status=$('debug-validation');validationBusy=true;status.textContent='Loading verified layouts…';
 const active=()=>debugOpen&&debugGeneration===generation;
 try{const plans=await loadReferencePlans();if(!active())return;
  if(action==='replay'){if(game!==original){status.textContent='Order changed; try again.';return;}if(!arReady()){status.textContent='Place the park before replaying.';return;}const replay=referenceGame(game.wave,plans);debugSession=true;debugReplaceGame(replay);closeDialog();$('start').click();return;}
  const report=await validateReferences(plans,{cancelled:()=>!active(),yieldControl:()=>new Promise(r=>setTimeout(r,0)),onProgress:r=>{if(active())status.textContent='Validated '+r.checked+'/'+r.total+' orders…';}});
  if(active()){validationReport=report;const r=report;status.textContent=r.failures.length?'Stopped: '+r.failures[0].message:r.checked+'/'+r.total+' passed · '+r.cones+' cones · '+(r.progress.campaign.mastery+r.progress.bonus.mastery)+' full mastery. No saved progress changed.';}
 }catch(err){if(active())status.textContent='Validation unavailable: '+err.message;}finally{if(active())validationBusy=false;}
}
function debugJump(level,order,bonus=false){if(!Number.isInteger(level)||level<0||level>=LEVEL_LESSONS.length||!Number.isInteger(order)||order<0||order>=(bonus?BONUS_PER_LEVEL:ORDERS_PER_LEVEL))return false;cancelUpgrade();clearOrderFeedback();clearFX();hold=null;lastTap=null;selected=null;inspect=-1;hoverTile=-1;keyTile=-1;acc=0;debugSession=true;hintStep=0;clearHistory();closeTrace();game=bonus?freshBonus(level,order):fresh(level);if(!bonus){game.wave=level*ORDERS_PER_LEVEL+order;game.credits+=order;}rebuildBoard();syncCarriers();msg('Order selected. Build a new layout.');refresh();return true;}
$('dialog-body').addEventListener('click',e=>{const beat=e.target.closest?.('[data-lesson-beat]');if(beat){const demo=beat.closest('[data-timing-demo]');if(demo){demo.innerHTML=timingLesson(Number(beat.dataset.lessonBeat));demo.querySelector('[aria-pressed=true]')?.focus();}return;}const tab=e.target.closest?.('[data-guide-tab]')?.dataset.guideTab;if(tab){if(tab==='rules'){guideMode='rules';renderRules(false);}else if(tab==='practice'){renderPractice();}else if(tab==='playtest')renderPlaytest();else renderControls(tab);$('dialog-body').querySelector('[data-guide-tab][aria-pressed=true]')?.focus({preventScroll:true});return;}if(!debugOpen||paused)return;const action=e.target.closest?.('[data-debug]')?.dataset.debug;if(action==='progress'){applyDebugProgress($('debug-progress-preset').value);return;}else if(action==='restore-progress'){restoreDebugProgress();}else if(action==='creative'){try{sessionStorage.setItem(ACCESS_KEY,'1');}catch{}location.href='./creative.html';return;}else if(action==='jump'){debugJump(Number($('debug-level').value),Number($('debug-order').value));}
 else if(action==='bonus'){debugJump(Number($('debug-level').value),Number($('debug-bonus').value),true);}
 else if(action==='rate'){debugSession=true;mult=debugRate(Number($('debug-rate').value));refresh();}
 else if(action==='perf'){togglePerf();e.target.closest('button').textContent=(perfVisible?'Hide':'Show')+' performance overlay';}
 else if(action==='diagnostics'){exportDiagnostics();}
 else if(action==='replay'||action==='validate'){runDebugReference(action);return;}
 else if(action==='celebration'){if(!['complete','won'].includes(game.phase)){ $('debug-validation').textContent='Apply a completed progression preset or finish a reference replay first.';return;}closeDialog();showOrderFeedback({ok:true,won:game.phase==='won',correct:game.correct,total:orderFor(game).count,required:need(orderFor(game))});return;}
 else if(action==='test-tools'){debugTools=!debugTools;refresh();$('closeHelp').click();return;}
 else if(action==='money'){debugSession=true;game.credits+=10;refresh();}
 else if(action==='clear'){debugJump(levelIndex(game),orderIndex(game),isBonus(game));}
 else if(action==='retry'){debugSession=true;cancelUpgrade();clearOrderFeedback();clearFX();hold=null;lastTap=null;selected=null;inspect=-1;hoverTile=-1;keyTile=-1;acc=0;Object.assign(game,{phase:'plan',time:0,spawned:0,carriers:[],correct:0,failed:0,results:[],events:[],nextSpawn:0,undo:null});expeditePlanning(game);syncCarriers();refresh();msg('Order reset. Stands retained.');}
 else if(action==='step'){if(placed){debugSession=true;step(game,BEAT-game.beatTime);game.events.forEach(effect);refresh();}}
 debugStatus();
});
helpButton.addEventListener('pointerdown',e=>{if(paused||!$('dialog').hidden||e.button!==0||helpHold)return;suppressHelpClick=false;const id=e.pointerId;helpHold={id,x:e.clientX,y:e.clientY,timer:setTimeout(()=>{if(helpHold?.id!==id)return;helpHold=null;suppressHelpClick=true;openDebug();},10000)};helpButton.setPointerCapture?.(id);});
window.addEventListener('pointermove',e=>{if(helpHold&&helpHold.id===e.pointerId&&Math.hypot(e.clientX-helpHold.x,e.clientY-helpHold.y)>12)cancelHelpHold(true);});
window.addEventListener('pointerup',e=>{if(helpHold&&helpHold.id===e.pointerId)cancelHelpHold();});
window.addEventListener('pointercancel',()=>cancelHelpHold(true));window.addEventListener('blur',()=>cancelHelpHold(true));
helpButton.addEventListener('contextmenu',e=>e.preventDefault());
$('order-info').onclick=()=>{
 if(paused||testOriginal||!$('dialog').hidden)return;
 const sharedCounts=game.customLevel?sharedPark?.analysis?.[game.wave]:null,bonusCounts=bonusSolutionCounts(game),counts=sharedCounts?{passing:sharedCounts[0],mastery:sharedCounts[1]}:bonusCounts??orderSolutionCounts(game);if(!counts&&!isBonus(game)&&!game.customLevel)return;
 const w=orderFor(game),budget=game.customLevel?customOrderBudget(game.customLevel,game.wave):isBonus(game)?w.money:board.money+orderIndex(game);
 guideMode=null;guideAfter=()=>$('order-info').focus?.();guideFirst=null;
 const body=menuBase('POSSIBLE SOLUTIONS',game.customLevel?(w.title||game.customLevel.name)+' · Order '+String(game.wave+1):'Level '+String(levelIndex(game)+1).padStart(2,'0')+(isBonus(game)?' · Bonus ':' · Order ')+String(orderIndex(game)+1).padStart(2,'0'));
 body.append(difficultyBadge(currentDifficulty()));
 const cards=menuNode('div','','solution-counts');
 for(const [label,value,detail] of [
  ['Passing layouts',counts?.passing,'At least '+need(w)+'/'+w.count+' cones correct, within $'+budget+'.'],
  ['Full mastery',counts?.mastery,'All '+w.count+' cones correct, at most $'+w.par+' and '+w.cartPar+' '+(w.cartPar===1?'stand':'stands')+'.']
 ]){
  const card=menuNode('section','','solution-count-card');card.append(menuNode('h3',label),menuNode('strong',value===undefined?(game.customLevel?'Not counted':'1+ verified'):sharedCounts?sharedCountLabel(value,label==='Passing layouts'?PASS_CAP:MASTERY_CAP,sharedCounts[label==='Passing layouts'?2:3]):bonusCounts?bonusCountLabel(bonusCounts,label==='Passing layouts'?'passing':'mastery'):formatSolutionCount(value)),menuNode('p',detail));cards.append(card);
 }
 body.append(cards,menuNode('p','Only static layouts count. No moving, adding, selling or upgrading stands during production. Different path-reaching tiles and patterns count separately, even if they do the same thing. Stands that cannot reach any playable path are excluded. '+(sharedCounts?'Creator analysis: counts are capped at 100,000+ passing and 1,000+ mastery. ≥ means the search was stopped or incomplete.':bonusCounts?'Bonus census: counts are capped at 100,000+ passing and 1,000+ mastery. ≥ means the count is a confirmed lower bound.':'Counts above one million display as 1,000,000+.'),'solution-count-note'));
 if(!counts&&!game.customLevel)body.append(menuNode('p','At least one full-mastery static layout has been verified. The total number of layouts has not yet been counted.','solution-count-note'));
 if(w.inputs?.some(s=>s.route==='choice'))body.append(menuNode('p','Both selectable paths are included.','solution-count-note'));
 if(game.customLevel&&!sharedCounts){let running=false,stop=false,last='';const count=menuButton(body,'Count static layouts',async()=>{if(running){stop=true;count.disabled=true;count.textContent='Stopping…';return;}running=true;stop=false;last='';count.textContent='Cancel counting';out.textContent='Counting layouts…';try{const r=await countStaticLayouts(game.customLevel,game.wave,{cancel:()=>stop||$('dialog').hidden||!out.isConnected,onProgress:(n,t,kind,p)=>{last=censusProgressText(p);out.textContent=last;}});if(out.isConnected)out.textContent=(r.cancelled?'Counting stopped. ':'')+censusText(r);}catch(e){out.textContent='Counting interrupted: '+e.message+(last?' · '+last:'');}finally{running=false;count.disabled=false;count.textContent='Count static layouts';}});const out=menuNode('p','Counts run in the background. Large parks may take time.','solution-count-note');out.setAttribute('role','status');body.append(out);}
 const reference=referenceBenchmark(game);if(reference){const [referenceCost,referenceCarts]=reference,gold=menuNode('section','','solution-count-gold');
 gold.append(menuNode('h3','★ Go for Gold!'),menuNode('p','Get every cone right and beat the verified reference ($'+referenceCost+', '+referenceCarts+' '+(referenceCarts===1?'stand':'stands')+'). Spend less or use fewer stands without exceeding either peak limit. Live changes are allowed.'));
 body.append(gold);}

 $('closeHelp').textContent='BACK TO PARK';$('dialog').hidden=false;$('closeHelp').focus?.();
};
function renderHint(){if(practiceSession){showPracticeBrief();return;}guideMode='hint';guideAfter=null;guideFirst=null;const body=menuBase('A LITTLE HINT',(isBonus(game)?'Bonus ':'Order ')+String(orderIndex(game)+1).padStart(2,'0'));const hints=progressiveHints(game,orderFor(game),board);hints.slice(0,hintStep).forEach((h,i)=>{const section=menuNode('section','','hint-tier');section.append(menuNode('small','HINT '+(i+1)+' · '+h.label),menuNode('p',h.text));body.append(section);});if(hintStep<hints.length)menuButton(body,'REVEAL ANOTHER HINT',()=>{hintStep++;logPlaytest('hints'+hintStep);renderHint();});body.append(menuNode('p','Hints explain what to consider, not where to place a stand.','control-intro'));$('closeHelp').textContent='BACK TO PARK';$('dialog').hidden=false;}
$('hint').onclick=()=>{if(paused||testOriginal||!$('dialog').hidden||!['plan','run','failed'].includes(game.phase))return;if(!hintStep){hintStep=1;logPlaytest('hints1');}renderHint();};
helpButton.onclick=()=>{if(suppressHelpClick){suppressHelpClick=false;return;}if(!debugOpen)showGuide(false);};
function closeDialog(outside=false){if(paused||$('dialog').hidden)return;hold=null;lastTap=null;$('dialog').hidden=true;$('dialog-body').classList.remove('custom-park-menu');if(debugOpen){debugOpen=false;debugGeneration++;validationBusy=false;canvas.inert=false;controls.enabled=!!renderer&&!session;suppressHelpClick=false;}const seen=guideFirst,after=guideAfter;guideMode=null;guideFirst=null;guideAfter=null;if(seen)controlSeen=markControlGuide(debugSession?null:storage,controlSeen,seen==='flat'?'standard':seen);if(pendingModifiers.length){modifierSeen=markModifiers(debugSession?null:storage,modifierSeen,pendingModifiers);pendingModifiers=[];}if(after&&!(outside&&seen==='ar'))after();else if(titleSubmenu&&!practiceSession){titleSubmenu=false;if(!titleActive)showTitleScreen();}}
$('closeHelp').onclick=()=>closeDialog();
$('dialog').addEventListener('click',e=>{if(e.target===$('dialog'))closeDialog(true);});
const dialog=$('dialog');let dialogReturnFocus=null,dialogWasOpen=false;
$('dialog-title').tabIndex=-1;
new MutationObserver(()=>{const open=!dialog.hidden;if(open&&!dialogWasOpen){dialogReturnFocus=document.activeElement;if(titleActive)$('title-screen').inert=true;$('dialog-title').focus({preventScroll:true});}else if(!open&&dialogWasOpen){$('title-screen').inert=false;if(dialogReturnFocus?.isConnected&&!dialogReturnFocus.disabled&&!dialogReturnFocus.closest('[hidden]'))dialogReturnFocus.focus({preventScroll:true});dialogReturnFocus=null;}dialogWasOpen=open;}).observe(dialog,{attributes:true,attributeFilter:['hidden']});
dialog.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const nodes=[...dialog.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href]')].filter(n=>!n.closest('[hidden]')&&n.getClientRects().length);if(!nodes.length)return;const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&(!nodes.includes(document.activeElement)||document.activeElement===first)){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}});
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('dialog').hidden){e.preventDefault();closeDialog(true);}});
window.addEventListener('click',e=>{if(!$('trace').hidden&&!e.target.closest?.('#trace,[data-arrival],[data-result]'))closeTrace();});

const ray=new T.Raycaster(),pointer=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,1,0),0),localPoint=new T.Vector3();
function hitRay(){root.updateMatrixWorld(true);const targets=[...machineViews.entries()].map(([id,v])=>({id,hit:ray.intersectObject(v.g,true).find(x=>x.object!==v.ring&&x.object!==v.bar&&x.object.geometry!==shadowGeo&&visibleInTree(x.object))})).filter(x=>x.hit).sort((a,b)=>a.hit.distance-b.hit.distance);if(targets.length)return targets[0].id;const inv=new T.Matrix4().copy(root.matrixWorld).invert(),localRay=ray.ray.clone().applyMatrix4(inv);if(!localRay.intersectPlane(plane,localPoint))return -1;return tileAt(localPoint.x,localPoint.z)?.id??-1;}
function fallbackBase(){const a=viewFrame||playArea(viewportW||innerWidth,viewportH||innerHeight),points=board.routes.flatMap((_,i)=>{const p=deliveryPoint(board,i);return [pathAt(-2,i),{x:p.toX,z:p.toZ}];}),bounds=compassBounds(compass),minX=Math.min(bounds.minX,board.minX-.6,...points.map(p=>p.x-.6)),maxX=Math.max(bounds.maxX,board.maxX+.6,...points.map(p=>p.x+.6)),minZ=Math.min(bounds.minZ,board.minZ-.6,...points.map(p=>p.z-.6)),maxZ=Math.max(bounds.maxZ,board.maxZ+.6,...points.map(p=>p.z+.6)),normalK=Math.min(a.w/(maxX-minX),a.h/(maxZ-minZ))*.95,k=normalK<18?Math.min(Math.max(10,a.w-24)/(maxX-minX),Math.max(10,a.h-14)/(maxZ-minZ))*.95:normalK;return {k,x:a.cx-(minX+maxX)*k/2,y:a.cy-(minZ+maxZ)*k/2,frame:a,width:maxX-minX,height:maxZ-minZ};}
function fallbackLayout(){return flatCamera.layout(fallbackBase());}
function hitScreen(x,y){const bounds=canvas.getBoundingClientRect?.();x-=bounds?.left||0;y-=bounds?.top||0;if(!renderer){const p=screenToTile(fallbackLayout(),x,y);return tileAt(p.x,p.z)?.id??-1;}pointer.set(x/(viewportW||innerWidth)*2-1,-y/(viewportH||innerHeight)*2+1);ray.setFromCamera(pointer,camera);return hitRay();}
const canNavigateFlat=()=>!renderer&&!paused&&!debugOpen&&!session&&$('dialog').hidden;
function clearCameraTap(){hold=null;lastTap=null;previewConfirmed=-1;hoverTile=-1;resetDwell();}
function moveFlatCamera(move){const b=canvas.getBoundingClientRect(),local=p=>({x:p.x-b.left,y:p.y-b.top});flatCamera.transform(fallbackBase(),local(move.from),local(move.to),move.scale);clearCameraTap();}
onCanvas('pointerdown',e=>{
 if(paused||debugOpen||session||!$('dialog').hidden)return;
 if(!renderer){
  if(![0,1,2].includes(e.button))return;
  const tap=flatGesture.start(e);canvas.setPointerCapture?.(e.pointerId);
  if(!tap){clearCameraTap();return;}
 }else if(e.button!==0)return;
 hoverTile=hitScreen(e.clientX,e.clientY);downAt(hoverTile,'pointer',e.clientX,e.clientY,e.pointerId);
});
onCanvas('pointermove',e=>{
 if(paused)return;
 if(!renderer&&flatGesture.has(e.pointerId)){
  if(!canNavigateFlat()){flatGesture.reset();clearCameraTap();return;}
  const move=flatGesture.move(e);if(move){moveFlatCamera(move);return;}
  if(flatGesture.dragging)return;
 }
 if(!session)hoverTile=hitScreen(e.clientX,e.clientY);
 if(hold?.source==='pointer'&&hold.pointerId===e.pointerId&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>9)hold.cancelled=true;
});
onCanvas('wheel',e=>{
 if(!canNavigateFlat())return;e.preventDefault();
 const b=canvas.getBoundingClientRect(),p={x:e.clientX-b.left,y:e.clientY-b.top};
 flatCamera.transform(fallbackBase(),p,p,wheelZoomFactor(e.deltaY,e.deltaMode,b.height));clearCameraTap();
});
window.addEventListener('pointerup',e=>{
 if(!renderer){if(!flatGesture.has(e.pointerId))return;const tap=flatGesture.end(e);if(!tap){clearCameraTap();return;}}
 if(!paused&&!session&&$('dialog').hidden){releaseAt(hitScreen(e.clientX,e.clientY),'pointer',e.pointerId,e.pointerType==='touch');if(e.pointerType==='touch'&&previewConfirmed<0)hoverTile=-1;}
});
onCanvas('pointerleave',e=>{hoverTile=e.pointerType==='touch'&&selected&&previewConfirmed>=0?previewConfirmed:-1;});
onCanvas('lostpointercapture',e=>{if(!renderer&&flatGesture.has(e.pointerId)){flatGesture.reset();clearCameraTap();}});
window.addEventListener('pointercancel',()=>{flatGesture.reset();hold=null;lastTap=null;hoverTile=-1;previewConfirmed=-1;});
window.addEventListener('blur',()=>{flatGesture.reset();hold=null;lastTap=null;hoverTile=-1;previewConfirmed=-1;});
onCanvas('contextmenu',e=>e.preventDefault());
onCanvas('keydown',e=>{if(paused||session||!$('dialog').hidden)return;let t=TILES[keyTile]||TILES[0],d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(d){keyTile=tileAt(t.x+d[0],t.z+d[1])?.id??t.id;hoverTile=keyTile;e.preventDefault();}else if(e.key==='Enter'){selectTile(keyTile<0?0:keyTile);e.preventDefault();}else if(e.key.toLowerCase()==='u'&&(inspect>=0||tutorialStep(guided)?.action==='hold')){const id=tutorialStep(guided)?.action==='hold'?keyTile:inspect;if(guidedAllowsTile(id))upgradeMachine(id);e.preventDefault();}else if(e.key==='Delete'&&inspect>=0){sellMachine(inspect);e.preventDefault();}else if(e.key==='Escape'){clearBoardSelection();e.preventDefault();}});
function resize(){if(session)return;const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;if(w<=0||h<=0)return;viewportW=w;viewportH=h;if(renderer)renderer.setSize(w,h,false);else{canvas.width=w*devicePixelRatio;canvas.height=h*devicePixelRatio;}camera.clearViewOffset();camera.aspect=w/h;camera.updateProjectionMatrix();fitPending=true;}window.addEventListener('resize',resize);window.addEventListener('orientationchange',resize);resize();
const reticle=new T.Group();reticle.matrixAutoUpdate=false;reticle.visible=false;scene.add(reticle);
const placementMat=new T.MeshBasicMaterial({color:0x68ffbf,side:T.DoubleSide,transparent:true,opacity:.86,depthWrite:false});
const placementEdgeGeo=new T.BoxGeometry(1,1,1),placementEdges=Array.from({length:4},()=>{const o=new T.Mesh(placementEdgeGeo,placementMat);o.raycast=()=>{};reticle.add(o);return o;});
const placementCenter=new T.Mesh(new T.RingGeometry(.012,.017,32).rotateX(-Math.PI/2),placementMat);placementCenter.position.y=.003;reticle.add(placementCenter);
function arFootprint(){return parkARFootprint(board,browserAR?.provider.mode==='image'?browserAR.provider.widthMeters:null);}
function updatePlacementPreview(matrix){const f=arFootprint(),thickness=Math.max(.003,Math.min(.008,Math.min(f.width,f.height)*.012));for(const [i,o] of placementEdges.entries()){const horizontal=i<2,sign=i%2?1:-1;o.position.set(f.x+(horizontal?0:sign*f.width/2),.004,f.z+(horizontal?sign*f.height/2:0));o.scale.set(horizontal?f.width:thickness,.003,horizontal?thickness:f.height);}reticle.matrix.fromArray(matrix);reticle.matrixWorldNeedsUpdate=true;}
let controller=null;
const aimOrigin=new T.Vector3(),aimDirection=new T.Vector3(0,0,-1);let aimValid=false;
function xrHit(){if(!aimValid)return -1;ray.set(aimOrigin,aimDirection);return hitRay();}
function placeARBoard(){if(!arAnchor)return;const scale=arFootprint().scale;root.position.copy(arAnchor.position);root.quaternion.copy(arAnchor.quaternion);root.scale.setScalar(scale);root.position.add(new T.Vector3(0,.24*scale,0).applyQuaternion(root.quaternion));root.updateMatrixWorld(true);}
function arPress(){dwellPointer=true;resetDwell();unlockAudio();if(!paused&&!debugOpen&&$('dialog').hidden&&session&&arReady()){hoverTile=xrHit();downAt(hoverTile,'xr');}}
function arRelease(){dwellPointer=false;resetDwell();if(!paused&&!debugOpen&&$('dialog').hidden&&session&&arReady()){releaseAt(xrHit(),'xr');if(previewConfirmed<0)hoverTile=-1;}else hold=null;}
function scanMessage(){return placementStatus(reticleVisible,browserAR?.provider.mode==='image');}
function placeAR(){if(paused||debugOpen||!$('dialog').hidden||!session||placed)return;if(!reticleVisible){msg(browserAR?.provider.mode==='image'?'Keep the printed target in view.':'Move your phone slowly to find a flat surface.');return;}const position=new T.Vector3(),quaternion=new T.Quaternion(),scale=new T.Vector3();reticle.matrix.decompose(position,quaternion,scale);arAnchor={position,quaternion};placeARBoard();root.visible=true;placed=true;hold=null;reticle.visible=false;$('mode').textContent='AIM AT A TILE · TAP TO SELECT · HOLD TO UPGRADE';msg('Aim the center dot at the park, then tap anywhere outside the UI.');$('aim-crosshair').hidden=false;refresh();}
function attachXRController(){if(controller)scene.remove(controller);controller=renderer?.xr.getController(0)||null;if(!controller)return;scene.add(controller);controller.addEventListener('selectstart',()=>{if(!browserAR)arPress();});controller.addEventListener('selectend',()=>{if(!browserAR)arRelease();});controller.addEventListener('select',()=>{if(!browserAR)placeAR();});}
attachXRController();
onCanvas('pointerdown',e=>{if(!browserAR||arStarting||arLeaving||paused||debugOpen||!$('dialog').hidden||e.button!==0||arPointer!==null)return;arPointer=e.pointerId;canvas.setPointerCapture?.(e.pointerId);arPress();});
window.addEventListener('pointerup',e=>{if(!browserAR||arPointer!==e.pointerId)return;arPointer=null;const wasPlaced=placed;arRelease();if(!wasPlaced)placeAR();});
for(const event of ['pointercancel','blur'])window.addEventListener(event,()=>{arPointer=null;hold=null;dwellPointer=false;});
overlay.addEventListener('beforexrselect',e=>{resetDwell();if(paused||debugOpen||e.target.closest('button,.panel,.modal'))e.preventDefault();});
$('fit').onclick=()=>{if(paused||arStarting)return;if(session){placed=false;root.visible=false;reticleVisible=false;reticle.visible=false;$('aim-crosshair').hidden=true;$('mode').textContent=scanMessage();msg(browserAR?.provider.mode==='image'?'Point at the printed target to place the park again.':'Move the phone until a surface marker appears.');refresh();}else{flatCamera.reset();flatGesture.reset();clearCameraTap();fit();}};
function canSwitchView(){return !practiceSession&&!arStarting&&!arLeaving&&viewSwitchAllowed(game,{paused,ar:!!session,test:!!testOriginal,pending:!!pendingOrderFeedback||deliveries.items.length>0});}
function updateViewButton(){const button=$('view-mode'),target=renderer?'2D':'3D';button.textContent=target;button.disabled=!canSwitchView();button.title=practiceSession?'Return to your park to change view':button.disabled?'Switch views between orders (exit AR first)':'Switch to '+target+' view';button.setAttribute('aria-label',button.title);}
// Swap only the rendering surface; the live simulation, audio graph, progress,
// and UI state remain in this document. No autoplay permission is lost.
let fallbackFrame=0;
function stopViewLoop(){if(renderer)renderer.setAnimationLoop(null);if(fallbackFrame)cancelAnimationFrame(fallbackFrame);fallbackFrame=0;}
function startViewLoop(){last=0;if(renderer){renderer.setAnimationLoop(tick);return;}canvas.setAttribute('aria-label','Interactive top-down park');const loop=t=>{fallbackFrame=0;tick(t);if(!renderer)fallbackFrame=requestAnimationFrame(loop);};fallbackFrame=requestAnimationFrame(loop);}
function swapViewCanvas(next){controls.disconnect();for(const [type,listener] of canvasListeners)canvas.removeEventListener(type,listener);canvas.replaceWith(next);canvas=next;controls.connect(canvas);for(const [type,listener] of canvasListeners)canvas.addEventListener(type,listener);controls.enabled=!!renderer;}
$('view-mode').onclick=()=>{
 if(!canSwitchView()||!$('dialog').hidden)return;
 const mode=renderer?'2d':'3d',next=newViewCanvas(mode==='2d');let nextRenderer=null;
 const focus=renderer?{x:controls.target.x,z:controls.target.z,zoom:defaultFitDistance/Math.max(.001,camera.position.distanceTo(controls.target))}:flatCamera.focus(fallbackBase());
 if(mode==='3d')try{nextRenderer=newRenderer(next);}catch{msg('3D is unavailable on this device. Continue in 2D.');return;}
 unlockAudio();persist();stopViewLoop();const oldRenderer=renderer;renderer=nextRenderer;
 cancelUpgrade();cancelPaletteHold();hold=lastTap=null;hoverTile=keyTile=-1;previewConfirmed=-1;mouseBoard=false;resetDwell();placementGhost.visible=false;activePointers.clear();
 swapViewCanvas(next);attachXRController();if(renderer){init3DTextures();warmModels();}rebuildBoard();
 if(oldRenderer){oldRenderer.dispose();oldRenderer.forceContextLoss();}
 force2D=mode==='2d';try{storage?.setItem(VIEW_KEY,mode);}catch{}
 try{history.replaceState(history.state,'',viewTarget(location.href,mode));}catch{}
 resize();refresh();fit();
 if(renderer){const offset=camera.position.clone().sub(controls.target),distance=Math.max(controls.minDistance,Math.min(controls.maxDistance,defaultFitDistance/Math.max(.001,focus.zoom)));controls.target.x=focus.x;controls.target.z=focus.z;camera.position.copy(controls.target).add(offset.setLength(distance));controls.update();camera.updateMatrixWorld(true);}else flatCamera.restore(fallbackBase(),focus);
 msg(renderer?'3D view':'2D view');arSupport();startViewLoop();
};
async function arSupport(){const current=renderer,supported=!!current&&await nativeSupported();if(renderer!==current)return;nativeAvailable=supported;if(!current||(!nativeAvailable&&!cameraAvailable()))$('ar').dataset.unsupported='true';else delete $('ar').dataset.unsupported;}
arSupport();
function openARPicker(){
 if(paused||session||!$('dialog').hidden)return;
 if(!renderer){msg('AR is unavailable in 2D mode. Tap 3D to switch views first.');return;}
 if(!nativeAvailable&&!cameraAvailable()){msg('AR needs a compatible browser and secure camera access. You can continue in 3D.');return;}
 const body=menuBase('AUGMENTED REALITY','Choose how to play');
 const choose=(label,description,available,fn)=>{const b=menuButton(body,label,()=>{$('closeHelp').click();fn();});b.disabled=!available;body.append(menuNode('p',description,'ar-option-note'));};
 choose('Surface tracking · WebXR'+(nativeAvailable?' (recommended)':''),nativeAvailable?'Place the park on a table or floor using built-in device tracking.':'Not supported in this browser.',nativeAvailable,startNativeAR);
 choose('Surface tracking · Experimental','Camera and motion tracking for compatible devices without WebXR. Needs a textured, well-lit surface and motion permission.',cameraAvailable()&&!!globalThis.DeviceMotionEvent,()=>startBrowserAR('surface'));
 const target=menuNode('a','Download / print the tracking image');target.href='../ar-lab/target.png';target.target='_blank';target.rel='noopener';body.append(target);
 const label=menuNode('label','Printed image width (cm) ','ar-target-width'),width=document.createElement('input');width.type='number';width.min='5';width.max='100';width.step='0.1';width.value='15';label.append(width);body.append(label);
 choose('Image tracking · Experimental','Point at the printed image on a flat surface. Keep it visible while playing.',cameraAvailable(),()=>startBrowserAR('image',Math.max(5,Math.min(100,Number(width.value)||15))/100));
 body.append(menuNode('p','Experimental modes are not yet validated on physical iOS or Android devices. You can return to 3D without losing your park.','ar-option-note'));
 $('closeHelp').textContent='BACK TO PARK';$('dialog').hidden=false;
}
function prepareAR(){hoverTile=-1;hold=null;lastTap=null;resetDwell();aimValid=false;camera.clearViewOffset();renderer.setClearColor(0,0);controls.enabled=false;document.body.classList.add('ar-active');placed=false;root.visible=false;reticleVisible=false;$('aim-crosshair').hidden=true;$('ar').setAttribute('aria-pressed','true');$('ar').setAttribute('aria-label','Exit augmented reality');$('ar').title='Exit augmented reality';$('mode').textContent='STARTING AR…';refresh();}
async function startNativeAR(){
 if(session||arStarting)return;arStarting=true;let s;
 try{s=await requestNativeSession(overlay);session=s;prepareAR();s.addEventListener('end',exitAR,{once:true});await renderer.xr.setSession(s);hitSource=await createNativeHitSource(s);$('mode').textContent=scanMessage();msg('Look at a well-lit table or floor and tap the green surface marker.');refresh();}
 catch(e){if(s)try{await s.end();}catch{}exitAR();msg('AR session could not start: '+e.message+' · Continue in 3D.');}
 finally{arStarting=false;}
}
async function startBrowserAR(mode,widthMeters=.15){
 if(session||arStarting)return;
 const options={THREE:T,container:$('game')},provider=new ManagedProvider(mode==='image'?new ImageProvider({...options,targetUrl:'../ar-lab/target.mind',widthMeters}):new SurfaceProvider(options));
 if(!provider.available()){msg('Camera or motion tracking is unavailable. Continue in 3D.');return;}
 arStarting=true;cancelARStart=false;session=provider;browserAR=new BrowserARView({THREE:T,provider,canvas,renderer});prepareAR();renderer.xr.enabled=false;document.body.classList.add('ar-browser');
 try{await provider.start();if(cancelARStart){await provider.stop();exitAR();return;}$('mode').textContent=scanMessage();msg(mode==='image'?'Point at the printed target and tap the green marker.':'Move slowly to find a flat surface.');}
 catch(e){try{await provider.stop();}catch(cleanupError){console.error('AR cleanup error',cleanupError);}exitAR();msg(cancelARStart?'AR startup canceled. Continue in 3D.':'Experimental AR could not start: '+e.message+' · Continue in 3D.');}
 finally{arStarting=false;cancelARStart=false;}
}
async function leaveAR(){
 if(arStarting){if(browserAR){cancelARStart=true;$('mode').textContent='CANCELING AR…';await browserAR.provider.stop();}return;}
 if(arLeaving)return;arLeaving=true;try{if(browserAR){try{await browserAR.provider.stop();}finally{exitAR();}}else if(session)await session.end();}catch(e){console.error('AR cleanup error',e);msg('AR ended with a cleanup error.');}finally{arLeaving=false;}
}
$('ar').onclick=()=>{if(paused)return;if(session){leaveAR();return;}if(arStarting)return;if($('ar').dataset.unsupported||controlSeen.ar){openARPicker();return;}showControls('ar',openARPicker,true);};
window.addEventListener('pagehide',()=>{if(browserAR){leaveAR();}});
function exitAR(){activePointers.clear();dwellPointer=false;mouseBoard=false;resetDwell();previewConfirmed=-1;hold=null;lastTap=null;arPointer=null;arAnchor=null;aimValid=false;$('aim-crosshair').hidden=true;$('ar').setAttribute('aria-pressed','false');$('ar').setAttribute('aria-label','Enter augmented reality');$('ar').title='Enter augmented reality';hoverTile=-1;hitSource?.cancel();hitSource=null;session=null;browserAR=null;placed=true;root.visible=true;root.position.set(0,0,0);root.quaternion.identity();root.scale.setScalar(1);reticle.visible=false;reticleVisible=false;renderer.xr.enabled=true;renderer.setClearColor(0xbddfef,0);controls.enabled=!paused;document.body.classList.remove('ar-active','ar-browser');$('ar').textContent='AR';$('mode').textContent='';resize();refresh();msg('Choose an Ice Cream Stand, then tap an empty grass tile.');fit();}
function updateBrowserAR(){
 if(!browserAR||arStarting||arLeaving)return;
 let f;try{f=browserAR.sample();}catch(e){console.error('AR tracking error',e);f={tracking:'restart required',ray:null};void leaveAR().then(()=>msg('AR tracking failed. Continue in 3D.'));}const was=aimValid;aimValid=!!f.ray;
 root.visible=placed&&aimValid;reticleVisible=!placed&&aimValid&&!!f.placementMatrix;reticle.visible=reticleVisible;
 if(reticleVisible)updatePlacementPreview(f.placementMatrix);
 if(aimValid){aimOrigin.copy(f.ray.origin);aimDirection.copy(f.ray.direction);}
 else{hold=null;lastTap=null;arPointer=null;hoverTile=-1;resetDwell();}
 $('aim-crosshair').hidden=!placed||!aimValid;
 const status=f.tracking==='restart required'?'CAMERA CHANGED · EXIT AR AND RESTART':placed?(aimValid?'AIM AT A TILE · TAP TO SELECT · HOLD TO UPGRADE':'TRACKING LOST · ORDER PAUSED'):scanMessage();
 if($('mode').textContent!==status)$('mode').textContent=status;
 if(was!==aimValid)refresh();
}
function drawFallback(covers,preview){const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,stackClock=game.pulse+game.beatTime/BEAT;flatStackMotion.retain(game.carriers.map(c=>c.id));const ctx=canvas.getContext('2d'),d=devicePixelRatio;ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,viewportW||innerWidth,viewportH||innerHeight);const p=fallbackLayout(),k=p.k;ctx.save();ctx.translate(p.x,p.y);ctx.scale(k,k);
 const rr=(x,y,w,h,r,fill,stroke)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.035;ctx.stroke();}};
 const circ=(x,y,r,fill,stroke)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.045;ctx.stroke();}};
 const hex=c=>'#'+c.toString(16).padStart(6,'0');
 const ring=(x,y,r,amount,color,width=.035,alpha=1,dash=false)=>{ctx.save();ctx.globalAlpha*=alpha;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';if(dash)ctx.setLineDash([.075,.055]);ctx.beginPath();ctx.arc(x,y,r,-Math.PI/2,-Math.PI/2+2*Math.PI*Math.max(.001,amount));ctx.stroke();ctx.restore();};
 rr(board.minX-.56,board.minZ-.56,board.width+.12,board.height+.12,.14,'#9d704d','#795436');
 const visiblePavers=paverSites.map(site=>({...site,...serviceCellState(site,game.machines,apronState)})).filter(site=>site.visible),paversById=new Map(visiblePavers.filter(site=>site.id!==undefined).map(site=>[site.id,site]));
 for(const t of TILES){const paver=paversById.get(t.id);if(paver)paintServiceTile(ctx,t.x,t.z,paver.ok);else tileArt(ctx,t.x,t.z,t.bare?'bare':t.kind,tileColor(t),t.id);if(birdWarnings.has(t.id)){ctx.strokeStyle='#ffcf55';ctx.lineWidth=.075;ctx.strokeRect(t.x-.43,t.z-.43,.86,.86);}if(traceMarked(t.id)||[inspect,keyTile].includes(t.id)){ctx.strokeStyle=t.id===inspect?'#fcca75':'#fff';ctx.lineWidth=.035;ctx.strokeRect(t.x-.46,t.z-.46,.92,.92);}if(!paver&&board.lots&&t.kind==='empty'){for(const dx of [-1,1])for(const dz of [-1,1]){rr(t.x+dx*.38-.06,t.z+dz*.43-.014,.12,.028,.008,'#ffe4a1');rr(t.x+dx*.43-.014,t.z+dz*.38-.06,.028,.12,.008,'#ffe4a1');}}if(preview?.valid&&preview.footprint.includes(t.id)){ctx.globalAlpha=preview.affected.includes(t.id)?.46:preview.id===t.id?.29:.12;rr(t.x-.46,t.z-.46,.92,.92,.04,hex(TYPES[preview.type].color));ctx.globalAlpha=1;}else if(preview&&!preview.valid&&preview.id===t.id){ctx.globalAlpha=.5;rr(t.x-.46,t.z-.46,.92,.92,.04,'#ff526b');ctx.globalAlpha=1;}const bands=outlineBands(covers,t.id);const flash=bands.find(a=>a.flash>0);const clash=conflictTiles.get(t.id)??0,potential=potentialConflictTiles.has(t.id);if(clash>0||potential&&!birdWarnings.has(t.id)){ctx.globalAlpha=clash>0?Math.min(.85,clash*2):.32;rr(t.x-.46,t.z-.46,.92,.92,.04,'#ff435b');ctx.globalAlpha=1;}else if(flash&&!birdWarnings.has(t.id)){ctx.globalAlpha=Math.min(1,flash.flash*(flash.preview?.42:.85));rr(t.x-.46,t.z-.46,.92,.92,.04,hex(flash.color));ctx.globalAlpha=1;}for(const a of bands){ctx.globalAlpha=a.preview?.48:a.active?.95:.35;ctx.strokeStyle=hex(a.color);ctx.lineWidth=a.width;const size=a.size-a.width;ctx.strokeRect(t.x-size/2,t.z-size/2,size,size);ctx.globalAlpha=1;}if(t.kind==='obstacle'){const type=propFor(board,t);propArt2D(ctx,type,t.x,t.z);if(type==='fountain'){for(let j=0;j<2;j++){const q=fountainRipple(sceneryClock,j,t.id);ring(t.x,t.z+.02,q.radius*.85,1,'#e2ffff',.013,q.alpha);}}}if(isPath(t)&&t.kind==='path'){const dir=pathDirection(t);arrowArt(ctx,t.x,t.z,dir.dx,dir.dz,indicatorAlpha(t),pathFlash(t,game.pulse,game.beatTime/BEAT,game));}else if(t.kind==='entrance'||t.kind==='exit'){ctx.globalAlpha=indicatorAlpha(t);circ(t.x,t.z,.38,'#ffffff');ctx.globalAlpha=1;}}
 for(const p of visiblePavers)if(p.id===undefined)paintServiceTile(ctx,p.x,p.z,p.ok);
 for(const t of TILES){const m=game.machines[t.id];if(!m)continue;const st=state(game,m),p=progress(m),hp=holdProgress(t.id),timing=tilePulse(m.type,game.pulse,game.beatTime/BEAT),motion=cartMotion({building:st==='building',progress:p,charge:st==='ready'?timing.progress:0,flash:st==='ready'&&game.pulse>0?timing.flash:0,hit:fallbackFeedback.hit(m.uid)});if(m.fixed)rr(t.x-.45,t.z-.43,.90,.86,.06,'#c8bdab','#877b64');if(st==='building')ring(t.x,t.z,.43,1,'#fff0cb',.025,.7,true);animatedCart2D(ctx,m.type,t.x,t.z,motion);
 const selectedHere=t.id===inspect&&!selected;if(selectedHere){ctx.save();ctx.lineCap='round';for(const [dx,dz] of [[-1,-1],[-1,1],[1,-1],[1,1]]){for(const [color,width] of [['#273b48',.105],['#8fffea',.055]]){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(t.x+dx*.21,t.z+dz*.47);ctx.lineTo(t.x+dx*.47,t.z+dz*.47);ctx.lineTo(t.x+dx*.47,t.z+dz*.21);ctx.stroke();}}ctx.restore();}ring(t.x,t.z,.43,hp||p,hp?'#70ffd4':st==='building'?'#fcca75':selectedHere?'#fff2b1':hex(TYPES[m.type].color),hp?.08:st==='building'?.05:.035,hp||st==='building'||selectedHere?1:.55);
 if(motion.white>0)ring(t.x,t.z,.46+(.08*(1-motion.white)),1,'#fff',.035,motion.white);if(st==='building'||hp){rr(t.x-.31,t.z-.49,.62,.078,.035,'#765137');rr(t.x-.29,t.z-.475,.58*(hp||p),.047,.022,hp?'#70ffd4':'#ffd273');}
 if(m.fixed){for(const dx of [-.37,.37])for(const dz of [-.33,.33])circ(t.x+dx,t.z+dz,.048,'#d3b271','#77664c');}else if(m.level===2){ctx.fillStyle='#ffe0a0';ctx.font='bold .18px system-ui';ctx.textAlign='center';ctx.fillText('◆',t.x+.27,t.z-.27);}}
 if(preview?.valid&&!preview.upgrade){const t=TILES[preview.id];ring(t.x,t.z,.44,1,'#fff4d7',.035,.85,true);animatedCart2D(ctx,preview.type,t.x,t.z,cartMotion({charge:0,flash:0,ghost:true}));const {progress,flash}=preview.timing;ring(t.x,t.z,.47,flash>0?1:progress,hex(TYPES[preview.type].color),.045,.48+.30*flash);if(previewConfirmed===t.id){ring(t.x,t.z,.54,1,'#fff9df',.045,1,true);}}else if(preview&&!preview.valid&&TILES[preview.id]){const t=TILES[preview.id];ctx.save();ctx.strokeStyle='#b82943';ctx.lineWidth=.065;ctx.beginPath();ctx.moveTo(t.x-.20,t.z-.20);ctx.lineTo(t.x+.20,t.z+.20);ctx.moveTo(t.x+.20,t.z-.20);ctx.lineTo(t.x-.20,t.z+.20);ctx.stroke();ctx.restore();}
 for(const l of board.logs){const t=TILES[l.tile];logArt2D(ctx,t.x,t.z,pathDirection(t)?.dx);}
 {const seen=new Set();for(const b of board.birds)for(const s of b.drops){const t=pathAt(s,b.route||0),key=t.x+','+t.z;if(seen.has(key))continue;seen.add(key);birdDropArt2D(ctx,t.x+BIRD_DROP_OFFSET[0],t.z+BIRD_DROP_OFFSET[1]);}}
 for(const bird of liveBirds){const t=pathAt(bird.s,bird.route);flyingBird2D(ctx,t.x,t.z,t.dx,t.dz,reduced?0:game.pulse+game.beatTime/BEAT);}
 for(const c of [...previews(game).map((c,i)=>({...c,ghost:true,opacity:i?.25:.49})),...game.carriers]){const at=c.ghost?pathAt(c.s,c.route):displayConePosition(c,game.carriers,pathAt);ctx.globalAlpha=c.ghost?c.opacity:1;const x=at.x,y=at.z;const rim={express:'#ffb54a',cluster:'#a795ff',preloaded:'#55e0b8',standard:'#e4bf86'}[c.type];if(!reduced&&!c.ghost&&c.type==='express'){ctx.strokeStyle='#fff9de';ctx.lineCap='round';for(let i=0;i<3;i++){const q=speedStreakSample(game.pulse+game.beatTime/BEAT,i),a=pathAt(c.s-q.lag,c.route),b=pathAt(c.s-q.lag-q.length,c.route),dx=a.x-b.x,dz=a.z-b.z,len=Math.hypot(dx,dz)||.001;ctx.globalAlpha=q.fade;ctx.lineWidth=.045*q.fade;ctx.beginPath();ctx.moveTo(a.x-dz/len*(q.side+(at.side||0)),a.z+dx/len*(q.side+(at.side||0)));ctx.lineTo(b.x-dz/len*(q.side+(at.side||0)),b.z+dx/len*(q.side+(at.side||0)));ctx.stroke();}ctx.globalAlpha=1;}const f=game.beatTime/BEAT,pose=carrierPose(f,{ghost:c.ghost,reduced}),opts={rim,flavor:flavorOf,dirty:isDirty};if(c.ghost){ctx.globalAlpha=1;const rank=c.opacity<.4;ring(x,y+.10,.34,1,'#fff6da',.024,rank?.33:.70,true);ghostCone2D(ctx,x,y,c.stack,opts,rank?.32:.62,rank?.84:1,pose.lift);}else{const state=flatStackMotion.observe(c.id,c.stack,stackClock);coneArt(ctx,x,y,c.stack,{...opts,lift:pose.lift,scoopAnimation:i=>scoopPose(state.transition,i,stackClock-state.changedAt,{cherry:flavorOf(c.stack[i])==='cherry',reduced})});}ctx.globalAlpha=1;}
 for(const t of TILES.filter(t=>t.kind==='entrance'||t.kind==='exit')){const color=gateColor(t.route,t.kind),d=t.kind==='entrance'?pathDirection(t):pathDirection(TILES.find(q=>q.route===t.route&&q.s===board.routes[t.route].length-1));gateArt2D(ctx,t.x,t.z,d?.dx,t.kind==='entrance',t.route);ctx.save();ctx.translate(t.x,t.z);if(d?.dx)ctx.rotate(Math.PI/2);const wave=reduced?0:Math.sin(sceneryClock*Math.PI*2*.21+t.id*.71)*.035;ctx.strokeStyle='#805b42';ctx.lineWidth=.025;ctx.beginPath();ctx.moveTo(-.40,-.25);ctx.lineTo(-.40,-.51);ctx.stroke();ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(-.40,-.51);ctx.lineTo(-.17,-.49+wave);ctx.lineTo(-.21,-.41+wave);ctx.lineTo(-.40,-.43);ctx.closePath();ctx.fill();ctx.restore();}
 for(const e of fallbackFeedback.effects){const q=feedbackSample(e.kind,e.age),x=e.x,y=e.z;ctx.save();ctx.globalAlpha=q.opacity;if(e.kind==='add'){ring(x,y+.12,q.radius,1,hex(TYPES[e.type].color),.045,q.fade);for(let i=0;i<5;i++){const a=i*Math.PI*2/5+q.u;circ(x+Math.cos(a)*q.radius,y+Math.sin(a)*q.radius-.12,.038*q.fade,hex(TYPES[e.type].color),'#fff5d7');}}else if(e.kind==='remove'||e.kind==='log'){const typ=flavorOf(e.removed);if(q.u<.72&&TYPES[typ])scoopEffect2D(ctx,typ,x+.42*q.u,y-.18-e.height*(1-q.u)-q.rise,.15*(1-.30*q.u));else if(TYPES[typ])splat2D(ctx,x+.42,y+.16,hex(TYPES[typ].color),.8);ring(x,y+.10,q.radius,1,e.kind==='log'?'#a16b45':'#b8e4dc',.045,q.fade);}else if(e.kind==='drop'){if(q.u<.65){ctx.beginPath();ctx.moveTo(x,y-.85*(1-q.u/.65));ctx.lineTo(x,y-.85*(1-q.u/.65)-.16);ctx.strokeStyle='#fff9e9';ctx.lineWidth=.055;ctx.lineCap='round';ctx.stroke();circ(x,y-.85*(1-q.u/.65),.065,'#fff9e9','#bcad94');}else splat2D(ctx,x,y,'#fff8e8',.8+q.u*.35);}else if(e.kind==='clash'||e.kind==='ruined'){ring(x,y,q.radius,1,e.kind==='clash'?'#ff4059':'#fff8e8',.07,q.fade);}else if(e.kind==='enter'||e.kind==='exit'){ring(x,y,q.radius,1,e.kind==='enter'?'#fff9dd':e.ok?'#4fc674':'#f24962',.055,q.fade);}ctx.restore();}
 for(const d of deliveries.items){const q=deliverySample(d.point,d.age),x=q.x,z=q.z,rim={express:'#ffb54a',cluster:'#a795ff',preloaded:'#55e0b8',standard:'#e4bf86'}[d.type];coneArt(ctx,x,z,d.stack,{rim,scale:q.scale,flavor:flavorOf,dirty:isDirty});if(!q.revealed)continue;const ringAge=Math.min(1,q.stampAge/BEAT);ring(x,z,.18+.48*ringAge,1,d.ok?'#4fc674':'#f24962',.055,1-ringAge);ctx.save();ctx.globalAlpha=q.opacity;const y=z-.46-d.stack.length*.28;circ(x,y,.23,d.ok?'#39794c':'#ae464b','#fff4d9');ctx.strokeStyle='#fff4d9';ctx.lineWidth=.041;ctx.lineCap='round';ctx.beginPath();if(d.ok){ctx.moveTo(x-.11,y);ctx.lineTo(x-.03,y+.08);ctx.lineTo(x+.12,y-.09);}else{ctx.moveTo(x-.085,y-.085);ctx.lineTo(x+.085,y+.085);ctx.moveTo(x+.085,y-.085);ctx.lineTo(x-.085,y+.085);}ctx.stroke();ctx.restore();}
 for(const f of cueFX){const q=cueSample(f.kind,f.age,reduced);ctx.save();ctx.translate(f.x+.32,f.z-.27-Math.max(0,(f.height-.99)*.78)-q.rise*.35);ctx.scale(q.size/64,q.size/64);ctx.globalAlpha=q.alpha;paintCue(ctx,f.kind);ctx.restore();}
 for(const marker of compass)paintCompass2D(ctx,marker,k);
 ctx.restore();}
function tick(t,frame){const ms=last?t-last:0,dt=Math.min(.25,ms/1000||0);last=t;updatePerf(dt,ms);samplePlaytest(dt);if(!session){const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;if(w!==viewportW||h!==viewportH)resize();if(fitPending)fit();else if(framePending)updateViewFrame();}if(browserAR)updateBrowserAR();if(paused){stopSoundtrack();stopAmbience();resetDwell();if(renderer)renderer.render(scene,browserAR?.camera||camera);return;}if(feedbackLife>0){feedbackLife-=dt;if(feedbackLife<=0)$('feedback').hidden=true;}if(orderToastLife>0){orderToastLife-=dt;if(orderToastLife<=0){$('order-toast').hidden=true;$('confetti').replaceChildren();}}updateHold();let arFrame=null;if(session&&frame&&!browserAR){arFrame=readNativeFrame(frame,renderer.xr.getReferenceSpace(),placed?null:hitSource);const vp=arFrame.pose;aimValid=!!vp;if(vp){const p=vp.transform.position,q=vp.transform.orientation;aimOrigin.set(p.x,p.y,p.z);aimDirection.set(0,0,-1).applyQuaternion(new T.Quaternion(q.x,q.y,q.z,q.w)).normalize();}}if(session&&placed&&aimValid){hoverTile=xrHit();if(hold?.source==='xr'&&hold.id!==hoverTile)hold.cancelled=true;const valid=hoverTile>=0&&(!selected||placementPreview(game,hoverTile,selected,selectedPattern)?.valid);$('aim-crosshair').classList.toggle('on-tile',valid);$('aim-crosshair').classList.toggle('invalid-tile',hoverTile>=0&&!valid);}updateDwell(t);
 if(session&&frame&&hitSource&&!placed){reticleVisible=!!arFrame?.placementMatrix;reticle.visible=reticleVisible;if(reticleVisible)updatePlacementPreview(arFrame.placementMatrix);const status=scanMessage();if($('mode').textContent!==status)$('mode').textContent=status;}
 const soundtrackRunning=!document.hidden&&!titleActive&&!paused&&!arLeaving&&arReady()&&$('dialog').hidden&&!guidedFrozen()&&(!testOriginal||!testManual||game.phase!=='run');
 if(soundtrackRunning){
  const rate=activeRate();if(game.phase==='run')deliveryAuto=autoActive();
  acc+=dt*rate;while(acc>=1/60){syncDeliveries(1/60,rate);step(game,1/60);game.events.forEach(effect);acc-=1/60;if(guidedFrozen()){acc=0;break;}}
 }
 syncSoundtrack(soundtrackRunning);syncAmbience(dt);
 if(testOriginal&&game.phase!=='run'&&!deliveries.items.length)finishTest();
 if(!practiceSession&&communityResult&&!completionShown&&game.phase==='won'&&!pendingOrderFeedback&&!deliveries.items.length&&orderToastLife<=0&&$('dialog').hidden)customMenu();
 if(game.phase==='run'&&!testOriginal&&game.spawned>0&&$('start').textContent!=='IN PRODUCTION')$('start').textContent='IN PRODUCTION';
 if(lastPhase!==game.phase&&!(deliveries.items.length&&game.phase!=='run')){lastPhase=game.phase;if(!editable(game)||game.phase==='failed')cancelUpgrade();refresh();if(game.phase==='failed')msg('Too many cones were rejected to meet NEED. Open the report, adjust your stands, then retry.');if(game.phase==='complete')msg('Enough cones matched OUT! Review the report or start the next order.');if(game.phase==='won')msg(practiceSession?'Practice complete! Return to your park or review the cones.':creatorOrder!==null?'Playtest passed. Return to the workshop.':game.customLevel?'Custom park complete!':isBonus(game)?'Bonus order fulfilled!':'All 50 orders fulfilled.');}
 birdWarnings.clear();liveBirds=birdsFor(game);if(game.phase==='run')for(const b of liveBirds)for(const drop of b.drops)if(b.s>=drop&&b.s-drop<=.7){const t=pathAt(drop,b.route);const tile=tileAt(t.x,t.z);if(tile)birdWarnings.add(tile.id);}const autoNow=autoActive();if(!$('auto').hidden){const label=autoFinish?(autoNow?'AUTO '+activeRate()+'×':'AUTO ON'):'AUTO OFF';if($('auto').textContent!==label)$('auto').textContent=label;}updatePaletteTiming();const preview=currentPreview(),covers=coverage(preview);syncPlacementPreview(preview);syncMachines(covers,preview);syncAprons();syncCarriers();syncBirds();syncFX(browserAR&&!aimValid?0:deliveries.items.length?dt:dt*activeRate(),browserAR&&!aimValid?0:dt);syncCues(browserAR&&!aimValid?0:dt);if(!renderer)fallbackFeedback.tick(dt);
 $('undo').hidden=true;
 uiClock+=dt;if(uiClock>.12){updateStats();inspection();uiClock=0;}if(renderer){if(!session)controls.update();renderer.render(scene,browserAR?.camera||camera);}else drawFallback(covers,preview);updateGuided();}
function boardHelpForTile(id){
 const t=TILES[id],m=game.machines[id];
 if(!t)return null;
 if(m){const v=TYPES[m.type],p=PATTERNS[m.pattern||'area'];return {title:v.name+' · '+(m.fixed?'Fixed stand':'Player stand'),body:'Beat '+v.beat+' · '+p.name+'. '+(m.fixed?'Cannot be moved, sold or upgraded.':'Select to see reach. Tap empty grass to move or another ready stand to swap for free. Double tap to sell. Hold to change pattern when unlocked.')};}
 if(isPath(t)){const hazards=[];if(board.logs.some(l=>(l.route||0)===t.route&&l.s===t.s))hazards.push('Log: removes the top scoop once per cone.');if(board.birds.some(b=>(b.route||0)===t.route&&b.drops.includes(t.s)))hazards.push('Bird drop: spoils the top scoop if a bird and cone meet here.');const title=t.kind==='entrance'?'Entrance':t.kind==='exit'?'Exit':'Path '+(t.route?'B':'A')+' · Tile '+t.s;return {title,body:hazards.join(' ')||(t.kind==='entrance'?'The transparent cones show what enters next. They land on the beat but can only receive scoops once they enter.':t.kind==='exit'?'The order checks the final scoop stack here.':'Tile flashes show the 1×, Beat 1 reference. A cone’s entry beat and speed change when it reaches this tile. Stands act on their own beat.')};}
 return {title:t.kind==='empty'?'Buildable grass':t.kind==='lawn'?'Restricted grass':t.kind==='obstacle'?'Scenery':'Park terrain',body:t.kind==='empty'?'Player stands can be built here. Pick a flavor and preview its coverage.':'This tile cannot hold a player stand.'};
}
installContextHelp({root:overlay,strip:$('context-strip'),hoverDelay:225,resolver:gameHelp,context:()=>({unlocked:k=>unlocked(game,k),custom:!!game.customLevel,upgrades:upgradesEnabled(game)})});onCanvas('pointermove',e=>{mouseBoard=e.pointerType==='mouse'&&!e.buttons;});onCanvas('pointerleave',()=>{mouseBoard=false;resetDwell();});window.addEventListener('pointerdown',e=>{activePointers.add(e.pointerId);mouseBoard=false;resetDwell();},true);for(const type of ['pointerup','pointercancel'])window.addEventListener(type,e=>{activePointers.delete(e.pointerId);mouseBoard=false;resetDwell();},true);for(const type of ['keydown','click'])window.addEventListener(type,()=>{mouseBoard=false;resetDwell();},true);window.addEventListener('blur',()=>{activePointers.clear();dwellPointer=false;mouseBoard=false;resetDwell();});clearOrderFeedback();reportCollapsed=!!viewHandoff?.reportCollapsed;refresh();
if(game.layoutRefund){persist();msg('Restricted lots updated. $'+game.layoutRefund+' refunded for stands outside the new plots.');}feedbackLife=3.2;if(shareError){msg(shareError);$('dialog-kicker').textContent='INVALID PARK';$('dialog-title').textContent='This park cannot be loaded';$('dialog-body').textContent=shareError;$('closeHelp').textContent='RETURN TO CAMPAIGN';guideAfter=()=>openParkFragment('');$('dialog').hidden=false;}else if(viewHandoff){msg(renderer?'3D view':'2D view');if(!renderer&&!force2D)msg('3D is unavailable on this device. Continue in 2D.');}else if(game.customLevel){customMenu(true);}else showTitleScreen();if(!session)fit();startViewLoop();
+w.par+' target. '+masteryCarts+' of '+w.cartPar+' stand target.');$('mastery').title='Optional mastery: all cones correct, peak player stand value at most $'+w.par+' and peak player stand count at most '+w.cartPar+', no changes during production. Fixed stands do not count.'+(referenceBenchmark(game)?' Gold star: all cones correct; beat the reference ($'+referenceBenchmark(game)[0]+', '+referenceBenchmark(game)[1]+' stands) without exceeding either. Live edits allowed.':'');
 $('test').hidden=!debugTools&&!testOriginal;$('test').disabled=paused||!placed||(!planning&&!testOriginal);$('test').textContent=testOriginal?(testManual?'RUN TEST':'MANUAL'):'TEST CONE';$('test-step').hidden=!testOriginal;$('test-step').disabled=paused;$('test-skip').hidden=!testOriginal;$('test-skip').disabled=paused;$('test-variant').hidden=!debugTools||!!testOriginal||specs.length<2;$('test-variant').disabled=!planning;$('test-variant').textContent='INPUT '+(specs.findIndex(s=>s.i===testIndex)+1); $('layout-undo').hidden=!planning;$('layout-redo').hidden=!planning;$('clear-layout').hidden=!planning;$('levels').hidden=!practiceSession&&(!!testOriginal||game.phase==='run');$('layout-undo').disabled=!planning||!undoLayouts.length;$('layout-redo').disabled=!planning||!redoLayouts.length;$('clear-layout').disabled=!planning;$('levels').disabled=paused||!!testOriginal||!practiceSession&&game.phase==='run';refreshPathPanel(w,planning);
 $('level').textContent=game.customLevel?game.customLevel.name:'LEVEL '+String(levelIndex(game)+1).padStart(2,'0');$('park-title').hidden=!!game.customLevel&&!w.title;$('park-title').textContent=game.customLevel?(w.title||''):LEVEL_DEFS[levelIndex(game)].name+(isBonus(game)?' · '+w.title:'');$('levels').textContent=game.customLevel?'PARK':'LEVELS';$('wave').textContent=(isBonus(game)?'BONUS ':'ORDER ')+String(orderIndex(game)+1).padStart(2,'0');const d=currentDifficulty();$('order-difficulty').innerHTML=difficultyMarkup(d);$('order-difficulty').hidden=!!practiceSession;$('practice-objective').hidden=!practiceSession;$('practice-objective').textContent=practiceSession?.lesson.prompt||'';$('mastery').hidden=!!practiceSession;if(practiceSession){$('level').textContent='SUNDAE SCHOOL';$('wave').textContent='PRACTICE';$('park-title').hidden=false;$('park-title').textContent=practiceSession.lesson.title;$('levels').textContent='EXIT PRACTICE';}$('order-info').hidden=!!practiceSession||!!testOriginal||(!game.customLevel&&!isBonus(game)&&!orderSolutionCounts(game));$('order-info').disabled=paused||!!practiceSession||!!testOriginal;updateStats();palette();inspection();
 const replay=$('replay-order');replay.hidden=!!testOriginal||!['complete','won'].includes(game.phase);replay.disabled=paused||!arReady();const b=$('start');b.hidden=game.phase==='run'&&!testOriginal;b.textContent=testOriginal?'TESTING':({plan:'START ORDER',run:game.spawned===0?'PREPARING…':'IN PRODUCTION',failed:'RETRY ORDER',complete:!game.customLevel&&orderIndex(game)===ORDERS_PER_LEVEL-1?'NEXT LEVEL':'NEXT ORDER',won:game.customLevel?'PARK RESULTS':!isBonus(game)&&bonusUnlocked(progressData)?'BONUS ORDERS':'LEVELS'})[game.phase];if(practiceSession&&game.phase==='won')b.textContent='RETURN TO PARK';else if(creatorOrder!==null&&['complete','won'].includes(game.phase))b.textContent='RETURN TO EDITOR';b.disabled=paused||!!testOriginal||game.phase==='run'||!arReady();$('pause').hidden=game.phase!=='run';$('stop').hidden=game.phase!=='run';$('pause').disabled=game.phase!=='run';$('stop').disabled=paused||game.phase!=='run';for(const id of ['speed','fit','ar','audio','metronome','music','reset','help','welcome','hint','undo'])$(id).disabled=paused||(!!testOriginal&&['reset','help','welcome','hint','ar'].includes(id));$('hint').disabled=paused||!!testOriginal||!['plan','run','failed'].includes(game.phase);$('pause').textContent=paused?'▶':'Ⅱ';$('pause').setAttribute('aria-label',paused?'Resume':'Pause');$('speed-value').textContent=mult+'×';$('speed').setAttribute('aria-label','Game speed '+mult+'×. Change speed');$('auto').hidden=game.phase!=='run'||!!testOriginal;$('auto').disabled=paused;$('auto').setAttribute('aria-pressed',String(autoFinish));document.body.dataset.phase=game.phase;document.body.classList.toggle('custom-park',!!game.customLevel);document.body.classList.toggle('practice-park',!!practiceSession);$('reset').title=practiceSession?'Restart practice park':game.customLevel?'Restart this park':'Restart campaign';$('reset').setAttribute('aria-label',$('reset').title);document.body.classList.toggle('test-active',!!testOriginal);$('planning-tools-placeholder')?.remove();
 renderAttemptReport();if(['failed','complete','won'].includes(game.phase)){$('results-content').innerHTML='<strong>'+ (game.phase==='won'?(practiceSession?'✓ Practice complete!':isBonus(game)?'✓ Bonus order passed!':game.customLevel?'✓ All orders complete!':'✓ Campaign complete!'):game.phase==='complete'?'✓ Order passed.':'× Order failed. NEED can no longer be met. Select a rejected cone to see why.')+'</strong> '+game.correct+'/'+w.count+' correct.'+((game.phase==='complete'||game.phase==='won')&&!practiceSession&&!(game.customLevel&&game.customLevel.orders[game.wave+1]?.money!==undefined)?' +$'+1:'')+(game.phase!=='failed'&&!practiceSession?'<span class="earned"> · '+[['perfect','✓ Perfect'],['efficient','$ Budget'],['compact','▪ Compact'],['steady','◇ Steady']].map(([k,v])=>'<span class="mastery-badge '+(mastery(game)[k]?'earned-badge':'missed-badge')+'">'+v+'</span>').join('')+(goldMastery(game)?'<span class="mastery-badge gold-star" title="Beat the reference layout">★ Gold</span>':'')+'</span>':'')+(game.results.some(x=>!x.ok)?'<div class="diagnosis-summary">'+Object.entries(orderDiagnosis(game.results)).map(([k,n])=>DIAGNOSIS_LABELS[k]+' · '+n).join(' / ')+'</div>':'')+'<div class="resultlist">'+game.results.map(x=>'<button class="'+(x.ok?'pass':'fail')+'" data-result="'+x.id+'" title="Cone '+(x.id+1)+' · '+(x.ok?'accepted':rejectionReason(x))+'">'+(x.stack.length?x.stack.map(shape).join(''):'EMPTY')+'</button>').join('')+'</div>';}
}
$('results').addEventListener('click',e=>{if(paused)return;let b=e.target.closest('[data-result]');if(!b)return;let x=game.results.find(x=>x.id===Number(b.dataset.result));if(x)trace(x);});
function modifierMarkup(keys,w=null){return keys.map(k=>'<section class="guide-lesson"><h3>'+MODIFIER_LESSONS[k][0]+'</h3><p>'+MODIFIER_LESSONS[k][1]+'</p>'+modifierVisual(k,stackText,w)+'</section>').join('');}

function guidedAllowsTile(id){if(titleActive)return false;const st=tutorialStep(guided);return !guided||['tile','hold'].includes(st?.action)&&tileAt(st.target.x,st.target.z)?.id===id;}
function guidedFrozen(){return tutorialStep(guided)?.action==='observe'&&guided.observed&&game.phase==='run';}
function hideGuided(){const el=$('guided-overlay');el.hidden=true;lastGuidedStep=null;}
function completeGuided(){if(!guided||game.phase!=='won')return;if(!tutorialProgress.done.includes(guided.id))tutorialProgress.done.push(guided.id);saveTutorial(storage,tutorialProgress);exitPractice();}
function skipGuided(){if(!guided)return;if(guided.mandatory){tutorialProgress.skipped=true;saveTutorial(storage,tutorialProgress);}exitPractice();}
function guidedRect(target){
 if(target.coverage){const t=tileAt(...target.coverage),m=game.machines[t?.id];if(!t||!m)return null;const rects=[t,...machineCover(t.id,m,board)].map(q=>guidedRect({x:q.x,z:q.z})).filter(Boolean);if(!rects.length)return null;const x=Math.min(...rects.map(r=>r.x)),y=Math.min(...rects.map(r=>r.y)),right=Math.max(...rects.map(r=>r.x+r.w)),bottom=Math.max(...rects.map(r=>r.y+r.h));return {x,y,w:right-x,h:bottom-y};}
 if(target.selector){const el=document.querySelector(target.selector);if(!el||el.closest('[hidden]'))return null;const r=el.getBoundingClientRect();return r.width&&r.height?{x:r.left-5,y:r.top-5,w:r.width+10,h:r.height+10}:null;}
 const t=target.eventTile?TILES[guided.eventTile]:tileAt(target.x,target.z);if(!t)return null;
 const bounds=canvas.getBoundingClientRect();if(!renderer){const p=fallbackLayout(),k=p.k;return {x:bounds.left+p.x+(t.x-.55)*k,y:bounds.top+p.y+(t.z-.55)*k,w:k*1.1,h:k*1.1};}
 root.updateMatrixWorld(true);camera.updateMatrixWorld(true);const points=[];
 for(const x of [-.52,.52])for(const z of [-.52,.52])for(const y of [0,game.machines[t.id]?1.85:target.eventTile ? .9 : .15]){const v=new T.Vector3(t.x+x,y,t.z+z);root.localToWorld(v);v.project(camera);points.push({x:bounds.left+(v.x+1)*bounds.width/2,y:bounds.top+(1-v.y)*bounds.height/2});}
 const xs=points.map(p=>p.x),ys=points.map(p=>p.y);return {x:Math.min(...xs)-5,y:Math.min(...ys)-5,w:Math.max(...xs)-Math.min(...xs)+10,h:Math.max(...ys)-Math.min(...ys)+10};
}
let lastGuidedStep=null;
function showGuidedRecovery(st){$('guided-overlay').hidden=false;$('guided-mask').setAttribute('d','');$('guided-spot').hidden=true;$('guided-card').style.left='8px';$('guided-card').style.top='8px';$('guided-step').textContent='SUNDAE SCHOOL';$('guided-title').textContent=st.title;$('guided-body').textContent=st.body+' Re-centering the park…';$('guided-next').hidden=true;lastGuidedStep=null;}
function updateGuided(){
 if(!guided||!$('dialog').hidden){hideGuided();return;}
 let st=tutorialStep(guided);if(!st){hideGuided();return;}
 if(st.action==='route'&&game.routeChoice===1){advanceTutorial(guided,'route');st=tutorialStep(guided);}
 if(st.action==='palette'&&selected==='mango'){advanceTutorial(guided,'palette');st=tutorialStep(guided);}
 if(st.action==='hold'&&upgradeChoice?.uid){advanceTutorial(guided,'hold');st=tutorialStep(guided);}if(st.action==='pattern'&&game.machines[tileAt(-3,2)?.id]?.pattern==='north'){advanceTutorial(guided,'pattern');st=tutorialStep(guided);}
 if(st.action==='tile'){const t=tileAt(st.target.x,st.target.z),m=game.machines[t?.id],e=st.expect;if(t&&(e.inspect?inspect===t.id:m?.type===e.type&&(!e.empty||!game.machines[tileAt(...e.empty)?.id]))){advanceTutorial(guided,'tile');st=tutorialStep(guided);}}
 if(st.action==='start'&&['run','won'].includes(game.phase)){advanceTutorial(guided,'start');st=tutorialStep(guided);}if(st.action==='observe'&&game.phase==='won'){advanceTutorial(guided,'observe');st=tutorialStep(guided);}
 if(game.phase==='failed'&&!pendingOrderFeedback&&!deliveries.items.length){const mandatory=guided.mandatory;switchPracticeBoard(createPracticeGame(guided.id));guided=makeTutorial(guided.id);guided.mandatory=mandatory;lastGuidedStep=null;st=tutorialStep(guided);}
 if(!st||game.phase==='run'&&!(st.action==='observe'&&guided.observed)||st.action==='finish'&&(game.phase!=='won'||pendingOrderFeedback||deliveries.items.length)){hideGuided();return;}
 const el=$('guided-overlay'),r=guidedRect(st.target);if(!r){if(st.action==='observe'){advanceTutorial(guided,'observe');hideGuided();return;}fitPending=true;showGuidedRecovery(st);return;}
 el.hidden=false;const w=innerWidth,h=innerHeight,x=Math.max(0,r.x),y=Math.max(0,r.y),right=Math.min(w,r.x+r.w),bottom=Math.min(h,r.y+r.h);if(right<=x||bottom<=y){if(st.action==='observe')advanceTutorial(guided,'observe');else{fitPending=true;showGuidedRecovery(st);return;}hideGuided();return;}
 $('guided-mask').setAttribute('d','M0 0H'+w+'V'+h+'H0Z M'+x+' '+y+'H'+right+'V'+bottom+'H'+x+'Z');
 const spot=$('guided-spot');spot.hidden=false;Object.assign(spot.style,{left:x+'px',top:y+'px',width:(right-x)+'px',height:(bottom-y)+'px'});spot.classList.toggle('action',!['continue','observe'].includes(st.action));
 const card=$('guided-card');if(lastGuidedStep!==st){lastGuidedStep=st;$('guided-step').textContent='SUNDAE SCHOOL · '+(guided.index+1)+' / '+GUIDED_LESSONS[guided.id].length;$('guided-title').textContent=st.title;$('guided-body').textContent=st.body;$('guided-next').hidden=!['continue','observe'].includes(st.action);$('guided-next').textContent=st.action==='observe'?'KEEP WATCHING':'CONTINUE';if(['continue','observe'].includes(st.action))$('guided-next').focus({preventScroll:true});else if(['tile','hold'].includes(st.action)){keyTile=tileAt(st.target.x,st.target.z)?.id??-1;canvas.focus({preventScroll:true});}else document.querySelector(st.target.selector)?.focus({preventScroll:true});}
 const cw=card.offsetWidth,ch=card.offsetHeight;const left=Math.max(8,Math.min(w-cw-8,(x+right-cw)/2));const below=bottom+14,above=y-ch-14;let top=below+ch<=h-8?below:above>=8?above:Math.max(8,Math.min(h-ch-8,(h-ch)/2));Object.assign(card.style,{left:left+'px',top:top+'px'});
}
function guidedInput(e){if(titleActive){const modalOpen=!$('dialog').hidden;if(!(modalOpen?e.target.closest?.('#dialog'):e.target.closest?.('#title-screen'))&&e.key!=='Tab'&&!(modalOpen&&e.key==='Escape')){e.preventDefault();e.stopImmediatePropagation();}return;}if(!guided||!$('dialog').hidden)return;const st=tutorialStep(guided);if(!st)return;const target=e.target;if(target.closest?.('#guided-card'))return;if(e.type==='keydown'&&e.key==='Tab')return;if(e.type==='pointerup'&&target===canvas)return;if(['tile','hold'].includes(st.action)&&target===canvas){if(e.type==='keydown'&&!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','Tab',...(st.action==='hold'?['u','U']:[])].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();}return;}if(['palette','start','finish','pattern','route'].includes(st.action)&&target.closest?.(st.target.selector))return;e.preventDefault();e.stopImmediatePropagation();}
for(const type of ['pointerdown','pointerup','click','keydown'])window.addEventListener(type,guidedInput,true);
$('guided-next').onclick=()=>{const st=tutorialStep(guided);if(st&&['continue','observe'].includes(st.action)){advanceTutorial(guided,st.action);updateGuided();}};
$('guided-skip').onclick=()=>{if(confirm(guided?.mandatory?'Skip guided lessons and return to the campaign?':'Leave this guided practice?'))skipGuided();};


let titlePresentation=null,titlePresentationEpoch=0;
function stopTitlePresentation(){titlePresentationEpoch++;titlePresentation?.();titlePresentation=null;}
function startTitlePresentation(){stopTitlePresentation();const epoch=titlePresentationEpoch;import('./title-presentation.mjs?v=visual10c').then(mod=>{if(titleActive&&epoch===titlePresentationEpoch)titlePresentation=mod.mountTitlePresentation($('title-park'));}).catch(error=>{console.warn('Title presentation unavailable',error);});}
function showTitleScreen(){
 if(game.customLevel||practiceSession||session||game.phase==='run')return;
 titleActive=true;document.body.classList.add('title-active');canvas.inert=true;controls.enabled=false;
 const done=Object.keys(progressData.records||{}).filter(k=>Number(k)<50).length,hasProgress=done>0||!!progressData.checkpoint||tutorialProgress.done.length>0;
 $('title-play').textContent=hasProgress?'CONTINUE':'PLAY';
 $('title-progress').textContent=hasProgress?(isBonus(game)?'Bonus Order '+(orderIndex(game)+1):'Level '+(levelIndex(game)+1)+' · Order '+(orderIndex(game)+1)):'Build stands. Catch the beat.';$('title-meter').value=done;$('title-count').textContent=done+' / 50 campaign orders complete';
 $('title-creator').disabled=!canCreate(progressData);$('title-creator-note').textContent=canCreate(progressData)?'Create and share your own park':'Complete the campaign to unlock';$('title-creator').title=canCreate(progressData)?'Create and share a park':'Complete the campaign to unlock';
 $('title-screen').hidden=false;startTitlePresentation();
}
let titleSubmenu=false;
function leaveTitleScreen(){titleSubmenu=false;$('title-screen').inert=false;stopTitlePresentation();titleActive=false;document.body.classList.remove('title-active');$('title-screen').hidden=true;canvas.inert=false;controls.enabled=!!renderer&&!session;fitPending=true;}
$('title-play').onclick=()=>{leaveTitleScreen();if(['plan','failed'].includes(game.phase)){if(pendingLesson(tutorialProgress,game.wave,progressData.records)){showGuide(true);}else if(!controlSeen.standard&&!tutorialProgress.done.length&&!tutorialProgress.skipped)showControls(renderer?'standard':'flat',()=>showGuide(true),true);else showGuide(true);}else refresh();};
$('title-practice').onclick=()=>{titleSubmenu=true;renderPractice();};
$('title-orders').onclick=()=>{titleSubmenu=true;drawLevels('campaign');};
$('title-creator').onclick=()=>{if(canCreate(progressData))location.href='./creative.html';};
$('title-community').onclick=()=>{titleSubmenu=true;showPassport();};

function showModifierIntro(){showGuide(true,false,false);}
function guideSteps(steps){return '<ul class="guide-steps">'+steps.map(step=>'<li>'+step+'</li>').join('')+'</ul>';}
$('welcome').onclick=()=>{if(!paused&&!testOriginal&&$('dialog').hidden){logPlaytest('welcome');showGuide(true,true);}};
function showGuide(intro=false,replay=false,includeLevel=true){if(intro&&!replay&&!practiceSession&&!game.customLevel&&!isBonus(game)&&!debugSession&&!session&&['plan','failed'].includes(game.phase)){const id=pendingLesson(tutorialProgress,game.wave,progressData.records);if(id&&canEnterPractice()){enterPractice(id,true);return;}}if(practiceSession){showPracticeBrief(!intro);return;}
 if(paused||debugOpen||testOriginal)return;if(!intro){logPlaytest('guide');hold=null;lastTap=null;guideFirst=null;guideAfter=null;guideMode='rules';renderRules(false);return;}guideMode=null;guideAfter=null;guideFirst=null;renderOrderBrief(replay,includeLevel);
}
function rhythmGuide(){return '<div class="rhythm-guide" aria-label="Four repeating tile colors, one per beat"><strong>Watch the four beats</strong><div class="rhythm-tiles">'+Array.from({length:8},(_,i)=>'<span style="--sand:'+pathBeatColorHex(i)+'">'+(i%4+1)+'</span>').join('')+'</div><p>Each color repeats every four tiles. Flashes show the 1×, Beat 1 reference, not a prediction. All cones land on a beat; speed and entry beat change which tiles they reach.</p></div>';}
function cueGuide(){
 const items=[['add:mango','Scoop added (flavor color)',0],['capped','Cherry blocked a scoop',1],['clash','Two stands cancelled',0],['empty','Empty cone · nothing to process',1],['removed','Top scoop removed',4],['log','Log knocked off a scoop',board.logs.length?0:99],['ruined','Bird spoiled a scoop',board.birds.length?0:99]].filter(([key,,level])=>key==='log'?board.logs.length:key==='ruined'?board.birds.length:game.customLevel?(['capped','empty'].includes(key)?unlocked(game,'cherry')||unlocked(game,'reclaim')||board.fixtures.some(f=>f.type==='cherry'||f.type==='reclaim'):key==='removed'?unlocked(game,'reclaim')||board.fixtures.some(f=>f.type==='reclaim'):true):(isBonus(game)?9:levelIndex(game))>=level);
 return items.length?'<h3>What happened?</h3><div class="cue-guide">'+items.map(([k,label])=>'<div><img alt="" src="'+cueCanvas(k).toDataURL()+'"><span>'+label+'</span></div>').join('')+'</div>':'';
}
// One route through the briefing for sequential progression, order picker, resume and welcome replay.
function renderOrderBrief(replay=false,includeLevel=true){
 const body=$('dialog-body'),w=orderFor(game),special=!!game.customLevel||isBonus(game),index=levelIndex(game),lesson=LEVEL_LESSONS[index];
 const brief=special?null:campaignBriefing(game.wave,modifierSeen,{replay,includeLevel});
 const keys=modifiersFor(w),detail=brief?brief.detailed:keys,reminders=brief?brief.reminders:[];
 previewConfirmed=-1;hold=lastTap=null;cancelUpgrade();body.classList.remove('custom-park-menu');
 $('dialog-kicker').textContent=(game.customLevel?'CUSTOM PARK':isBonus(game)?'BONUS · '+LEVEL_DEFS[index].name:'LEVEL '+String(index+1).padStart(2,'0')+' · '+LEVEL_DEFS[index].name)+' · ORDER '+String(orderIndex(game)+1).padStart(2,'0');
 $('dialog-title').textContent=brief?.order===0?lesson.title:brief?.first.length===1?MODIFIER_LESSONS[brief.first[0]][0]:'Ready to scoop?';
 const focus=brief?.focus||(isBonus(game)?w.idea:'Each park has its own stands, money and rules. Compare IN and OUT before building.');
 body.innerHTML='<p class="brief-focus">'+focus+'</p>'+orderLesson(w,stackText,game.routeChoice)+modifierMarkup(detail,w);
 // Familiar rules are short reminders, while a first use always has its full visual.
 if(reminders.length)body.insertAdjacentHTML('beforeend','<section class="guide-lesson"><h3>Remember</h3>'+guideSteps(reminders.map(k=>MODIFIER_LESSONS[k][1]))+'</section>');
 if(brief?.levelLesson){
  body.insertAdjacentHTML('beforeend',guideSteps(lesson.steps)+(index===0?'<div data-timing-demo>'+timingLesson()+'</div>'+patternLesson(patternDiagram,false):index===9?'':mechanicLesson(index,stackText,patternDiagram)));
 }
 if(brief?.first.includes('slow')||brief?.first.includes('fast')||brief?.practice)body.insertAdjacentHTML('beforeend',practiceLink(brief.practice));
 if(special){
  if(game.customLevel&&game.wave>0&&resetsCustomLayout(game.customLevel,game.wave))body.insertAdjacentHTML('beforeend','<p class="brief-focus">Fresh layout for this order: player stands reset, fixed stands remain. Starting budget: $'+customOrderBudget(game.customLevel,game.wave)+'.</p>');
  if(game.customLevel)body.insertAdjacentHTML('beforeend','<div data-timing-demo>'+timingLesson()+'</div>'+(upgradesEnabled(game)?'':patternLesson(patternDiagram,false)));
  for(const i of parkMechanicLessons(w,board,{cherry:unlocked(game,'cherry'),unscoop:unlocked(game,'reclaim'),upgrades:upgradesEnabled(game)}))body.insertAdjacentHTML('beforeend',mechanicLesson(i,stackText,patternDiagram));
 }
 pendingModifiers=keys;$('closeHelp').textContent=replay?'CLOSE':"LET'S PLAY";$('dialog').hidden=false;body.scrollTop=0;
}
function renderRules(){if(practiceSession){showPracticeBrief(true);return;}$('dialog-body').classList.remove('custom-park-menu');
 previewConfirmed=-1;hold=null;lastTap=null; cancelUpgrade();const index=levelIndex(game),w=orderFor(game),quota='Get '+need(w)+' of '+w.count+' cones right.';
 $('dialog-kicker').textContent='HELP';
 $('dialog-title').textContent='How to play';
 $('dialog-body').innerHTML=(game.customLevel?'<p>Complete all orders in this custom park.</p>':isBonus(game)?'<p>Get all six cones right using any stand or pattern. Bonus orders have separate budgets.</p>':'<p>Finish five orders to reach the next level.</p>')+(game.customLevel?parkMechanicLessons(w,board,{cherry:unlocked(game,'cherry'),unscoop:unlocked(game,'reclaim'),upgrades:upgradesEnabled(game),reference:true}).filter(i=>i!==6).map(i=>mechanicLesson(i,stackText,patternDiagram)).join(''):LEVEL_LESSONS.slice(0,isBonus(game)?10:index+1).map((l,i)=>'<section class="guide-lesson"><small>LEVEL '+String(i+1).padStart(2,'0')+' · '+LEVEL_DEFS[i].name+'</small><h3>'+l.title+'</h3>'+guideSteps(l.steps)+mechanicLesson(i,stackText,patternDiagram)+'</section>').join(''))+'<h3>Order of operations</h3>'+ORDER_OF_OPERATIONS.map(([t,desc],i)=>'<section class="operation-step"><b>'+(i+1)+'</b><div><strong>'+t+'</strong><p>'+desc+'</p></div></section>').join('')+'<p>Need a hand? Use the question mark for the guide, chat bubble for the order introduction, and lightbulb for a hint.</p><h3>Remember</h3>'+guideSteps([
 quota,
 'AUTO speeds up travel to 4× when no remaining stand or hazard can affect a cone. Turn it off to keep your chosen playback speed.',
 'Mastery is optional. Perfect: all cones correct. Budget: peak player stand value $'+w.par+' or less. Compact: peak player stand count '+w.cartPar+' or fewer. Steady: no placement, movement, swap, sale or upgrade during production. Fixed stands count toward neither limit.',
 'Pass an order to earn $1. Selling or clearing player stands refunds their full cost; a move or swap is free.',
 ...(referenceBenchmark(game)?['Gold: every cone correct and improve the reference layout’s spending or stand count without exceeding either. Live edits are allowed.']:[]),
 'Transparent cones before IN show the upcoming cones and their incoming scoops. They hop on the same beat as moving cones, but stands cannot serve them until they enter. Gray pavers after OUT are delivery spaces.',
 'Start Order waits for current construction to finish and the first cone’s entry beat. If too many cones are rejected to meet NEED, the order stops early. Retry with the same layout and money.',
 'During an order, new or moved stands trigger starting in the next four-beat segment.',
 'If two or more stands target the same cone on the same beat, none works, even if one would do nothing.',
 'The segment bar shows four beats; the timing groups flash when their stands trigger. Cones are lowest in their hop on the beat; a stand still needs its own trigger beat and reach.',
 'Ticket stopwatch: ½×, 1× or 2× is movement in tiles per beat. Playback stopwatch beside the camera: 1×, 2× or 4× changes the game clock only.',
 'Select a result to inspect the cone’s history. Close the attempt report with × and reopen it with the report icon. Undo and redo layout changes while planning.',
 'STOP ends the current attempt. You keep your stands and money. Start Order or Retry Order begins a new attempt.',
 ...(game.customLevel?['Some custom orders reset the player layout or set a new budget, overriding money carried forward. Check the order introduction.']:['Each new level has a new board and starting money.']),
 'Sound effects, Metronome and Music have separate mute buttons. Beat ticks get louder when music is muted.'
 ])+'<h3>Other controls</h3>'+guideSteps([
 'Keyboard: arrows to move, Enter to act, Delete to sell, Escape to clear.',
 'AR: scan a surface or aim at the printed target, then tap the green marker. Reset Camera lets you place the park again.',
 'Help appears at the top of the screen. Hover or keyboard-focus controls; rest the mouse over a tile for one second, or aim the AR reticle for two seconds. Move away or interact to dismiss.'
 ]);
 const basics=orderLesson(w,stackText,game.routeChoice)+'<div data-timing-demo>'+timingLesson()+'</div>'+patternLesson(patternDiagram,upgradesEnabled(game));
 $('dialog-body').insertAdjacentHTML('beforeend','<h3>Cone modifiers</h3>'+modifierMarkup(game.customLevel?modifiersFor(w):isBonus(game)?[...new Set(WAVES.flatMap(modifiersFor))]:lessonsThrough(game.wave),game.customLevel?w:null));
 $('dialog-body').insertAdjacentHTML('afterbegin',guideTabs('rules')+basics+rhythmGuide()+cueGuide());
 $('closeHelp').textContent='CLOSE';$('dialog').hidden=false;$('dialog-body').scrollTop=0;
}
const controlIcons={
 orbit:'<path d="M5 8a8 8 0 1 1 0 8m0-8V3M5 8h5"/>',
 scan:'<path d="M4 7V4h4m8 0h4v4m0 8v4h-4m-8 0H4v-4"/><ellipse cx="12" cy="12" rx="5" ry="3"/>',
 place:'<path d="M4 14 12 10l8 4-8 4-8-4Zm0 0v4l8 4 8-4v-4M12 3v7m-3-4 3-3 3 3"/>',
 move:'<path d="M4 12h16M4 12l4-4m-4 4 4 4m12-4-4-4m4 4-4 4"/>',
 hold:'<circle cx="12" cy="12" r="9" stroke-dasharray="4 2"/><circle cx="12" cy="12" r="4" fill="currentColor"/>',
 double:'<path d="M8 5v4m-2-2h4m7-2v4m-2-2h4M5 14l3 5h8l3-5M8 19v2m8-2v2"/><circle cx="8" cy="12" r="1.5"/><circle cx="17" cy="12" r="1.5"/>',
 play:'<path d="m8 5 12 7-12 7Z" fill="currentColor"/>'
};
function practiceChoices(){return availablePractice(levelIndex(game),orderIndex(game),!!game.customLevel||isBonus(game));}
function canEnterPractice(){return !practiceSession&&practiceAllowed(game,{paused,debug:debugOpen,test:!!testOriginal,pending:!!pendingOrderFeedback||deliveries.items.length>0,creator:!!customTestID});}
function practiceLink(id){if(practiceSession||customTestID||!id)return '';const latest=practiceChoices().find(x=>x.id===id);return latest?'<button class="practice-launch" data-practice-open="'+latest.id+'" '+(!canEnterPractice()?'disabled':'')+'>PLAY A PRACTICE PARK · '+latest.title+'</button><p class="control-intro">Try the mechanic in a short, real park. Your current layout and progress stay safe.</p>':'';}
function renderPractice(){if(practiceSession){showPracticeBrief(true);return;}guideMode='practice';guideFirst=null;guideAfter=null;const body=menuBase('SUNDAE SCHOOL','Practice parks');const choices=practiceChoices(),allowed=canEnterPractice();body.innerHTML=guideTabs('practice')+'<p class="control-intro">Learn by playing! Each park is a short order using the real stands, cones, paths, and controls. Return to your own park any time.</p>';
 if(!allowed)body.append(menuNode('p','Finish or stop the current order before starting practice. Practice is unavailable during creator tests.','control-intro'));
 const list=menuNode('div','','practice-list');for(const e of choices){const button=menuNode('button','','practice-card'),desc=menuNode('span','','practice-card-copy');button.dataset.practiceOpen=e.id;button.disabled=!allowed;desc.append(menuNode('strong',e.title),menuNode('small',e.prompt));button.append(parkThumbnail(practicePark(e.id)),desc);list.append(button);}body.append(list);menuButton(body,'RESET GUIDED LESSONS',()=>{if(confirm('Reset guided lesson progress? Campaign progress is unchanged.')){tutorialProgress={done:[],skipped:false};saveTutorial(storage,tutorialProgress);renderPractice();}});
 $('closeHelp').textContent=titleActive?'CLOSE':'BACK TO PARK';$('dialog').hidden=false;body.scrollTop=0;
}
function showPracticeBrief(tabs=false){if(!practiceSession||paused)return;const e=practiceSession.lesson;guideMode='practice';guideFirst=null;guideAfter=null;const body=menuBase('SUNDAE SCHOOL · PRACTICE',e.title);if(tabs)body.insertAdjacentHTML('beforeend',guideTabs('practice'));body.append(menuNode('p',e.prompt,'practice-brief-goal'));body.insertAdjacentHTML('beforeend',orderLesson(orderFor(game),stackText,game.routeChoice));body.append(menuNode('p',e.tip),menuNode('p','Use the regular game controls. There is no penalty for a missed order; adjust the layout and try again.','control-intro'));menuButton(body,'RETURN TO MY PARK',exitPractice);$('closeHelp').textContent=game.phase==='won'?'REVIEW PARK':'LET’S PLAY';$('dialog').hidden=false;body.scrollTop=0;}
function switchPracticeBoard(g){cancelUpgrade();clearOrderFeedback();clearFX();clearHistory();closeTrace();selected=null;selectedPattern='area';inspect=keyTile=hoverTile=-1;hold=lastTap=null;previewConfirmed=-1;hintStep=testIndex=0;acc=0;lastPhase='';birdWarnings.clear();liveBirds=[];game=g;rebuildBoard();refresh();}
function enterPractice(id,mandatory=false){if(!canEnterPractice())return;const fromTitle=titleActive&&titleSubmenu;const lesson=practiceChoices().find(e=>e.id===id);if(!lesson)return;const training=createPracticeGame(id);titleSubmenu=false;if(titleActive)leaveTitleScreen();logPlaytest('practice');persist();guideAfter=null;closeDialog();practiceSession={lesson,game,fromTitle,reportCollapsed,selected,selectedPattern,inspect,keyTile,hoverTile,undoLayouts,redoLayouts,traceResult,traceHighlights:[...traceHighlights],hintStep,testIndex,debugTools,mult,autoFinish};debugTools=false;mult=1;autoFinish=false;switchPracticeBoard(training);msg('Practice park · '+lesson.prompt);if(!session&&GUIDED_LESSONS[id]){guided=makeTutorial(id);guided.mandatory=mandatory;updateGuided();}else{showPracticeBrief();$('dialog-title').focus({preventScroll:true});}}
function exitPractice(){if(!practiceSession||paused)return;const saved=practiceSession,mandatory=guided?.mandatory;guided=null;hideGuided();guideAfter=null;closeDialog();practiceSession=null;switchPracticeBoard(saved.game);reportCollapsed=saved.reportCollapsed;({selected,selectedPattern,inspect,keyTile,hoverTile,undoLayouts,redoLayouts,hintStep,testIndex,debugTools,mult,autoFinish}=saved);if(saved.traceResult){trace(saved.traceResult);for(const id of saved.traceHighlights)traceHighlights.add(id);}refresh();msg('Back to your park. Your layout, money and progress are unchanged.');if(!session)canvas.focus({preventScroll:true});if(saved.fromTitle)showTitleScreen();else if(mandatory)showGuide(true);}
function resetPractice(){if(!practiceSession||paused)return;const mandatory=guided?.mandatory;switchPracticeBoard(createPracticeGame(practiceSession.lesson.id));msg('Practice restarted. Your original park is unchanged.');if(guided){guided=makeTutorial(practiceSession.lesson.id);guided.mandatory=mandatory;updateGuided();}else showPracticeBrief();}
function renderPlaytest(){guideMode='playtest';guideAfter=null;guideFirst=null;const body=menuBase('OPTIONAL · LOCAL ONLY','Playtest report'),report=playtestLog.snapshot();body.innerHTML=guideTabs('playtest')+'<p>Help find confusing orders by recording anonymous counts and time spent in this browser. Off by default. Nothing is sent automatically. No layouts, personal details, or timestamps are recorded.</p><p><strong>'+(report.enabled?'Recording enabled':'Recording off')+'</strong> · '+report.orders.length+' orders recorded</p>';
 menuButton(body,report.enabled?'STOP RECORDING':'ENABLE RECORDING',()=>{const ok=playtestLog.setEnabled(!playtestLog.enabled);logVisit=null;renderPlaytest();if(!ok)$('dialog-body').append(menuNode('p','Storage unavailable. Export before closing.'));});
 menuButton(body,'DOWNLOAD PLAYTEST REPORT',()=>{playtestLog.flush();const blob=new Blob([JSON.stringify(playtestLog.snapshot(),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='scoop-loop-playtest.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
 menuButton(body,'CLEAR LOCAL REPORT',()=>{if(confirm('Clear recorded playtest data? Game progress will not change.')){playtestLog.clear();logVisit=null;renderPlaytest();}});
 $('closeHelp').textContent='BACK TO PARK';$('dialog').hidden=false;body.scrollTop=0;
}
$('dialog-body').addEventListener('click',e=>{const button=e.target.closest('[data-practice-open]');if(button&&!button.disabled)enterPractice(button.dataset.practiceOpen);});
function guideTabs(active){return '<nav class="guide-tabs" aria-label="Help topics">'+[['standard','3D'],['flat','2D'],['ar','AR'],['rules','Game Rules'],['practice','Practice'],['playtest','Playtest']].map(([id,name])=>'<button data-guide-tab="'+id+'" aria-pressed="'+(active===id)+'">'+name+'</button>').join('')+'</nav>';}
function showControls(mode,after=null,first=false){
 previewConfirmed=-1;
 if(!CONTROL_GUIDES[mode]||paused||debugOpen||testOriginal)return;
 cancelUpgrade();hold=null;lastTap=null;hoverTile=-1;guideMode=mode;guideAfter=after;guideFirst=first?mode:null;renderControls(mode);
}
function renderControls(mode){$('dialog-body').classList.remove('custom-park-menu');
 guideMode=mode;const g=CONTROL_GUIDES[mode];$('dialog-kicker').textContent=guideFirst?'GETTING STARTED':'HELP';$('dialog-title').textContent=g.title;
 $('dialog-body').innerHTML=(guideFirst?'':guideTabs(mode))+(guideFirst&&mode!=='ar'?'<p class="control-intro">Your goal: build Ice Cream Stands so enough cones match OUT on the order ticket.</p>':'')+'<p class="control-intro">'+g.intro+'</p><p class="control-intro">Tips appear at the top when you hover or keyboard-focus controls. Use ? for this guide, the chat bubble for your order introduction, and the lightbulb for hints.</p><div class="control-guide">'+g.rows.filter(([icon])=>!guideFirst||['scan','orbit','place','play'].includes(icon)).map(([icon,title,body])=>'<section class="control-row"><div class="control-illustration"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+controlIcons[icon]+'</svg></div><div><h3>'+title+'</h3><p>'+body+'</p></div></section>').join('')+'</div>';
 $('closeHelp').textContent=guideFirst?(mode==='ar'?'ENTER AR':"LET’S PLAY"):'CLOSE';$('dialog').hidden=false;
}

function reset(){if(debugSession){debugReplaceGame(fresh());showGuide(true);return;}cancelUpgrade();clearOrderFeedback();clearFX();hold=null;lastTap=null;game=fresh();hintStep=0;clearHistory();closeTrace();debugSession=false;testIndex=0;progressData={version:3,unlocked:0,records:{},checkpoint:null};persist();rebuildBoard();selected=null;inspect=-1;hoverTile=-1;previewConfirmed=-1;keyTile=-1;paused=false;mult=1;acc=0;syncCarriers();msg('Choose an Ice Cream Stand, then tap an empty grass tile.');refresh();showGuide(true);}
$('replay-order').onclick=()=>{if(paused||!arReady()||!$('dialog').hidden||pendingOrderFeedback||testOriginal||!replayOrderAttempt(game))return;clearHistory();closeTrace();cancelUpgrade();clearOrderFeedback();clearFX();clearCarrierViews();inspect=keyTile=hoverTile=-1;selected=null;hold=lastTap=null;previewConfirmed=-1;hintStep=testIndex=0;acc=0;lastPhase='';persist();refresh();msg('Replay this order. Your stands and money are kept. Adjust the layout, then start again.');};
$('start').onclick=()=>{if(paused||!arReady()||!$('dialog').hidden||pendingOrderFeedback)return;if(practiceSession&&game.phase==='won'){if(guided){if(tutorialStep(guided)?.action!=='finish')return;completeGuided();}else exitPractice();return;}if(creatorOrder!==null&&['complete','won'].includes(game.phase)){returnToEditor();return;}if(game.phase==='won'){drawLevels();return;}if(game.phase==='complete'){clearHistory();closeTrace();testIndex=0;hintStep=0;cancelUpgrade();clearOrderFeedback();clearFX();const before=levelIndex(game);next(game);clearCarrierViews();inspect=-1;selected=null;keyTile=-1;hoverTile=-1;hold=null;lastTap=null;if(levelIndex(game)!==before){rebuildBoard();msg('New level. Build your layout for the first order.');showGuide(true);}else{framePending=true;msg('Review the new order. Reconfigure your stands.');showModifierIntro();}}else if(start(game)){if(guided&&tutorialStep(guided)?.action==='start')advanceTutorial(guided,'start');logPlaytest('attempts');clearFX();previewConfirmed=-1;hoverTile=-1;closeTrace();persist();cancelUpgrade();clearOrderFeedback();inspect=-1;selected=null;selectedPattern='area';hold=lastTap=null;paused=false;acc=0;msg('Production starts on the next eligible beat.');}persist();refresh();};
$('stop').onclick=()=>{if(paused)return;if(testOriginal){finishTest();return;}if(!stop(game))return;logPlaytest('stopped');cancelUpgrade();clearFX();hold=null;lastTap=null;paused=false;acc=0;syncCarriers();msg('Order stopped. Your layout and money are kept. Start again when ready.');persist();refresh();};
function setPaused(value){flatGesture.reset();previewConfirmed=-1;cancelHelpHold(true);cancelPaletteHold();paused=value;if(paused){stopSoundtrack();stopAmbience();clearAudioVoices();}else unlockAudio();hold=null;lastTap=null;hoverTile=-1;cancelUpgrade();canvas.inert=paused;controls.enabled=!!renderer&&!session&&!paused;$('pause-shield').hidden=!paused;$('pause-notice').hidden=!paused;if(paused)overlay.classList.add('game-paused');else overlay.classList.remove('game-paused');if(audioMaster)audioMaster.gain.setTargetAtTime(paused||muted?0:.16,audioCtx.currentTime,.025);if(metronomeMaster)metronomeMaster.gain.setTargetAtTime(paused||metronomeMuted?0:AUDIO_MIX.metro,audioCtx.currentTime,.025);if(musicMaster)musicMaster.gain.setTargetAtTime(paused||musicMuted?0:.055,audioCtx.currentTime,.025);refresh();$('pause').focus?.();}
$('auto').onclick=()=>{if(paused)return;autoFinish=!autoFinish;if(!practiceSession)try{storage?.setItem('ice-cream-park-auto',autoFinish?'on':'off');}catch{}refresh();};$('speed').onclick=()=>{if(paused)return;mult=mult===1?2:mult===2?4:1;refresh();};$('pause').onclick=()=>{if(game.phase==='run'&&$('dialog').hidden)setPaused(!paused);};$('reset').onclick=()=>{if(paused)return;if(practiceSession){if(confirm('Restart this practice park? Your original park is unchanged.'))resetPractice();return;}if(game.customLevel){if(confirm('Restart this custom park? Your unfinished run will be cleared.'))restartCustomPark();return;}if(confirm('Restart from Level 1, Order 1 and clear all stands?'))reset();};const helpButton=$('help');let debugOpen=false,helpHold=null,suppressHelpClick=false;
function cancelHelpHold(suppress=false){if(!helpHold)return;clearTimeout(helpHold.timer);helpHold=null;if(suppress)suppressHelpClick=true;}
function debugStatus(){const status=$('debug-status');if(!status)return;const d=debugProgressSummary(progressData);status.textContent='Phase: '+game.phase+' · Segment: '+(Math.floor(game.pulse/4)+1)+' · Pulse: '+(game.pulse?beatNumber(game.pulse):0)+' · Active cones: '+game.carriers.length+' · Art: '+models.stats().mode+' ('+models.stats().loaded+' loaded, '+models.stats().fallback+' fallback)';$('debug-progress-mode').textContent=debugSession?'Isolated playtest (saved progression unchanged)':'Saved progression';$('debug-progress-summary').textContent='Campaign '+d.campaign.passed+'/50 passed · '+d.campaign.mastery+'/50 mastery · '+d.goldParks+'/10 Gold parks · '+d.campaign.gold+'/50 Gold orders. Bonus '+d.bonus.passed+'/30 passed · '+d.bonus.mastery+'/30 mastery · '+d.bonus.gold+'/30 Gold.';$('debug-restore').disabled=!debugSession;}
function debugProgressDescription(){const p=DEBUG_PROGRESS_PRESETS.find(p=>p.id===$('debug-progress-preset')?.value);if(p)$('debug-progress-description').textContent=p.detail;}
function debugReplaceGame(g){cancelUpgrade();clearOrderFeedback();clearFX();hold=lastTap=null;selected=null;selectedPattern='area';inspect=hoverTile=keyTile=-1;acc=0;hintStep=testIndex=0;lastPhase='';clearHistory();closeTrace();birdWarnings.clear();liveBirds=[];game=g;rebuildBoard();syncCarriers();refresh();if(debugOpen){$('debug-level').value=String(levelIndex(game));$('debug-order').value=String(isBonus(game)?0:orderIndex(game));$('debug-bonus').value=String(isBonus(game)?orderIndex(game):0);debugStatus();}}
async function applyDebugProgress(id){
 if(!isDebugProgressPreset(id)||validationBusy)return false;
 const generation=debugGeneration,original=game,status=$('debug-progress-mode');
 validationBusy=true;status.textContent='Preparing saved progression…';
 const active=()=>debugOpen&&debugGeneration===generation&&game===original;
 try{
  const d=presetDetails(id),plans=d.count>=WAVES.length?await loadReferencePlans():null;
  if(!active())return false;
  const prepared=prepareProgressPreset(id,plans);
  if(!saveProgressPreset(storage,id,prepared)){status.textContent='Unable to save progression. Your campaign was not replaced.';return false;}
  // The ordinary startup path reads this same save. No playtest flags survive.
  try{tabStorage?.removeItem(ACCESS_KEY);}catch{}
  location.reload();return true;
 }catch(e){if(active())status.textContent='Unable to prepare preset: '+e.message;return false;}
 finally{if(debugOpen&&debugGeneration===generation)validationBusy=false;}
}
function restoreDebugProgress(){if(!debugSession)return;const p=loadProgress(storage);debugSession=false;if(mult>4)mult=1;progressData=p;modifierSeen=loadModifiers(storage);pendingModifiers=[];controlSeen=loadControlGuide(storage);debugReplaceGame(resume(p));}
function openDebug(){if(practiceSession){showPracticeBrief(true);return;}if(paused||testOriginal||!$('dialog').hidden)return;if(game.customLevel){customMenu();return;}cancelUpgrade();hold=null;lastTap=null;hoverTile=-1;guideMode=null;guideAfter=null;guideFirst=null;debugOpen=true;debugGeneration++;canvas.inert=true;controls.enabled=false;
 $('dialog-kicker').textContent='PLAYTEST';$('dialog-title').textContent='Debug menu';
 const options=(n,current)=>Array.from({length:n},(_,i)=>'<option value="'+i+'"'+(i===current?' selected':'')+'>'+String(i+1).padStart(2,'0')+'</option>').join('');
 $('dialog-body').innerHTML='<div class="debug-tools"><section class="debug-progress-section"><h3>Progression presets</h3><p id="debug-progress-mode"></p><p id="debug-progress-summary"></p><label for="debug-progress-preset">Choose a saved progression state</label><select id="debug-progress-preset">'+DEBUG_PROGRESS_PRESETS.map(p=>'<option value="'+p.id+'" '+(p.id==='campaign'?'selected':'')+'>'+p.label+'</option>').join('')+'</select><p id="debug-progress-description"></p><button data-debug="progress">APPLY PROGRESSION PRESET</button><button id="debug-restore" data-debug="restore-progress">RETURN TO SAVED CAMPAIGN</button><p>Applying a preset replaces the saved campaign and reloads the game. It persists just like normal progress. Other order playtest tools remain isolated.</p></section><h3>Order playtest</h3><div class="debug-select"><label>Level<select id="debug-level">'+options(LEVEL_LESSONS.length,levelIndex(game))+'</select></label><label>Order<select id="debug-order">'+options(ORDERS_PER_LEVEL,orderIndex(game))+'</select></label></div><label>Bonus order<select id="debug-bonus">'+options(BONUS_PER_LEVEL,orderIndex(game))+'</select></label><button data-debug="bonus">Jump to bonus order</button><button data-debug="creative">Build a Park · unlock test</button><button data-debug="jump">Jump to order</button><button data-debug="money">Add $10</button><button data-debug="retry">Restart order · keep carts</button><button data-debug="clear">Reset layout and money</button><button data-debug="step">Advance one pulse</button><button data-debug="test-tools">Toggle test-cone tools</button><p id="debug-status" role="status"></p><section class="debug-progress-section"><h3>Validation &amp; diagnostics</h3><label for="debug-rate">Simulation speed (isolated playtest)</label><select id="debug-rate">'+DEBUG_RATES.map(r=>'<option value="'+r+'" '+(r===mult?'selected':'')+'>'+r+'×</option>').join('')+'</select><button data-debug="rate">Apply playtest speed</button><button data-debug="replay">Replay current verified order</button><button data-debug="validate">Validate all 80 reference orders</button><button data-debug="celebration">Preview completion celebration</button><button data-debug="perf">'+(perfVisible?'Hide':'Show')+' performance overlay</button><button data-debug="diagnostics">Export diagnostic report</button><p id="debug-validation" role="status">'+(validationReport?validationReport.checked+'/'+validationReport.total+' references passed.':'Reference layouts are for developer testing only. No campaign progress is saved.')+'</p></section></div>';
 $('closeHelp').textContent='CLOSE';$('dialog').hidden=false;$('debug-progress-preset').onchange=debugProgressDescription;debugProgressDescription();debugStatus();$('dialog-body').scrollTop=0;
}
async function runDebugReference(action){
 if(validationBusy)return;const generation=debugGeneration,original=game,status=$('debug-validation');validationBusy=true;status.textContent='Loading verified layouts…';
 const active=()=>debugOpen&&debugGeneration===generation;
 try{const plans=await loadReferencePlans();if(!active())return;
  if(action==='replay'){if(game!==original){status.textContent='Order changed; try again.';return;}if(!arReady()){status.textContent='Place the park before replaying.';return;}const replay=referenceGame(game.wave,plans);debugSession=true;debugReplaceGame(replay);closeDialog();$('start').click();return;}
  const report=await validateReferences(plans,{cancelled:()=>!active(),yieldControl:()=>new Promise(r=>setTimeout(r,0)),onProgress:r=>{if(active())status.textContent='Validated '+r.checked+'/'+r.total+' orders…';}});
  if(active()){validationReport=report;const r=report;status.textContent=r.failures.length?'Stopped: '+r.failures[0].message:r.checked+'/'+r.total+' passed · '+r.cones+' cones · '+(r.progress.campaign.mastery+r.progress.bonus.mastery)+' full mastery. No saved progress changed.';}
 }catch(err){if(active())status.textContent='Validation unavailable: '+err.message;}finally{if(active())validationBusy=false;}
}
function debugJump(level,order,bonus=false){if(!Number.isInteger(level)||level<0||level>=LEVEL_LESSONS.length||!Number.isInteger(order)||order<0||order>=(bonus?BONUS_PER_LEVEL:ORDERS_PER_LEVEL))return false;cancelUpgrade();clearOrderFeedback();clearFX();hold=null;lastTap=null;selected=null;inspect=-1;hoverTile=-1;keyTile=-1;acc=0;debugSession=true;hintStep=0;clearHistory();closeTrace();game=bonus?freshBonus(level,order):fresh(level);if(!bonus){game.wave=level*ORDERS_PER_LEVEL+order;game.credits+=order;}rebuildBoard();syncCarriers();msg('Order selected. Build a new layout.');refresh();return true;}
$('dialog-body').addEventListener('click',e=>{const beat=e.target.closest?.('[data-lesson-beat]');if(beat){const demo=beat.closest('[data-timing-demo]');if(demo){demo.innerHTML=timingLesson(Number(beat.dataset.lessonBeat));demo.querySelector('[aria-pressed=true]')?.focus();}return;}const tab=e.target.closest?.('[data-guide-tab]')?.dataset.guideTab;if(tab){if(tab==='rules'){guideMode='rules';renderRules(false);}else if(tab==='practice'){renderPractice();}else if(tab==='playtest')renderPlaytest();else renderControls(tab);$('dialog-body').querySelector('[data-guide-tab][aria-pressed=true]')?.focus({preventScroll:true});return;}if(!debugOpen||paused)return;const action=e.target.closest?.('[data-debug]')?.dataset.debug;if(action==='progress'){applyDebugProgress($('debug-progress-preset').value);return;}else if(action==='restore-progress'){restoreDebugProgress();}else if(action==='creative'){try{sessionStorage.setItem(ACCESS_KEY,'1');}catch{}location.href='./creative.html';return;}else if(action==='jump'){debugJump(Number($('debug-level').value),Number($('debug-order').value));}
 else if(action==='bonus'){debugJump(Number($('debug-level').value),Number($('debug-bonus').value),true);}
 else if(action==='rate'){debugSession=true;mult=debugRate(Number($('debug-rate').value));refresh();}
 else if(action==='perf'){togglePerf();e.target.closest('button').textContent=(perfVisible?'Hide':'Show')+' performance overlay';}
 else if(action==='diagnostics'){exportDiagnostics();}
 else if(action==='replay'||action==='validate'){runDebugReference(action);return;}
 else if(action==='celebration'){if(!['complete','won'].includes(game.phase)){ $('debug-validation').textContent='Apply a completed progression preset or finish a reference replay first.';return;}closeDialog();showOrderFeedback({ok:true,won:game.phase==='won',correct:game.correct,total:orderFor(game).count,required:need(orderFor(game))});return;}
 else if(action==='test-tools'){debugTools=!debugTools;refresh();$('closeHelp').click();return;}
 else if(action==='money'){debugSession=true;game.credits+=10;refresh();}
 else if(action==='clear'){debugJump(levelIndex(game),orderIndex(game),isBonus(game));}
 else if(action==='retry'){debugSession=true;cancelUpgrade();clearOrderFeedback();clearFX();hold=null;lastTap=null;selected=null;inspect=-1;hoverTile=-1;keyTile=-1;acc=0;Object.assign(game,{phase:'plan',time:0,spawned:0,carriers:[],correct:0,failed:0,results:[],events:[],nextSpawn:0,undo:null});expeditePlanning(game);syncCarriers();refresh();msg('Order reset. Stands retained.');}
 else if(action==='step'){if(placed){debugSession=true;step(game,BEAT-game.beatTime);game.events.forEach(effect);refresh();}}
 debugStatus();
});
helpButton.addEventListener('pointerdown',e=>{if(paused||!$('dialog').hidden||e.button!==0||helpHold)return;suppressHelpClick=false;const id=e.pointerId;helpHold={id,x:e.clientX,y:e.clientY,timer:setTimeout(()=>{if(helpHold?.id!==id)return;helpHold=null;suppressHelpClick=true;openDebug();},10000)};helpButton.setPointerCapture?.(id);});
window.addEventListener('pointermove',e=>{if(helpHold&&helpHold.id===e.pointerId&&Math.hypot(e.clientX-helpHold.x,e.clientY-helpHold.y)>12)cancelHelpHold(true);});
window.addEventListener('pointerup',e=>{if(helpHold&&helpHold.id===e.pointerId)cancelHelpHold();});
window.addEventListener('pointercancel',()=>cancelHelpHold(true));window.addEventListener('blur',()=>cancelHelpHold(true));
helpButton.addEventListener('contextmenu',e=>e.preventDefault());
$('order-info').onclick=()=>{
 if(paused||testOriginal||!$('dialog').hidden)return;
 const sharedCounts=game.customLevel?sharedPark?.analysis?.[game.wave]:null,bonusCounts=bonusSolutionCounts(game),counts=sharedCounts?{passing:sharedCounts[0],mastery:sharedCounts[1]}:bonusCounts??orderSolutionCounts(game);if(!counts&&!isBonus(game)&&!game.customLevel)return;
 const w=orderFor(game),budget=game.customLevel?customOrderBudget(game.customLevel,game.wave):isBonus(game)?w.money:board.money+orderIndex(game);
 guideMode=null;guideAfter=()=>$('order-info').focus?.();guideFirst=null;
 const body=menuBase('POSSIBLE SOLUTIONS',game.customLevel?(w.title||game.customLevel.name)+' · Order '+String(game.wave+1):'Level '+String(levelIndex(game)+1).padStart(2,'0')+(isBonus(game)?' · Bonus ':' · Order ')+String(orderIndex(game)+1).padStart(2,'0'));
 body.append(difficultyBadge(currentDifficulty()));
 const cards=menuNode('div','','solution-counts');
 for(const [label,value,detail] of [
  ['Passing layouts',counts?.passing,'At least '+need(w)+'/'+w.count+' cones correct, within $'+budget+'.'],
  ['Full mastery',counts?.mastery,'All '+w.count+' cones correct, at most $'+w.par+' and '+w.cartPar+' '+(w.cartPar===1?'stand':'stands')+'.']
 ]){
  const card=menuNode('section','','solution-count-card');card.append(menuNode('h3',label),menuNode('strong',value===undefined?(game.customLevel?'Not counted':'1+ verified'):sharedCounts?sharedCountLabel(value,label==='Passing layouts'?PASS_CAP:MASTERY_CAP,sharedCounts[label==='Passing layouts'?2:3]):bonusCounts?bonusCountLabel(bonusCounts,label==='Passing layouts'?'passing':'mastery'):formatSolutionCount(value)),menuNode('p',detail));cards.append(card);
 }
 body.append(cards,menuNode('p','Only static layouts count. No moving, adding, selling or upgrading stands during production. Different path-reaching tiles and patterns count separately, even if they do the same thing. Stands that cannot reach any playable path are excluded. '+(sharedCounts?'Creator analysis: counts are capped at 100,000+ passing and 1,000+ mastery. ≥ means the search was stopped or incomplete.':bonusCounts?'Bonus census: counts are capped at 100,000+ passing and 1,000+ mastery. ≥ means the count is a confirmed lower bound.':'Counts above one million display as 1,000,000+.'),'solution-count-note'));
 if(!counts&&!game.customLevel)body.append(menuNode('p','At least one full-mastery static layout has been verified. The total number of layouts has not yet been counted.','solution-count-note'));
 if(w.inputs?.some(s=>s.route==='choice'))body.append(menuNode('p','Both selectable paths are included.','solution-count-note'));
 if(game.customLevel&&!sharedCounts){let running=false,stop=false,last='';const count=menuButton(body,'Count static layouts',async()=>{if(running){stop=true;count.disabled=true;count.textContent='Stopping…';return;}running=true;stop=false;last='';count.textContent='Cancel counting';out.textContent='Counting layouts…';try{const r=await countStaticLayouts(game.customLevel,game.wave,{cancel:()=>stop||$('dialog').hidden||!out.isConnected,onProgress:(n,t,kind,p)=>{last=censusProgressText(p);out.textContent=last;}});if(out.isConnected)out.textContent=(r.cancelled?'Counting stopped. ':'')+censusText(r);}catch(e){out.textContent='Counting interrupted: '+e.message+(last?' · '+last:'');}finally{running=false;count.disabled=false;count.textContent='Count static layouts';}});const out=menuNode('p','Counts run in the background. Large parks may take time.','solution-count-note');out.setAttribute('role','status');body.append(out);}
 const reference=referenceBenchmark(game);if(reference){const [referenceCost,referenceCarts]=reference,gold=menuNode('section','','solution-count-gold');
 gold.append(menuNode('h3','★ Go for Gold!'),menuNode('p','Get every cone right and beat the verified reference ($'+referenceCost+', '+referenceCarts+' '+(referenceCarts===1?'stand':'stands')+'). Spend less or use fewer stands without exceeding either peak limit. Live changes are allowed.'));
 body.append(gold);}

 $('closeHelp').textContent='BACK TO PARK';$('dialog').hidden=false;$('closeHelp').focus?.();
};
function renderHint(){if(practiceSession){showPracticeBrief();return;}guideMode='hint';guideAfter=null;guideFirst=null;const body=menuBase('A LITTLE HINT',(isBonus(game)?'Bonus ':'Order ')+String(orderIndex(game)+1).padStart(2,'0'));const hints=progressiveHints(game,orderFor(game),board);hints.slice(0,hintStep).forEach((h,i)=>{const section=menuNode('section','','hint-tier');section.append(menuNode('small','HINT '+(i+1)+' · '+h.label),menuNode('p',h.text));body.append(section);});if(hintStep<hints.length)menuButton(body,'REVEAL ANOTHER HINT',()=>{hintStep++;logPlaytest('hints'+hintStep);renderHint();});body.append(menuNode('p','Hints explain what to consider, not where to place a stand.','control-intro'));$('closeHelp').textContent='BACK TO PARK';$('dialog').hidden=false;}
$('hint').onclick=()=>{if(paused||testOriginal||!$('dialog').hidden||!['plan','run','failed'].includes(game.phase))return;if(!hintStep){hintStep=1;logPlaytest('hints1');}renderHint();};
helpButton.onclick=()=>{if(suppressHelpClick){suppressHelpClick=false;return;}if(!debugOpen)showGuide(false);};
function closeDialog(outside=false){if(paused||$('dialog').hidden)return;hold=null;lastTap=null;$('dialog').hidden=true;$('dialog-body').classList.remove('custom-park-menu');if(debugOpen){debugOpen=false;debugGeneration++;validationBusy=false;canvas.inert=false;controls.enabled=!!renderer&&!session;suppressHelpClick=false;}const seen=guideFirst,after=guideAfter;guideMode=null;guideFirst=null;guideAfter=null;if(seen)controlSeen=markControlGuide(debugSession?null:storage,controlSeen,seen==='flat'?'standard':seen);if(pendingModifiers.length){modifierSeen=markModifiers(debugSession?null:storage,modifierSeen,pendingModifiers);pendingModifiers=[];}if(after&&!(outside&&seen==='ar'))after();else if(titleSubmenu&&!practiceSession){titleSubmenu=false;if(!titleActive)showTitleScreen();}}
$('closeHelp').onclick=()=>closeDialog();
$('dialog').addEventListener('click',e=>{if(e.target===$('dialog'))closeDialog(true);});
const dialog=$('dialog');let dialogReturnFocus=null,dialogWasOpen=false;
$('dialog-title').tabIndex=-1;
new MutationObserver(()=>{const open=!dialog.hidden;if(open&&!dialogWasOpen){dialogReturnFocus=document.activeElement;if(titleActive)$('title-screen').inert=true;$('dialog-title').focus({preventScroll:true});}else if(!open&&dialogWasOpen){$('title-screen').inert=false;if(dialogReturnFocus?.isConnected&&!dialogReturnFocus.disabled&&!dialogReturnFocus.closest('[hidden]'))dialogReturnFocus.focus({preventScroll:true});dialogReturnFocus=null;}dialogWasOpen=open;}).observe(dialog,{attributes:true,attributeFilter:['hidden']});
dialog.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const nodes=[...dialog.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href]')].filter(n=>!n.closest('[hidden]')&&n.getClientRects().length);if(!nodes.length)return;const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&(!nodes.includes(document.activeElement)||document.activeElement===first)){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}});
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('dialog').hidden){e.preventDefault();closeDialog(true);}});
window.addEventListener('click',e=>{if(!$('trace').hidden&&!e.target.closest?.('#trace,[data-arrival],[data-result]'))closeTrace();});

const ray=new T.Raycaster(),pointer=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,1,0),0),localPoint=new T.Vector3();
function hitRay(){root.updateMatrixWorld(true);const targets=[...machineViews.entries()].map(([id,v])=>({id,hit:ray.intersectObject(v.g,true).find(x=>x.object!==v.ring&&x.object!==v.bar&&x.object.geometry!==shadowGeo&&visibleInTree(x.object))})).filter(x=>x.hit).sort((a,b)=>a.hit.distance-b.hit.distance);if(targets.length)return targets[0].id;const inv=new T.Matrix4().copy(root.matrixWorld).invert(),localRay=ray.ray.clone().applyMatrix4(inv);if(!localRay.intersectPlane(plane,localPoint))return -1;return tileAt(localPoint.x,localPoint.z)?.id??-1;}
function fallbackBase(){const a=viewFrame||playArea(viewportW||innerWidth,viewportH||innerHeight),points=board.routes.flatMap((_,i)=>{const p=deliveryPoint(board,i);return [pathAt(-2,i),{x:p.toX,z:p.toZ}];}),bounds=compassBounds(compass),minX=Math.min(bounds.minX,board.minX-.6,...points.map(p=>p.x-.6)),maxX=Math.max(bounds.maxX,board.maxX+.6,...points.map(p=>p.x+.6)),minZ=Math.min(bounds.minZ,board.minZ-.6,...points.map(p=>p.z-.6)),maxZ=Math.max(bounds.maxZ,board.maxZ+.6,...points.map(p=>p.z+.6)),normalK=Math.min(a.w/(maxX-minX),a.h/(maxZ-minZ))*.95,k=normalK<18?Math.min(Math.max(10,a.w-24)/(maxX-minX),Math.max(10,a.h-14)/(maxZ-minZ))*.95:normalK;return {k,x:a.cx-(minX+maxX)*k/2,y:a.cy-(minZ+maxZ)*k/2,frame:a,width:maxX-minX,height:maxZ-minZ};}
function fallbackLayout(){return flatCamera.layout(fallbackBase());}
function hitScreen(x,y){const bounds=canvas.getBoundingClientRect?.();x-=bounds?.left||0;y-=bounds?.top||0;if(!renderer){const p=screenToTile(fallbackLayout(),x,y);return tileAt(p.x,p.z)?.id??-1;}pointer.set(x/(viewportW||innerWidth)*2-1,-y/(viewportH||innerHeight)*2+1);ray.setFromCamera(pointer,camera);return hitRay();}
const canNavigateFlat=()=>!renderer&&!paused&&!debugOpen&&!session&&$('dialog').hidden;
function clearCameraTap(){hold=null;lastTap=null;previewConfirmed=-1;hoverTile=-1;resetDwell();}
function moveFlatCamera(move){const b=canvas.getBoundingClientRect(),local=p=>({x:p.x-b.left,y:p.y-b.top});flatCamera.transform(fallbackBase(),local(move.from),local(move.to),move.scale);clearCameraTap();}
onCanvas('pointerdown',e=>{
 if(paused||debugOpen||session||!$('dialog').hidden)return;
 if(!renderer){
  if(![0,1,2].includes(e.button))return;
  const tap=flatGesture.start(e);canvas.setPointerCapture?.(e.pointerId);
  if(!tap){clearCameraTap();return;}
 }else if(e.button!==0)return;
 hoverTile=hitScreen(e.clientX,e.clientY);downAt(hoverTile,'pointer',e.clientX,e.clientY,e.pointerId);
});
onCanvas('pointermove',e=>{
 if(paused)return;
 if(!renderer&&flatGesture.has(e.pointerId)){
  if(!canNavigateFlat()){flatGesture.reset();clearCameraTap();return;}
  const move=flatGesture.move(e);if(move){moveFlatCamera(move);return;}
  if(flatGesture.dragging)return;
 }
 if(!session)hoverTile=hitScreen(e.clientX,e.clientY);
 if(hold?.source==='pointer'&&hold.pointerId===e.pointerId&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>9)hold.cancelled=true;
});
onCanvas('wheel',e=>{
 if(!canNavigateFlat())return;e.preventDefault();
 const b=canvas.getBoundingClientRect(),p={x:e.clientX-b.left,y:e.clientY-b.top};
 flatCamera.transform(fallbackBase(),p,p,wheelZoomFactor(e.deltaY,e.deltaMode,b.height));clearCameraTap();
});
window.addEventListener('pointerup',e=>{
 if(!renderer){if(!flatGesture.has(e.pointerId))return;const tap=flatGesture.end(e);if(!tap){clearCameraTap();return;}}
 if(!paused&&!session&&$('dialog').hidden){releaseAt(hitScreen(e.clientX,e.clientY),'pointer',e.pointerId,e.pointerType==='touch');if(e.pointerType==='touch'&&previewConfirmed<0)hoverTile=-1;}
});
onCanvas('pointerleave',e=>{hoverTile=e.pointerType==='touch'&&selected&&previewConfirmed>=0?previewConfirmed:-1;});
onCanvas('lostpointercapture',e=>{if(!renderer&&flatGesture.has(e.pointerId)){flatGesture.reset();clearCameraTap();}});
window.addEventListener('pointercancel',()=>{flatGesture.reset();hold=null;lastTap=null;hoverTile=-1;previewConfirmed=-1;});
window.addEventListener('blur',()=>{flatGesture.reset();hold=null;lastTap=null;hoverTile=-1;previewConfirmed=-1;});
onCanvas('contextmenu',e=>e.preventDefault());
onCanvas('keydown',e=>{if(paused||session||!$('dialog').hidden)return;let t=TILES[keyTile]||TILES[0],d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(d){keyTile=tileAt(t.x+d[0],t.z+d[1])?.id??t.id;hoverTile=keyTile;e.preventDefault();}else if(e.key==='Enter'){selectTile(keyTile<0?0:keyTile);e.preventDefault();}else if(e.key.toLowerCase()==='u'&&(inspect>=0||tutorialStep(guided)?.action==='hold')){const id=tutorialStep(guided)?.action==='hold'?keyTile:inspect;if(guidedAllowsTile(id))upgradeMachine(id);e.preventDefault();}else if(e.key==='Delete'&&inspect>=0){sellMachine(inspect);e.preventDefault();}else if(e.key==='Escape'){clearBoardSelection();e.preventDefault();}});
function resize(){if(session)return;const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;if(w<=0||h<=0)return;viewportW=w;viewportH=h;if(renderer)renderer.setSize(w,h,false);else{canvas.width=w*devicePixelRatio;canvas.height=h*devicePixelRatio;}camera.clearViewOffset();camera.aspect=w/h;camera.updateProjectionMatrix();fitPending=true;}window.addEventListener('resize',resize);window.addEventListener('orientationchange',resize);resize();
const reticle=new T.Group();reticle.matrixAutoUpdate=false;reticle.visible=false;scene.add(reticle);
const placementMat=new T.MeshBasicMaterial({color:0x68ffbf,side:T.DoubleSide,transparent:true,opacity:.86,depthWrite:false});
const placementEdgeGeo=new T.BoxGeometry(1,1,1),placementEdges=Array.from({length:4},()=>{const o=new T.Mesh(placementEdgeGeo,placementMat);o.raycast=()=>{};reticle.add(o);return o;});
const placementCenter=new T.Mesh(new T.RingGeometry(.012,.017,32).rotateX(-Math.PI/2),placementMat);placementCenter.position.y=.003;reticle.add(placementCenter);
function arFootprint(){return parkARFootprint(board,browserAR?.provider.mode==='image'?browserAR.provider.widthMeters:null);}
function updatePlacementPreview(matrix){const f=arFootprint(),thickness=Math.max(.003,Math.min(.008,Math.min(f.width,f.height)*.012));for(const [i,o] of placementEdges.entries()){const horizontal=i<2,sign=i%2?1:-1;o.position.set(f.x+(horizontal?0:sign*f.width/2),.004,f.z+(horizontal?sign*f.height/2:0));o.scale.set(horizontal?f.width:thickness,.003,horizontal?thickness:f.height);}reticle.matrix.fromArray(matrix);reticle.matrixWorldNeedsUpdate=true;}
let controller=null;
const aimOrigin=new T.Vector3(),aimDirection=new T.Vector3(0,0,-1);let aimValid=false;
function xrHit(){if(!aimValid)return -1;ray.set(aimOrigin,aimDirection);return hitRay();}
function placeARBoard(){if(!arAnchor)return;const scale=arFootprint().scale;root.position.copy(arAnchor.position);root.quaternion.copy(arAnchor.quaternion);root.scale.setScalar(scale);root.position.add(new T.Vector3(0,.24*scale,0).applyQuaternion(root.quaternion));root.updateMatrixWorld(true);}
function arPress(){dwellPointer=true;resetDwell();unlockAudio();if(!paused&&!debugOpen&&$('dialog').hidden&&session&&arReady()){hoverTile=xrHit();downAt(hoverTile,'xr');}}
function arRelease(){dwellPointer=false;resetDwell();if(!paused&&!debugOpen&&$('dialog').hidden&&session&&arReady()){releaseAt(xrHit(),'xr');if(previewConfirmed<0)hoverTile=-1;}else hold=null;}
function scanMessage(){return placementStatus(reticleVisible,browserAR?.provider.mode==='image');}
function placeAR(){if(paused||debugOpen||!$('dialog').hidden||!session||placed)return;if(!reticleVisible){msg(browserAR?.provider.mode==='image'?'Keep the printed target in view.':'Move your phone slowly to find a flat surface.');return;}const position=new T.Vector3(),quaternion=new T.Quaternion(),scale=new T.Vector3();reticle.matrix.decompose(position,quaternion,scale);arAnchor={position,quaternion};placeARBoard();root.visible=true;placed=true;hold=null;reticle.visible=false;$('mode').textContent='AIM AT A TILE · TAP TO SELECT · HOLD TO UPGRADE';msg('Aim the center dot at the park, then tap anywhere outside the UI.');$('aim-crosshair').hidden=false;refresh();}
function attachXRController(){if(controller)scene.remove(controller);controller=renderer?.xr.getController(0)||null;if(!controller)return;scene.add(controller);controller.addEventListener('selectstart',()=>{if(!browserAR)arPress();});controller.addEventListener('selectend',()=>{if(!browserAR)arRelease();});controller.addEventListener('select',()=>{if(!browserAR)placeAR();});}
attachXRController();
onCanvas('pointerdown',e=>{if(!browserAR||arStarting||arLeaving||paused||debugOpen||!$('dialog').hidden||e.button!==0||arPointer!==null)return;arPointer=e.pointerId;canvas.setPointerCapture?.(e.pointerId);arPress();});
window.addEventListener('pointerup',e=>{if(!browserAR||arPointer!==e.pointerId)return;arPointer=null;const wasPlaced=placed;arRelease();if(!wasPlaced)placeAR();});
for(const event of ['pointercancel','blur'])window.addEventListener(event,()=>{arPointer=null;hold=null;dwellPointer=false;});
overlay.addEventListener('beforexrselect',e=>{resetDwell();if(paused||debugOpen||e.target.closest('button,.panel,.modal'))e.preventDefault();});
$('fit').onclick=()=>{if(paused||arStarting)return;if(session){placed=false;root.visible=false;reticleVisible=false;reticle.visible=false;$('aim-crosshair').hidden=true;$('mode').textContent=scanMessage();msg(browserAR?.provider.mode==='image'?'Point at the printed target to place the park again.':'Move the phone until a surface marker appears.');refresh();}else{flatCamera.reset();flatGesture.reset();clearCameraTap();fit();}};
function canSwitchView(){return !practiceSession&&!arStarting&&!arLeaving&&viewSwitchAllowed(game,{paused,ar:!!session,test:!!testOriginal,pending:!!pendingOrderFeedback||deliveries.items.length>0});}
function updateViewButton(){const button=$('view-mode'),target=renderer?'2D':'3D';button.textContent=target;button.disabled=!canSwitchView();button.title=practiceSession?'Return to your park to change view':button.disabled?'Switch views between orders (exit AR first)':'Switch to '+target+' view';button.setAttribute('aria-label',button.title);}
// Swap only the rendering surface; the live simulation, audio graph, progress,
// and UI state remain in this document. No autoplay permission is lost.
let fallbackFrame=0;
function stopViewLoop(){if(renderer)renderer.setAnimationLoop(null);if(fallbackFrame)cancelAnimationFrame(fallbackFrame);fallbackFrame=0;}
function startViewLoop(){last=0;if(renderer){renderer.setAnimationLoop(tick);return;}canvas.setAttribute('aria-label','Interactive top-down park');const loop=t=>{fallbackFrame=0;tick(t);if(!renderer)fallbackFrame=requestAnimationFrame(loop);};fallbackFrame=requestAnimationFrame(loop);}
function swapViewCanvas(next){controls.disconnect();for(const [type,listener] of canvasListeners)canvas.removeEventListener(type,listener);canvas.replaceWith(next);canvas=next;controls.connect(canvas);for(const [type,listener] of canvasListeners)canvas.addEventListener(type,listener);controls.enabled=!!renderer;}
$('view-mode').onclick=()=>{
 if(!canSwitchView()||!$('dialog').hidden)return;
 const mode=renderer?'2d':'3d',next=newViewCanvas(mode==='2d');let nextRenderer=null;
 const focus=renderer?{x:controls.target.x,z:controls.target.z,zoom:defaultFitDistance/Math.max(.001,camera.position.distanceTo(controls.target))}:flatCamera.focus(fallbackBase());
 if(mode==='3d')try{nextRenderer=newRenderer(next);}catch{msg('3D is unavailable on this device. Continue in 2D.');return;}
 unlockAudio();persist();stopViewLoop();const oldRenderer=renderer;renderer=nextRenderer;
 cancelUpgrade();cancelPaletteHold();hold=lastTap=null;hoverTile=keyTile=-1;previewConfirmed=-1;mouseBoard=false;resetDwell();placementGhost.visible=false;activePointers.clear();
 swapViewCanvas(next);attachXRController();if(renderer){init3DTextures();warmModels();}rebuildBoard();
 if(oldRenderer){oldRenderer.dispose();oldRenderer.forceContextLoss();}
 force2D=mode==='2d';try{storage?.setItem(VIEW_KEY,mode);}catch{}
 try{history.replaceState(history.state,'',viewTarget(location.href,mode));}catch{}
 resize();refresh();fit();
 if(renderer){const offset=camera.position.clone().sub(controls.target),distance=Math.max(controls.minDistance,Math.min(controls.maxDistance,defaultFitDistance/Math.max(.001,focus.zoom)));controls.target.x=focus.x;controls.target.z=focus.z;camera.position.copy(controls.target).add(offset.setLength(distance));controls.update();camera.updateMatrixWorld(true);}else flatCamera.restore(fallbackBase(),focus);
 msg(renderer?'3D view':'2D view');arSupport();startViewLoop();
};
async function arSupport(){const current=renderer,supported=!!current&&await nativeSupported();if(renderer!==current)return;nativeAvailable=supported;if(!current||(!nativeAvailable&&!cameraAvailable()))$('ar').dataset.unsupported='true';else delete $('ar').dataset.unsupported;}
arSupport();
function openARPicker(){
 if(paused||session||!$('dialog').hidden)return;
 if(!renderer){msg('AR is unavailable in 2D mode. Tap 3D to switch views first.');return;}
 if(!nativeAvailable&&!cameraAvailable()){msg('AR needs a compatible browser and secure camera access. You can continue in 3D.');return;}
 const body=menuBase('AUGMENTED REALITY','Choose how to play');
 const choose=(label,description,available,fn)=>{const b=menuButton(body,label,()=>{$('closeHelp').click();fn();});b.disabled=!available;body.append(menuNode('p',description,'ar-option-note'));};
 choose('Surface tracking · WebXR'+(nativeAvailable?' (recommended)':''),nativeAvailable?'Place the park on a table or floor using built-in device tracking.':'Not supported in this browser.',nativeAvailable,startNativeAR);
 choose('Surface tracking · Experimental','Camera and motion tracking for compatible devices without WebXR. Needs a textured, well-lit surface and motion permission.',cameraAvailable()&&!!globalThis.DeviceMotionEvent,()=>startBrowserAR('surface'));
 const target=menuNode('a','Download / print the tracking image');target.href='../ar-lab/target.png';target.target='_blank';target.rel='noopener';body.append(target);
 const label=menuNode('label','Printed image width (cm) ','ar-target-width'),width=document.createElement('input');width.type='number';width.min='5';width.max='100';width.step='0.1';width.value='15';label.append(width);body.append(label);
 choose('Image tracking · Experimental','Point at the printed image on a flat surface. Keep it visible while playing.',cameraAvailable(),()=>startBrowserAR('image',Math.max(5,Math.min(100,Number(width.value)||15))/100));
 body.append(menuNode('p','Experimental modes are not yet validated on physical iOS or Android devices. You can return to 3D without losing your park.','ar-option-note'));
 $('closeHelp').textContent='BACK TO PARK';$('dialog').hidden=false;
}
function prepareAR(){hoverTile=-1;hold=null;lastTap=null;resetDwell();aimValid=false;camera.clearViewOffset();renderer.setClearColor(0,0);controls.enabled=false;document.body.classList.add('ar-active');placed=false;root.visible=false;reticleVisible=false;$('aim-crosshair').hidden=true;$('ar').setAttribute('aria-pressed','true');$('ar').setAttribute('aria-label','Exit augmented reality');$('ar').title='Exit augmented reality';$('mode').textContent='STARTING AR…';refresh();}
async function startNativeAR(){
 if(session||arStarting)return;arStarting=true;let s;
 try{s=await requestNativeSession(overlay);session=s;prepareAR();s.addEventListener('end',exitAR,{once:true});await renderer.xr.setSession(s);hitSource=await createNativeHitSource(s);$('mode').textContent=scanMessage();msg('Look at a well-lit table or floor and tap the green surface marker.');refresh();}
 catch(e){if(s)try{await s.end();}catch{}exitAR();msg('AR session could not start: '+e.message+' · Continue in 3D.');}
 finally{arStarting=false;}
}
async function startBrowserAR(mode,widthMeters=.15){
 if(session||arStarting)return;
 const options={THREE:T,container:$('game')},provider=new ManagedProvider(mode==='image'?new ImageProvider({...options,targetUrl:'../ar-lab/target.mind',widthMeters}):new SurfaceProvider(options));
 if(!provider.available()){msg('Camera or motion tracking is unavailable. Continue in 3D.');return;}
 arStarting=true;cancelARStart=false;session=provider;browserAR=new BrowserARView({THREE:T,provider,canvas,renderer});prepareAR();renderer.xr.enabled=false;document.body.classList.add('ar-browser');
 try{await provider.start();if(cancelARStart){await provider.stop();exitAR();return;}$('mode').textContent=scanMessage();msg(mode==='image'?'Point at the printed target and tap the green marker.':'Move slowly to find a flat surface.');}
 catch(e){try{await provider.stop();}catch(cleanupError){console.error('AR cleanup error',cleanupError);}exitAR();msg(cancelARStart?'AR startup canceled. Continue in 3D.':'Experimental AR could not start: '+e.message+' · Continue in 3D.');}
 finally{arStarting=false;cancelARStart=false;}
}
async function leaveAR(){
 if(arStarting){if(browserAR){cancelARStart=true;$('mode').textContent='CANCELING AR…';await browserAR.provider.stop();}return;}
 if(arLeaving)return;arLeaving=true;try{if(browserAR){try{await browserAR.provider.stop();}finally{exitAR();}}else if(session)await session.end();}catch(e){console.error('AR cleanup error',e);msg('AR ended with a cleanup error.');}finally{arLeaving=false;}
}
$('ar').onclick=()=>{if(paused)return;if(session){leaveAR();return;}if(arStarting)return;if($('ar').dataset.unsupported||controlSeen.ar){openARPicker();return;}showControls('ar',openARPicker,true);};
window.addEventListener('pagehide',()=>{if(browserAR){leaveAR();}});
function exitAR(){activePointers.clear();dwellPointer=false;mouseBoard=false;resetDwell();previewConfirmed=-1;hold=null;lastTap=null;arPointer=null;arAnchor=null;aimValid=false;$('aim-crosshair').hidden=true;$('ar').setAttribute('aria-pressed','false');$('ar').setAttribute('aria-label','Enter augmented reality');$('ar').title='Enter augmented reality';hoverTile=-1;hitSource?.cancel();hitSource=null;session=null;browserAR=null;placed=true;root.visible=true;root.position.set(0,0,0);root.quaternion.identity();root.scale.setScalar(1);reticle.visible=false;reticleVisible=false;renderer.xr.enabled=true;renderer.setClearColor(0xbddfef,0);controls.enabled=!paused;document.body.classList.remove('ar-active','ar-browser');$('ar').textContent='AR';$('mode').textContent='';resize();refresh();msg('Choose an Ice Cream Stand, then tap an empty grass tile.');fit();}
function updateBrowserAR(){
 if(!browserAR||arStarting||arLeaving)return;
 let f;try{f=browserAR.sample();}catch(e){console.error('AR tracking error',e);f={tracking:'restart required',ray:null};void leaveAR().then(()=>msg('AR tracking failed. Continue in 3D.'));}const was=aimValid;aimValid=!!f.ray;
 root.visible=placed&&aimValid;reticleVisible=!placed&&aimValid&&!!f.placementMatrix;reticle.visible=reticleVisible;
 if(reticleVisible)updatePlacementPreview(f.placementMatrix);
 if(aimValid){aimOrigin.copy(f.ray.origin);aimDirection.copy(f.ray.direction);}
 else{hold=null;lastTap=null;arPointer=null;hoverTile=-1;resetDwell();}
 $('aim-crosshair').hidden=!placed||!aimValid;
 const status=f.tracking==='restart required'?'CAMERA CHANGED · EXIT AR AND RESTART':placed?(aimValid?'AIM AT A TILE · TAP TO SELECT · HOLD TO UPGRADE':'TRACKING LOST · ORDER PAUSED'):scanMessage();
 if($('mode').textContent!==status)$('mode').textContent=status;
 if(was!==aimValid)refresh();
}
function drawFallback(covers,preview){const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,stackClock=game.pulse+game.beatTime/BEAT;flatStackMotion.retain(game.carriers.map(c=>c.id));const ctx=canvas.getContext('2d'),d=devicePixelRatio;ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,viewportW||innerWidth,viewportH||innerHeight);const p=fallbackLayout(),k=p.k;ctx.save();ctx.translate(p.x,p.y);ctx.scale(k,k);
 const rr=(x,y,w,h,r,fill,stroke)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.035;ctx.stroke();}};
 const circ=(x,y,r,fill,stroke)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.045;ctx.stroke();}};
 const hex=c=>'#'+c.toString(16).padStart(6,'0');
 const ring=(x,y,r,amount,color,width=.035,alpha=1,dash=false)=>{ctx.save();ctx.globalAlpha*=alpha;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';if(dash)ctx.setLineDash([.075,.055]);ctx.beginPath();ctx.arc(x,y,r,-Math.PI/2,-Math.PI/2+2*Math.PI*Math.max(.001,amount));ctx.stroke();ctx.restore();};
 rr(board.minX-.56,board.minZ-.56,board.width+.12,board.height+.12,.14,'#9d704d','#795436');
 const visiblePavers=paverSites.map(site=>({...site,...serviceCellState(site,game.machines,apronState)})).filter(site=>site.visible),paversById=new Map(visiblePavers.filter(site=>site.id!==undefined).map(site=>[site.id,site]));
 for(const t of TILES){const paver=paversById.get(t.id);if(paver)paintServiceTile(ctx,t.x,t.z,paver.ok);else tileArt(ctx,t.x,t.z,t.bare?'bare':t.kind,tileColor(t),t.id);if(birdWarnings.has(t.id)){ctx.strokeStyle='#ffcf55';ctx.lineWidth=.075;ctx.strokeRect(t.x-.43,t.z-.43,.86,.86);}if(traceMarked(t.id)||[inspect,keyTile].includes(t.id)){ctx.strokeStyle=t.id===inspect?'#fcca75':'#fff';ctx.lineWidth=.035;ctx.strokeRect(t.x-.46,t.z-.46,.92,.92);}if(!paver&&board.lots&&t.kind==='empty'){for(const dx of [-1,1])for(const dz of [-1,1]){rr(t.x+dx*.38-.06,t.z+dz*.43-.014,.12,.028,.008,'#ffe4a1');rr(t.x+dx*.43-.014,t.z+dz*.38-.06,.028,.12,.008,'#ffe4a1');}}if(preview?.valid&&preview.footprint.includes(t.id)){ctx.globalAlpha=preview.affected.includes(t.id)?.46:preview.id===t.id?.29:.12;rr(t.x-.46,t.z-.46,.92,.92,.04,hex(TYPES[preview.type].color));ctx.globalAlpha=1;}else if(preview&&!preview.valid&&preview.id===t.id){ctx.globalAlpha=.5;rr(t.x-.46,t.z-.46,.92,.92,.04,'#ff526b');ctx.globalAlpha=1;}const bands=outlineBands(covers,t.id);const flash=bands.find(a=>a.flash>0);const clash=conflictTiles.get(t.id)??0,potential=potentialConflictTiles.has(t.id);if(clash>0||potential&&!birdWarnings.has(t.id)){ctx.globalAlpha=clash>0?Math.min(.85,clash*2):.32;rr(t.x-.46,t.z-.46,.92,.92,.04,'#ff435b');ctx.globalAlpha=1;}else if(flash&&!birdWarnings.has(t.id)){ctx.globalAlpha=Math.min(1,flash.flash*(flash.preview?.42:.85));rr(t.x-.46,t.z-.46,.92,.92,.04,hex(flash.color));ctx.globalAlpha=1;}for(const a of bands){ctx.globalAlpha=a.preview?.48:a.active?.95:.35;ctx.strokeStyle=hex(a.color);ctx.lineWidth=a.width;const size=a.size-a.width;ctx.strokeRect(t.x-size/2,t.z-size/2,size,size);ctx.globalAlpha=1;}if(t.kind==='obstacle'){const type=propFor(board,t);propArt2D(ctx,type,t.x,t.z);if(type==='fountain'){for(let j=0;j<2;j++){const q=fountainRipple(sceneryClock,j,t.id);ring(t.x,t.z+.02,q.radius*.85,1,'#e2ffff',.013,q.alpha);}}}if(isPath(t)&&t.kind==='path'){const dir=pathDirection(t);arrowArt(ctx,t.x,t.z,dir.dx,dir.dz,indicatorAlpha(t),pathFlash(t,game.pulse,game.beatTime/BEAT,game));}else if(t.kind==='entrance'||t.kind==='exit'){ctx.globalAlpha=indicatorAlpha(t);circ(t.x,t.z,.38,'#ffffff');ctx.globalAlpha=1;}}
 for(const p of visiblePavers)if(p.id===undefined)paintServiceTile(ctx,p.x,p.z,p.ok);
 for(const t of TILES){const m=game.machines[t.id];if(!m)continue;const st=state(game,m),p=progress(m),hp=holdProgress(t.id),timing=tilePulse(m.type,game.pulse,game.beatTime/BEAT),motion=cartMotion({building:st==='building',progress:p,charge:st==='ready'?timing.progress:0,flash:st==='ready'&&game.pulse>0?timing.flash:0,hit:fallbackFeedback.hit(m.uid)});if(m.fixed)rr(t.x-.45,t.z-.43,.90,.86,.06,'#c8bdab','#877b64');if(st==='building')ring(t.x,t.z,.43,1,'#fff0cb',.025,.7,true);animatedCart2D(ctx,m.type,t.x,t.z,motion);
 const selectedHere=t.id===inspect&&!selected;if(selectedHere){ctx.save();ctx.lineCap='round';for(const [dx,dz] of [[-1,-1],[-1,1],[1,-1],[1,1]]){for(const [color,width] of [['#273b48',.105],['#8fffea',.055]]){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(t.x+dx*.21,t.z+dz*.47);ctx.lineTo(t.x+dx*.47,t.z+dz*.47);ctx.lineTo(t.x+dx*.47,t.z+dz*.21);ctx.stroke();}}ctx.restore();}ring(t.x,t.z,.43,hp||p,hp?'#70ffd4':st==='building'?'#fcca75':selectedHere?'#fff2b1':hex(TYPES[m.type].color),hp?.08:st==='building'?.05:.035,hp||st==='building'||selectedHere?1:.55);
 if(motion.white>0)ring(t.x,t.z,.46+(.08*(1-motion.white)),1,'#fff',.035,motion.white);if(st==='building'||hp){rr(t.x-.31,t.z-.49,.62,.078,.035,'#765137');rr(t.x-.29,t.z-.475,.58*(hp||p),.047,.022,hp?'#70ffd4':'#ffd273');}
 if(m.fixed){for(const dx of [-.37,.37])for(const dz of [-.33,.33])circ(t.x+dx,t.z+dz,.048,'#d3b271','#77664c');}else if(m.level===2){ctx.fillStyle='#ffe0a0';ctx.font='bold .18px system-ui';ctx.textAlign='center';ctx.fillText('◆',t.x+.27,t.z-.27);}}
 if(preview?.valid&&!preview.upgrade){const t=TILES[preview.id];ring(t.x,t.z,.44,1,'#fff4d7',.035,.85,true);animatedCart2D(ctx,preview.type,t.x,t.z,cartMotion({charge:0,flash:0,ghost:true}));const {progress,flash}=preview.timing;ring(t.x,t.z,.47,flash>0?1:progress,hex(TYPES[preview.type].color),.045,.48+.30*flash);if(previewConfirmed===t.id){ring(t.x,t.z,.54,1,'#fff9df',.045,1,true);}}else if(preview&&!preview.valid&&TILES[preview.id]){const t=TILES[preview.id];ctx.save();ctx.strokeStyle='#b82943';ctx.lineWidth=.065;ctx.beginPath();ctx.moveTo(t.x-.20,t.z-.20);ctx.lineTo(t.x+.20,t.z+.20);ctx.moveTo(t.x+.20,t.z-.20);ctx.lineTo(t.x-.20,t.z+.20);ctx.stroke();ctx.restore();}
 for(const l of board.logs){const t=TILES[l.tile];logArt2D(ctx,t.x,t.z,pathDirection(t)?.dx);}
 {const seen=new Set();for(const b of board.birds)for(const s of b.drops){const t=pathAt(s,b.route||0),key=t.x+','+t.z;if(seen.has(key))continue;seen.add(key);birdDropArt2D(ctx,t.x+BIRD_DROP_OFFSET[0],t.z+BIRD_DROP_OFFSET[1]);}}
 for(const bird of liveBirds){const t=pathAt(bird.s,bird.route);flyingBird2D(ctx,t.x,t.z,t.dx,t.dz,reduced?0:game.pulse+game.beatTime/BEAT);}
 for(const c of [...previews(game).map((c,i)=>({...c,ghost:true,opacity:i?.25:.49})),...game.carriers]){const at=c.ghost?pathAt(c.s,c.route):displayConePosition(c,game.carriers,pathAt);ctx.globalAlpha=c.ghost?c.opacity:1;const x=at.x,y=at.z;const rim={express:'#ffb54a',cluster:'#a795ff',preloaded:'#55e0b8',standard:'#e4bf86'}[c.type];if(!reduced&&!c.ghost&&c.type==='express'){ctx.strokeStyle='#fff9de';ctx.lineCap='round';for(let i=0;i<3;i++){const q=speedStreakSample(game.pulse+game.beatTime/BEAT,i),a=pathAt(c.s-q.lag,c.route),b=pathAt(c.s-q.lag-q.length,c.route),dx=a.x-b.x,dz=a.z-b.z,len=Math.hypot(dx,dz)||.001;ctx.globalAlpha=q.fade;ctx.lineWidth=.045*q.fade;ctx.beginPath();ctx.moveTo(a.x-dz/len*(q.side+(at.side||0)),a.z+dx/len*(q.side+(at.side||0)));ctx.lineTo(b.x-dz/len*(q.side+(at.side||0)),b.z+dx/len*(q.side+(at.side||0)));ctx.stroke();}ctx.globalAlpha=1;}const f=game.beatTime/BEAT,pose=carrierPose(f,{ghost:c.ghost,reduced}),opts={rim,flavor:flavorOf,dirty:isDirty};if(c.ghost){ctx.globalAlpha=1;const rank=c.opacity<.4;ring(x,y+.10,.34,1,'#fff6da',.024,rank?.33:.70,true);ghostCone2D(ctx,x,y,c.stack,opts,rank?.32:.62,rank?.84:1,pose.lift);}else{const state=flatStackMotion.observe(c.id,c.stack,stackClock);coneArt(ctx,x,y,c.stack,{...opts,lift:pose.lift,scoopAnimation:i=>scoopPose(state.transition,i,stackClock-state.changedAt,{cherry:flavorOf(c.stack[i])==='cherry',reduced})});}ctx.globalAlpha=1;}
 for(const t of TILES.filter(t=>t.kind==='entrance'||t.kind==='exit')){const color=gateColor(t.route,t.kind),d=t.kind==='entrance'?pathDirection(t):pathDirection(TILES.find(q=>q.route===t.route&&q.s===board.routes[t.route].length-1));gateArt2D(ctx,t.x,t.z,d?.dx,t.kind==='entrance',t.route);ctx.save();ctx.translate(t.x,t.z);if(d?.dx)ctx.rotate(Math.PI/2);const wave=reduced?0:Math.sin(sceneryClock*Math.PI*2*.21+t.id*.71)*.035;ctx.strokeStyle='#805b42';ctx.lineWidth=.025;ctx.beginPath();ctx.moveTo(-.40,-.25);ctx.lineTo(-.40,-.51);ctx.stroke();ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(-.40,-.51);ctx.lineTo(-.17,-.49+wave);ctx.lineTo(-.21,-.41+wave);ctx.lineTo(-.40,-.43);ctx.closePath();ctx.fill();ctx.restore();}
 for(const e of fallbackFeedback.effects){const q=feedbackSample(e.kind,e.age),x=e.x,y=e.z;ctx.save();ctx.globalAlpha=q.opacity;if(e.kind==='add'){ring(x,y+.12,q.radius,1,hex(TYPES[e.type].color),.045,q.fade);for(let i=0;i<5;i++){const a=i*Math.PI*2/5+q.u;circ(x+Math.cos(a)*q.radius,y+Math.sin(a)*q.radius-.12,.038*q.fade,hex(TYPES[e.type].color),'#fff5d7');}}else if(e.kind==='remove'||e.kind==='log'){const typ=flavorOf(e.removed);if(q.u<.72&&TYPES[typ])scoopEffect2D(ctx,typ,x+.42*q.u,y-.18-e.height*(1-q.u)-q.rise,.15*(1-.30*q.u));else if(TYPES[typ])splat2D(ctx,x+.42,y+.16,hex(TYPES[typ].color),.8);ring(x,y+.10,q.radius,1,e.kind==='log'?'#a16b45':'#b8e4dc',.045,q.fade);}else if(e.kind==='drop'){if(q.u<.65){ctx.beginPath();ctx.moveTo(x,y-.85*(1-q.u/.65));ctx.lineTo(x,y-.85*(1-q.u/.65)-.16);ctx.strokeStyle='#fff9e9';ctx.lineWidth=.055;ctx.lineCap='round';ctx.stroke();circ(x,y-.85*(1-q.u/.65),.065,'#fff9e9','#bcad94');}else splat2D(ctx,x,y,'#fff8e8',.8+q.u*.35);}else if(e.kind==='clash'||e.kind==='ruined'){ring(x,y,q.radius,1,e.kind==='clash'?'#ff4059':'#fff8e8',.07,q.fade);}else if(e.kind==='enter'||e.kind==='exit'){ring(x,y,q.radius,1,e.kind==='enter'?'#fff9dd':e.ok?'#4fc674':'#f24962',.055,q.fade);}ctx.restore();}
 for(const d of deliveries.items){const q=deliverySample(d.point,d.age),x=q.x,z=q.z,rim={express:'#ffb54a',cluster:'#a795ff',preloaded:'#55e0b8',standard:'#e4bf86'}[d.type];coneArt(ctx,x,z,d.stack,{rim,scale:q.scale,flavor:flavorOf,dirty:isDirty});if(!q.revealed)continue;const ringAge=Math.min(1,q.stampAge/BEAT);ring(x,z,.18+.48*ringAge,1,d.ok?'#4fc674':'#f24962',.055,1-ringAge);ctx.save();ctx.globalAlpha=q.opacity;const y=z-.46-d.stack.length*.28;circ(x,y,.23,d.ok?'#39794c':'#ae464b','#fff4d9');ctx.strokeStyle='#fff4d9';ctx.lineWidth=.041;ctx.lineCap='round';ctx.beginPath();if(d.ok){ctx.moveTo(x-.11,y);ctx.lineTo(x-.03,y+.08);ctx.lineTo(x+.12,y-.09);}else{ctx.moveTo(x-.085,y-.085);ctx.lineTo(x+.085,y+.085);ctx.moveTo(x+.085,y-.085);ctx.lineTo(x-.085,y+.085);}ctx.stroke();ctx.restore();}
 for(const f of cueFX){const q=cueSample(f.kind,f.age,reduced);ctx.save();ctx.translate(f.x+.32,f.z-.27-Math.max(0,(f.height-.99)*.78)-q.rise*.35);ctx.scale(q.size/64,q.size/64);ctx.globalAlpha=q.alpha;paintCue(ctx,f.kind);ctx.restore();}
 for(const marker of compass)paintCompass2D(ctx,marker,k);
 ctx.restore();}
function tick(t,frame){const ms=last?t-last:0,dt=Math.min(.25,ms/1000||0);last=t;updatePerf(dt,ms);samplePlaytest(dt);if(!session){const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;if(w!==viewportW||h!==viewportH)resize();if(fitPending)fit();else if(framePending)updateViewFrame();}if(browserAR)updateBrowserAR();if(paused){stopSoundtrack();stopAmbience();resetDwell();if(renderer)renderer.render(scene,browserAR?.camera||camera);return;}if(feedbackLife>0){feedbackLife-=dt;if(feedbackLife<=0)$('feedback').hidden=true;}if(orderToastLife>0){orderToastLife-=dt;if(orderToastLife<=0){$('order-toast').hidden=true;$('confetti').replaceChildren();}}updateHold();let arFrame=null;if(session&&frame&&!browserAR){arFrame=readNativeFrame(frame,renderer.xr.getReferenceSpace(),placed?null:hitSource);const vp=arFrame.pose;aimValid=!!vp;if(vp){const p=vp.transform.position,q=vp.transform.orientation;aimOrigin.set(p.x,p.y,p.z);aimDirection.set(0,0,-1).applyQuaternion(new T.Quaternion(q.x,q.y,q.z,q.w)).normalize();}}if(session&&placed&&aimValid){hoverTile=xrHit();if(hold?.source==='xr'&&hold.id!==hoverTile)hold.cancelled=true;const valid=hoverTile>=0&&(!selected||placementPreview(game,hoverTile,selected,selectedPattern)?.valid);$('aim-crosshair').classList.toggle('on-tile',valid);$('aim-crosshair').classList.toggle('invalid-tile',hoverTile>=0&&!valid);}updateDwell(t);
 if(session&&frame&&hitSource&&!placed){reticleVisible=!!arFrame?.placementMatrix;reticle.visible=reticleVisible;if(reticleVisible)updatePlacementPreview(arFrame.placementMatrix);const status=scanMessage();if($('mode').textContent!==status)$('mode').textContent=status;}
 const soundtrackRunning=!document.hidden&&!titleActive&&!paused&&!arLeaving&&arReady()&&$('dialog').hidden&&!guidedFrozen()&&(!testOriginal||!testManual||game.phase!=='run');
 if(soundtrackRunning){
  const rate=activeRate();if(game.phase==='run')deliveryAuto=autoActive();
  acc+=dt*rate;while(acc>=1/60){syncDeliveries(1/60,rate);step(game,1/60);game.events.forEach(effect);acc-=1/60;if(guidedFrozen()){acc=0;break;}}
 }
 syncSoundtrack(soundtrackRunning);syncAmbience(dt);
 if(testOriginal&&game.phase!=='run'&&!deliveries.items.length)finishTest();
 if(!practiceSession&&communityResult&&!completionShown&&game.phase==='won'&&!pendingOrderFeedback&&!deliveries.items.length&&orderToastLife<=0&&$('dialog').hidden)customMenu();
 if(game.phase==='run'&&!testOriginal&&game.spawned>0&&$('start').textContent!=='IN PRODUCTION')$('start').textContent='IN PRODUCTION';
 if(lastPhase!==game.phase&&!(deliveries.items.length&&game.phase!=='run')){lastPhase=game.phase;if(!editable(game)||game.phase==='failed')cancelUpgrade();refresh();if(game.phase==='failed')msg('Too many cones were rejected to meet NEED. Open the report, adjust your stands, then retry.');if(game.phase==='complete')msg('Enough cones matched OUT! Review the report or start the next order.');if(game.phase==='won')msg(practiceSession?'Practice complete! Return to your park or review the cones.':creatorOrder!==null?'Playtest passed. Return to the workshop.':game.customLevel?'Custom park complete!':isBonus(game)?'Bonus order fulfilled!':'All 50 orders fulfilled.');}
 birdWarnings.clear();liveBirds=birdsFor(game);if(game.phase==='run')for(const b of liveBirds)for(const drop of b.drops)if(b.s>=drop&&b.s-drop<=.7){const t=pathAt(drop,b.route);const tile=tileAt(t.x,t.z);if(tile)birdWarnings.add(tile.id);}const autoNow=autoActive();if(!$('auto').hidden){const label=autoFinish?(autoNow?'AUTO '+activeRate()+'×':'AUTO ON'):'AUTO OFF';if($('auto').textContent!==label)$('auto').textContent=label;}updatePaletteTiming();const preview=currentPreview(),covers=coverage(preview);syncPlacementPreview(preview);syncMachines(covers,preview);syncAprons();syncCarriers();syncBirds();syncFX(browserAR&&!aimValid?0:deliveries.items.length?dt:dt*activeRate(),browserAR&&!aimValid?0:dt);syncCues(browserAR&&!aimValid?0:dt);if(!renderer)fallbackFeedback.tick(dt);
 $('undo').hidden=true;
 uiClock+=dt;if(uiClock>.12){updateStats();inspection();uiClock=0;}if(renderer){if(!session)controls.update();renderer.render(scene,browserAR?.camera||camera);}else drawFallback(covers,preview);updateGuided();}
function boardHelpForTile(id){
 const t=TILES[id],m=game.machines[id];
 if(!t)return null;
 if(m){const v=TYPES[m.type],p=PATTERNS[m.pattern||'area'];return {title:v.name+' · '+(m.fixed?'Fixed stand':'Player stand'),body:'Beat '+v.beat+' · '+p.name+'. '+(m.fixed?'Cannot be moved, sold or upgraded.':'Select to see reach. Tap empty grass to move or another ready stand to swap for free. Double tap to sell. Hold to change pattern when unlocked.')};}
 if(isPath(t)){const hazards=[];if(board.logs.some(l=>(l.route||0)===t.route&&l.s===t.s))hazards.push('Log: removes the top scoop once per cone.');if(board.birds.some(b=>(b.route||0)===t.route&&b.drops.includes(t.s)))hazards.push('Bird drop: spoils the top scoop if a bird and cone meet here.');const title=t.kind==='entrance'?'Entrance':t.kind==='exit'?'Exit':'Path '+(t.route?'B':'A')+' · Tile '+t.s;return {title,body:hazards.join(' ')||(t.kind==='entrance'?'The transparent cones show what enters next. They land on the beat but can only receive scoops once they enter.':t.kind==='exit'?'The order checks the final scoop stack here.':'Tile flashes show the 1×, Beat 1 reference. A cone’s entry beat and speed change when it reaches this tile. Stands act on their own beat.')};}
 return {title:t.kind==='empty'?'Buildable grass':t.kind==='lawn'?'Restricted grass':t.kind==='obstacle'?'Scenery':'Park terrain',body:t.kind==='empty'?'Player stands can be built here. Pick a flavor and preview its coverage.':'This tile cannot hold a player stand.'};
}
installContextHelp({root:overlay,strip:$('context-strip'),hoverDelay:225,resolver:gameHelp,context:()=>({unlocked:k=>unlocked(game,k),custom:!!game.customLevel,upgrades:upgradesEnabled(game)})});onCanvas('pointermove',e=>{mouseBoard=e.pointerType==='mouse'&&!e.buttons;});onCanvas('pointerleave',()=>{mouseBoard=false;resetDwell();});window.addEventListener('pointerdown',e=>{activePointers.add(e.pointerId);mouseBoard=false;resetDwell();},true);for(const type of ['pointerup','pointercancel'])window.addEventListener(type,e=>{activePointers.delete(e.pointerId);mouseBoard=false;resetDwell();},true);for(const type of ['keydown','click'])window.addEventListener(type,()=>{mouseBoard=false;resetDwell();},true);window.addEventListener('blur',()=>{activePointers.clear();dwellPointer=false;mouseBoard=false;resetDwell();});clearOrderFeedback();reportCollapsed=!!viewHandoff?.reportCollapsed;refresh();
if(game.layoutRefund){persist();msg('Restricted lots updated. $'+game.layoutRefund+' refunded for stands outside the new plots.');}feedbackLife=3.2;if(shareError){msg(shareError);$('dialog-kicker').textContent='INVALID PARK';$('dialog-title').textContent='This park cannot be loaded';$('dialog-body').textContent=shareError;$('closeHelp').textContent='RETURN TO CAMPAIGN';guideAfter=()=>openParkFragment('');$('dialog').hidden=false;}else if(viewHandoff){msg(renderer?'3D view':'2D view');if(!renderer&&!force2D)msg('3D is unavailable on this device. Continue in 2D.');}else if(game.customLevel){customMenu(true);}else showTitleScreen();if(!session)fit();startViewLoop();
