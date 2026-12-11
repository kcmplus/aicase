import {createPhotoDraftLibrary,PHOTO_DRAFT_LIMIT} from './photo-drafts.js';
import {confirmDesignRemoval,openDesignShare} from './design-sharing.js';
import {homeCollection} from './v35-home.js';
import {mountWorkLikes} from './v35-work-likes.js';
import {loadOrderHistory,historyGroup} from './order-history.js';
import {orderListPage,mountOrderPreviews} from './v35-order-list.js';
import {createEditorHistory} from './editor-history.js';
import {openPhoneModelDialog} from './phone-model-dialog.js';
import {openHomePhoneDialog} from './home-phone-dialog.js';
import {worksListHref,worksSample,worksResultsMarkup} from './works-center.js';
import {worksPage,workDetailPage,tutorialPage,aboutPage,locationsPage,membershipInfoPage,kioskUploadPage} from './v35-pages.js';
import {openDoodleStudio /*, mountInlineDrawCanvas, drawPanelContent */} from './doodle-studio.js';
import {shellHeader,shellFooter,homePresentation,mountShell} from './v35-shell.js';
import {caseStylePicker,caseMaterialLabel,defaultCaseMaterial} from './case-styles.js';
import {createStationFinder,loadPrintStations,stationFinderPanel,locateUser} from './pickup-stations.js';
import {stationChoicePanel,openStationPicker,chosenStation} from './station-picker.js';
import {progressPanel,progressPaymentText,progressText,stationOrderEnding} from './order-progress.js';
import {startVisiblePolling} from './visible-polling.js';
import {providerOrderRoute,requireDisplayedOrder,mergeOrderProgress} from './order-service.js';
import {stationScanPrompt,previewStationPanel,openStationScanner} from './station-scanner.js';
import {stationEntry} from './station-entry.js';
import {loadDeviceInfo,deviceInfoErrorMessage} from './device-info-service.js';
import {fulfillmentConfig,prepareDeviceOrder,fulfillmentView,stationOrderNotice,scopeIds,scanScope,stationIdentity,isPickup,deliveryOptions,deliveryLabel,deliveryStatusPanel,courierAddressForm} from './fulfillment-service.js';
import {createAddressBook,openAddressPicker,parseCourierAddress,addressSummaryLine,syncAddressCountryFields,mountAddressCascader,validateAddressForm,isValidCourierAddress} from './address-book.js';
import {paymentState} from './payment-state.js';
import {createOrderSuccessTracker,orderSuccessContent,openOrderSuccess} from './order-success.js';
import {openAirwallexCheckout} from './airwallex-checkout.js';
import {t,locale,setLocale,localized,languageControl,localize} from './simple-i18n.js';
import {imageTag} from './image-view.js';
import {orderRequest,savedOrder,checkoutAddress,checkoutBody,singlePrintDraft,singlePrintNotice,checkoutEmailField,getPaymentConfig,stripeCheckoutUrl} from './order-service.js';
import {stockedPhoneModels as phoneModels,stockCatalogStatus,stockSelection,loadStockCatalog,applyStockCatalog,deviceScope} from './stock-catalog.js';
import {registerSupplierTemplates,phoneTemplate,selectSupplierTemplate} from './phone-templates.js';
import {fonts} from './editor-model.js';
import {frozenPhoneColor,reconcilePhoneColor,colorPicker,phoneColorName} from './phone-colors.js';
import {dragPlacement,scaleFromPointer,rotationFromPointer,rotateGroup} from './artwork-drag.js';
import {freshOrders,orderForCode,currentOrder,commitPrintOrder} from './print-orders.js';
import {freshMembership,refreshMembership,migrateRender} from './ai-membership.js';
import {PRINT_PRICE,PRINT_PRICE_CENTS,PRINT_AVAILABLE,caseMaterialPricing,launchPriceCluster,money} from './simple-pricing.js';
import {loadCatalog,applyCatalog,bundledStyles,bundledExamples,catalogStatus,AI_GENERATION_CONNECTED} from './runtime-catalog.js';
import {aiExamples,exampleFor} from './ai-examples.js';
import {designFor,stickers} from './catalog.js';
import {phone, icon, esc} from './art.js';
import {designs, stations, readPass, createPersonalPass} from './simple-core.js';

import {effects, validateAddedArtwork, validatePlacement, validatePhotoPlacement, isPhoto, makePersonalDesign, personalPassName} from './simple-personalize.js';
import {readDesign, writeDesign, updateDesign} from './simple-storage.js';
import {stylePanel, aiPage, setA3View, syncA3CasePreview} from './ai-view.js';
import {setAIView,setAIComparison,mountAIStudio} from './ai-interactions.js';
import {activeLook,lookBrowserContent,inlineAIStudioContent,aiStyleGalleryContent,setLookMode,setLookComparison,updateLookImageState} from './ai-look-browser.js';
import {aiStyles,refreshAIOrder,canApplyAIOrder} from './ai-core.js';
import {generatedPhotoPlacement,createLiveRender,getAIAccount,changeAIAccount,submitLiveRender,refreshLiveRender,cancelLiveRender} from './ai-service.js';
import {importPhoto,importPhotoWithMeta} from './simple-upload.js';
import {DEFAULT_AVATAR,openAvatarDialog,accountStatusPage,customerPage,sendEmailCode,verifyEmailCode,signOutCustomer,updateCustomerName,getCustomerCredits,startSocialLogin,socialReturnMessage} from './customer-account.js';
import {createDesignWorkspace,createDesignLibrary,designOwner,SAVED_DESIGN_SOFT_LIMIT} from './design-workspace.js';
import {myDesignsPage,myDesignsBodyMarkup,normalizeDesigns,filterDesigns,DESIGNS_PAGE_SIZE,designReview,openDesignShareDialog,confirmDesignDelete} from './v35-designs.js';
import {showStorageStartupError} from './v35-startup.js';
import {kioskSession,kioskPaymentAvailable,kioskSteps} from './kiosk-session.js';
import {openKioskPhotoTransfer,uploadKioskPhoto} from './kiosk-photo.js';

async function startStorefront(){
let colorNotice=false;
const app = document.querySelector('#app');
const initialHash=location.hash;
const accountEntry=initialHash.split('?')[0]==='#account';
if(accountEntry){
 document.body.dataset.v35Route='account';
 app.innerHTML=shellHeader({lang:locale(),language:languageControl(),route:'account'})+
  `<main id="main" tabindex="-1">${accountStatusPage()}</main>`;
}else app.textContent=t('Loading POPOMO…');
/* 过渡启动页暂时注释
else if(typeof app.querySelector==='function'&&app.querySelector('.v35-boot-splash')){
 const bootLabel=app.querySelector('.v35-boot-label');
 if(bootLabel)bootLabel.textContent=t('Loading POPOMO…');
}
*/
const kiosk=typeof kioskSession==='function'?kioskSession(location.href,window,scopeIds):{active:false,url:location.href,scope:''};
if(kiosk.active){
 document.body.classList.add('v35-kiosk-checkout');
 if(kiosk.url!==location.href)history.replaceState(null,'',kiosk.url);
}
const stockScope=kiosk.active?kiosk.scope:deviceScope();
const invalidKiosk=kiosk.active&&!stockScope;
if(stockScope){const url=new URL(location.href);for(const [key,value] of new URLSearchParams(stockScope))url.searchParams.set(key,value);history.replaceState(null,'',url);}
const scannedIds=scopeIds(stockScope);
let stationError='',lastScannedStation=null;
async function readScannedStation(){if(!scannedIds)return null;try{const data=await loadDeviceInfo({deviceId:scannedIds.device_id,shopId:scannedIds.shop_id});stationError='';lastScannedStation=data;return data;}catch(error){stationError=error.message||'connection';if(stationError!=='connection')lastScannedStation=null;return null;}}
let scannedStation=null;
const isLocalPreviewHost=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
let localMockBackend=false;
const kioskS1={photo:'',file:null,fileName:'',uploaded:false,busy:false,error:''};
const MOCK_STOCK_CATALOG={
 version:1,scope:'catalog',availability:'ready',templates:[],
 models:[
  {name:'iPhone 16 Pro',brand:'Apple'},
  {name:'iPhone 16 Pro Max',brand:'Apple'},
  {name:'iPhone 16',brand:'Apple'},
  {name:'iPhone 15 Pro',brand:'Apple'},
  {name:'Samsung S24',brand:'Samsung'}
 ].map(m=>({...m,styles:[{caseMaterial:'standard',available:true},{caseMaterial:'magnetic',available:true}]}))
};
const LOCAL_SIGNUP_CREDITS=10;
const ensureCatalog=ok=>{if(!ok&&!kiosk.active&&typeof isLocalPreviewHost!=='undefined'&&isLocalPreviewHost&&typeof applyCatalog==='function'&&typeof bundledStyles!=='undefined'&&typeof bundledExamples!=='undefined'){localMockBackend=true;try{applyCatalog({version:2,signupCredits:LOCAL_SIGNUP_CREDITS,plans:[{kind:'print',price:'12.99',currency:'USD',monthly_credits:0,trial_credits:0},{kind:'ai_monthly',price:'9.90',currency:'USD',monthly_credits:20,trial_credits:1}],ai_styles:bundledStyles.map(s=>({code:s.id,category:s.category||'',name:s.name,name_zh:s.name_zh||'',image_path:s.image,description:s.description,description_zh:s.description_zh||''})),ai_examples:bundledExamples.map(e=>({code:e.id,name:e.name,name_zh:e.name_zh||'',subject:e.subject,subject_zh:e.subject_zh||'',original_path:e.original,results:Object.entries(e.results).map(([style_code,image_path])=>({style_code,image_path}))}))});}catch{}}return ok;};
const ensureStockCatalog=ok=>{if(!ok&&!kiosk.active){localMockBackend=true;try{applyStockCatalog(MOCK_STOCK_CATALOG);}catch{}}return ok;};
const initialData=await Promise.all([loadCatalog().then(ensureCatalog),loadStockCatalog(undefined,stockScope).then(ensureStockCatalog),fulfillmentConfig(),readScannedStation(),getAIAccount().catch(()=>{localMockBackend=true;return typeof isLocalPreviewHost!=='undefined'&&isLocalPreviewHost&&!kiosk.active?{authenticated:false,server:false,customer:null,signupCredits:LOCAL_SIGNUP_CREDITS,emailEnabled:true,socialProviders:['google','facebook'],localMock:true}:{authenticated:false,server:false,customer:null};})]);
const devicePrinting=initialData[2];scannedStation=initialData[3];
const workspace=createDesignWorkspace(initialData[4],{read:readDesign,write:writeDesign,update:updateDesign});
const KEY=workspace.active?workspace.key('editor'):null;
// Orders retain their existing browser access contract. Private design/AI data
// has its own namespace and cannot be restored from an old unassigned cache.
const privateRead=name=>workspace.active?workspace.read(name):Promise.resolve(undefined);
const privateWrite=(name,value)=>workspace.write(name,value);
const privateUpdate=(name,transform,initial)=>workspace.update(name,transform,initial);
const library=createDesignLibrary(workspace,{validate:pass=>readPass(pass.code,pass)});
const photoDraftLibrary=createPhotoDraftLibrary(workspace);
const addressBook=createAddressBook(workspace);
const normalizeRoute=r=>r==='design'?'choose':r;
let localPhotoDrafts=[];
let localDesigns=[],localDesignError='',localDesignBusy=false,reviewPass=null,reviewSaved=false,noticeTimer;
let myDesignsUI={filter:'all',query:'',visibleCount:typeof DESIGNS_PAGE_SIZE==='number'?DESIGNS_PAGE_SIZE:12,selectMode:false,selectedKeys:new Set()};
let passFrames={};
try{const storedFrames=await privateRead('pass-frames-v1');if(storedFrames&&typeof storedFrames==='object'&&!Array.isArray(storedFrames))passFrames=storedFrames;}catch{}
const persistPassFrame=(code,frame)=>{if(!code)return;if(frame&&frame!=='none')passFrames[code]=frame;else delete passFrames[code];if(workspace.active)void privateWrite('pass-frames-v1',passFrames).catch(()=>{});};
let state = {designId:'bloom',model:'',modelConfirmed:false,caseMaterial:'',frame:'none',pass:null,stationId:'DEMO-01',job:null,source:'collection',photo:'',effect:'original',intensity:65,zoom:100,x:50,y:50,aiStyle:'star-collage',aiExample:'portrait',artworkLayouts:{},photoArtwork:[],keepCollection:false,photoPlacement:null,photoOrigin:'upload',ai:null,aiJobId:null};
let storageWarning = false;
let aiJob=null,aiBusy=false;
const aiUi={demoAllowed:isLocalPreviewHost&&!kiosk.active,mode:'case',compare:50,caseZoom:100,caseX:50,caseY:50,lookMode:'effect',lookCompare:50,accepted:false,error:'',reconnecting:false};
let cleanupAIStudio=()=>{};
let cleanupShell=()=>{};
let cleanupWorkLikes=()=>{};
let cleanupHomePhone=()=>{};
let cleanupPhoneModels=()=>{};
let cleanupInlineDraw=()=>{};
let cleanupAddressCascader=()=>{};
const customerUI={email:'',codeSent:false,busy:false,loading:accountEntry,unavailable:false,error:'',success:'',editingName:false,ledger:[],ledgerNext:null,ledgerOpen:false,ledgerBusy:false,ledgerError:'',resendAt:0,next:'choose'};
let resendTimer;
let membership={...freshMembership(),server:true,authenticated:false,customer:null,...(initialData[4]||{})};
const stopForStorage=()=>{
 app.textContent='Browser storage is unavailable. Allow site storage, then reload to try again. Existing designs have not been deleted.';
 return 'storage-unavailable';
};
try{if(workspace.active)membership=await privateUpdate('ai-membership-v1',a=>({...a,...membership,jobs:a.jobs||{}}),freshMembership());}
catch{return stopForStorage();}
let orderBook=await updateDesign('print-orders-v1',v=>v,freshOrders()).catch(()=>null);
if(!orderBook)return stopForStorage();
let checkoutDraft;
try{checkoutDraft=singlePrintDraft(await privateRead('checkout-draft'));if(checkoutDraft)await privateWrite('checkout-draft',checkoutDraft);}
catch{return stopForStorage();}
for(const order of Object.values(orderBook.orders||{}))if(order.phoneTemplate)try{registerSupplierTemplates([order.phoneTemplate]);}catch{}
if(checkoutDraft?.phoneTemplate)try{registerSupplierTemplates([checkoutDraft.phoneTemplate]);}catch{}
let orderLoading=false;
let orderFilter='all',orderSearch='',orderCounts=null,cleanupOrderPreviews=()=>{};
let orderRows=[],orderPage=1,orderHasMore=false,orderError='',entryOrders=null,entryOrderError='';
const orderSuccessTracker=createOrderSuccessTracker({key:workspace.active?workspace.key('order-success'):'popomo-order-success-locked'});
let orderSuccessDialog=null;
let paymentConfig=null,paymentError='',orderActionError='',paymentOrder=null,stopPaymentPolling=()=>{},paymentPollCount=0,paymentLoading=false,navigationId=0;
let userPosition=null,locatingStations=false,stationLocationError='';
const openStationMaps=new Set(),stationChoices=new Map();
let stationPicker=null;
let savedAddresses=[],selectedAddressId='',addressPicker=null,checkoutPaymentCache=new Map(),promoExpanded=false;
const fallbackAvatar=typeof DEFAULT_AVATAR==='string'?DEFAULT_AVATAR:'./assets/v35/avatar-popomo.svg';
let profileAvatar=fallbackAvatar,avatarDialog=null;
async function syncProfileAvatar(currentNavId){
 if(!workspace.active||!membership.authenticated){profileAvatar=fallbackAvatar;return;}
 try{
  const stored=await privateRead('profile-avatar-v1');
  if(currentNavId!==undefined&&currentNavId!==navigationId)return;
  profileAvatar=typeof stored==='string'&&/^(?:\.\/|\/(?!\/)|data:image\/)/.test(stored)?stored:fallbackAvatar;
 }catch{profileAvatar=fallbackAvatar;}
}
await syncProfileAvatar();
const cachedPaymentKey=fType=>`${workspace.owner}:${fType||'pickup'}`;
function applySavedAddressSelection(){
 if(!savedAddresses.length){selectedAddressId='';return;}
 const validList=savedAddresses.filter(a=>isValidCourierAddress(a));
 const pool=validList.length?validList:savedAddresses;
 const byId=selectedAddressId&&pool.find(a=>a.id===selectedAddressId);
 const da=checkoutDraft?.deliveryAddress;
 const matchedDraft=da&&pool.find(a=>a.recipient===da.recipient&&a.phone===da.phone&&a.street===da.street&&a.region===da.region);
 const chosen=byId||matchedDraft||pool.find(a=>a.isDefault)||pool[0];
 selectedAddressId=chosen?.id||'';
 const hasUnsavedDraft=Boolean(da&&!checkoutDraft?.deliveryAddressSaved&&(da.recipient||da.phone||da.street||da.streetLine||da.region||da.postal));
 if(chosen&&checkoutDraft&&!checkoutDraft.editId&&(checkoutDraft.fulfillmentType||'pickup')==='courier'&&!hasUnsavedDraft&&(!checkoutDraft.deliveryAddressSaved||!checkoutDraft.deliveryAddress?.street)){
  if(isValidCourierAddress(chosen)){
   checkoutDraft.deliveryAddress={...chosen};
   checkoutDraft.deliveryAddressSaved=true;
   void privateWrite('checkout-draft',checkoutDraft).catch(()=>{});
  }else{
   checkoutDraft.deliveryAddress={...chosen};
   checkoutDraft.deliveryAddressSaved=false;
  }
 }
}
async function syncSavedAddresses(currentNavId){
 if(!workspace.active)return;
 try{
  const rows=await addressBook.list();
  if(currentNavId!==undefined&&currentNavId!==navigationId)return;
  savedAddresses=rows;
  applySavedAddressSelection();
 }catch{}
}
function showAddressPicker(initialMode='list',{fromAccount=false,editId=''}={}){
 if(addressPicker||(!fromAccount&&(!checkoutDraft||checkoutDraft.editId)))return;
 const currentDefaultId=(savedAddresses.find(a=>a.isDefault)||savedAddresses[0])?.id||'';
 addressPicker=openAddressPicker({
  addresses:savedAddresses,
  selectedId:fromAccount?currentDefaultId:selectedAddressId,
  initialEditId:editId,
  lang:locale(),
  initialMode,
  fromAccount,
  onSelect:async picked=>{
   if(fromAccount){
    savedAddresses=await addressBook.setDefault(picked.id);
    if(checkoutDraft&&!checkoutDraft.editId&&selectedAddressId===picked.id){
     checkoutDraft.deliveryAddress={...picked,isDefault:true};
     await privateWrite('checkout-draft',checkoutDraft);
    }
    render(true);
    return;
   }
   selectedAddressId=picked.id;
   checkoutDraft.deliveryAddress={...picked};
   checkoutDraft.deliveryAddressSaved=true;
   await privateWrite('checkout-draft',checkoutDraft);
   render(true);
  },
  onSave:async (address,{setDefault,editId})=>{
   const record=await addressBook.save(address,{setDefault,editId});
   savedAddresses=await addressBook.list();
   selectedAddressId=record.id;
   return record;
  },
  onSetDefault:async id=>{
   savedAddresses=await addressBook.setDefault(id);
   if(checkoutDraft?.deliveryAddress&&selectedAddressId===id){
    const chosen=savedAddresses.find(a=>a.id===id);
    if(chosen){checkoutDraft.deliveryAddress={...chosen};await privateWrite('checkout-draft',checkoutDraft);}
   }
   return savedAddresses;
  },
  onDelete:async id=>{
   savedAddresses=await addressBook.remove(id);
   if(selectedAddressId===id||!savedAddresses.length){
    const next=savedAddresses.find(a=>a.isDefault)||savedAddresses[0]||null;
    selectedAddressId=next?.id||'';
    if(checkoutDraft&&!checkoutDraft.editId){
     checkoutDraft.deliveryAddress=next?{...next}:undefined;
     checkoutDraft.deliveryAddressSaved=Boolean(next);
     await privateWrite('checkout-draft',checkoutDraft);
    }
   }
   return savedAddresses;
  },
  onClose:()=>{
   addressPicker=null;
   const routeName=location.hash.split('?')[0];
   if(routeName==='#checkout'||routeName==='#account')render(true);
   document.querySelector(routeName==='#account'?'[data-customer-action="manage-addresses"], [data-customer-action="add-address"]':'[data-action="open-address-picker"], [data-action="add-address"]')?.focus({preventScroll:true});
  }
 });
}
const LOCAL_ORDERS_KEY='popomo_local_orders_v1';
function readLocalMockOrders(){
 try{const raw=JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY)||'[]');return Array.isArray(raw)?raw:[];}
 catch{return [];}
}
function writeLocalMockOrders(rows){
 try{localStorage.setItem(LOCAL_ORDERS_KEY,JSON.stringify(rows));return true;}
 catch{
  // If an embedded base64 photo exceeds localStorage quota, keep metadata in localStorage.
  try{
   const slim=rows.map(r=>r?.snapshot?.photo?{...r,snapshot:{...r.snapshot,photo:'__idb__'}}:r);
   localStorage.setItem(LOCAL_ORDERS_KEY,JSON.stringify(slim));
   return true;
  }catch{return false;}
 }
}
async function persistLocalMockOrder(record){
 if(record?.snapshot?.photo&&record.snapshot.photo!=='__idb__'&&workspace.active){
  try{await privateWrite('local-order-photo:'+record.reference,record.snapshot.photo);}catch{}
 }
 const list=readLocalMockOrders().filter(r=>r.reference!==record.reference);
 list.unshift(record);
 writeLocalMockOrders(list);
 return record;
}
async function hydrateLocalMockOrder(record){
 if(!record)return null;
 let snap=record.snapshot;
 if(snap?.photo==='__idb__'&&workspace.active){
  try{const p=await privateRead('local-order-photo:'+record.reference);if(isPhoto(p))snap={...snap,photo:p};}catch{}
 }
 const hydrated={...record,snapshot:snap};
 if(snap?.frame&&snap.frame!=='none')persistPassFrame(snap.code,snap.frame);
 const order=savedOrder(hydrated);
 order.localMock=true;
 order.pickupCode=hydrated.pickupCode||'';
 order.station=hydrated.station||null;
 return order;
}
function findLocalMockRaw(id){
 return readLocalMockOrders().find(r=>r.reference===id||r.id===id)||null;
}
function buildMockStations(context,page=1){
 const nowIso=new Date().toISOString();
 const base=[
  {shop_id:'1001',device_id:'88001',name:'POPOMO Flagship · Joy City',location:'1F Atrium, Joy City Mall · 10:00–22:00',availability:'available',quantity:12,updated_at:nowIso,localMock:true,coordinates:{latitude:31.2304,longitude:121.4737,coordinate_type:'WGS84'}},
  {shop_id:'1002',device_id:'88002',name:'POPOMO Kiosk · MixC Mall',location:'B1 Lifestyle Zone, MixC · 10:00–22:00',availability:'available',quantity:8,updated_at:nowIso,localMock:true,coordinates:{latitude:31.2243,longitude:121.4590,coordinate_type:'WGS84'}},
  {shop_id:'1003',device_id:'88003',name:'POPOMO Express · Central Plaza',location:'2F East Wing, Central Plaza · 09:30–21:30',availability:'available',quantity:5,updated_at:nowIso,localMock:true,coordinates:{latitude:31.2389,longitude:121.4846,coordinate_type:'WGS84'}}
 ];
 const results=context.scope?base.map((s,i)=>i===0?{...s,device_id:context.scope.device_id||s.device_id,shop_id:context.scope.shop_id||s.shop_id}:s):base;
 if(page===1&&context.key&&results.length&&!stationChoices.has(context.key))stationChoices.set(context.key,results[0].shop_id+':'+results[0].device_id);
 return {model:context.model,case_material:context.caseMaterial||undefined,reference:context.orderId||undefined,results:page===1?results:[],page,has_more:false,applicable:true,bound:Boolean(context.orderId&&findLocalMockRaw(context.orderId)?.station)};
}
async function loadStationsWithFallback(context,page=1){
 if(kiosk.active)return loadPrintStations(context,page);
 if(context.orderId&&findLocalMockRaw(context.orderId))return buildMockStations(context,page);
 try{
  const data=await loadPrintStations(context,page);
  if(isLocalPreviewHost&&page===1&&(!data.results?.length||!data.results.some(s=>s.availability==='available'))){
   return buildMockStations(context,page);
  }
  return data;
 }catch(error){
  if(!isLocalPreviewHost)throw error;
  localMockBackend=true;
  return buildMockStations(context,page);
 }
}
const stationFinder=createStationFinder({load:loadStationsWithFallback,onChange:renderStationFinder});
function pickupContext(){
 const route=location.hash.split('?')[0];
 if(route==='#checkout'&&checkoutDraft&&!checkoutDraft.editId&&(checkoutDraft.fulfillmentType||'pickup')==='pickup')return {key:'checkout:'+checkoutDraft.pass.model+':'+checkoutDraft.pass.caseMaterial+':'+stockScope,model:checkoutDraft.pass.model,caseMaterial:checkoutDraft.pass.caseMaterial,scope:scannedIds};
 const o=paymentOrder,f=o?.fulfillment;
 if(route==='#payment'&&o&&isPickup(o)&&['stripe_live','airwallex_live','free_test'].includes(o.mode)&&['pending','paid'].includes(o.status)&&(!o.refund||o.refund.status==='failed')&&(!f||!f.print_confirmed&&['draft','prepared','rejected'].includes(f.state)))return {key:o.id+':'+(f?.device_id||'')+':'+(f?.shop_id||''),orderId:o.id,model:o.pass.model,caseMaterial:o.pass.caseMaterial,scope:kiosk.active?scannedIds:undefined};
 return null;
}
function syncStationFinder(){stationFinder.setContext(pickupContext());}
function pickupStationPanel(){
 const context=pickupContext();if(!context)return '';
 const finder=stationFinder.state.key===context.key?stationFinder.state:{rows:[],busy:true};
 return stationChoicePanel(finder,{selectedKey:stationChoices.get(context.key),scope:context.scope,station:scannedStation,lang:locale()});
}
function stationPickerContents(search=''){
 const context=pickupContext();if(!context)return '';
 const finder=stationFinder.state.key===context.key?stationFinder.state:{rows:[],busy:true};
 return stationFinderPanel(finder,{selectable:true,selectedKey:stationChoices.get(context.key),search,model:context.model+' · '+caseMaterialLabel(context.caseMaterial,locale()),lang:locale(),position:userPosition,locating:locatingStations,locationError:stationLocationError,openMaps:openStationMaps});
}
function showStationPicker(){
 if(kiosk.active||stationPicker||passBusy)return;
 const context=pickupContext();if(!context)return;
 syncStationFinder();
 stationPicker=openStationPicker({lang:locale(),content:stationPickerContents,onClose:()=>{stationPicker=null;document.querySelector('[data-action="open-station-picker"]')?.focus({preventScroll:true});},
  onNavigate:()=>{if(stationFinder.state.error||Date.now()-stationFinder.state.loadedAt>60000){void stationFinder.refresh();return false;}return true;},
  onToggle:(key,open)=>{if(key){if(open)openStationMaps.add(key);else openStationMaps.delete(key);}},
  onAction:async(action,key)=>{
   if(pickupContext()?.key!==context.key){stationPicker?.close();return;}
   if(action==='locate-stations'){await requestStationLocation({force:true});return;}
   if(['refresh-stations','more-stations'].includes(action)){await stationFinder.refresh(action==='more-stations');return;}
   if(action==='select-station'){
    const finder=stationFinder.state;
    if(finder.key!==context.key||finder.busy||finder.error||Date.now()-finder.loadedAt>60000||!chosenStation(finder,key)){void stationFinder.refresh();return;}
    stationChoices.set(context.key,key);stationPicker?.close();renderStationFinder();document.querySelector('[data-action="open-station-picker"]')?.focus({preventScroll:true});
   }
  }});
 void requestStationLocation();
 if(Date.now()-stationFinder.state.loadedAt>60000)void stationFinder.refresh();
}
function pickupCheckoutReady({allowStale=false}={}){if(typeof kiosk!=='undefined'&&kiosk.active&&!scannedStation)return false;const c=pickupContext(),v=stationFinder.state;return c&&v.key===c.key&&!v.error&&!v.busy&&(allowStale||Date.now()-v.loadedAt<=60000)&&v.rows.some(s=>s.availability==='available'&&(!c.scope||s.device_id===c.scope.device_id&&s.shop_id===c.scope.shop_id));}
async function requestStationLocation({force=false}={}){
 if(locatingStations||passBusy||(!force&&userPosition&&Date.now()-userPosition.acquiredAt<300000))return;
 locatingStations=true;stationLocationError='';
 // Start only on an explicit finder/location button gesture.
 const request=locateUser();renderStationFinder();
 try{userPosition=await request;}catch(error){stationLocationError=error.message;userPosition=null;}
 finally{locatingStations=false;renderStationFinder();}
}
function renderStationFinder(){
 const panel=document.querySelector('#pickup-station-panel'),restoreFocus=panel?.contains(document.activeElement)&&document.activeElement?.dataset.action==='open-station-picker';
 if(panel)panel.innerHTML=pickupStationPanel();
 if(restoreFocus)panel.querySelector('[data-action="open-station-picker"]')?.focus({preventScroll:true});
 stationPicker?.update();
 const button=document.querySelector('#print-checkout-form button[type="submit"]');if(button&&!checkoutDraft?.editId&&(checkoutDraft?.fulfillmentType||'pickup')==='pickup')button.disabled=passBusy||!pickupCheckoutReady({allowStale:true});
}

function detectPreferredModel(models){
 if(!Array.isArray(models)||!models.length)return '';
 const ua=typeof navigator==='object'&&navigator.userAgent?navigator.userAgent:'';
 const sw=typeof window==='object'&&window.screen?Number(window.screen.width)||0:0;
 const sh=typeof window==='object'&&window.screen?Number(window.screen.height)||0:0;
 const longEdge=Math.max(sw,sh);
 const pick=(re,preferRe)=>{
  const list=models.filter(m=>re.test(String(m)));
  if(!list.length)return '';
  if(preferRe){const hit=list.find(m=>preferRe.test(String(m)));if(hit)return hit;}
  return list[0];
 };
 if(/iPhone/i.test(ua))return pick(/iphone/i,longEdge>=920?/pro\s*max/i:/pro/i)||models[0];
 if(/Samsung|SM-/i.test(ua))return pick(/samsung|galaxy/i,longEdge>=880?/ultra/i:null)||models[0];
 if(/vivo|V2\d{3}/i.test(ua))return pick(/vivo/i)||models[0];
 if(/OPPO|CPH/i.test(ua))return pick(/oppo/i)||models[0];
 if(/Xiaomi|Redmi|Mi\s/i.test(ua))return pick(/xiaomi|redmi/i)||models[0];
 if(/Huawei|HUAWEI/i.test(ua))return pick(/huawei/i)||models[0];
 if(/Pixel/i.test(ua))return pick(/pixel/i)||models[0];
 return models[0];
}

let restoredUnfinishedDraft=false;
try {
  const saved = KEY?JSON.parse(localStorage.getItem(KEY)):null;
  if (saved) {
    if (designs.some(d=>d.id===saved.designId)) state.designId=saved.designId;
    // An unreadable/refreshing catalog cannot establish that this saved model
    // disappeared. Keep the draft identity, without adding it to sale choices.
    if (typeof saved.model==='string'&&saved.model.length<=120&&(phoneModels.includes(saved.model)||stockCatalogStatus!=='ready')) {
      state.model=saved.model;
      state.modelConfirmed=saved.modelConfirmed===true;
    }
    if (saved.phoneColor)try{state.phoneColor=frozenPhoneColor(saved.phoneColor);}catch{/* Invalid cached previews cannot be restored. */}
    if(['standard','magnetic'].includes(saved.caseMaterial)&&(stockSelection(state.model,saved.caseMaterial)||stockCatalogStatus!=='ready'))state.caseMaterial=saved.caseMaterial;
    if (stations.some(s=>s.id===saved.stationId)) state.stationId=saved.stationId;
    if(aiStyles.some(s=>s.id===saved.aiStyle))state.aiStyle=saved.aiStyle;
    state.aiExample=exampleFor(saved.aiExample).id;
    if(!exampleFor(state.aiExample).results[state.aiStyle])state.aiStyle=Object.keys(exampleFor(state.aiExample).results)[0];
    state.photoOrigin=aiExamples.some(e=>e.origin===saved.photoOrigin)?saved.photoOrigin:'upload';
    if(typeof saved.editOrderId==='string')state.editOrderId=saved.editOrderId;
    if(saved.ai&&/^[a-zA-Z0-9_-]{1,80}$/.test(saved.ai.styleId||''))state.ai=saved.ai;
    if(typeof saved.aiJobId==='string'){try{aiJob=await privateUpdate('ai-job:'+saved.aiJobId,refreshAIOrder);state.aiJobId=aiJob.id;}catch{}
      if(membership.jobs[saved.aiJobId]){aiJob=membership.jobs[saved.aiJobId];state.aiJobId=aiJob.id;}}
    if(saved.artworkLayouts&&typeof saved.artworkLayouts==='object')for(const [id,layout] of Object.entries(saved.artworkLayouts)){
      try{const p=createPersonalPass({source:'collection',designId:id,model:phoneModels[0]||'iPhone 17',effect:'original',intensity:0,zoom:layout.zoom,x:layout.x,y:layout.y,artworkEdits:layout.artworkEdits,addedArtwork:layout.addedArtwork});state.artworkLayouts[id]={zoom:p.zoom,x:p.x,y:p.y,artworkEdits:p.artworkEdits||{},addedArtwork:p.addedArtwork||[]};}catch{}
    }
    try{state.photoArtwork=validateAddedArtwork(saved.photoArtwork);if(saved.photoPlacement)state.photoPlacement=validatePhotoPlacement(saved.photoPlacement);}catch{}
    if (saved.source==='photo')state.source='photo';
    state.keepCollection=saved.keepCollection===true;
    if(typeof saved.frame==='string'&&['none','polaroid','stamp','film','pop','starlight','checker','gold'].includes(saved.frame))state.frame=saved.frame;
    if(effects.some(e=>e.id===saved.effect))state.effect=saved.effect;
    for(const [key,min,max] of [['intensity',0,100],['zoom',100,180],['x',0,100],['y',0,100]])if(Number.isFinite(saved[key]))state[key]=Math.max(min,Math.min(max,saved[key]));
    try{const photo=await privateRead('draft-photo');if(isPhoto(photo))state.photo=photo;}catch{return stopForStorage();}
    if (saved.pass) {try{state.pass=await resolvePass(saved.pass.code);}catch{}}
    if (saved.job && ['printing','ready','collected'].includes(saved.job.status) && stations.some(s=>s.id===saved.job.stationId)) {
      try{state.job={...saved.job,pass:await resolvePass(saved.job.pass.code)};}catch{}
    }
    const hasRestoredLayers=(state.photoArtwork&&state.photoArtwork.length>0)||Object.values(state.artworkLayouts||{}).some(l=>l?.addedArtwork?.length>0);
    if(Boolean(state.photo)||hasRestoredLayers)restoredUnfinishedDraft=true;
  }
} catch { /* Missing or invalid local data starts a fresh session. */ }
if(!state.model&&phoneModels.length){state.model=detectPreferredModel(phoneModels)||phoneModels[0];state.caseMaterial=defaultCaseMaterial(stockSelection(state.model))||'standard';}
if(stockScope&&stockCatalogStatus==='ready'&&!state.editOrderId&&!stockSelection(state.model,state.caseMaterial))state.caseMaterial=defaultCaseMaterial(stockSelection(state.model));
state.phoneTemplateId=stockSelection(state.model,state.caseMaterial)?.templateId;selectSupplierTemplate(state.model,state.phoneTemplateId);
if(state.phoneColor||stockSelection(state.model,state.caseMaterial)?.colors?.length)syncDraftColor();
state.aiExample=exampleFor(state.aiExample).id;
if(!exampleFor(state.aiExample).results[state.aiStyle])state.aiStyle=Object.keys(exampleFor(state.aiExample).results)[0]||'';
try{if(workspace.active)membership=await privateUpdate('ai-membership-v1',a=>migrateRender(a,aiJob),freshMembership());}
catch{return stopForStorage();}
if(aiJob)aiJob=membership.jobs[aiJob.id];
if(aiJob?.status==='awaiting_confirmation')customerUI.next='ai';
try{if(!accountEntry&&location.hash.slice(1).split('?')[0]!=='checkout')await syncAIAccount();if(aiJob?.mode==='live')await rememberLiveJob(await refreshLiveRender(aiJob));}catch{/* A saved job can be resumed when the service returns. */}
let comparing=false,photoBusy=false,passBusy=false,safeGuidePinned=false;
// if(restoredUnfinishedDraft)setTimeout(()=>{notify(locale()==='zh-CN'?'已自动恢复你上次未完成的设计':'Restored your previous unfinished design.');},300);
const editorHistory=createEditorHistory();
let editorTool='base',editorToolsOpen=true,layerDockOpen=false,activeFrame=state.frame||'none';
let modelPromptedThisSession=false;
const hiddenLayers=new Set();
let phoneSettingsOpen=false;
let effectPanelOpen=false,cropPanelOpen=false,selectedArtwork=null,libraryExpanded=false;
const editorPanels={collection:false,graphics:false};
let canvasExpanded=false,canvasObserver=null,canvasHome=null;
let stickerCat='recent',recentStickerIds=['daisy','sparkle','tulip','bow','heart','sun','orange','cat'],mobileSheetOpen=false,draftSaved=false;
let textDraft={font:'sans',color:'#18071a'},inlineTextId=null,textSubTab='font';
function layoutSelection(value){
 if(value.source==='collection'&&value.artworkLayouts)return {...value,zoom:100,x:50,y:50,artworkEdits:{},addedArtwork:[],...value.artworkLayouts[value.designId]};
 if(value.source==='photo'&&value.artworkLayouts){
  const layout=value.artworkLayouts[value.designId]||{zoom:100,x:50,y:50,artworkEdits:{}};
  if(value.keepCollection&&!value.photo)return {...value,...layout,source:'collection',addedArtwork:value.photoArtwork||[]};
  return {...value,addedArtwork:value.photoArtwork||[],...(value.keepCollection?{collectionLayout:{zoom:layout.zoom,x:layout.x,y:layout.y,artworkEdits:layout.artworkEdits}}:{}),photoPlacement:value.photoPlacement||{x:50,y:50,scale:value.zoom,rotation:0}};
 }
 return value;
}
function artworkLayout(){return state.artworkLayouts[state.designId]??={zoom:100,x:50,y:50,artworkEdits:{},addedArtwork:[]};}
function extraArtwork(){return state.source==='photo'?state.photoArtwork:(artworkLayout().addedArtwork??=[]);}
function photoTarget(){return state.photoPlacement??={x:50,y:50,scale:state.zoom,rotation:0};}
// A newly chosen photo starts clean.
// Call only after the replacement image has been decoded and saved successfully.
function clearPreviousPhotoArtwork(){
 state.photoArtwork=[];state.keepCollection=false;state.photoPlacement=null;
 artworkDrag=null;selectedArtwork='photo';comparing=false;
}
// Starting another photo must clear both the visible draft and its persisted image.
// Saved orders and render snapshots have their own copies and remain resumable.
async function clearPhotoDraft(){
 finishInlineText();
 // Archive before clearing; a failed save leaves the current photo intact.
 await photoDraftLibrary.save(state);
 await privateWrite('draft-photo','');
 Object.assign(state,{photo:'',photoOrigin:'upload',ai:null,effect:'original',intensity:65,zoom:100,x:50,y:50,frame:'none'});
 activeFrame='none';
 clearPreviousPhotoArtwork();selectedArtwork=null;
 effectPanelOpen=false;cropPanelOpen=false;
 editorPanels.collection=false;editorPanels.graphics=false;
 Object.assign(aiUi,{accepted:false,error:''});
}
// The editor keeps a draft per template. Choosing from the home gallery begins
// a fresh editing session so drafts from the previous visit cannot reappear.
async function selectCollectionDesign(id,{startFresh=false}={}){
 if(!designs.some(design=>design.id===id))return;
 finishInlineText();
 if(startFresh){await clearPhotoDraft();state.artworkLayouts={};state.editOrderId=null;state.frame='none';activeFrame='none';}
 state.designId=id;state.source='collection';
 artworkDrag=null;lastArtworkTap=null;selectedArtwork=startFresh?null:'all';comparing=false;
 save();
}
function artworkTarget(){
 if(selectedArtwork==='photo')return photoTarget();
 const extra=extraArtwork().find(a=>a.id===selectedArtwork);if(extra)return extra;
 const layout=artworkLayout();if(selectedArtwork==='all')return layout;
 const layer=designFor(state.designId).layers.find(l=>l.id===selectedArtwork);
 if(!layer)return null;
 return layout.artworkEdits[layer.id]??={x:layer.x,y:layer.y,scale:100,rotation:layer.rotation};
}
function selectedText(){if(!selectedArtwork||selectedArtwork==='photo'||state.source==='photo'&&!state.photo&&!state.keepCollection)return null;return makePersonalDesign(layoutSelection(state)).layers.find(l=>l.id===selectedArtwork&&l.type==='text');}
function syncTextTools(canvas){
 const selected=selectedText();let tools=document.querySelector('.text-quick-tools');
 const panel=document.querySelector('.v35-text-panel');
 if(panel&&selected){
  const input=panel.querySelector('[data-panel-text-input]');if(input&&document.activeElement!==input)input.value=selected.text||'';
  panel.querySelectorAll('[data-panel-font]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.panelFont===selected.font)));
  panel.querySelectorAll('[data-panel-color]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.panelColor===selected.color.toLowerCase())));
  const sizeInput=panel.querySelector('[data-panel-text-size]');
  if(sizeInput&&document.activeElement!==sizeInput){const s=Math.round(artworkTarget()?.scale??100);sizeInput.value=String(s);const out=panel.querySelector('[data-panel-text-size-out]');if(out)out.textContent=s+'%';}
 }
 if(!selected){tools?.remove();return;}
 if(!tools||tools.dataset.forText!==selected.id){
  tools?.remove();tools=document.createElement('div');tools.className='text-quick-tools';tools.dataset.forText=selected.id;tools.setAttribute('role','group');tools.setAttribute('aria-label',t('Text style shortcuts'));
  tools.innerHTML=`<span class="quick-label">Font</span><div class="quick-fonts">${[['sans','Modern'],['serif','Classic'],['hand','Handwritten'],['mono','Typewriter']].map(([font,name])=>`<button type="button" data-quick-font="${font}" aria-label="${name} font" title="${name}" style="font-family:${fonts[font]}">Aa</button>`).join('')}</div><span class="quick-label">Color</span><div class="quick-colors">${['#18071a','#ffffff','#602b87','#5c2662','#e8daf1','#f5ede2'].map((color,i)=>`<button type="button" data-quick-color="${color}" style="--color:${color}" aria-label="${['Ink','White','Orchid','Plum','Lilac','Cream'][i]} text" title="${['Ink','White','Orchid','Plum','Lilac','Cream'][i]}"></button>`).join('')}</div><label class="quick-custom">Custom<input type="color" data-text-field="color" aria-label="Custom text color"></label>`;
  localize(tools);(canvasExpanded?document.querySelector('.canvas-text-style'):canvas).append(tools);
 }
 for(const button of tools.querySelectorAll('[data-quick-font]'))button.setAttribute('aria-pressed',String(button.dataset.quickFont===selected.font));
 for(const button of tools.querySelectorAll('[data-quick-color]'))button.setAttribute('aria-pressed',String(button.dataset.quickColor===selected.color.toLowerCase()));
 const colorInput=tools.querySelector('input');if(document.activeElement!==colorInput)colorInput.value=selected.color;
 const host=canvasExpanded?document.querySelector('.canvas-text-style'):canvas;if(tools.parentElement!==host)host.append(tools);
 if(!canvasExpanded){const phone=canvas.querySelector('.phone-case');tools.style.top=Math.max(0,Math.min(phone.clientHeight-tools.offsetHeight,phone.clientHeight*selected.y/100-tools.offsetHeight/2))+'px';}
}
function writeInlineText(element){
 const selected=selectedText();if(!selected||selected.id!==inlineTextId)return;
 const text=element.innerText.replace(/\r/g,'').replace(/\u00a0/g,' ').slice(0,80);
 if(element.innerText.length>80){element.textContent=text;const range=document.createRange();range.selectNodeContents(element);range.collapse(false);getSelection().removeAllRanges();getSelection().addRange(range);}
 Object.assign(artworkTarget(),{text,font:selected.font,color:selected.color});save();
}
function finishInlineText(){
 if(!inlineTextId)return;
 const element=document.querySelector('[data-inline-text]');if(element)writeInlineText(element);
 inlineTextId=null;
 if(element){element.removeAttribute('contenteditable');element.removeAttribute('data-inline-text');element.removeAttribute('role');element.removeAttribute('aria-label');element.removeAttribute('aria-multiline');element.removeAttribute('tabindex');element.blur();}
 highlightArtwork();
}
function beginInlineText(selectAll=true){
 const selected=selectedText();if(!selected)return;
 if(inlineTextId&&inlineTextId!==selected.id)finishInlineText();
 inlineTextId=selected.id;
 const element=document.querySelector(`.artwork-canvas [data-layer-id="${selected.id}"] .layer-text`);
 element.setAttribute('contenteditable','plaintext-only');element.dataset.inlineText='true';element.setAttribute('role','textbox');element.setAttribute('aria-label',t('Edit text on case'));element.setAttribute('aria-multiline','true');element.tabIndex=0;element.spellcheck=false;
 element.closest('.large-preview').scrollIntoView({block:'nearest'});element.focus({preventScroll:true});
 const range=document.createRange();range.selectNodeContents(element);if(!selectAll)range.collapse(false);getSelection().removeAllRanges();getSelection().addRange(range);highlightArtwork();
}
function applyTextStyle(field,value){
 const selected=selectedText();if(!selected)return;
 Object.assign(artworkTarget(),{text:selected.text,font:selected.font,color:selected.color,[field]:value});
 const element=document.querySelector(`.artwork-canvas [data-layer-id="${selected.id}"] .layer-text`);element.style[field==='font'?'fontFamily':'color']=field==='font'?fonts[value]:value;save();highlightArtwork();
}
function deleteSelectedArtwork(){
 if(!selectedArtwork||selectedArtwork==='photo'||selectedArtwork==='all'||artworkDrag||photoBusy||passBusy||aiBusy)return false;
 const id=selectedArtwork;
 if(!makePersonalDesign(layoutSelection(state)).layers.some(layer=>layer.id===id))return false;
 finishInlineText();
 if(id.startsWith('extra-')){
  // An overlay copied between the two sources is still the same user-created object.
  state.photoArtwork=state.photoArtwork.filter(item=>item.id!==id);
  const layout=artworkLayout();layout.addedArtwork=(layout.addedArtwork||[]).filter(item=>item.id!==id);
 }else artworkTarget().deleted=true;
 selectedArtwork=null;lastArtworkTap=null;save();updatePreview();notify('Artwork deleted.');return true;
}
function duplicateSelectedArtwork(){
 if(!selectedArtwork||selectedArtwork==='photo'||selectedArtwork==='all'||artworkDrag||photoBusy||passBusy||aiBusy)return false;
 if(extraArtwork().length>=20){notify(locale()==='zh-CN'?'最多可添加 20 个贴纸或文字图层。':'You can add up to 20 graphics and text elements.');return false;}
 const id=selectedArtwork;
 const existing=extraArtwork().find(item=>item.id===id);
 let clone=null;
 if(existing){
  clone={...structuredClone(existing),id:'extra-'+crypto.randomUUID(),x:Math.min(82,(existing.x??50)+6),y:Math.min(82,(existing.y??50)+6)};
 }else{
  const layer=makePersonalDesign(layoutSelection(state)).layers.find(l=>l.id===id);
  if(!layer)return false;
  if(layer.type==='text'){
   clone={id:'extra-'+crypto.randomUUID(),type:'text',text:layer.text||'POPOMO',font:layer.font||textDraft.font,color:layer.color||textDraft.color,x:Math.min(82,(layer.x??50)+6),y:Math.min(82,(layer.y??50)+6),scale:layer.scale??100,rotation:layer.rotation??0};
  }else if(layer.asset&&stickers.some(s=>s.id===layer.asset)){
   clone={id:'extra-'+crypto.randomUUID(),type:'sticker',asset:layer.asset,x:Math.min(82,(layer.x??50)+6),y:Math.min(82,(layer.y??50)+6),scale:layer.scale??100,rotation:layer.rotation??0};
  }else return false;
 }
 finishInlineText();
 extraArtwork().push(clone);
 selectedArtwork=clone.id;
 save();updatePreview();
 if(clone.type==='text'){const input=app.querySelector('[data-panel-text-input]');if(input)input.value=clone.text||'';}
 return true;
}
function resetPresetLayer(id){const edits=artworkLayout().artworkEdits,edit=edits[id],base=designFor(state.designId).layers.find(l=>l.id===id);if(edit?.deleted)return;if(edit?.text!==undefined&&base)edits[id]={x:base.x,y:base.y,scale:100,rotation:base.rotation,text:edit.text,font:edit.font,color:edit.color};else delete edits[id];}
function revealArtwork(){openCanvasEditor();}
function setArtwork(key,value){artworkTarget()[key]=value;save();updatePreview();}
const STICKER_CATEGORIES=[
 ['recent','最近','Recent'],
 ['hand','手绘','Doodle'],
 ['patch','贴贴','Patch'],
 ['char','字符','Mood'],
 ['object','小物','Cute']
];
const STICKER_CATEGORY_MAP={
 hand:['daisy','sparkle','wave','heart-line','cloud','leaf'],
 patch:['tulip','bow','checker','blossom','sunflower','butterfly'],
 char:['smile','heart','sun','moon','rainbow','rocket'],
 object:['cat','dog','orange','cherries','berry','mushroom']
};
function toolTabIcon(id){
 const paths={
  templates:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
  photo:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m3 17 5.5-5.5 4 4 3-3 5.5 5.5"/>',
  frames:'<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><rect x="7.5" y="7.5" width="9" height="9" rx="1.5"/>',
  stickers:'<circle cx="12" cy="12" r="9"/><path d="M8.5 10h.01M15.5 10h.01M8.5 14a4 4 0 0 0 7 0"/>',
  text:'<path d="M5 6h14M12 6v13M9 19h6"/>'
 };
 return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[id]||paths.templates}</svg>`;
}
function creativeLibrary(tabbed=false){
 const zh=locale()==='zh-CN';
 const disabled=state.source==='photo'&&!state.photo&&!state.keepCollection;
 const stickerById=new Map(stickers.map(s=>[s.id,s]));
 const ids=stickerCat==='recent'?recentStickerIds:(STICKER_CATEGORY_MAP[stickerCat]||STICKER_CATEGORY_MAP.hand);
 const items=ids.map(id=>stickerById.get(id)).filter(Boolean);
 const currentLayer=extraArtwork().find(i=>i.id===selectedArtwork&&i.type==='sticker');
 return `<section class="graphic-library v35-sticker-panel">
  <div class="v35-panel-header"><h3>${zh?'添加贴纸':'Add stickers'}</h3></div>
  <div class="v35-underline-tabs" role="tablist" aria-label="${zh?'贴纸分类':'Sticker categories'}">
   ${STICKER_CATEGORIES.map(([id,cn,en])=>`<button type="button" role="tab" class="v35-underline-tab ${stickerCat===id?'is-active':''}" data-sticker-cat="${id}" aria-selected="${stickerCat===id}">${zh?cn:en}</button>`).join('')}
  </div>
  <div class="graphic-grid v35-sticker-grid-4">
   ${items.map(a=>{const picked=currentLayer?.asset===a.id;return `<button type="button" class="v35-sticker-tile ${picked?'is-picked':''}" data-add-graphic="${a.id}" aria-label="${zh?'添加 ':'Add '}${esc(zh?a.zh:a.en)}" title="${esc(zh?a.zh:a.en)}" ${disabled?'disabled':''}>${imageTag(a.src,{alt:"",sizes:"64px"})}<span>${esc(zh?a.zh:a.en)}</span></button>`;}).join('')}
  </div>
  ${disabled?`<p class="field-note">${zh?'请先上传照片，再添加贴纸。':'Upload a photo to start adding stickers.'}</p>`:''}
 </section>`;
}

async function rememberOrder(data){
 const previous=orderBook.orders[data.reference],order=savedOrder(data,previous);
 if(data.localMock){order.localMock=true;order.pickupCode=data.pickupCode||'';order.station=data.station||null;}
 orderBook=await updateDesign('print-orders-v1',book=>{book.orders[order.id]=order;return book;},freshOrders());return order;
}
async function refreshOrder(id){
 const local=findLocalMockRaw(id);
 if(local){
  const hydrated=await hydrateLocalMockOrder(local);
  orderBook=await updateDesign('print-orders-v1',book=>{book.orders[hydrated.id]=hydrated;return book;},freshOrders());
  return hydrated;
 }
 try{return await rememberOrder(await orderRequest(id+'/'));}
 catch(error){
  const fallback=orderBook.orders[id];
  if(fallback)return fallback;
  throw error;
 }
}
function mergeLocalOrdersResponse(serverData,queryPath){
 const params=new URLSearchParams(queryPath.split('?')[1]||'');
 const filter=params.get('status')||'all';
 const search=(params.get('q')||'').trim();
 const page=Math.max(1,Number(params.get('page'))||1);
 const seen=new Set();
 const combined=[];
 for(const row of readLocalMockOrders()){
  if(row?.reference&&!seen.has(row.reference)){seen.add(row.reference);combined.push(row);}
 }
 for(const row of serverData?.results||[]){
  if(row?.reference&&!seen.has(row.reference)){seen.add(row.reference);combined.push(row);}
 }
 combined.sort((a,b)=>(Date.parse(b.created_at)||0)-(Date.parse(a.created_at)||0));
 const counts={all:combined.length,pending:0,paid:0,printed:0};
 for(const row of combined){const group=historyGroup(row);if(group)counts[group]++;}
 const q=search.toLowerCase(),refQ=q.replaceAll('-','');
 const matches=combined.filter(row=>(filter==='all'||historyGroup(row)===filter)&&(!q||String(row.model_name||'').toLowerCase().includes(q)||(refQ&&String(row.reference).toLowerCase().replaceAll('-','').includes(refQ))));
 return {results:matches.slice((page-1)*20,page*20),page,has_more:matches.length>page*20,counts};
}
async function orderHistoryRequest(path=''){
 if(localMockBackend)return mergeLocalOrdersResponse(null,path);
 try{
  const data=await orderRequest(path);
  return readLocalMockOrders().length?mergeLocalOrdersResponse(data,path):data;
 }catch{
  localMockBackend=true;
  return mergeLocalOrdersResponse(null,path);
 }
}
async function createLocalMockOrder(draft,{email='',amount}){
 const nowIso=new Date().toISOString();
 const stamp=nowIso.slice(2,10).replaceAll('-','');
 const rand=Math.random().toString(36).slice(2,6).toUpperCase();
 const ref=`POP-${stamp}-${rand}`;
 const fulfillmentType=draft.fulfillmentType||'pickup';
 const context=pickupContext();
 const chosenKey=context?stationChoices.get(context.key):'';
 const station=fulfillmentType==='pickup'?(stationFinder.state.rows.find(s=>(s.shop_id+':'+s.device_id)===chosenKey)||stationFinder.state.rows[0]||buildMockStations({model:draft.pass.model,caseMaterial:draft.pass.caseMaterial}).results[0]):null;
 const frame=draft.pass.frame||passFrames[draft.pass.code]||state.frame||'none';
 const snapshot={...draft.pass,...(frame&&frame!=='none'?{frame}:{})};
 const record={
  id:ref,reference:ref,orderNo:ref,localMock:true,
  mode:'stripe_test',status:'pending',revision:1,
  amount:String(amount||(PRINT_PRICE_CENTS/100).toFixed(2)),currency:'USD',
  fulfillment_type:fulfillmentType,
  model_name:draft.pass.model,case_material:draft.pass.caseMaterial||'standard',
  design_source:draft.pass.source,design_id:draft.pass.designId,
  station_id:station?station.device_id:null,station,
  delivery_address:fulfillmentType==='courier'?checkoutAddress(draft.deliveryAddress):{},
  shipping_quote:fulfillmentType==='courier'?(paymentConfig?.quote||{}):{},
  customer_email:email||membership.customer?.email||'',
  pickupCode:'',
  progress:{code:'awaiting_payment',payment:'unpaid',...(station?{device:{device_id:station.device_id,name:station.name,location:station.location}}:{})},
  fulfillment:station?{state:'draft',device_id:station.device_id,shop_id:station.shop_id,device_name:station.name,device_location:station.location,device_coordinates:station.coordinates,simulated:true}:null,
  refund:null,snapshot,created_at:nowIso,updated_at:nowIso
 };
 await persistLocalMockOrder(record);
 return hydrateLocalMockOrder(record);
}
async function payLocalMockOrder(id){
 const raw=findLocalMockRaw(id);if(!raw)return null;
 const nowIso=new Date().toISOString();
 const pickupCode=raw.pickupCode||String(Math.floor(100000+Math.random()*900000));
 const updated={
  ...raw,status:'paid',revision:(raw.revision||1)+1,pickupCode,updated_at:nowIso,
  progress:{...(raw.progress||{}),code:'paid',payment:'paid'},
  fulfillment:raw.fulfillment?{...raw.fulfillment,state:'prepared'}:null
 };
 await persistLocalMockOrder(updated);
 const order=await hydrateLocalMockOrder(updated);
 orderBook=await updateDesign('print-orders-v1',book=>{book.orders[order.id]=order;return book;},freshOrders());
 return order;
}
async function advanceLocalMockOrder(id){
 const raw=findLocalMockRaw(id);if(!raw)return null;
 const nowIso=new Date().toISOString();
 const nextPrinting=raw.status==='paid';
 const isCourier=raw.fulfillment_type==='courier';
 const updated=nextPrinting
  ? {...raw,status:'printing',revision:(raw.revision||1)+1,updated_at:nowIso,progress:{...(raw.progress||{}),code:isCourier?'delivery':'printing',payment:'paid'},fulfillment:raw.fulfillment?{...raw.fulfillment,state:'printing',print_confirmed:true}:null}
  : {...raw,status:'completed',revision:(raw.revision||1)+1,updated_at:nowIso,progress:{...(raw.progress||{}),code:isCourier?'closed':'dispensed',payment:'paid'},fulfillment:raw.fulfillment?{...raw.fulfillment,state:'dispensed',print_confirmed:true}:null};
 await persistLocalMockOrder(updated);
 const order=await hydrateLocalMockOrder(updated);
 orderBook=await updateDesign('print-orders-v1',book=>{book.orders[order.id]=order;return book;},freshOrders());
 return order;
}
async function resetLocalMockOrder(id){
 const raw=findLocalMockRaw(id);if(!raw)return null;
 const nowIso=new Date().toISOString();
 const isCourier=raw.fulfillment_type==='courier';
 const updated={
  ...raw,status:'paid',revision:(raw.revision||1)+1,updated_at:nowIso,
  progress:{...(raw.progress||{}),code:isCourier?'delivery':'awaiting_confirmation',payment:'paid'},
  fulfillment:raw.fulfillment?{...raw.fulfillment,state:'prepared',print_confirmed:false}:null
 };
 await persistLocalMockOrder(updated);
 const order=await hydrateLocalMockOrder(updated);
 orderBook=await updateDesign('print-orders-v1',book=>{book.orders[order.id]=order;return book;},freshOrders());
 return order;
}
async function resolvePass(code){
 const key=String(code).trim().toUpperCase();orderBook=await readDesign('print-orders-v1')||freshOrders();let order=orderForCode(orderBook,key);
 if(order?.server)order=await refreshOrder(order.id);
 if(order)return currentOrder(orderBook,key).pass;
 return readPass(key,key.startsWith('POP-C-')?await privateRead(key):undefined);
}
async function orderAction(order,action,stationId){
 const data=await orderRequest(order.id+'/actions/',{method:'POST',body:{revision:order.revision,action,code:order.pass.code,...(stationId?{station_id:stationId}:{})}});
 return rememberOrder(data);
}
function personalizedPreview(selection,model,label,original=false){
 const changed=selection.phoneColor?.resource&&selection.phoneColor.resource.templateId!==phoneTemplate(model,selection.phoneTemplateId)?.id;
 const note=changed?`<p class="field-note" role="status">${locale()==='zh-CN'?'当前设备模板不适用原机身颜色，已显示基础预览；原订单颜色快照保留。':'The original body color does not match this station template. Showing the base preview; the original order color is preserved.'}</p>`:'';
 const frame=selection.frame||(selection.code&&passFrames[selection.code])||'none';
 const html=phone(makePersonalDesign({...layoutSelection(selection),frame},original),model).replace(/aria-label="[^"]*"/,`aria-label="${esc(label+' on '+model)}"`).replace('alt="你上传的设计照片"',`alt="Your uploaded photo"`);
 return note+html;
}
const passName=p=>p.version===2?personalPassName(p,designs):currentDesign(p.designId).name;
const passPreview=p=>p.version===2?personalizedPreview(p,p.model,passName(p)):casePreview(p.designId,p.model);
const effectCaption=p=>p.source==='photo'&&p.ai?`<span class="effect-caption">✦ ${esc(localized(aiStyles.find(s=>s.id===p.ai.styleId))||t('AI style'))} · ${p.ai.mode==='live'?'AI image':'Demo sample'}</span>`:p.version===2&&p.effect!=='original'&&p.intensity>0?`<span class="effect-caption">${icon('spark',13)} ${effects.find(e=>e.id===p.effect).name} · AI effect preview</span>`:'';
function updatePreview(){finishInlineText();const note=document.querySelector('#model-preview-note');if(note)note.hidden=!state.model||Boolean(state.phoneTemplateId);const el=document.querySelector('.large-case');if(el&&!(state.source==='photo'&&!state.photo&&!state.keepCollection)){el.dataset.activeFrame=activeFrame;el.innerHTML=personalizedPreview(state,state.model||phoneModels[0],state.source==='photo'?'Your photo':currentDesign(state.designId).name,comparing);}fitCanvasEditor();highlightArtwork();applyHiddenLayers();syncPhotoControls();syncLayerDock();}
function highlightArtwork(){
 document.querySelector('.artwork-selection-actions')?.remove();
 const canvas=document.querySelector('.artwork-canvas');if(!canvas)return;
 const phone=canvas.querySelector('.phone-case');phone?.setAttribute('role','group');canvas.querySelector('.artwork-gizmo')?.remove();
 for(const layer of canvas.querySelectorAll('.design-layer')){layer.classList.remove('artwork-selected');layer.removeAttribute('aria-hidden');layer.setAttribute('role',layer.dataset.layerId===inlineTextId?'group':'button');layer.tabIndex=layer.dataset.layerId===inlineTextId?-1:0;layer.setAttribute('aria-label',t('Move')+' '+(layer.textContent.trim()||t('graphic')));layer.setAttribute('aria-pressed',String(layer.dataset.layerId===selectedArtwork));}
 canvas.classList.remove('whole-design-selected');
 const photo=canvas.querySelector('[data-photo-layer]');if(photo){photo.setAttribute('role','button');photo.tabIndex=0;photo.setAttribute('aria-label',t('Move your photo'));photo.setAttribute('aria-pressed',String(selectedArtwork==='photo'));}
 syncTextTools(canvas);
 syncCanvasControls();
 if(!canvasExpanded&&!canvas.closest('.v35-design-editor')){for(const layer of canvas.querySelectorAll('[data-layer-id],[data-photo-layer]'))layer.tabIndex=-1;return;}
 canvas.setAttribute('aria-description',t(inlineTextId?'Type right here · Up to 80 characters · Tap outside to finish':selectedArtwork?'Drag to move · Corners to resize · ↻ to rotate · Tap outside to finish':'Tap artwork to adjust · Double-click text to edit'));
 if(!selectedArtwork)return;
 const all=selectedArtwork==='all',isPhotoLayer=selectedArtwork==='photo',model=makePersonalDesign(layoutSelection(state)),layer=model.layers.find(l=>l.id===selectedArtwork),element=isPhotoLayer?photo:all?null:canvas.querySelector(`[data-layer-id="${selectedArtwork}"]`),layout=artworkLayout(),placement=isPhotoLayer?photoTarget():null;
 if(!all&&!element)return;
 const visualScale=isPhotoLayer?Math.min(placement.scale,100)/100:1;
 const cx=phone.offsetLeft+phone.clientLeft+(isPhotoLayer?phone.clientWidth*placement.x/100:all?phone.clientWidth*layout.x/100:element.offsetLeft),cy=phone.offsetTop+phone.clientTop+(isPhotoLayer?phone.clientHeight*placement.y/100:all?phone.clientHeight*layout.y/100:element.offsetTop),width=isPhotoLayer?phone.clientWidth*visualScale:all?phone.clientWidth*layout.zoom/100:element.offsetWidth,height=isPhotoLayer?phone.clientHeight*visualScale:all?phone.clientHeight*layout.zoom/100:element.offsetHeight;
 const zh=locale()==='zh-CN';
 const canDuplicate=Boolean(layer&&(layer.id.startsWith('extra-')||layer.type==='text'||(layer.asset&&stickers.some(s=>s.id===layer.asset))));
 const box=document.createElement('div');box.className='artwork-gizmo';box.style.cssText=`left:${cx}px;top:${cy}px;width:${width}px;height:${height}px;transform:translate(-50%,-50%) rotate(${isPhotoLayer?placement.rotation:all?0:layer.rotation}deg)`;
 box.innerHTML=`${layer?`<button type="button" class="artwork-handle handle-del resize-nw" data-action="delete-artwork" aria-label="${zh?'删除选中图案':'Delete selected artwork'}" title="${zh?'删除':'Delete'}">✕</button>`:`<button type="button" class="artwork-handle handle-reset resize-nw" data-action="reset-artwork" aria-label="${zh?'重置位置':'Reset selected artwork'}" title="${zh?'重置':'Reset'}">↺</button>`}<button type="button" class="artwork-handle handle-rot rotate-handle" data-transform="rotate" aria-label="${zh?'旋转':'Rotate artwork'}" title="${zh?'拖拽旋转':'Drag to rotate'}">↻</button>${canDuplicate?`<button type="button" class="artwork-handle handle-dup" data-action="duplicate-artwork" aria-label="${zh?'复制图层':'Duplicate layer'}" title="${zh?'复制':'Duplicate'}">⧉</button>`:''}<button type="button" class="artwork-handle handle-scale resize-se" data-transform="scale" aria-label="${zh?'等比例缩放':'Resize artwork'}" title="${zh?'拖拽等比例缩放':'Drag to scale proportionally'}">⤢</button>`;
 localize(box);canvas.append(box);
}
function refreshArtworkControls(){highlightArtwork();}
function canvasEditor(){
 return `<dialog class="canvas-editor" aria-labelledby="canvas-editor-title"><header class="canvas-editor-header"><div><h2 id="canvas-editor-title">Edit your design</h2><span>${esc(state.model||phoneModels[0])}</span></div><button type="button" class="canvas-done" data-action="close-canvas" autofocus>Done ${icon('check',16)}</button></header><div class="canvas-stage"></div><footer class="canvas-toolbar"><div class="canvas-toolbar-heading"><p class="canvas-selection-label">Tap a photo, graphic or text to adjust.</p><details class="canvas-text-options" hidden><summary>Text style <span>⌄</span></summary><div class="canvas-text-style"></div></details><button type="button" data-action="text-submit"><span aria-hidden="true">＋</span> Add text</button></div><div class="canvas-adjustments" hidden><div class="canvas-size"><label for="canvas-size">Size</label><input id="canvas-size" type="range" min="25" max="200" step="1" value="100"><output for="canvas-size">100%</output></div><div class="canvas-actions"><button type="button" data-action="rotate-canvas-artwork">↻ <span>Rotate</span></button><button type="button" data-action="reset-artwork">↺ <span>Reset</span></button><button type="button" data-action="edit-text" class="canvas-edit-text"><span aria-hidden="true">✎</span> <span>Edit text</span></button><button type="button" data-action="delete-artwork" class="canvas-delete">${icon('trash',16)} <span>Delete</span></button></div></div><p class="canvas-gesture-note">Drag to move · Use the corners to resize</p></footer></dialog>`;
}
function syncCanvasControls(){
 const dialog=document.querySelector('.canvas-editor');if(!dialog||!canvasExpanded)return;
 const target=selectedArtwork?artworkTarget():null,selected=selectedText();
 dialog.querySelector('.canvas-adjustments').hidden=false;
 dialog.querySelectorAll('.canvas-adjustments button,.canvas-adjustments input').forEach(control=>control.disabled=!target);
 dialog.querySelector('.canvas-selection-label').textContent=t(!target?'Tap a photo, graphic or text to adjust.':selected?'Text':selectedArtwork==='photo'?'Your photo':selectedArtwork==='all'?'Your design':'Graphic');
 dialog.querySelector('.canvas-edit-text').hidden=!selected;
 dialog.querySelector('.canvas-delete').hidden=!target||['all','photo'].includes(selectedArtwork);
 const textOptions=dialog.querySelector('.canvas-text-options');textOptions.hidden=!selected;if(!selected)textOptions.open=false;
 const value=target?target[selectedArtwork==='all'?'zoom':'scale']:100,slider=dialog.querySelector('#canvas-size');slider.min=selectedArtwork==='all'?50:25;slider.max=selectedArtwork==='all'?180:200;slider.value=value;dialog.querySelector('output').textContent=target?Math.round(value)+'%':'—';
}
function fitCanvasEditor(){
 const preview=document.querySelector('.large-preview'),canvas=preview?.querySelector('.artwork-canvas'),phone=canvas?.querySelector('.phone-case');if(!phone)return;
 const style=getComputedStyle(preview),number=value=>parseFloat(value)||0;
 const ratioParts=getComputedStyle(phone).aspectRatio.split('/').map(Number);
 const ratio=ratioParts.length===2&&ratioParts.every(n=>n>0)?ratioParts[0]/ratioParts[1]:phone.offsetWidth/phone.offsetHeight;
 if(!Number.isFinite(ratio)||ratio<=0)return;
 const siblings=[...preview.children].filter(el=>el!==canvas&&getComputedStyle(el).position!=='absolute');
 const reserved=siblings.reduce((sum,el)=>{const cs=getComputedStyle(el);return sum+el.getBoundingClientRect().height+number(cs.marginTop)+number(cs.marginBottom);},0);
 const extra=Math.max(0,canvas.offsetHeight-phone.offsetHeight);
 const inDesignEditor=!canvasExpanded&&Boolean(preview.closest('.v35-design-editor'));
 let maxCap=canvasExpanded?430:window.innerWidth<=760?180:225;
 if(inDesignEditor){
  canvas.style.removeProperty('width');
  const cssWidth=number(getComputedStyle(canvas).width);
  maxCap=cssWidth>0?cssWidth*(610/300)*ratio:430;
 }
 const width=Math.max(1,Math.min(preview.clientWidth-number(style.paddingLeft)-number(style.paddingRight),
  (preview.clientHeight-number(style.paddingTop)-number(style.paddingBottom)-reserved-extra-8)*ratio,
  maxCap));
 canvas.style.width=width+'px';highlightArtwork();
}
function observeCanvasPreview(){
 canvasObserver?.disconnect();
 const preview=document.querySelector('.large-preview');if(!preview)return;
 canvasObserver=new ResizeObserver(fitCanvasEditor);canvasObserver.observe(preview);
 const tools=preview.querySelector('.template-tools');if(tools)canvasObserver.observe(tools);
 fitCanvasEditor();
}
function openCanvasEditor(){
 const dialog=document.querySelector('.canvas-editor'),preview=document.querySelector('.large-preview');if(!dialog||!preview?.querySelector('.artwork-canvas')||dialog.open)return;
 finishInlineText();canvasExpanded=true;
 canvasHome=document.createComment('editor-preview');preview.before(canvasHome);dialog.querySelector('.canvas-stage').append(preview);
 if(state.source==='photo'&&!selectedArtwork)selectedArtwork='photo';
 document.body.classList.add('canvas-editor-open');dialog.showModal();
 observeCanvasPreview();
 fitCanvasEditor();
}
function closeCanvasEditor({restoreFocus=true}={}){
 const dialog=document.querySelector('.canvas-editor');if(!dialog)return;
 finishInlineText();canvasExpanded=false;canvasObserver?.disconnect();canvasObserver=null;
 const preview=dialog.querySelector('.large-preview');if(preview){canvasHome?.replaceWith(preview);preview.querySelector('.artwork-canvas').style.removeProperty('width');}
 canvasHome=null;dialog.close();document.body.classList.remove('canvas-editor-open');selectedArtwork=null;lastArtworkTap=null;
 document.querySelector('.text-quick-tools')?.remove();updatePreview();observeCanvasPreview();save();
 if(restoreFocus)document.querySelector('[data-action="open-canvas"]')?.focus({preventScroll:true});
}
const arrow = () => icon('arrow',18);
const currentDesign = id => designs.find(d=>d.id===id) || designs[0];
const casePreview = (id,model=phoneModels[0]) => phone(designFor(id),model,'',{loading:'lazy',sizes:'(max-width: 700px) 100px, 180px'}).replace(/aria-label="[^"]*"/,`aria-label="${esc(currentDesign(id).name+' on '+model)}"`);
function save() {
  draftSaved=false;
  try {workspace.check();editorHistory.record(state,workspace.owner);syncEditorHistoryButtons();const ref=p=>p?.version===2?{code:p.code}:p;localStorage.setItem(KEY,JSON.stringify({...state,photo:undefined,pass:ref(state.pass),job:state.job?{...state.job,pass:ref(state.job.pass)}:null}));storageWarning=false;}
  catch {storageWarning=true;notify('Your design could not be saved on this browser. Please reload and try again.');}
}
function notify(message) {
  const el=document.querySelector('#notice');el.textContent=t(message);el.classList.add('visible');
  clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.classList.remove('visible'),5000);
}
function go(route) {if(location.hash==='#'+route)render();else location.hash=route;}
function header() {
 const route=normalizeRoute(location.hash.slice(1).split('?')[0]||'home');
 const showAiResume=['home','designs','choose'].includes(route);
 return shellHeader({lang:locale(),authenticated:membership.authenticated,language:languageControl(),route,displayName:membership.customer?.displayName||'',avatar:profileAvatar})+`${showAiResume&&aiJob&&['queued','generating','ready'].includes(aiJob.status)&&state.ai?.jobId!==aiJob.id?`<div class="ai-resume wrap"><a href="#ai">✦ AI studio · ${aiJob.status==='ready'?'Your AI image is ready':aiJob.status==='queued'?'Waiting in queue':'Rendering'} <span>View render →</span></a></div>`:''}`;
}
function footer(home=false) {return shellFooter(locale(),home);}
function steps(active) {
  return `<ol class="steps" aria-label="Your design journey">${['Pick your design','Confirm & save','Scan & print'].map((label,i)=>`<li ${i===active?'aria-current="step"':''} class="${i===active?'active':i<active?'complete':''}"><span>${i<active?'✓':i+1}</span>${label}</li>`).join('')}</ol>`;
}
function home() {
 const gallery=homeCollection({works:designs,preview:casePreview,lang:locale()});
 return homePresentation({lang:locale(),busy:photoBusy,gallery,station:stockScope?`<div class="v35-wrap">${stationContext()}</div>`:''});
}
function phonePicker(){
 const choice=stockSelection(state.model,state.caseMaterial),lang=locale(),zh=lang==='zh-CN';
 const summary=[caseMaterialLabel(state.caseMaterial,lang),phoneColorName(state.phoneColor,lang)].filter(Boolean).join(' · ');
 const needsModel=!state.model||!state.modelConfirmed;
 const labelText=!state.model?(zh?'请先选机型':'Step 1'):!state.modelConfirmed?(zh?'确认机型':'Confirm'):(zh?'机型':'Phone');
 const valueText=state.model||(zh?'选择手机型号':'Choose phone');
 const actionText=!state.model?(zh?'去选择':'Select'):(zh?'切换':'Change');
 return `<div class="model-first phone-settings"><button type="button" class="model-summary-button phone-settings-summary ${needsModel?'is-unset':''}" data-action="choose-phone" aria-haspopup="dialog" aria-label="${esc([valueText,summary].filter(Boolean).join(' · '))}"><span class="model-summary-label">${esc(labelText)}</span><span class="phone-settings-value"><strong class="model-summary-value">${esc(valueText)}</strong><small>${esc(summary)}</small></span><span class="model-summary-action">${esc(actionText)}</span><span class="model-summary-chevron" aria-hidden="true">⌄</span></button></div>`;
}

function openModelPicker(forAI=false){
 if(!forAI){openHomePhone({forEditor:true});return;}
 cleanupPhoneModels();
 cleanupPhoneModels=openPhoneModelDialog({root:app,selected:aiJob?.model,lang:locale(),catalog:()=>({models:phoneModels,status:stockCatalogStatus,selection:stockSelection}),refresh:refreshStockChoices,
  onSelect:model=>{void changeAIPhoneModel(model);}});
}
function syncDraftColor(reset=false){
 // Only a current catalog can invalidate a saved color. A transport failure or
 // pending inventory refresh is not an authoritative empty color list.
 if(stockCatalogStatus!=='ready')return false;
 const result=reconcilePhoneColor(reset?null:state.phoneColor,stockSelection(state.model,state.caseMaterial)?.colors||[]);
 state.phoneColor=result.color;colorNotice=reset?false:colorNotice||result.changed;
 return result.changed;
}
function assertCurrentColor(selection,available){
 if(!selection.phoneColor&&!available.colors?.length)return;
 const result=reconcilePhoneColor(selection.phoneColor,available.colors||[]);
 if(JSON.stringify(result.color)!==JSON.stringify(selection.phoneColor||null))throw Error(locale()==='zh-CN'?'机身颜色已变化，请重新确认预览。':'The phone color changed. Please preview your design again.');
}
function selectPhoneModel(model){
 if(!phoneModels.includes(model))return;
 state.modelConfirmed=true;modelPromptedThisSession=true;
 if(model!==state.model||!stockSelection(model,state.caseMaterial)){state.model=model;state.caseMaterial=defaultCaseMaterial(stockSelection(model));const choice=stockSelection(model,state.caseMaterial);state.phoneTemplateId=choice?.templateId;selectSupplierTemplate(model,state.phoneTemplateId);syncDraftColor(true);phoneSettingsOpen=Boolean(choice?.colors?.length);reviewPass=null;save();}
 else save();
 if(location.hash==='#choose?step=model')history.replaceState(null,'','#choose');
 render(true);document.querySelector(phoneSettingsOpen?'[data-action="choose-phone"]':'.phone-settings-summary')?.focus({preventScroll:true});
}
function openHomePhone({forEditor=false,nextRoute='choose?source=photo&studio=1'}={}){
 cleanupHomePhone();
 const lang=locale();
 cleanupHomePhone=openHomePhoneDialog({root:app,initial:state,lang,scoped:Boolean(stockScope),
  confirmLabel:forEditor?(lang==='zh-CN'?'确认选择':'Confirm selection'):'',
  catalog:()=>({models:phoneModels,status:stockCatalogStatus,selection:stockSelection}),refresh:refreshStockChoices,
  onConfirm:async choice=>{
   state.modelConfirmed=true;modelPromptedThisSession=true;
   if(forEditor){
    Object.assign(state,choice);selectSupplierTemplate(state.model,state.phoneTemplateId);colorNotice=false;reviewPass=null;save();
    if(location.hash==='#choose?step=model')history.replaceState(null,'','#choose');
    render(true);document.querySelector('.phone-settings-summary')?.focus({preventScroll:true});
    return;
   }
   photoBusy=true;
   try{await clearPhotoDraft();phoneSettingsOpen=false;Object.assign(state,choice);selectSupplierTemplate(state.model,state.phoneTemplateId);colorNotice=false;reviewPass=null;save();go(nextRoute);}
   catch(error){notify(error.message);}
   finally{photoBusy=false;}
  }});
}
function openPhotoPicker(){
 // Run inside the click gesture, before any await, so mobile browsers allow it.
 const input=document.querySelector('#photo-file');
 if(!input||photoBusy||aiBusy||passBusy)return;
 input.value=''; // Picking the same file again should still replace the draft.
 input.click();
}
function bindEditorPanel(panel){
 panel.addEventListener('toggle',()=>{
  if(!panel.isConnected)return;
  const remember=element=>{const key=element.dataset.editorPanel;if(key==='ai')effectPanelOpen=element.open;else editorPanels[key]=element.open;};
  remember(panel);
  if(panel.open)document.querySelectorAll('[data-editor-panel]').forEach(other=>{if(other!==panel&&other.open){other.open=false;remember(other);}});
 });
}
function mountCarousels(root){
 if(!root)return;
 root.querySelectorAll('.v35-carousel-stage').forEach(stage=>{
  if(stage.dataset.carouselBound==='1'||stage.closest('.studio-flow'))return;
  const track=stage.querySelector('.v35-carousel-track');
  const slides=[...stage.querySelectorAll('.v35-carousel-slide')];
  if(!track||!slides.length)return;
  stage.dataset.carouselBound='1';
  const prev=stage.querySelector('[data-carousel-prev]');
  const next=stage.querySelector('[data-carousel-next]');
  const dots=[...stage.querySelectorAll('[data-carousel-dot]')];
  const caption=stage.querySelector('[data-carousel-caption]');
  let current=Math.max(0,Math.min(slides.length-1,Number(stage.dataset.carouselIndex)||0));
  let raf=0;
  const sync=idx=>{
   current=Math.max(0,Math.min(slides.length-1,idx));
   stage.dataset.carouselIndex=String(current);
   if(prev)prev.disabled=slides.length<=1;
   if(next)next.disabled=slides.length<=1;
   dots.forEach((dot,i)=>{
    const active=i===current;
    dot.classList.toggle('is-active',active);
    dot.classList.toggle('active',active);
    dot.setAttribute('aria-pressed',String(active));
   });
   const text=slides[current]?.dataset.caption;
   if(caption&&text)caption.textContent=text;
  };
  const goTo=idx=>{
   const target=((idx%slides.length)+slides.length)%slides.length;
   const width=track.clientWidth||slides[0]?.clientWidth||0;
   if(width)track.scrollTo({left:target*width,behavior:'smooth'});
   sync(target);
  };
  prev?.addEventListener('click',()=>goTo(current-1));
  next?.addEventListener('click',()=>goTo(current+1));
  dots.forEach((dot,i)=>dot.addEventListener('click',()=>{
   const raw=Number(dot.dataset.carouselDot);
   goTo(Number.isFinite(raw)?raw:i);
  }));
  track.addEventListener('scroll',()=>{
   if(raf)return;
   raf=requestAnimationFrame(()=>{
    raf=0;
    const width=track.clientWidth||slides[0]?.clientWidth||0;
    if(!width)return;
    const idx=Math.round(track.scrollLeft/width);
    if(idx!==current)sync(idx);
   });
  },{passive:true});
  sync(current);
 });
}
function refreshAIStudio({resetScroll=false}={}){
 const host=document.querySelector('.v35-ai-inline-root')||document.querySelector('.look-browser');if(!host)return;
 const isInline=host.classList.contains('v35-ai-inline-root');
 const scroll=resetScroll?0:host.querySelector('.look-filmstrip')?.scrollLeft||0,tabsScroll=host.querySelector('.look-subjects')?.scrollLeft||0;
 host.innerHTML=isInline?inlineAIStudioContent(state,aiJob,membership,aiUi):lookBrowserContent(state,aiJob,aiUi);localize(host);
 updateLookImageState(host);
 mountCarousels(host);
 const film=host.querySelector('.look-filmstrip'),subs=host.querySelector('.look-subjects');
 if(film)film.scrollLeft=scroll;if(subs)subs.scrollLeft=tabsScroll;
 const selected=host.querySelector('.look-thumb[aria-pressed=true]');selected?.focus({preventScroll:true});selected?.scrollIntoView({block:'nearest',inline:'nearest'});
 const label=document.querySelector('.ai-picker-launch small');if(label)label.textContent=localized(activeLook(state).look.style);
}
function syncModeSwitch(){
 document.querySelectorAll('.v35-design-top [data-workspace-mode]').forEach(btn=>{
  btn.setAttribute('aria-selected',String(btn.dataset.workspaceMode===(effectPanelOpen?'ai':'diy')));
 });
}
function openAIStudio(){
 effectPanelOpen=true;
 document.querySelectorAll('[data-editor-panel]').forEach(panel=>panel.open=false);
 if(normalizeRoute(location.hash.slice(1).split('?')[0])==='choose'&&!document.querySelector('.v35-ai-inline-root'))render(true);
 syncModeSwitch();
}
function closeAIStudio(){
 effectPanelOpen=false;
 if(normalizeRoute(location.hash.slice(1).split('?')[0])==='choose')render(true);
 syncModeSwitch();
 document.querySelector('.v35-design-top [data-workspace-mode="diy"]')?.focus({preventScroll:true});
}
function zoomAIStudio(){
 const dialog=document.querySelector('.look-browser');if(!dialog)return;
 const expanded=dialog.classList.toggle('is-zoomed');const button=dialog.querySelector('[data-look-action=zoom]');button.setAttribute('aria-pressed',String(expanded));button.setAttribute('aria-label',t(expanded?'Back to styles':'Enlarge style example'));
}
let uploadedPhotoMeta=null;
const TEXT_LAYOUT_PRESETS={
 street:{x:50,y:52,scale:115,rotation:-14,font:'sans',letterSpacing:0.14,vertical:false},
 minimal:{x:50,y:84,scale:72,rotation:0,font:'mono',letterSpacing:0.24,vertical:false},
 vertical:{x:78,y:52,scale:88,rotation:0,font:'serif',letterSpacing:0.18,vertical:true}
};
async function receivePhoto(file,{startFresh=false}={}){
 if(!file||photoBusy||aiBusy)return;
 let imported=false;
 const hadPhoto=Boolean(state.photo);
 const hadArtwork=!startFresh&&hadPhoto&&Array.isArray(state.photoArtwork)&&state.photoArtwork.length>0;
 photoBusy=true;render(true);
 try{
  const {dataUrl:photo,width,height,isLowRes}=await importPhotoWithMeta(file);
  uploadedPhotoMeta={width,height,isLowRes};
  await privateWrite('draft-photo',photo);
  Object.assign(state,{photo,photoOrigin:'upload',ai:null,effect:'original',source:'photo',keepCollection:false,zoom:100,x:50,y:50,intensity:65});
  if(hadArtwork){
   // Replacing the base photo keeps existing stickers and text intact.
   state.photoPlacement=null;artworkDrag=null;selectedArtwork='photo';comparing=false;
  }else{
   clearPreviousPhotoArtwork();
  }
  if(!effectPanelOpen){editorTool='photo';editorToolsOpen=true;}
  // A homepage upload starts a new design only after the image is safely saved.
  if(startFresh){
   state.artworkLayouts={};state.editOrderId=null;
   effectPanelOpen=false;cropPanelOpen=false;
   editorPanels.collection=false;editorPanels.graphics=false;
   Object.assign(aiUi,{accepted:false,error:''});
   history.replaceState(null,'','#choose');
  }
  imported=true;save();
  notify(hadArtwork
   ?(locale()==='zh-CN'?'已更换原图，原有贴纸和文字已保留。':'Photo replaced. Your existing stickers and text were kept.')
   :(locale()==='zh-CN'?'照片已添加。':'New photo added.'));
 }catch(error){notify(error.message||'Your photo could not be saved. Try a smaller image.');}
 finally{photoBusy=false;render(!(startFresh&&imported));}
 return imported;
}
app.addEventListener('dragover',event=>{
 const zone=event.target.closest('[data-photo-drop]');if(!zone||!event.dataTransfer?.types.includes('Files'))return;
 event.preventDefault();event.dataTransfer.dropEffect=photoBusy||aiBusy?'none':'copy';zone.classList.add('is-drag-over');
});
app.addEventListener('dragleave',event=>{const zone=event.target.closest('[data-photo-drop]');if(zone&&!zone.contains(event.relatedTarget))zone.classList.remove('is-drag-over');});
app.addEventListener('drop',async event=>{
 const zone=event.target.closest('[data-photo-drop]');if(!zone)return;
 event.preventDefault();zone.classList.remove('is-drag-over');await receivePhoto(event.dataTransfer?.files[0]);
});
function syncEditorHistoryButtons(){
 for(const [action,enabled] of [['undo-design',editorHistory.canUndo],['redo-design',editorHistory.canRedo]]){
  const button=document.querySelector(`[data-action="${action}"]`);if(button)button.disabled=!enabled||photoBusy||passBusy||aiBusy;
 }
}
function syncPhotoControls(){
 const panel=document.querySelector('.v35-photo-controls');if(!panel)return;
 const p=photoTarget(),slider=panel.querySelector('#photo-size');slider.value=p.scale;
 panel.querySelector('output[for="photo-size"]').textContent=Math.round(p.scale)+'%';
 for(const button of panel.querySelectorAll('[data-photo-fit]'))button.setAttribute('aria-pressed',String(button.dataset.photoFit===(p.fit||'cover')));
 for(const key of ['x','y']){const input=panel.querySelector(`[data-crop="${key}"]`);if(input)input.value=state[key];const label=panel.querySelector(`#${key}-value`);if(label)label.textContent=state[key]+'%';}
}
function photoControls(){
 if(state.source!=='photo'||!state.photo)return '';
 const zh=locale()==='zh-CN',p=photoTarget();
 return `<section class="v35-photo-controls" aria-label="${zh?'照片编辑':'Photo editing'}">
  <div class="v35-photo-transform"><button type="button" data-photo-turn="90" aria-label="${zh?'顺时针旋转照片':'Rotate photo clockwise'}">↻</button><button type="button" data-photo-turn="-90" aria-label="${zh?'逆时针旋转照片':'Rotate photo counterclockwise'}">↶</button><label for="photo-size">${zh?'尺寸':'Size'}</label><input id="photo-size" type="range" min="25" max="200" step="1" value="${p.scale}"><output for="photo-size">${Math.round(p.scale)}%</output></div>
  <div class="v35-photo-fit"><button type="button" data-action="crop-photo" aria-expanded="${cropPanelOpen}" aria-controls="photo-crop-controls">${icon('crop',16)} ${zh?'裁剪':'Crop'}</button>${[['cover','Fill','填满'],['contain','Fit','完整显示'],['blur','Blur fill','模糊填充']].map(([fit,en,cn])=>`<button type="button" data-photo-fit="${fit}" aria-pressed="${(p.fit||'cover')===fit}">${zh?cn:en}</button>`).join('')}<button type="button" data-action="reset-photo-fit">${zh?'重置适配':'Reset fit'}</button></div>
  <div id="photo-crop-controls" class="v35-crop-controls" ${cropPanelOpen?'':'hidden'}><p>${zh?'调整照片在壳内的裁剪位置；也可以直接拖动画布上的照片。':'Adjust the crop inside your case, or drag the photo on the canvas.'}</p>${[['x','Horizontal','水平位置'],['y','Vertical','垂直位置']].map(([key,en,cn])=>`<label for="photo-crop-${key}">${zh?cn:en}<input id="photo-crop-${key}" type="range" data-crop="${key}" min="0" max="100" value="${state[key]}"><output id="${key}-value" for="photo-crop-${key}">${state[key]}%</output></label>`).join('')}</div>
 </section>`;
}
const LIVE_FRAMES=[
 ['none','No Frame','无相框'],
 ['polaroid','Polaroid','拍立得'],
 ['stamp','Postage','邮票锯齿'],
 ['film','Film Strip','胶片齿孔'],
 ['pop','Pop Pink','波普粗粉'],
 ['starlight','Starlight','星光手绘'],
 ['checker','Checker','甜酷棋盘'],
 ['gold','Gold Line','极简金线']
];
function framePanel(zh){
 return `<section class="v35-frame-panel">
  <div class="v35-panel-header"><h3>${zh?'选择相框':'Choose a frame'}</h3><span>${zh?'点击实时套壳':'Instant preview'}</span></div>
  <div class="v35-frame-grid" role="group" aria-label="${zh?'装饰相框':'Decorative frames'}">
   ${LIVE_FRAMES.map(([id,en,cn])=>`<button type="button" class="v35-frame-card" data-live-frame="${id}" aria-pressed="${activeFrame===id}"><span class="v35-frame-swatch" data-frame="${id}">${id==='none'?'<i>FULL</i>':''}</span><span>${zh?cn:en}</span></button>`).join('')}
  </div>
 </section>`;
}
function textPanel(zh){
 const disabled=state.source==='photo'&&!state.photo&&!state.keepCollection;
 const current=selectedText();
 const activeTextVal=current?current.text:'';
 const activeFont=current?current.font:textDraft.font;
 const activeColor=(current?current.color:textDraft.color).toLowerCase();
 const activeScale=current?(artworkTarget()?.scale??100):100;
 const presets=['POPOMO','LUCKY','LOVE YOU','A MOMENT'];
 const fontChoices=[['sans',zh?'现代黑体':'Modern'],['serif',zh?'经典宋体':'Classic'],['hand',zh?'手写体':'Hand'],['mono',zh?'像素等宽':'Mono']];
 const colorChoices=['#18071a','#ffffff','#602b87','#5c2662','#e8daf1','#f5ede2','#8c6ea3','#5e4d6b'];
 return `<section class="v35-text-panel">
  <div class="v35-panel-header"><h3>${zh?'添加文字':'Add text'}</h3><button type="button" class="v35-text-add-chip" data-action="add-text-line" title="${zh?'新建一行文字':'Add a new text line'}" ${disabled?'disabled':''}>＋ ${zh?'新建':'New line'}</button></div>
  <div class="v35-text-input-box">
   <input type="text" maxlength="80" data-panel-text-input value="${esc(activeTextVal)}" placeholder="${zh?'输入文字，实时预览效果…':'Type text to preview on your case…'}" ${disabled?'disabled':''}>
   <div class="v35-text-presets" role="group" aria-label="${zh?'快捷文案':'Preset words'}">
    ${presets.map(p=>`<button type="button" data-text-preset="${esc(p)}" ${disabled?'disabled':''}>${esc(p)}</button>`).join('')}
   </div>
   <div class="v35-text-layout-presets" role="group" aria-label="${zh?'签名排版预设':'Signature layouts'}">
    <button type="button" data-text-layout="street" ${disabled?'disabled':''}>${zh?'斜向潮牌风':'Street diagonal'}</button>
    <button type="button" data-text-layout="minimal" ${disabled?'disabled':''}>${zh?'底部极简风':'Bottom minimal'}</button>
    <button type="button" data-text-layout="vertical" ${disabled?'disabled':''}>${zh?'竖排艺术字':'Vertical art'}</button>
   </div>
  </div>
  <div class="v35-text-subtabs" role="tablist" aria-label="${zh?'文字样式':'Text style'}">
   ${[['font',zh?'字体':'Font'],['color',zh?'颜色':'Color'],['size',zh?'字号':'Size']].map(([id,lbl])=>`<button type="button" role="tab" data-text-subtab="${id}" aria-selected="${textSubTab===id}">${lbl}</button>`).join('')}
  </div>
  <div class="v35-text-subbody">
   ${textSubTab==='font'?`<div class="v35-text-font-grid" role="group" aria-label="${zh?'选择字体':'Choose font'}">${fontChoices.map(([id,lbl])=>`<button type="button" data-panel-font="${id}" aria-pressed="${activeFont===id}" ${disabled?'disabled':''}><span class="v35-font-sample" style="font-family:${fonts[id]}">Aa</span><em>${lbl}</em></button>`).join('')}</div>`:''}
   ${textSubTab==='color'?`<div class="v35-text-color-row" role="group" aria-label="${zh?'选择颜色':'Choose color'}">${colorChoices.map(c=>`<button type="button" class="v35-swatch" data-panel-color="${c}" aria-pressed="${activeColor===c}" style="--swatch:${c}" aria-label="${c}" ${disabled?'disabled':''}></button>`).join('')}<label class="v35-swatch-custom" title="${zh?'自定义颜色':'Custom color'}"><input type="color" value="${esc(activeColor.startsWith('#')?activeColor:'#18071a')}" data-panel-color-custom aria-label="${zh?'自定义文字颜色':'Custom text color'}" ${disabled?'disabled':''}><span>+</span></label></div>`:''}
   ${textSubTab==='size'?`<label class="v35-text-size-row"><span>${zh?'字号缩放':'Text size'}</span><input type="range" min="40" max="180" step="5" value="${Math.round(activeScale)}" data-panel-text-size ${disabled?'disabled':''}><output data-panel-text-size-out>${Math.round(activeScale)}%</output></label>`:''}
  </div>
 </section>`;
}
function applyHiddenLayers(){
 const canvas=document.querySelector('.large-case');if(!canvas)return;
 for(const el of canvas.querySelectorAll('[data-layer-id]')){
  const hidden=hiddenLayers.has(el.dataset.layerId);
  el.style.opacity=hidden?'0':'';
  el.style.pointerEvents=hidden?'none':'';
 }
 const photoEl=canvas.querySelector('[data-photo-layer]');
 if(photoEl){const hidden=hiddenLayers.has('photo');photoEl.style.opacity=hidden?'0':'';photoEl.style.pointerEvents=hidden?'none':'';}
 const frameEl=canvas.querySelector('.v35-live-frame');
 if(frameEl){const hidden=hiddenLayers.has('frame');frameEl.style.opacity=hidden?'0':'';}
}
function floatingLayersPanel(zh,own,hasPhoto,d){
 const extras=extraArtwork();
 const items=[];
 for(let i=extras.length-1;i>=0;i--){
  const item=extras[i];
  const lbl=item.type==='text'?(item.text||(zh?'文字':'Text')):(stickers.find(s=>s.id===item.asset)?.[zh?'zh':'en']||'Sticker');
  items.push({id:item.id,kind:item.type,label:lbl,removable:true,canMoveUp:i<extras.length-1});
 }
 if(activeFrame!=='none'){const f=LIVE_FRAMES.find(x=>x[0]===activeFrame);items.push({id:'frame',kind:'frame',label:(zh?'相框 · ':'Frame · ')+(zh?f[2]:f[1]),removable:false,canMoveUp:false});}
 if(own&&hasPhoto)items.push({id:'photo',kind:'photo',label:zh?'我的照片':'My photo',removable:false,canMoveUp:false});
 else if(!own)items.push({id:'base-template',kind:'template',label:d.name,removable:false,canMoveUp:false});
 const removableCount=extras.length+(activeFrame!=='none'?1:0);
 return `<aside class="v35-floating-layers ${layerDockOpen?'is-open':''}" aria-label="${zh?'画布图层':'Canvas layers'}">
  ${layerDockOpen
   ? `<div class="v35-layers-head"><strong>${zh?'图层':'Layers'} (${items.length})</strong><button type="button" class="v35-layers-collapse" data-action="toggle-layer-dock" aria-expanded="true">${zh?'收起 ›':'Hide ›'}</button></div>
   <div class="v35-layers-subbar"><button type="button" class="v35-layers-clear" data-action="clear-all-layers" ${removableCount?'':'disabled'}>${zh?'清空':'Clear'}</button></div>
   <ul class="v35-layers-list">${items.length?items.map(it=>{const isSelected=selectedArtwork===it.id||(it.id==='base-template'&&selectedArtwork==='all'),isHidden=hiddenLayers.has(it.id);return `<li class="${isSelected?'is-selected':''} ${isHidden?'is-hidden':''}"><button type="button" class="v35-layer-pick" data-layer-select="${esc(it.id)}"><span class="v35-layer-tag">${it.kind==='text'?'T':it.kind==='sticker'?'✦':it.kind==='frame'?'▢':'▣'}</span><em>${esc(it.label)}</em></button><div class="v35-layer-ops"><button type="button" data-layer-hide="${esc(it.id)}" aria-pressed="${isHidden}" title="${zh?'显示/隐藏':'Toggle visibility'}" aria-label="${zh?'显示/隐藏':'Toggle visibility'}">👁</button><button type="button" data-layer-up="${esc(it.id)}" title="${zh?'上移一层':'Move up'}" aria-label="${zh?'上移一层':'Move up'}" ${it.canMoveUp?'':'disabled'}>↑</button>${it.removable?`<button type="button" data-layer-remove="${esc(it.id)}" title="${zh?'删除':'Delete'}" aria-label="${zh?'删除图层':'Delete layer'}">✕</button>`:it.id==='frame'?`<button type="button" data-live-frame="none" title="${zh?'移除相框':'Remove frame'}" aria-label="${zh?'移除相框':'Remove frame'}">✕</button>`:''}</div></li>`;}).join(''):`<li class="v35-layer-empty">${zh?'暂无图层':'No layers yet'}</li>`}</ul>`
   : `<button type="button" class="v35-layers-toggle" data-action="toggle-layer-dock" aria-expanded="false">‹ ${zh?'图层':'Layers'} (${items.length})</button>`}
 </aside>`;
}
function syncLayerDock(){
 const existing=document.querySelector('.v35-floating-layers');if(!existing)return;
 const d=currentDesign(state.designId),own=state.source==='photo',hasPhoto=Boolean(state.photo),zh=locale()==='zh-CN';
 const wrap=document.createElement('div');wrap.innerHTML=floatingLayersPanel(zh,own,hasPhoto,d);
 const next=wrap.firstElementChild;if(next){localize(next);existing.replaceWith(next);}
}
function choose() {
 const d=currentDesign(state.designId),own=state.source==='photo',hasPhoto=Boolean(state.photo),empty=own&&!hasPhoto&&!state.keepCollection,zh=locale()==='zh-CN';
 const activeTab=editorTool==='base'?(own?'photo':'templates'):editorTool;
 const toolTitles={templates:zh?'精选主题':'Curated templates',photo:zh?'相册照片':'Your photo',frames:zh?'选择相框':'Choose a frame',stickers:zh?'添加贴纸':'Add stickers',text:zh?'添加文字':'Add text'};
 editorHistory.record(state,workspace.owner);
 return `<section class="flow wrap editor-flow v35-editor v35-design-editor ${effectPanelOpen?'is-ai-mode':'is-diy-mode'} ${!effectPanelOpen&&mobileSheetOpen?'is-mobile-sheet-open':'is-mobile-sheet-closed'}">${stationContext()}
 <header class="v35-design-top">
  <div class="v35-top-left">
   <a class="v35-top-back" href="#home">← ${zh?'返回':'Back'}</a>
   ${effectPanelOpen?'':`<div class="v35-canvas-buttons">
    <button type="button" data-action="undo-design" aria-label="${zh?'撤销':'Undo'}" ${!editorHistory.canUndo||photoBusy?'disabled':''}>↶</button>
    <button type="button" data-action="redo-design" aria-label="${zh?'重做':'Redo'}" ${!editorHistory.canRedo||photoBusy?'disabled':''}>↷</button>
    <button type="button" class="v35-safe-guide-btn ${safeGuidePinned?'is-active':''}" data-action="toggle-safe-guide" aria-pressed="${safeGuidePinned}" title="${zh?'显示/隐藏安全区与镜头避让参考线':'Toggle safe-area & camera guides'}">📐 ${zh?'安全区':'Safe area'}</button>
    ${''/* <button type="button" data-action="open-canvas" aria-label="${zh?'放大编辑':'Expand to edit'}" ${empty||photoBusy?'disabled':''}>${icon('scan',18)}</button> */}
   </div>`}
  </div>
  <div class="v35-mode-switch" role="tablist" aria-label="${zh?'创作模式':'Workspace mode'}"><button type="button" class="v35-mode-tab" role="tab" data-workspace-mode="ai" aria-selected="${effectPanelOpen}"><span aria-hidden="true">✦</span> ${zh?'AI 工作室':'AI Studio'}</button><button type="button" class="v35-mode-tab" role="tab" data-workspace-mode="diy" aria-selected="${!effectPanelOpen}">${zh?'自定义设计':'Custom Design'}</button></div>
  <div class="v35-top-right">${kiosk.active&&scannedStation?`<button type="button" class="button secondary" data-action="kiosk-photo-transfer" ${photoBusy||aiBusy||passBusy?'disabled':''}>${zh?'手机扫码传图':'Upload from phone'}</button>`:''}${phonePicker()}</div>
 </header>
 <input class="file-input" type="file" id="photo-file" accept="image/jpeg,image/png,image/webp" aria-label="${zh?'上传你的照片':'Upload your photo'}" hidden ${photoBusy?'disabled':''}>
 ${effectPanelOpen
  ? `<div class="v35-ai-inline-root">${inlineAIStudioContent(state,aiJob,membership,aiUi)}</div>`
  : `<div class="choose-layout">
  <div class="large-preview" ${own?'data-photo-drop':''} aria-busy="${photoBusy}">
   ${own&&hasPhoto?`<div class="v35-canvas-top"><div class="v35-canvas-top-actions"><button type="button" class="v35-crop-launch" data-action="crop-photo" aria-expanded="${cropPanelOpen}" aria-controls="photo-crop-controls">${icon('crop',18)}<span>${zh?'裁剪照片':'Crop photo'}</span></button>${''/* <button type="button" class="v35-replace-launch" data-source="photo" ${photoBusy?'disabled':''}>${icon('image',17)}<span>${zh?'更换图片':'Replace photo'}</span></button> */}</div></div>`:''}
   ${own&&hasPhoto&&uploadedPhotoMeta?.isLowRes?`<div class="v35-lowres-banner" role="status"><span>${zh?`当前照片分辨率偏低（${uploadedPhotoMeta.width}×${uploadedPhotoMeta.height}），可能影响打印清晰度`:`Low resolution (${uploadedPhotoMeta.width}×${uploadedPhotoMeta.height}) may affect print clarity`}</span><button type="button" class="v35-lowres-ai-btn" data-action="lowres-to-ai">✦ ${zh?'去 AI 工作室高清重绘':'Enhance in AI Studio'}</button></div>`:''}
   ${empty?`<div class="empty-photo-case" aria-hidden="true">${phone({art:'solid',background:'#e8daf1',phoneTemplateId:state.phoneTemplateId,phoneColor:state.phoneColor},state.model||phoneModels[0])}</div><div class="photo-placeholder photo-start"><p>${zh?'从一张喜欢的照片开始':'Start with a photo you love'}</p><button type="button" class="button primary" data-source="photo" ${photoBusy?'disabled':''}>${icon('image',20)} ${zh?'上传照片':'Upload photo'}</button></div>`:`<div class="large-case artwork-canvas" data-active-frame="${activeFrame}">${personalizedPreview(state,state.model||phoneModels[0],own?'Your photo':d.name,comparing)}<div class="v35-safe-guide-overlay ${safeGuidePinned?'is-visible':''}" aria-hidden="true"><div class="v35-safe-camera-box"><span>${zh?'镜头避让区':'Camera cutout'}</span></div><span class="v35-safe-axis-v"></span><span class="v35-safe-axis-h"></span></div>${''/* activeTab==='draw'?'<canvas class="v35-inline-draw-canvas" width="720" height="1480"></canvas>':'' */}</div>`}
   ${floatingLayersPanel(zh,own,hasPhoto,d)}
  </div>
  <div class="choose-details ${mobileSheetOpen?'is-mobile-open':''}" data-editor-tool-panel="${activeTab}">
   <div class="v35-mobile-sheet-head">
    <button type="button" class="v35-mobile-sheet-grip-btn" data-action="close-mobile-sheet" aria-label="${zh?'收起面板':'Collapse panel'}"><span class="v35-mobile-sheet-grip" aria-hidden="true"></span></button>
    <strong>${toolTitles[activeTab]||''}</strong>
    <button type="button" class="v35-mobile-sheet-done" data-action="close-mobile-sheet">${zh?'完成':'Done'}</button>
   </div>
   <div class="v35-tool-tabs v35-right-tool-bar" role="tablist" aria-label="${zh?'自定义功能':'Custom design tools'}">
    ${[['templates','主题','Style'],['photo','照片','Photo'],['frames','相框','Frame'],['stickers','贴纸','Sticker'],['text','文字','Text']/* ,['draw','画笔','Draw'] */].map(([id,cn,en])=>`<button type="button" role="tab" data-editor-tool="${id}" aria-pressed="${activeTab===id}" aria-selected="${activeTab===id}" aria-controls="editor-tool-content"><span class="v35-tool-icon" aria-hidden="true">${toolTabIcon(id)}</span><span>${zh?cn:en}</span></button>`).join('')}
   </div>
   <div id="editor-tool-content" class="v35-tool-content">
    ${activeTab==='templates'?`<section class="v35-templates-panel"><div class="v35-panel-header"><h3>${zh?'精选主题':'Curated templates'}</h3><span>${esc(localized(d))}</span></div><fieldset class="design-choices visual-design-choices"><legend class="sr-only">Pick a design</legend>${designs.map(item=>`<button type="button" data-design="${item.id}" class="design-thumbnail ${!own&&d.id===item.id?'selected':''}" aria-label="${esc(localized(item))}" aria-pressed="${!own&&d.id===item.id}" style="--swatch:${designFor(item.id).background}"><span class="design-thumbnail-case">${casePreview(item.id,state.model||phoneModels[0])}</span><span class="design-thumbnail-name">${esc(localized(item))}</span><span class="design-thumbnail-check" aria-hidden="true">${!own&&d.id===item.id?'✓':''}</span></button>`).join('')}</fieldset></section>`:''}
    ${activeTab==='photo'?`<section class="v35-photo-panel"><div class="v35-panel-header"><h3>${zh?'相册照片':'Your photo'}</h3></div><button type="button" class="v35-ai-upload-drop ${hasPhoto?'has-photo':''}" data-source="photo" ${photoBusy?'disabled':''}>${hasPhoto?`<img src="${esc(state.photo)}" alt=""><div><strong>${zh?'已上传照片':'Photo uploaded'}</strong><span>${photoBusy?(zh?'读取照片中…':'Reading photo…'):(zh?'点击更换照片':'Click to replace photo')}</span></div>`:`<span class="v35-ai-upload-plus" aria-hidden="true">＋</span><div><strong>${zh?'点击或拖拽上传照片':'Upload or drop a photo'}</strong><span>${zh?'支持 JPG / PNG / WebP':'JPG, PNG, or WebP'}</span></div>`}</button>${photoControls()}</section>`:''}
    ${activeTab==='frames'?framePanel(zh):''}
    ${activeTab==='stickers'?`<div class="v35-artwork-tools">${creativeLibrary(true)}</div>`:''}
    ${activeTab==='text'?textPanel(zh):''}
    ${''/* activeTab==='draw'?drawPanelContent(zh):'' */}
   </div>
   <div class="editor-next v35-design-bottom"><div class="v35-design-checkout-group">${launchPriceCluster({caseMaterial:state.caseMaterial,lang:locale()})}<button type="button" class="v35-save-draft-btn ${draftSaved?'is-saved':''}" data-action="save-editor-draft" ${photoBusy||passBusy?'disabled':''} aria-label="${zh?'存草稿到我的设计':'Save draft'}"><span aria-hidden="true">${draftSaved?'♥':'♡'}</span><span>${draftSaved?(zh?'已存':'Saved'):(zh?'存草稿':'Save draft')}</span></button><form id="design-form"><button class="button primary full" type="submit" ${photoBusy||passBusy||own&&!hasPhoto?'disabled':''}>${passBusy?(zh?'正在检查设计…':'Checking your design…'):(zh?'立即下单':'Order now')} ${arrow()}</button></form></div></div>
  </div>
 </div>`}
 ${canvasEditor()}</section>`;
}
function privateWorkspaceNotice(){
 const zh=locale()==='zh-CN';
 return `<section class="v35-page v35-wrap v35-empty"><h1>${zh?'请先核实登录状态。':'Check your sign-in first.'}</h1><p role="alert">${zh?'当前私有视图已清空，设计仍保留在原身份的本机空间。重新载入后从服务端核实身份。':'The private view is cleared. Designs remain in their original local workspace. Reload to verify your session with the server.'}</p><button class="button primary" data-action="reload-private-workspace">${zh?'重新载入':'Reload'}</button><a class="text-button" href="#home">${zh?'返回首页':'Home'}</a></section>`;
}
async function loadLocalDesigns(){
 localDesignBusy=true;localDesignError='';
 try{
  // Frozen preview templates can survive their removal from the current catalog.
  const rows=await privateRead('saved-designs')||[];
  for(const row of rows)if(row.phoneTemplate?.id?.startsWith('supplier-'))registerSupplierTemplates([row.phoneTemplate]);
  localDesigns=await library.list();
  localPhotoDrafts=await photoDraftLibrary.list();
  if(typeof normalizeDesigns==='function'&&typeof myDesignsUI==='object'&&myDesignsUI){
   const validKeys=new Set(normalizeDesigns({rows:localDesigns,photoDrafts:localPhotoDrafts}).map(d=>d.selectKey));
   myDesignsUI.selectedKeys=new Set([...myDesignsUI.selectedKeys].filter(k=>validKeys.has(k)));
  }
 }catch(error){localDesigns=[];localPhotoDrafts=[];localDesignError=error.message;if(typeof myDesignsUI==='object'&&myDesignsUI)myDesignsUI.selectedKeys=new Set();}
 finally{localDesignBusy=false;}
}
function myDesignsViewOptions(){
 return {rows:localDesigns,photoDrafts:localPhotoDrafts,lang:locale(),preview:passPreview,draftPreview:p=>personalizedPreview(p,p.model||'',locale()==='zh-CN'?'你的设计':'Your design'),error:localDesignError,busy:localDesignBusy,guest:workspace.owner==='guest',filter:myDesignsUI.filter,query:myDesignsUI.query,visibleCount:myDesignsUI.visibleCount,selectMode:myDesignsUI.selectMode,selectedIds:myDesignsUI.selectedKeys,autoLimit:PHOTO_DRAFT_LIMIT,softSavedLimit:SAVED_DESIGN_SOFT_LIMIT};
}
function syncMyDesignsBody(){
 const bodyEl=document.querySelector('#v35-my-designs-body');
 if(!bodyEl)return false;
 bodyEl.innerHTML=myDesignsBodyMarkup(myDesignsViewOptions());
 const clearBtn=document.querySelector('[data-action="clear-design-search"]');
 if(clearBtn)clearBtn.hidden=!myDesignsUI.query;
 return true;
}
function syncMyDesignsSelectionDOM(){
 const bodyEl=document.querySelector('#v35-my-designs-body');
 if(!bodyEl)return false;
 const filtered=filterDesigns(normalizeDesigns({rows:localDesigns,photoDrafts:localPhotoDrafts}),{filter:myDesignsUI.filter,query:myDesignsUI.query,lang:locale()});
 const selectedCount=filtered.filter(item=>myDesignsUI.selectedKeys.has(item.selectKey)).length;
 const checkSvg='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
 bodyEl.querySelectorAll('.v35-private-select-hit').forEach(btn=>{
  const key=btn.dataset.selectKey,on=Boolean(key&&myDesignsUI.selectedKeys.has(key));
  btn.setAttribute('aria-pressed',on?'true':'false');
  btn.closest('.v35-private-card')?.classList.toggle('is-selected',on);
  const checkEl=btn.querySelector('.v35-private-check');
  if(checkEl)checkEl.innerHTML=on?checkSvg:'';
 });
 const zh=locale()==='zh-CN';
 const statusEl=bodyEl.querySelector('.v35-bulk-status');
 if(statusEl)statusEl.innerHTML=`<strong>${selectedCount}</strong> ${zh?'已选':'selected'}`;
 const clearSel=bodyEl.querySelector('[data-action="clear-selected-designs"]');
 if(clearSel)clearSel.disabled=selectedCount===0;
 const delSel=bodyEl.querySelector('[data-action="delete-selected-designs"]');
 if(delSel){delSel.disabled=selectedCount===0;delSel.textContent=zh?`删除所选 (${selectedCount})`:`Delete selected (${selectedCount})`;}
 return true;
}
async function restorePhotoDraft(snapshot,{navigate=true}={}){
 if(!isPhoto(snapshot?.photo))throw Error('This photo draft could not be loaded.');
 finishInlineText();await photoDraftLibrary.save(state);
 await privateWrite('draft-photo',snapshot.photo);workspace.check();
 Object.assign(state,structuredClone(snapshot),{source:'photo',pass:null,job:null,editOrderId:null,frame:typeof LIVE_FRAMES!=='undefined'&&LIVE_FRAMES.some(([id])=>id===snapshot.frame)?snapshot.frame:'none'});
 activeFrame=state.frame;
 if(stockCatalogStatus==='ready'&&!phoneModels.includes(state.model))state.model='';
 if(stockCatalogStatus==='ready'&&!stockSelection(state.model,state.caseMaterial))state.caseMaterial='';
 state.phoneTemplateId=stockSelection(state.model,state.caseMaterial)?.templateId;
 selectSupplierTemplate(state.model,state.phoneTemplateId);syncDraftColor();
 selectedArtwork=null;comparing=false;reviewPass=null;effectPanelOpen=false;cropPanelOpen=false;
 state.keepCollection=Boolean(snapshot.keepCollection);
 editorTool='photo';editorToolsOpen=true;
 save();if(navigate)go('choose');
}
async function restoreLocalDesign(pass,{navigate=true}={}){
 const p=readPass(pass.code,pass);
 if(p.source==='photo')await privateWrite('draft-photo',p.photo);
 workspace.check();finishInlineText();
 const restoredFrame=pass.frame||(typeof passFrames==='object'&&passFrames?passFrames[p.code]:'')||'none';
 Object.assign(state,{source:p.source,designId:p.designId,model:phoneModels.includes(p.model)||stockCatalogStatus!=='ready'?p.model:'',caseMaterial:p.caseMaterial||'',frame:typeof LIVE_FRAMES!=='undefined'&&LIVE_FRAMES.some(([id])=>id===restoredFrame)?restoredFrame:'none',phoneTemplateId:p.phoneTemplateId,phoneColor:p.phoneColor||null,photo:p.source==='photo'?p.photo:'',effect:p.effect,intensity:p.intensity,zoom:p.zoom,x:p.x,y:p.y,ai:p.ai||null,aiJobId:null,photoOrigin:'upload',photoArtwork:p.source==='photo'?structuredClone(p.addedArtwork||[]):[],photoPlacement:structuredClone(p.photoPlacement||null),keepCollection:Boolean(p.collectionLayout),artworkLayouts:{},pass:null,job:null,editOrderId:null});
 activeFrame=state.frame;
 if(p.source==='collection')state.artworkLayouts[p.designId]={zoom:p.zoom,x:p.x,y:p.y,artworkEdits:structuredClone(p.artworkEdits||{}),addedArtwork:structuredClone(p.addedArtwork||[])};
 if(p.collectionLayout)state.artworkLayouts[p.designId]={...structuredClone(p.collectionLayout),addedArtwork:[]};
 if(stockCatalogStatus==='ready'&&!stockSelection(state.model,state.caseMaterial))state.caseMaterial='';
 const currentTemplate=stockSelection(state.model,state.caseMaterial)?.templateId;
 const templateChanged=Boolean(currentTemplate&&currentTemplate!==state.phoneTemplateId);
 if(currentTemplate)state.phoneTemplateId=currentTemplate;
 syncDraftColor();aiJob=null;selectedArtwork=null;comparing=false;reviewPass=null;effectPanelOpen=false;
 editorTool=p.source==='photo'?'photo':'templates';editorToolsOpen=true;
 save();if(navigate)go('choose');
 if(templateChanged)notify(locale()==='zh-CN'?'机型模板已变化，请重新确认预览。':'The phone template changed. Please preview your design again.');
 if(!state.model)notify('This phone model is out of stock or unavailable. Please choose again.');
}
async function reviewSavedDesign(row,photoDraft=false){
 // A card's Print action starts review; checkout and device release remain explicit.
 if(photoDraft)await restorePhotoDraft(row.snapshot,{navigate:false});
 else await restoreLocalDesign(row.pass,{navigate:false});
 try{reviewPass=await prepareDesignReview({...state});reviewSaved=false;go('review');}
 catch(error){go('choose');throw error;}
}
async function prepareDesignReview(submitted){
 if(!phoneModels.includes(submitted.model))throw Error('Choose your phone model first.');
 if(submitted.source==='photo'&&!isPhoto(submitted.photo))throw Error('Choose a photo first.');
 await refreshStockChoices();
 if(!submitted.caseMaterial){submitted.caseMaterial=defaultCaseMaterial(stockSelection(submitted.model))||'standard';state.caseMaterial=submitted.caseMaterial;}
 const available=stockSelection(submitted.model,submitted.caseMaterial);
 if(!available)throw Error(stockScope?'This phone model is out of stock or unavailable. Please choose again.':'This phone model is unavailable. Please choose again.');
 if(submitted.phoneTemplateId&&submitted.phoneTemplateId!==available.templateId){state.phoneTemplateId=available.templateId;throw Error('The phone template changed. Please review your design again.');}
 assertCurrentColor(submitted,available);
 const pass=createPersonalPass({...layoutSelection(submitted),phoneTemplateId:available.templateId});
 if(pass.frame)persistPassFrame(pass.code,pass.frame);
 return pass;
}
function closeDesignReview(){reviewPass=null;reviewSaved=false;go('choose');}
function passPage() {
 const pass=state.pass,zh=locale()==='zh-CN',say=(en,cn)=>zh?cn:en;
 if(!pass)return `<section class="empty wrap"><h1>${say('Choose your photo first.','先选择你的照片。')}</h1><a class="button primary" href="#choose">${say('Create a design','开始设计')}</a></section>`;
 const order=orderForCode(orderBook,pass.code);
 if(isProviderOrder(order))return `<section class="empty wrap"><p>${say('Opening your order…','正在打开订单…')}</p><a class="button primary" href="#${esc(providerOrderRoute(order))}">${say('Open order','打开订单')}</a></section>`;
 const price=order?money(order.priceCents):PRINT_PRICE;
 return `<section class="flow wrap review-flow payment-flow v35-checkout"><div class="ai-heading"><h1>${say('Your design is saved.','设计已保存。')}</h1><p>${order?say('Demo order — no real payment was taken.','演示订单，未实际收款。'):say('Review your design before placing an order.','请确认设计后下单。')}</p></div><div class="ai-order-layout"><div class="checkout-preview"><div class="checkout-case">${passPreview(pass)}</div><h2>${passName(pass)}</h2><p>${esc(pass.model)}${pass.caseMaterial?' · '+esc(caseMaterialLabel(pass.caseMaterial,locale())):''}</p>${effectCaption(pass)}</div><div class="ai-order-card">${order?`<p class="eyebrow">${esc(orderStatus(order.status,order.refund))} · ${say('DEMO','演示')}</p><h2>${esc(order.currency||'USD')} ${price}</h2>`:''}${previewStationPanel(order,{station:scannedStation,scope:stockScope,lang:locale()})}<a class="button secondary full" href="#choose" data-action="new-order-from-pass">${say('Use this design for a new order','使用此设计重新下单')}</a>${order?.server?`<details class="payment-receipt"><summary>${say('Order details','订单详情')}</summary><p>${esc(order.id)}</p><a class="text-button" href="#orders">${say('View all my orders →','查看全部订单 →')}</a></details>`:''}</div></div></section>`;
}
function publicStationPage(legacy=false){
 return locationsPage({lang:locale(),station:scannedStation,hasScope:Boolean(stockScope),error:stationError,busy:passBusy,legacy});
}
function stationContext(){
 if(!scannedIds)return '';
 const zh=locale()==='zh-CN';
 if(scannedStation){
  const name=typeof scannedStation.name==='string'?scannedStation.name.trim():'';
  return `<details class="station-context station-context-compact"><summary aria-label="${zh?'当前打印设备，展开详情':'Selected print station, show details'}"><span class="station-context-dot" aria-hidden="true"></span><strong class="station-context-title">${esc(name||(zh?'打印设备':'Print station'))}</strong><span class="station-context-action">${zh?'详情':'Details'}</span><span class="station-context-chevron" aria-hidden="true">⌄</span></summary><div class="station-context-body">${stationIdentity(scannedStation,{lang:locale()})}<p class="device-scan-notice">${zh?'已选择此设备。已有订单可确认推单，新设计将在此设备打印。':'Station selected. Confirm an existing order here, or create a new design.'}</p></div></details>`;
 }
 return `<section class="station-context" aria-label="${zh?'当前打印设备':'Selected print station'}">${lastScannedStation?stationIdentity({...lastScannedStation,coordinates:null},{lang:locale()})+`<small>${zh?'上次读取的设备资料，当前待核实':'Previously loaded station details; verification pending'}</small>`:''}<p role="status">${esc(deviceInfoErrorMessage(stationError,locale()))}</p><button class="text-button" data-action="refresh-device-info" ${passBusy?'disabled':''}>${zh?'刷新设备信息':'Refresh station details'}</button></section>`;
}
async function savedOrderRoute(id){
 const order=await refreshOrder(id);
 state.pass=order.pass;
 state.job=order.stationId&&['printing','ready','collected'].includes(order.status)?{pass:order.pass,stationId:order.stationId,status:order.status,orderId:order.id}:null;
 if(isProviderOrder(order))paymentOrder=order;
 save();return isProviderOrder(order)?'payment?order='+order.id:'pass';
}
function ordersPage(){return orderListPage({rows:orderRows,loading:orderLoading,error:orderError,page:orderPage,hasMore:orderHasMore,filter:orderFilter,search:orderSearch,counts:orderCounts,lang:locale(),station:stationContext(),statusLabel:orderStatus,designName:o=>o.design_source==='collection'?localized(designs.find(d=>d.id===o.design_id)):null});}
function orderStatus(status,refund){if(refund)return ({requested:'Checking refund status.',pending:'Refund processing.',succeeded:'Payment refunded.',failed:'Refund could not be completed.'})[refund.status]||'Checking refund status.';return ({pending:'Awaiting payment',paid:'Paid',printing:'Printing',ready:'Ready to collect',completed:'Collected',collected:'Collected',cancelled:'Cancelled'})[status]||status;}
function isProviderOrder(order){return (/^(stripe|airwallex)_(test|live)$/.test(order?.mode||'')||order?.mode==='free_test');}
function providerName(provider){return provider==='free'?(locale()==='zh-CN'?'0 元免付联调':'No-charge test'):provider==='airwallex'?'Airwallex':'Stripe';}
function paymentLabel(mode){return ({free_test:locale()==='zh-CN'?'0 元免付联调':'NO-CHARGE TEST',stripe_test:'STRIPE TEST',stripe_live:'STRIPE',airwallex_test:'AIRWALLEX TEST',airwallex_live:'AIRWALLEX',demo:'DEMO PAYMENT'})[mode]||'ORDER';}
async function openPaymentCheckout(id){
 if(findLocalMockRaw(id)){
  const paid=await payLocalMockOrder(id);
  if(paid){paymentOrder=paid;state.pass=paid.pass;save();confirmOrderSuccess(paid,{returned:true});notify(locale()==='zh-CN'?'模拟支付成功，已生成取件码。':'Test payment completed. Pickup code generated.');render(true);}
  return;
 }
 if(devicePrinting.enabled){const order=await refreshOrder(id);paymentOrder=await prepareDeviceOrder(order,stockScope,{save:rememberOrder});}
 const data=await orderRequest(id+'/checkout/',{method:'POST',body:{}});
 if(data.provider==='airwallex')await openAirwallexCheckout(data);
 else location.assign(stripeCheckoutUrl(data.checkout_url));
}
function deviceFulfillmentPanel(order){
 if(!isPickup(order))return '';
 if(!order.mode.endsWith('_live')&&order.mode!=='free_test')return previewStationPanel(order,{station:scannedStation,scope:stockScope,lang:locale()});
 const zh=locale()==='zh-CN',say=(en,cn)=>zh?cn:en,f=order.fulfillment,v=fulfillmentView(order);
 if(['refund','closed'].includes(v.state))return '';
 if(!f&&!scopeIds(stockScope))return `<section class="device-fulfillment"><h3>${say('Print at a station','设备打印')}</h3>${stationScanPrompt(locale())}</section>`;
 if(!devicePrinting.enabled)return `<section class="device-fulfillment"><h3>${say('Print at a station','设备打印')}</h3>${f?stationIdentity({name:f.device_name,location:f.device_location,number:f.device_number,device_id:f.device_id,coordinates:f.device_coordinates},{lang:locale(),navigation:!pickupContext()}):scannedStation?stationIdentity(scannedStation,{lang:locale(),navigation:!pickupContext()}):''}<p role="status">${say('Sending orders to this station is not available yet. Your order is saved. Please contact staff.','设备推单暂未开放，订单已保存，请联系工作人员。')}</p>${order.status==='paid'?`<button class="button primary full" disabled>${say('I’m at this printer — send order','确认在打印机前并推单')}</button>`:''}</section>`;
 const simulationNotice=f?.simulated?`<p role="status">${say('Direct backend simulation — no physical printing or dispensing.','服务端直连模拟：不会实际打印或出货。')}</p><p>${say('Simulation progress: ','模拟进度：')}${esc(v.phase||v.state)}</p>`:'';
 const ids=scopeIds(stockScope),selection=stockSelection(order.pass.model,order.pass.caseMaterial);
 return `<section class="device-fulfillment" aria-label="${say('Station printing','设备打印')}"><h3>${say('Print at a station','设备打印')}</h3>${simulationNotice}${stationOrderNotice(order,{lang:locale()})}${f?`${stationIdentity({name:f.device_name,location:f.device_location,number:f.device_number,device_id:f.device_id,coordinates:f.device_coordinates},{lang:locale(),navigation:!pickupContext()})}${v.releasePending?`<button class="button primary full" disabled>${say('Print now','立即打印')}</button><small role="status">${f.zero_release_unconfirmed?say('Your order was sent. Zero-amount printing is awaiting supplier confirmation.','订单已推送，0 元开印仍待供应商确认支持。'):say('Immediate printing is unavailable at this station. Your order is saved; please contact staff.','此设备暂不能确认开印，订单已保存，请联系工作人员。')}</small>`:''}${v.canPrint?`<button class="button primary full" data-action="confirm-device-print" ${passBusy?'disabled':''}>${say('Print now','立即打印')}</button><small>${say('Confirm that you are at this station before printing.','请确认你已在这台设备前。')}</small>`:''}${(v.state==='draft'||v.canRetry)?`<button class="button primary full" data-action="send-device-order" ${passBusy?'disabled':''}>${order.status==='paid'?say('I’m at this printer — send order','确认在打印机前并推单'):say('Prepare print files','准备打印文件')}</button>`:''}`:
 ids?`${scannedStation?stationIdentity(scannedStation,{lang:locale(),navigation:!pickupContext()}):`<p>${esc(deviceInfoErrorMessage(stationError,locale()))}</p><small>${say('Device ID','设备编号')}：${esc(ids.device_id)}</small><button class="text-button" data-action="refresh-device-info" ${passBusy?'disabled':''}>${say('Refresh station details','刷新设备信息')}</button>`}${selection&&scannedStation?`<div class="checkout-case">${passPreview({...order.pass,phoneTemplateId:selection.templateId})}</div><p>${say('Check this station’s template before sending.','请确认此设备的机型预览，再发送订单。')}</p><button class="button primary full" data-action="send-device-order" ${passBusy?'disabled':''}>${order.status==='paid'?say('I’m at this printer — send order','确认在打印机前并推单'):say('Use this printer','使用此打印设备')}</button>`:`<p>${scannedStation?say('This station has no stock for this phone model and case style. Scan another station.','此设备暂无该机型和款式的库存，请扫描其他设备。'):''}</p>`}`:
 stationScanPrompt(locale())}</section>`;
}
function providerOrderPage(order){
 const provider=providerName(order.mode.split('_')[0]);
 const returned=new URLSearchParams(location.hash.split('?')[1]||'').get('result')==='success';
 const view=paymentState(order,{returned,exhausted:paymentPollCount>=12});
 const lang=locale(),zh=lang==='zh-CN',say=(en,cn)=>zh?cn:en;
 const headline=view.fulfilled?say('Order details','订单详情'):view.canPay&&(isPickup(order)||order.fulfillmentType==='courier'&&order.shippingQuote?.version===1)?say('Review & pay','确认并付款'):order.progress&&!order.refund&&!view.pending?progressPaymentText(order.progress,lang):view.title;
 const isCourier=order.fulfillmentType==='courier';
 const rawStatusEn=orderStatus(order.status,order.refund);
 const zhStatusMap={'Awaiting payment':'待付款','Paid':'已付款','Printing':isCourier?'制作中':'正在打印','Ready to collect':isCourier?'已发货':'待取件','Collected':isCourier?'已送达':'已完成','Cancelled':'已取消','Checking refund status.':'核实退款中','Refund processing.':'退款处理中','Payment refunded.':'已退款','Refund could not be completed.':'退款未完成'};
 const statusBadgeText=zh?(zhStatusMap[rawStatusEn]||rawStatusEn):rawStatusEn;
 const statusTone=order.refund?.status==='succeeded'||order.status==='cancelled'?'muted':order.refund&&order.refund.status!=='failed'?'warning':['ready','completed','collected'].includes(order.status)?'success':order.status==='pending'?'warning':'brand';
 const courierDetailTitle=['completed','collected'].includes(order.status)
  ?say('Delivered','已送达')
  :order.status==='ready'?say('Shipped','快递已发出')
  :order.status==='cancelled'?say('Order cancelled','订单已取消')
  :order.refund?.status==='succeeded'?say('Refunded','已退款')
  :say('Crafting & preparing shipment','工厂制作配送中');
 const detailStatus=isCourier&&view.fulfilled
  ?courierDetailTitle
  :order.progress?.code
   ?progressText(order.progress,lang).label
   :statusBadgeText;
 const statusCaption=say('Order status','订单状态');
 const headingMessage=order.fulfillmentType==='courier'?view.message:order.progress&&!order.refund&&!view.pending?say('Your order is saved. See printing and dispensing status below.','订单已保存，打印与出货状态见下方。'):view.message;
 const canStartNew=['ready','completed','collected','cancelled'].includes(order.status)||order.refund?.status==='succeeded';
 const createdMs=Date.parse(order.createdAt||order.created_at||'');
 const createdText=Number.isFinite(createdMs)?new Date(createdMs).toLocaleString(lang,{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}):'';

 // Build clean visual stepper for fulfilled orders (pickup vs courier) without clashing with legacy progressPanel classes
 const buildOrderStepper=()=>{
  if(!view.fulfilled)return '';
  const isClosed=order.status==='cancelled'||Boolean(order.refund&&order.refund.status!=='failed');
  const pText=!isCourier&&order.progress?.code?progressText(order.progress,lang):null;
  const subCopy=pText?.description||(isCourier
   ?(['completed','collected'].includes(order.status)
    ?say('Your custom case has been delivered. Enjoy your new case!','你的定制手机壳已送达签收，祝你使用愉快。')
    :order.status==='ready'?say('Your package is on the way. Tracking updates will appear here.','包裹已发出，正在快递派送途中。')
    :say('Your custom case is being crafted at our studio and will ship soon (est. 3–5 business days).','你的定制手机壳正在工厂加紧制作并安排寄出，预计 3–5 个工作日送达。'))
   :order.status==='cancelled'?say('This order has been cancelled.','该订单已取消。')
   :order.refund?.status==='succeeded'?say('Payment has been refunded to your original method.','款项已原路退回至原支付方式。')
   :say('Follow the steps below to complete your order.','按下方指引即可顺利完成制作与取件。'));
  let stepsHtml='';
  if(!isClosed){
   if(isCourier){
    const cSteps=[
     [say('Paid','已付款')],
     [say('Crafting','工厂制作')],
     [say('Shipped','快递发出')],
     [say('Delivered','已送达')]
    ];
    const cIdx=['completed','collected'].includes(order.status)?3:order.status==='ready'?2:1;
    stepsHtml=`<ol class="v35-od-stepper" aria-label="${say('Delivery steps','配送进度步骤')}">${cSteps.map(([lbl],i)=>`<li class="${i<cIdx?'is-done':i===cIdx?'is-current':'is-todo'}"><span class="v35-od-step-dot" aria-hidden="true">${i<cIdx?'✓':i+1}</span><span class="v35-od-step-label">${esc(lbl)}</span></li>`).join('')}</ol>`;
   }else{
    const pSteps=[
     [say('Paid','已付款')],
     [say('Connect','连接设备')],
     [say('Confirm','确认打印')],
     [say('Print','打印出货')],
     [say('Collect','取件完成')]
    ];
    const code=order.progress?.code||'';
    let pIdx=1;
    if(['dispensed'].includes(code)||['completed','collected'].includes(order.status))pIdx=4;
    else if(['printing','printed','delivering'].includes(code)||order.status==='printing')pIdx=3;
    else if(['ready'].includes(order.status))pIdx=4;
    else if(['awaiting_confirmation','waiting_device'].includes(code))pIdx=2;
    else if(['unbound','awaiting_dispatch','submitting'].includes(code))pIdx=1;
    stepsHtml=`<ol class="v35-od-stepper" aria-label="${say('Printing steps','打印进度步骤')}">${pSteps.map(([lbl],i)=>`<li class="${i<pIdx?'is-done':i===pIdx?'is-current':'is-todo'}"><span class="v35-od-step-dot" aria-hidden="true">${i<pIdx?'✓':i+1}</span><span class="v35-od-step-label">${esc(lbl)}</span></li>`).join('')}</ol>`;
   }
  }
  const liveBadge=isClosed
   ?`<span class="v35-od-pill is-${statusTone}">${esc(statusBadgeText)}</span>`
   :`<span class="v35-od-live"><i aria-hidden="true"></i>${isCourier?say('In progress','制作配送中'):say('Auto refresh','自动同步')}</span>`;
  return `<section class="v35-od-card v35-od-hero-card tone-${esc(pText?.tone||statusTone)}"><div class="v35-od-hero-top"><div><p class="v35-od-eyebrow">${isCourier?say('DELIVERY TRACKING','配送进度'):say('STATION PRINTING','打印进度')}</p><h2>${esc(detailStatus)}</h2></div>${liveBadge}</div>${subCopy?`<p class="v35-od-hero-desc">${esc(subCopy)}</p>`:''}${stepsHtml}</section>`;
 };

 const endingHtml=stationOrderEnding(order.progress,lang);
 const mockPickupHtml=!endingHtml&&!isCourier&&order.localMock&&order.pickupCode&&view.fulfilled
  ?`<p class="station-order-ending">${say('Pickup code','取件码')} <strong>${esc(order.pickupCode)}</strong></p>`
  :'';
 const copyCodeVal=order.progress?.station_order_ending||(!isCourier&&order.localMock?order.pickupCode:'')||'';
 const pickupCodeCard=(endingHtml||mockPickupHtml)
  ?`<div class="v35-od-code-ticket"><div class="v35-od-code-main">${endingHtml||mockPickupHtml}</div>${copyCodeVal?`<button type="button" class="button secondary v35-od-copy-btn" data-action="copy-text" data-copy-value="${esc(copyCodeVal)}">${say('Copy','复制')}</button>`:''}</div>`
  :'';

 const q=order.shippingQuote?.version===1?order.shippingQuote:null;
 const fmtQuote=(cur,amt)=>`${esc(cur)} ${String(amt).startsWith('$')?esc(amt):`$${esc(amt)}`}`;
 const casePriceText=q?fmtQuote(q.currency,q.print_amount):`${esc(order.currency)} ${money(order.priceCents)}`;
 const shipPriceText=q?(Number(q.shipping_amount)===0?say('Free shipping','免运费'):fmtQuote(q.currency,q.shipping_amount)):isCourier?say('Free shipping','免运费'):say('Free','免费');
 const totalPriceText=`${esc(order.currency)} ${money(order.priceCents)}`;

 const headerActions=`<div class="v35-od-header-actions"><button class="button secondary v35-od-head-btn payment-refresh" type="button" data-action="refresh-payment" ${passBusy?'disabled':''}>↻ ${say('Refresh','刷新状态')}</button><button class="button secondary v35-od-head-btn v35-order-support-trigger" type="button" data-shell-info="order-support" aria-haspopup="dialog" data-support-order="${esc(order.id)}" data-support-device="${esc(order.fulfillment?.device_id??'')}" data-support-fulfillment="${['courier','air'].includes(order.fulfillmentType)?'delivery':'pickup'}">${say('Order support','联系售后')} <span aria-hidden="true">↗</span></button></div>`;

 const metaStrip=`<div class="v35-od-meta-strip"><span class="v35-od-order-no"><span>${say('Order #','订单号')}</span><strong translate="no">${esc(order.id)}</strong><button type="button" class="v35-od-inline-copy" data-action="copy-text" data-copy-value="${esc(order.id)}">${say('Copy','复制')}</button></span>${createdText?`<span class="v35-od-meta-sep" aria-hidden="true">·</span><span>${esc(createdText)}</span>`:''}<span class="v35-od-meta-sep" aria-hidden="true">·</span><span>${esc(deliveryLabel(order.fulfillmentType,lang))}</span></div>`;

 const summaryCard=`<section class="v35-od-card v35-od-summary-card"><div class="v35-od-summary-head"><h3>${say('Order summary','费用与支付明细')}</h3></div><div class="v35-od-price-rows"><div><span>${say('Custom case','定制手机壳')}</span><strong>${casePriceText}</strong></div><div><span>${isCourier?say('Shipping','快递运费'):say('Station pickup','到店自取')}</span><strong>${shipPriceText}</strong></div><div class="v35-od-price-total"><span>${say('Total','实付总额')}</span><strong>${totalPriceText}</strong></div></div><dl class="v35-od-meta-dl"><div><dt>${say('Order number','订单号')}</dt><dd translate="no">${esc(order.id)}</dd></div><div><dt>${say('Delivery method','配送方式')}</dt><dd>${esc(deliveryLabel(order.fulfillmentType,lang))}</dd></div><div><dt>${say('Payment method','支付方式')}</dt><dd>${esc(provider)}</dd></div><div><dt>${statusCaption}</dt><dd>${esc(view.fulfilled?detailStatus:statusBadgeText)}</dd></div></dl><div class="v35-od-summary-foot"><a class="text-button" href="#orders">${say('View all my orders →','查看全部订单 →')}</a></div></section>`;

 const envNotice=!view.canPay?'':order.mode==='free_test'?`<p class="payment-environment">${say('No-charge test order. No payment was collected.','0 元免付联调，不产生实际收款。')}</p>`:order.mode.endsWith('_test')?`<p class="payment-environment">${say(`${provider} test mode · No real charge.`,`${provider} 测试模式 · 不会实际扣款。`)}</p>`:view.pending?`<p class="payment-environment">${say('Live payment · Your payment method will be charged.','正式支付 · 确认后将通过所选方式扣款。')}</p>`:'';

 const payDock=view.canPay&&(isPickup(order)||order.fulfillmentType==='courier'&&order.shippingQuote?.version===1)?checkoutDock({price:`${order.currency} ${money(order.priceCents)}`,label:passBusy?t('Opening secure checkout…'):say('Pay now','继续付款'),disabled:passBusy,orderId:order.id}):'';

 const simActionBtn=order.status==='pending'
  ?`<button type="button" class="v35-sim-btn is-primary" data-action="pay-provider" data-id="${esc(order.id)}" ${passBusy?'disabled':''}>${say('Simulate payment ✓','模拟付款成功 ✓')}</button>`
  :['paid','printing'].includes(order.status)
   ?`<button type="button" class="v35-sim-btn is-primary" data-action="mock-advance-order" data-id="${esc(order.id)}" ${passBusy?'disabled':''}>${order.status==='paid'?(isCourier?say('Start crafting →','模拟开始制作 →'):say('Start printing →','模拟开始打印 →')):(isCourier?say('Mark delivered ✓','模拟送达完成 ✓'):say('Mark printed ✓','模拟打印完成 ✓'))}</button>`
   :'';
 const simResetBtn=['printing','ready','completed','collected'].includes(order.status)
  ?`<button type="button" class="v35-sim-btn" data-action="mock-reset-order" data-id="${esc(order.id)}" ${passBusy?'disabled':''}>↺ ${say('Reset','重置')}</button>`
  :'';
 const devSimDock=order.localMock&&(simActionBtn||simResetBtn)
  ?`<aside class="v35-dev-sim-dock" aria-label="${say('Local demo controls','本地模拟操作')}"><span class="v35-sim-badge">${say('Demo','模拟')}</span>${simActionBtn}${simResetBtn}</aside>`
  :'';

 const showFulfilledPickup=view.fulfilled&&isPickup(order);
 const stationPanelHtml=showFulfilledPickup?pickupStationPanel():'';
 const fulfillHtml=order.localMock?'':deviceFulfillmentPanel(order);
 const hasStationDetails=Boolean(!order.localMock&&(order.fulfillment||(typeof scopeIds==='function'&&scopeIds(stockScope)&&scannedStation)));
 const stationSwitchBlock=!showFulfilledPickup?'':stationPanelHtml&&hasStationDetails
  ?`<details class="v35-od-station-switch"><summary>${say('Switch or view nearby stations','查看 / 切换附近打印网点')}<span class="v35-od-switch-chev" aria-hidden="true">⌄</span></summary><div id="pickup-station-panel">${stationPanelHtml}</div></details>`
  :`<div id="pickup-station-panel">${stationPanelHtml}</div>`;

 const fulfillContent=[
  view.fulfilled?'':`<h2 class="v35-od-pending-price">${totalPriceText}</h2>`,
  pickupCodeCard,
  envNotice,
  orderActionError||paymentError?`<p class="error" role="alert">${esc(orderActionError||paymentError)}</p>`:'',
  passBusy?`<p role="status" aria-live="polite">${say('Processing your request… Please wait.','正在处理，请稍候…')}</p>`:'',
  payDock,
  fulfillHtml,
  stationSwitchBlock,
  deliveryStatusPanel(order,{lang,busy:passBusy})
 ].filter(Boolean).join('');

 return `<section class="flow wrap review-flow payment-flow v35-checkout ${view.fulfilled?'payment-fulfilled v35-order-detail':''} ${view.canPay&&(isPickup(order)||order.fulfillmentType==='courier'&&order.shippingQuote?.version===1)?'v35-checkout-design':''}" data-active-order="${esc(order.id)}"><header class="ai-heading v35-od-header">${view.pending||view.fulfilled?`<a class="back-link" href="#orders">← ${say('My orders','我的订单')}</a>`:''}<div class="v35-od-header-row"><div class="checkout-title-row" data-tone="${statusTone}"><h1>${esc(headline)}</h1>${view.canPay||view.fulfilled?`<span class="checkout-status">${esc(statusBadgeText)}</span>`:''}</div>${headerActions}</div>${metaStrip}<p class="v35-od-status-line" role="status">${view.fulfilled?`${statusCaption} · <strong>${esc(detailStatus)}</strong>`:esc(headingMessage)}</p></header>${view.fulfilled?'':progressPanel(order.progress,{lang})}${!view.pending&&!view.fulfilled&&isPickup(order)?`<div id="pickup-station-panel">${pickupStationPanel()}</div>`:''}
 <div class="ai-order-layout v35-od-grid">
  <div class="v35-od-main">
   ${buildOrderStepper()}
   ${view.pending&&isPickup(order)?`<div id="pickup-station-panel">${pickupStationPanel()}</div>`:''}
   <div class="ai-order-card v35-od-card v35-od-fulfill-card" aria-busy="${passBusy}">${fulfillContent}</div>
  </div>
  <aside class="v35-od-side">
   ${checkoutDesignCard(order.pass)}
   ${summaryCard}
   ${canStartNew?`<a class="button secondary full payment-next-design" href="#choose">${say('Create a new design →','开始新设计 →')}</a>`:''}
  </aside>
 </div>${devSimDock}</section>`;
}
function paymentPage(){
 const zh=locale()==='zh-CN',say=(en,cn)=>zh?cn:en;
 if(paymentOrder)return providerOrderPage(paymentOrder);
 const isError=Boolean(paymentError);
 const iconSvg=isError
  ?'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'
  :'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>';
 /* 订单加载过渡骨架屏暂时注释
 const loadingExtra=isError?'':`<div class="v35-od-progress-bar" aria-hidden="true"></div><div class="v35-od-loading-skel" aria-hidden="true"><span class="v35-skel-line is-lg"></span><span class="v35-skel-line is-md"></span><span class="v35-skel-line is-sm"></span></div>`;
 */
 const loadingExtra='';
 return `<section class="empty wrap v35-checkout v35-od-empty-wrap" aria-busy="${!isError}"><div class="v35-od-empty-card"><div class="v35-od-empty-icon ${isError?'is-error':'is-loading'}" aria-hidden="true">${iconSvg}</div><h1>${say('Order details','订单详情')}</h1><p class="${isError?'error':'v35-od-loading-sub'}" role="${isError?'alert':'status'}">${esc(paymentError||say('Loading your order…','正在加载订单信息…'))}</p>${loadingExtra}<div class="v35-od-empty-actions"><button type="button" class="button secondary" data-action="refresh-payment">${say('Refresh status','刷新订单状态')}</button><a class="button primary" href="#orders">${say('View all my orders →','查看全部订单 →')}</a></div></div></section>`;
}
function confirmOrderSuccess(order,{returned=false}={}){
 if(!workspace.active||!order)return;
 const [route,query='']=location.hash.slice(1).split('?');
 if(!(route==='payment'&&new URLSearchParams(query).get('order')===order.id)&&!(route==='pass'&&state.pass?.code===order.pass?.code))return;
 if(orderSuccessDialog?.id===order.id&&!orderSuccessContent(order))orderSuccessDialog.close();
 if(orderSuccessTracker.observe(order,{returned})&&!orderSuccessDialog)orderSuccessDialog=openOrderSuccess(order,{lang:locale(),onOrders:()=>go('orders'),onClose:()=>{orderSuccessDialog=null;}});
}
function schedulePaymentPoll(){
 stopPaymentPolling();
 if(!paymentOrder||paymentOrder.localMock)return;
 const hash=location.hash,id=paymentOrder.id;
 const supportOpen=()=>Boolean(document.querySelector('dialog.v35-order-support-dialog[open]'));
 stopPaymentPolling=startVisiblePolling({interval:5000,
  enabled:()=>location.hash===hash&&!stationPicker&&!supportOpen()&&!passBusy&&!photoBusy&&!aiBusy&&(paymentOrder?.status==='pending'||!['dispensed','cancelled','closed','refunded','test','delivery','unspecified'].includes(paymentOrder?.progress?.code)||['requested','pending'].includes(paymentOrder?.refund?.status)),
  refresh:async alive=>{const before=paymentOrder;try{
   const data=await orderRequest(id+'/progress/');
   if(!alive()||location.hash!==hash||stationPicker||supportOpen()||passBusy||paymentOrder!==before||paymentOrder?.id!==id)return;
   paymentOrder=mergeOrderProgress(paymentOrder,data);syncStationFinder();paymentPollCount++;paymentError='';render(true);confirmOrderSuccess(paymentOrder);
  }catch{if(alive()&&location.hash===hash&&!stationPicker&&!supportOpen()){paymentError=locale()==='zh-CN'?'进度暂时无法刷新，已保留上次结果。':'Progress could not be refreshed. Showing the last known result.';render(true);}}}
 });
}
startVisiblePolling({interval:15000,enabled:()=>location.hash.split('?')[0]==='#orders'&&!passBusy&&!photoBusy&&!aiBusy,
 refresh:async alive=>{const hash=location.hash,page=orderPage,nav=navigationId;try{
  const data=await loadOrderHistory({request:orderHistoryRequest,page,filter:orderFilter,search:orderSearch,alive:()=>alive()&&location.hash===hash&&navigationId===nav});
  if(!alive()||location.hash!==hash||orderPage!==page||navigationId!==nav)return;
  orderRows=data.results;orderHasMore=data.has_more;orderCounts=data.counts||null;orderError='';render(true);
 }catch{if(alive()&&location.hash===hash&&navigationId===nav){orderError=locale()==='zh-CN'?'订单进度暂时无法刷新，已保留上次结果。':'Order progress could not be refreshed. Showing the last known results.';render(true);}}}
});
function quoteBreakdown(pass,price,editing){
 const zh=locale()==='zh-CN',say=(en,cn)=>zh?cn:en;
 const courier=checkoutDraft?.fulfillmentType==='courier',quote=courier?paymentConfig?.quote:null;
 if(courier&&!quote&&!editing)return '';
 const printPrice=quote?'$'+quote.print_amount:price;
 const parsedCents=!quote&&typeof printPrice==='string'&&/^\$\d+(?:\.\d{1,2})?$/.test(printPrice)?Math.round(Number(printPrice.slice(1))*100):PRINT_PRICE_CENTS;
 const printCents=quote?Math.round(Number(quote.print_amount)*100):parsedCents;
 const mat=pass.caseMaterial==='magnetic'?'magnetic':'standard';
 const matLabel=pass.caseMaterial?caseMaterialLabel(mat,locale()):'';
 const pricing=!editing?caseMaterialPricing({price:printPrice,cents:printCents,available:PRINT_AVAILABLE,caseMaterial:mat}):null;
 const caseTitle=`${say('Custom phone case','定制手机壳')}${matLabel?(zh?`（${esc(matLabel)}）`:` (${esc(matLabel)})`):''}`;
 const caseValue=pricing?.showDeal?`<span class="v35-quote-price"><s class="v35-quote-orig">${esc(pricing.origPrice)}</s><strong>${esc(pricing.effectivePrice)}</strong></span>`:esc(printPrice);
 const promoRow=pricing?.showDeal?`<div><dt>${say('Launch promo','首发促销优惠')}</dt><dd class="v35-quote-savings">${mat==='magnetic'?say(`MagSafe same promo · −${pricing.savingsPrice}`,`磁吸限时同价 · −${pricing.savingsPrice}`):say(`Launch deal · −${pricing.savingsPrice}`,`立减 ${pricing.savingsPrice}`)}</dd></div>`:'';
 const shipFeeCents=quote?Math.round(Number(quote.shipping_amount)*100):0;
 const shipRow=quote
  ?`<div><dt>${say('Courier shipping','快递运费')}</dt><dd class="${shipFeeCents===0?'v35-quote-free':''}">${shipFeeCents===0?say('Free (Promo)','免运费（包邮）'):`$${esc(quote.shipping_amount)}`}</dd></div>`
  :(!courier?`<div><dt>${say('Shipping · Kiosk pickup','运费（网点自取）')}</dt><dd class="v35-quote-free">${say('Free','免运费')}</dd></div>`:'');
 return `<section class="print-quote" aria-label="${say('Price details','费用明细')}"><h2>${say('Price details','费用明细')}</h2><dl>
  <div><dt>${caseTitle}</dt><dd>${caseValue}</dd></div>
  ${promoRow}
  ${shipRow}
  ${pass.source==='photo'&&pass.ai?`<div><dt>${say('AI generation','AI 创作图')}</dt><dd>${say('Included','已包含')}</dd></div>`:''}
  ${editing&&!quote?`<div><dt>${say('Already paid · Demo','已付金额 · 演示')}</dt><dd>${esc(price)}</dd></div><div><dt>${say('Design update','设计修改费')}</dt><dd>$0.00</dd></div>`:''}
 </dl></section>`;
}
function checkoutDesignCard(pass,{compact=false}={}){
 const zh=locale()==='zh-CN',details=[caseMaterialLabel(pass.caseMaterial,locale()),phoneColorName(pass.phoneColor,locale())].filter(Boolean).join(' · ');
 const metadata=compact?`<p>${[esc(pass.model),esc(details),zh?'1 个手机壳':'1 case'].filter(Boolean).join(' · ')}</p>`:`<p>${esc(pass.model)} · ${zh?'1 个手机壳':'1 case'}</p>${details?`<small>${esc(details)}</small>`:''}`;
 const previewLink=compact?`<a class="checkout-preview-link" href="#review?from=checkout">${zh?'查看设计预览':'View design preview'}</a>`:'';
 return `<article class="checkout-preview${compact?' is-compact':''}"><div class="checkout-case"${compact?' aria-hidden="true"':''}>${passPreview(pass)}</div><div class="checkout-design-copy"><h2>${esc(pass.source==='photo'?(zh?'我的专属设计':'My custom design'):passName(pass))}</h2>${metadata}${previewLink}</div></article>`;
}
function checkoutDock({price,label,disabled=false,submit=false,orderId='',hidePrice=false,backHref='',backLabel='',backAction='',hideBack=false,amountLabel=''}){
 const zh=locale()==='zh-CN';
 const href=backHref||(orderId?'#orders':'#choose');
 const bLabel=backLabel||(zh?(orderId?'我的订单':'返回设计'):(orderId?'My orders':'Back to design'));
 const backBtn=hideBack?'':`<a class="button checkout-back" href="${esc(href)}" ${backAction?`data-action="${esc(backAction)}"`:''}>← ${esc(bLabel)}</a>`;
 const due=amountLabel?`<div class="checkout-due"><span class="checkout-due-label">${esc(amountLabel)}</span><strong>${esc(price)}</strong></div>`:`<strong class="checkout-due" aria-label="${zh?'应付金额':'Total due'}">${esc(price)}</strong>`;
 return `<div class="checkout-pay-dock">${backBtn}${hidePrice?'':due}<button type="${submit?'submit':'button'}" class="button primary" ${orderId?`data-action="pay-provider" data-id="${esc(orderId)}"`:''} ${disabled?'disabled':''}>${esc(label)} ${arrow()}</button></div>`;
}
function checkoutPage(){
 if(!checkoutDraft)return '<section class="empty wrap"><h1>Choose your design first.</h1><a class="button primary" href="#choose">Back to your design</a></section>';
 const {pass,editId}=checkoutDraft,order=editId?orderBook.orders[editId]:null,locked=editId&&order?.status!=='paid';
 const delivery=order?.fulfillmentType||checkoutDraft.fulfillmentType||'pickup',pickup=delivery==='pickup',courier=delivery==='courier',supported=pickup||courier;
 const kioskMode=typeof kiosk!=='undefined'&&kiosk.active;
 const price=order?money(order.priceCents):courier?(paymentConfig?.quote?'$'+paymentConfig.quote.total_amount:'—'):PRINT_PRICE;
 const provider=providerName(paymentConfig?.provider),paidCheckout=['stripe','airwallex'].includes(paymentConfig?.provider)&&!editId;
 const zh=locale()==='zh-CN',say=(en,cn)=>zh?cn:en;
 const canConfirm=supported&&!paymentLoading&&(editId||paymentConfig?.available&&!paymentError)&&(PRINT_AVAILABLE||editId)&&!locked;
 const displayPrice=supported&&(paymentConfig?.available||editId)?(editId?'$0.00':price):'—';
 const quoteHtml=supported&&(paymentConfig||editId)?quoteBreakdown(pass,price,Boolean(editId)):'';
 const hasQuote=Boolean(quoteHtml);
 const amountLabel=editId?say('Additional charge','需补付'):paidCheckout||paymentConfig?.zero_price_test?say('Total due','应付金额'):say('Demo total','模拟应付');
 const actionLabel=editId?say('Save changes','保存修改'):paidCheckout?(pickup?say('Pay & Print at Kiosk','支付并到机台打印'):say('Pay & Ship to Home','支付并安排快递')):paymentConfig?.zero_price_test?say('Confirm free order','确认免付订单'):say('Confirm test order','确认测试订单');
 const addrList=typeof savedAddresses!=='undefined'&&Array.isArray(savedAddresses)?savedAddresses:[];
 const activeAddr=addrList.length?(addrList.find(a=>typeof selectedAddressId!=='undefined'&&a.id===selectedAddressId)||addrList.find(a=>a.isDefault)||addrList[0]):null;
 const activeValid=typeof isValidCourierAddress==='function'?isValidCourierAddress(activeAddr):true;
 const useSavedCard=Boolean(courier&&!editId&&activeAddr&&checkoutDraft.deliveryAddressSaved&&activeValid);
 const savedCardHtml=useSavedCard?`<div class="v35-address-card" data-address-card><div class="v35-addr-card-head"><span class="v35-addr-eyebrow">${say('DELIVERY ADDRESS','收货地址')}</span>${activeAddr.isDefault?`<span class="v35-addr-badge">${say('Default','默认')}</span>`:''}</div><div class="v35-addr-card-who"><strong>${esc(activeAddr.recipient)}</strong><span>${esc(activeAddr.phone)}</span></div><p class="v35-addr-card-line">${esc([activeAddr.street,activeAddr.region,activeAddr.postal].filter(Boolean).join(', '))}</p><div class="v35-addr-card-actions"><button type="button" class="button secondary v35-addr-btn" data-action="open-address-picker">${addrList.length>1?say(`Change (${addrList.length})`,`切换地址（${addrList.length}）`):say('Change / Manage','切换 / 管理地址')} ↗</button><button type="button" class="text-button" data-action="edit-address" data-addr-id="${esc(activeAddr.id)}">${say('Edit','编辑')}</button><button type="button" class="text-button" data-action="add-address">＋ ${say('Add new','新增地址')}</button></div></div>`:'';
 const quickPickHtml=!useSavedCard&&addrList.length?`<div class="v35-addr-quick-bar"><button type="button" class="text-button v35-addr-quick-btn" data-action="open-address-picker">${say(`Choose from saved addresses (${addrList.length})`,`从已保存地址选择（${addrList.length}）`)} ↗</button></div>`:'';
 const courierPanelHtml=courier&&!editId?(useSavedCard?savedCardHtml:`${quickPickHtml}${courierAddressForm(checkoutDraft,locale())}`):'';
 const ownerKey=typeof workspace!=='undefined'&&workspace?.owner?workspace.owner:'guest';
 const courierCached=typeof checkoutPaymentCache!=='undefined'&&typeof checkoutPaymentCache?.get==='function'?checkoutPaymentCache.get(`${ownerKey}:courier`):null;
 const shipAmt=(courier?paymentConfig?.quote?.shipping_amount:null)||courierCached?.quote?.shipping_amount||'';
 const shipNum=shipAmt!==''?Number(shipAmt):0;
 const shippingHint=shipAmt!==''
  ?(shipNum===0?(zh?'免运费 · 快递包邮':'Free shipping'):(zh?`+$${shipAmt} 固定运费`:`+$${shipAmt} fixed shipping`))
  :(zh?'每单固定运费':'Fixed shipping per order');
 const promoOpen=typeof promoExpanded!=='undefined'&&promoExpanded;
 const promoBoxHtml=!editId&&hasQuote?`<div class="v35-promo-fold"><button type="button" class="text-button v35-promo-toggle" data-action="toggle-promo-box" aria-expanded="${promoOpen}">${promoOpen?`− ${say('Hide promo code','收起优惠码')}`:`＋ ${say('Use promo code','使用优惠码')}`}</button><div class="v35-promo-box" ${promoOpen?'':'hidden'}><label for="checkout-promo-code" class="sr-only">${say('Promo code','优惠码')}</label><div class="v35-promo-row"><input id="checkout-promo-code" class="v35-promo-input" type="text" maxlength="32" autocomplete="off" placeholder="${say('Code (e.g. POPOMO5)','输入优惠码（如 POPOMO5）')}"><button type="button" class="button v35-promo-btn" data-action="apply-promo-code">${say('Apply','使用')}</button></div><p class="v35-promo-note" data-promo-status role="status" aria-live="polite"></p></div></div>`:'';
 const consentCopy=say('I confirm that the design and phone model are correct. The design will be saved with this order.','我已确认设计图案与手机型号无误，设计将随订单保存。');
 const paymentNote=editId?say('Update the design at no extra charge.','免费更新当前订单图案。'):'';
 const payTrustText=paidCheckout
  ?say(`Secured by ${provider} · Credit & debit cards`,`跳转 ${provider} 加密收银台 · 支持信用卡 / 借记卡`)
  :say('Encrypted checkout · Credit & debit cards','加密安全收银台 · 支持信用卡 / 借记卡');
 const payTrustHtml=!editId&&!paymentConfig?.zero_price_test
  ?`<div class="v35-pay-trust" aria-label="${say('Accepted payment methods','支持的支付方式')}"><span class="v35-pay-trust-copy"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>${esc(payTrustText)}</span><span class="v35-pay-trust-badges" aria-hidden="true"><span class="v35-card-badge is-visa">VISA</span><span class="v35-card-badge is-mc">Mastercard</span><span class="v35-card-badge is-amex">AMEX</span></span></div>`
  :'';
 /* 测试模式文案暂注释：
 const paymentNote=editId?say('Update the design at no extra charge.','免费更新当前订单图案。')
  :paidCheckout?(paymentConfig.mode==='test'?say(`${provider} test mode. No real charge.`,`${provider} 测试模式，不会实际扣款。`):say(`Pay securely with ${provider}. Your payment method will be charged.`,`通过 ${provider} 安全付款，确认后将实际扣款。`))
  :paymentConfig?.zero_price_test?(courier?say('Create a no-charge delivery test order.','创建免付快递测试订单。'):devicePrinting.simulated?say('Payment and printing are simulated.','付款与打印均为模拟。'):say('No charge. Confirm at the station to start printing.','本单免付，到网点确认后开始打印。'))
  :devicePrinting.simulated?say('Payment and printing are simulated.','付款与打印均为模拟。'):say('Demo order. No real charge.','演示订单，不会实际扣款。'); */
 const checkoutLoadingPanel=`<div class="v35-checkout-pay-skel" role="status" aria-live="polite"><div class="v35-loading-inline"><span class="v35-spin-dot" aria-hidden="true"></span><span>${say('Loading checkout… If the service is busy, we will retry up to 3 times.','正在加载结算信息…')}</span></div><div class="v35-skel-line is-lg" aria-hidden="true"></div><div class="v35-skel-block v35-skel-pill" aria-hidden="true"></div></div>`;
 const confirmation=`${!supported?`<p class="delivery-notice" role="status">${say('This delivery method is not available for new orders. Choose nearby printing or courier delivery.','此配送方式不再用于新订单，请选择附近打印或快递到家。')}</p>`:paymentLoading?checkoutLoadingPanel:!editId&&(!paymentConfig?.available||paymentError)?`<p class="error" role="alert">${esc(paymentError||say('Payment is unavailable. Please try again later.','支付暂不可用，请稍后重试。'))}</p><button class="text-button" data-action="refresh-payment">${say('Reload checkout','重新加载结算')}</button>`:!PRINT_AVAILABLE&&!editId?`<p class="error">${say('Printing is unavailable. Please reload and try again.','打印暂不可用，请刷新重试。')}</p>`:locked?`<p class="error">${say('This order has started printing. Return to My design to create a new order.','此订单已开始打印，请返回“我的设计”新建订单。')}</p>`:`<form id="print-checkout-form">${!editId?checkoutEmailField(membership,locale()):''}<label class="ai-consent"><input name="accepted" type="checkbox" required><span>${consentCopy}</span></label>${paymentNote?`<p class="checkout-payment-note">${esc(paymentNote)}</p>`:''}${checkoutDock({price:displayPrice,amountLabel,label:actionLabel,disabled:passBusy||(!editId&&pickup&&!pickupCheckoutReady({allowStale:true})),submit:true,backHref:editId?'#orders':'#choose',backLabel:editId?say('My orders','我的订单'):say('Back to design','返回设计')})}${payTrustHtml}</form>`}`;
 const rightDeliveryHtml=kioskMode
  ?`<h2>${say('Print at this station','在当前设备打印')}</h2><div id="pickup-station-panel">${pickupStationPanel()}</div>`
  :editId
   ?`<h2>${esc(deliveryLabel(delivery,locale()))}</h2>${pickup&&scannedStation?stationIdentity(scannedStation,{lang:locale(),navigation:false}):''}`
   :deliveryOptions(delivery,locale(),{pickupDetails:pickupStationPanel(),courierDetails:courierPanelHtml,shippingHint,presentation:'checkout',scannedStation});
 return `<section class="flow wrap review-flow v35-checkout v35-checkout-design v35-checkout-unified">
  <nav class="v35-checkout-step-bar" aria-label="${say('Checkout navigation','下单导航')}"><a class="v35-step-back" href="${editId?'#orders':'#choose'}">← ${editId?say('My orders','我的订单'):say('Back to design','返回修改设计')}</a>${kioskMode?`<span class="v35-step-pill">${say('Kiosk mode','机台扫码下单')}</span>`:''}</nav>
  <header class="checkout-heading"><div class="checkout-title-row"><h1>${editId?say('Review your changes','确认设计修改'):paidCheckout?say('Review & pay','确认订单并付款'):say('Review & confirm','确认并付款')}</h1><span class="checkout-status">${paymentLoading?say('Loading checkout','正在加载'):!supported?say('Checkout paused','暂不可结算'):editId?say('Editing design','修改设计'):paymentConfig?.zero_price_test?say('No-charge test','免付测试'):paidCheckout?say('Awaiting payment','等待付款'):say('Review order','等待确认')}</span></div></header>
  <div class="ai-order-layout v35-checkout-layout">
   <div class="v35-checkout-left">
    ${checkoutDesignCard(pass,{compact:true})}
    <section class="ai-order-card v35-checkout-quote-card">${quoteHtml||`<section class="print-quote" aria-busy="true"><h2>${say('Price details','费用明细')}</h2><div class="v35-checkout-quote-skel" aria-hidden="true"><div><span class="v35-skel-line is-sm"></span><span class="v35-skel-line" style="width:72px"></span></div><div><span class="v35-skel-line" style="width:36%"></span><span class="v35-skel-line" style="width:88px"></span></div></div><p class="quote-note v35-loading-inline"><span class="v35-spin-dot" aria-hidden="true"></span><span>${say('Loading pricing…','正在计算费用…')}</span></p></section>`}${promoBoxHtml}</section>
   </div>
   <section class="ai-order-card v35-checkout-right">
    <div class="checkout-fulfillment">${singlePrintNotice(checkoutDraft,locale())}${rightDeliveryHtml}</div>
    <div class="checkout-summary">${pickup?`<p class="field-note">${paidCheckout||paymentConfig?.zero_price_test?say('Check your design carefully. The artwork is locked when the payment order is created.','请仔细核对设计，创建付款订单后图案将锁定。'):say('You can edit your design until printing starts. Saving a revision updates your design. After printing starts, changes need a new order.','开始打印前均可修改设计，保存修改会自动更新当前订单；开始打印后如需修改请重新下单。')}</p>`:''}${confirmation}${canConfirm?'':checkoutDock({price:displayPrice,amountLabel,label:actionLabel,disabled:true,backHref:editId?'#orders':'#choose',backLabel:editId?say('My orders','我的订单'):say('Back to design','返回设计')})}</div>
   </section>
  </div>
 </section>`;
}
let lastRouteTransition='';
function render(preserveScroll=false) {
  stationPicker?.close();
  finishInlineText();
  cleanupAIStudio();
  cleanupOrderPreviews();
  cleanupShell();
  cleanupWorkLikes();
  cleanupHomePhone();
  cleanupPhoneModels();
  cleanupInlineDraw();
  cleanupInlineDraw=()=>{};
  cleanupAddressCascader();
  cleanupAddressCascader=()=>{};
  const oldY=window.scrollY;
  const [rawRoute='home',query='']=location.hash.slice(1).split('?');
  const route=rawRoute==='design'?'choose':rawRoute;
  if(!['choose','review'].includes(route)){reviewPass=null;reviewSaved=false;}
  canvasObserver?.disconnect();canvasObserver=null;canvasHome=null;
  if(route!=='choose')canvasExpanded=false;
  if(route!=='choose')effectPanelOpen=false;
  if(route!=='choose')mobileSheetOpen=false;
  document.body.classList.toggle('canvas-editor-open',canvasExpanded);
  const pages={review:()=>designReview({pass:query==='from=checkout'?checkoutDraft?.pass:reviewPass,preview:passPreview,lang:locale(),busy:passBusy,saved:reviewSaved,backToCheckout:query==='from=checkout'}),account:()=>{const forceLogin=new URLSearchParams(query).get('preview')==='login';const acc=forceLogin?{...membership,authenticated:false,customer:null}:membership;return customerPage(kiosk.active?{...acc,socialProviders:[]}:acc,{...customerUI,addresses:savedAddresses,avatar:profileAvatar});},'my-designs':()=>myDesignsPage(myDesignsViewOptions()),choose,pass:passPage,kiosk:()=>publicStationPage(true),'kiosk-upload':()=>kioskUploadPage({lang:locale(),...kioskS1,transfer:Boolean(new URLSearchParams(query).get('transfer'))}),designs:()=>worksPage({works:designs,preview:casePreview,lang:locale(),params:new URLSearchParams(query)}),work:()=>workDetailPage({works:designs,preview:casePreview,lang:locale(),params:new URLSearchParams(query)}),'how-it-works':()=>tutorialPage({lang:locale()}),about:()=>aboutPage({lang:locale()}),locations:publicStationPage,printers:publicStationPage,ai:()=>{if(!aiJob){aiStudioOpen=true;history.replaceState(null,'','#choose?source=photo&studio=1');return choose();}return aiPage(aiJob,membership,aiBusy,{...aiUi,phoneModels,stockCatalogStatus});},membership:()=>membershipInfoPage({account:membership,lang:locale()}),checkout:checkoutPage,orders:ordersPage,payment:paymentPage};
  app.classList.toggle('is-ai-studio',route==='ai'&&(aiJob?.mode==='live'||aiJob?.mode==='preview'));
  app.classList.toggle('is-editor',route==='choose');
  document.body.classList.toggle('v35-home-page',!Object.hasOwn(pages,route));
  const privateRoute=['choose','review','pass','ai','membership','my-designs','checkout','orders','payment'].includes(route);
  document.body.dataset.v35Route=route;
  /* 路由切换过渡动画暂时注释
  const routeTransition=route==='work'?`${route}:${query}`:route;
  const mainEntering=!preserveScroll&&routeTransition!==lastRouteTransition;
  lastRouteTransition=routeTransition;
  */
  const chromeless=route==='kiosk-upload';
  app.innerHTML=(chromeless?'':header())+`<main id="main" tabindex="-1">${kiosk.active?kioskSteps(route,locale()):''}${catalogStatus==='unavailable'?'<div class="catalog-warning" role="status">Prices and AI previews could not be loaded. Your saved designs are still available. <button class="text-button" data-action="reload-catalog">Try again</button></div>':''}${invalidKiosk?`<p class="v35-wrap" role="alert">${locale()==='zh-CN'?'无法识别当前设备。请从终端首页重新进入。':'The kiosk could not be identified. Start again from the station display.'}</p>`:!workspace.active&&privateRoute?privateWorkspaceNotice():(Object.hasOwn(pages,route)?pages[route]:home)()}</main>`+(chromeless?'':footer(!Object.hasOwn(pages,route)));
  if(aiBusy)document.querySelectorAll('[data-ai-action],#ai-credit-form button,#ai-subscription-form button').forEach(el=>el.disabled=true);
  const title=({review:locale()==='zh-CN'?'预览确认':'Review & confirm',account:'My account','my-designs':'My designs',choose:'Choose your case',pass:'Your design pass',kiosk:'Print locations','kiosk-upload':'Send photo to Kiosk',designs:'Works center',work:'Design details','how-it-works':'How to use',about:'About POPOMO',locations:'Print locations',printers:'Print locations',ai:'Your AI render',membership:'AI membership',checkout:'Review print order',orders:'My orders',payment:'Payment status'})[route];
  document.title=title?`${t(title)} · POPOMO`:t('POPOMO — A little more you.');
  localize(app);document.querySelector('.skip-link').textContent=t('Skip to content');
  cleanupAIStudio=mountAIStudio(app,aiJob,aiUi);
  mountCarousels(app);
  cleanupShell=mountShell(app,{lang:locale(),onLanguage:(value,returnFocus='[data-shell-menu]')=>{const select=document.querySelector('#language');if(!select)return;select.value=value;select.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector(returnFocus)?.focus({preventScroll:true});}});
  const langSelect=document.querySelector('#language');if(langSelect)langSelect.disabled=aiBusy||photoBusy||passBusy;
  document.querySelectorAll('[data-editor-panel]').forEach(bindEditorPanel);
  document.querySelector('.phone-settings')?.addEventListener('toggle',event=>{if(!event.target.isConnected)return;phoneSettingsOpen=event.target.open;event.target.querySelector('.model-summary-action').textContent=locale()==='zh-CN'?(phoneSettingsOpen?'收起':'更改'):(phoneSettingsOpen?'Done':'Change');});
  document.querySelector('.canvas-editor')?.addEventListener('cancel',event=>{event.preventDefault();closeCanvasEditor();});
  document.querySelector('.look-browser')?.addEventListener('cancel',event=>{event.preventDefault();closeAIStudio();});
  if(route==='orders'&&workspace.active)cleanupOrderPreviews=mountOrderPreviews(app,{load:async id=>refreshOrder(id),preview:passPreview,active:()=>workspace.active,lang:locale()});
  if(route==='checkout'){
   const courierForm=app.querySelector('#courier-address-form');
   if(courierForm)cleanupAddressCascader=mountAddressCascader(courierForm,{lang:locale(),onChange:()=>markCourierAddressChanged(courierForm)});
  }
  if(route==='designs')cleanupWorkLikes=mountWorkLikes(app,{read:()=>privateRead('liked-templates-v1'),update:fn=>privateUpdate('liked-templates-v1',fn,[]),active:()=>workspace.active,onError:()=>notify(locale()==='zh-CN'?'喜欢状态未能保存，请重试。':'Your like could not be saved. Please try again.')});
  observeCanvasPreview();
  if(canvasExpanded)openCanvasEditor();
  else if(effectPanelOpen)updateLookImageState(document.querySelector('.v35-ai-inline-root'));
  /* Draw tab temporarily commented out; restore when re-enabling Draw:
  const drawCanvas=app.querySelector('.v35-inline-draw-canvas'),drawControls=app.querySelector('.v35-draw-panel');
  if(drawCanvas&&drawControls){
   cleanupInlineDraw=mountInlineDrawCanvas(drawCanvas,drawControls,{
    initialPhoto:state.source==='photo'&&state.photo?state.photo:'',
    fallbackBg:state.source==='collection'?designFor(state.designId).background:'#f8f7fd',
    onApply:async dataUrl=>{
     try{
      await privateWrite('draft-photo',dataUrl);
      Object.assign(state,{source:'photo',photo:dataUrl,photoPlacement:null,zoom:100,x:50,y:50,effect:'original',ai:null});
      editorTool='photo';save();render(true);
      notify(locale()==='zh-CN'?'已将手绘作品应用到手机壳。':'Freehand drawing applied to your case.');
     }catch(error){notify(error.message||'Could not save your drawing.');}
    }
   });
  }
  */
  highlightArtwork();
  applyHiddenLayers();
  document.querySelector('.crop-panel')?.addEventListener('toggle',e=>cropPanelOpen=e.target.open);
  if(preserveScroll)window.scrollTo(0,oldY);
  else if(new URLSearchParams(query).has('section')){const section=new URLSearchParams(query).get('section');if(['steps','save','print','story','our-story'].includes(section))document.getElementById(section)?.scrollIntoView();else window.scrollTo(0,0);}
  else window.scrollTo(0,0);
}
// A stable outer canvas retains capture while the selected artwork and handles update.
let artworkDrag=null,lastArtworkTap=null;
function deselectArtwork(){
 finishInlineText();
 if(!selectedArtwork)return;
 selectedArtwork=null;
 if(document.activeElement?.closest('.artwork-canvas'))document.activeElement.blur();
 highlightArtwork();
 if(layerDockOpen)syncLayerDock();
}
document.addEventListener('pointerdown',event=>{
 if(event.isPrimary===false||event.button!==0||artworkDrag)return;
 if(!event.target.closest('.artwork-canvas [data-layer-id],.artwork-canvas [data-photo-layer],.artwork-gizmo,.text-quick-tools,.artwork-selection-actions,.canvas-toolbar,.canvas-editor-header,.v35-floating-layers,.v35-text-panel'))deselectArtwork();
});
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&document.querySelector('.studio-render-dialog[open]')){
  if(document.querySelector('.studio-photo-dialog[open]'))return;
  event.preventDefault();go('choose');return;
 }
 if(event.key==='Escape'&&customerUI.ledgerOpen){event.preventDefault();customerUI.ledgerOpen=false;render(true);document.querySelector('[data-customer-action="credits-toggle"]')?.focus({preventScroll:true});return;}
 if(event.key==='Escape'&&effectPanelOpen){event.preventDefault();if(document.querySelector('.look-browser.is-zoomed'))zoomAIStudio();else closeAIStudio();return;}
 if(['Delete','Backspace'].includes(event.key)&&!event.isComposing&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&!event.target.closest('input,textarea,select,[contenteditable],[role="textbox"]')){
  if(deleteSelectedArtwork())event.preventDefault();
 }
 if(event.key==='Escape'&&!artworkDrag&&!event.isComposing){event.preventDefault();if(canvasExpanded&&!inlineTextId)closeCanvasEditor();else{finishInlineText();deselectArtwork();}}
});
app.addEventListener('pointerdown',event=>{
 const canvas=event.target.closest('.artwork-canvas');
 if(!canvas||event.button!==0||event.isPrimary===false||event.target.closest('.camera,.artwork-reset,.artwork-delete,.artwork-edit-text,.handle-del,.handle-dup,.handle-reset,[data-action],.text-quick-tools,[data-inline-text]')||artworkDrag)return;
 const handle=event.target.closest('[data-transform]'),layer=event.target.closest('[data-layer-id],[data-photo-layer]');
 if(!handle&&!layer)return;
 finishInlineText();
 if(!handle)selectedArtwork=layer.dataset.photoLayer?'photo':layer.dataset.layerId;
 if(document.activeElement?.closest('.text-editor'))document.activeElement.blur();
 highlightArtwork();
 fitCanvasEditor();
 const target=artworkTarget(),phone=canvas.querySelector('.phone-case'),box=canvas.querySelector('.artwork-gizmo').getBoundingClientRect(),cx=box.x+box.width/2,cy=box.y+box.height/2;
 artworkDrag={mode:handle?.dataset.transform||'move',pointerId:event.pointerId,canvas,startX:event.clientX,startY:event.clientY,x:target.x,y:target.y,width:phone.clientWidth,height:phone.clientHeight,groupScale:selectedArtwork==='all'||selectedArtwork==='photo'||selectedArtwork.startsWith('extra-')?1:artworkLayout().zoom/100,cx,cy,startDistance:Math.max(1,Math.hypot(event.clientX-cx,event.clientY-cy)),startAngle:Math.atan2(event.clientY-cy,event.clientX-cx),scale:selectedArtwork==='all'?target.zoom:target.scale,rotation:target.rotation||0,snapshot:structuredClone(artworkLayout()),photoSnapshot:structuredClone({photoPlacement:state.photoPlacement,photoArtwork:state.photoArtwork})};
 canvas.setPointerCapture(event.pointerId);canvas.classList.add('is-dragging');event.preventDefault();
});
app.addEventListener('pointermove',event=>{
 const drag=artworkDrag;if(!drag||event.pointerId!==drag.pointerId)return;
 if(!drag.moved&&Math.hypot(event.clientX-drag.startX,event.clientY-drag.startY)<4)return;
 drag.moved=true;lastArtworkTap=null;
 const target=artworkTarget(),all=selectedArtwork==='all';
 if(drag.mode==='move')Object.assign(target,dragPlacement({x:drag.x,y:drag.y,dx:event.clientX-drag.startX,dy:event.clientY-drag.startY,width:drag.width,height:drag.height,groupScale:drag.groupScale}));
 if(drag.mode==='scale')target[all?'zoom':'scale']=scaleFromPointer({scale:drag.scale,startDistance:drag.startDistance,distance:Math.hypot(event.clientX-drag.cx,event.clientY-drag.cy),min:all?50:25,max:all?180:200});
 if(drag.mode==='rotate'){
  const angle=Math.atan2(event.clientY-drag.cy,event.clientX-drag.cx);
  if(all)artworkLayout().artworkEdits=rotateGroup(drag.snapshot.artworkEdits,designFor(state.designId).layers,rotationFromPointer({startAngle:drag.startAngle,angle}),drag.width/drag.height);
  else target.rotation=rotationFromPointer({rotation:drag.rotation,startAngle:drag.startAngle,angle});
 }
 updatePreview();event.preventDefault();
});
function finishArtworkDrag(event,cancelled=false){
 const drag=artworkDrag;if(!drag||event.pointerId!==drag.pointerId)return;
 if(cancelled){state.artworkLayouts[state.designId]=drag.snapshot;Object.assign(state,drag.photoSnapshot);updatePreview();}
 artworkDrag=null;drag.canvas.classList.remove('is-dragging');if(drag.canvas.hasPointerCapture(event.pointerId))drag.canvas.releasePointerCapture(event.pointerId);save();
 // Pointer capture retargets native clicks to the canvas, so recognize a text double-tap here.
 if(!cancelled&&!drag.moved&&drag.mode==='move'&&selectedText()){
  const tap={id:selectedArtwork,time:event.timeStamp,x:drag.startX,y:drag.startY};
  if(lastArtworkTap?.id===tap.id&&tap.time-lastArtworkTap.time<450&&Math.hypot(tap.x-lastArtworkTap.x,tap.y-lastArtworkTap.y)<12){lastArtworkTap=null;beginInlineText();}
  else{
   lastArtworkTap=tap;
   if(!canvasExpanded&&editorTool!=='text'&&drag.canvas.closest('.v35-design-editor')){editorTool='text';editorToolsOpen=true;render(true);}
  }
 }else lastArtworkTap=null;
}
app.addEventListener('pointerup',event=>finishArtworkDrag(event));
app.addEventListener('pointercancel',event=>finishArtworkDrag(event,true));
app.addEventListener('lostpointercapture',event=>finishArtworkDrag(event,true));
app.addEventListener('dblclick',event=>{
 if(event.target.closest('[data-inline-text]'))return;
 const layer=event.target.closest('.artwork-canvas [data-layer-id]');if(!layer?.querySelector('.layer-text'))return;
 event.preventDefault();finishInlineText();selectedArtwork=layer.dataset.layerId;beginInlineText();
});
app.addEventListener('compositionend',event=>{
 if(event.target.matches('[data-inline-text]')){writeInlineText(event.target);highlightArtwork();return;}
 if(event.target.id==='works-center-search'){syncWorksSearch(event.target.form);}
});
app.addEventListener('keydown',event=>{
 if(event.target.closest('[data-inline-text]')){
  if((event.ctrlKey||event.metaKey)&&event.key==='Enter'&&!event.isComposing){event.preventDefault();finishInlineText();}
  return;
 }
 const aiRoleBtn=event.target.closest('[role="button"][data-ai-action]');
 if(aiRoleBtn&&['Enter',' '].includes(event.key)){
  if(photoBusy||passBusy||aiBusy||sessionCheckBusy)return;
  event.preventDefault();
  void handleAI(aiRoleBtn.dataset.aiAction);
  return;
 }
 const canvas=event.target.closest('.artwork-canvas'),layer=event.target.closest('[data-layer-id],[data-photo-layer]'),handle=event.target.closest('[data-transform]'),delta={ArrowLeft:['x',-1],ArrowRight:['x',1],ArrowUp:['y',-1],ArrowDown:['y',1]}[event.key];
 if(!canvas)return;
 if(layer&&['Enter',' '].includes(event.key)){event.preventDefault();selectedArtwork=layer.dataset.photoLayer?'photo':layer.dataset.layerId;if(selectedText())beginInlineText();else highlightArtwork();return;}
 if(!delta||(!layer&&!handle))return;event.preventDefault();if(layer)selectedArtwork=layer.dataset.photoLayer?'photo':layer.dataset.layerId;
 const target=artworkTarget(),all=selectedArtwork==='all',amount=delta[1]*(event.shiftKey?5:1);
 if(handle?.dataset.transform==='scale'){const key=all?'zoom':'scale';target[key]=Math.max(all?50:25,Math.min(all?180:200,target[key]+amount));}
 else if(handle?.dataset.transform==='rotate'){if(all)target.artworkEdits=rotateGroup(target.artworkEdits,designFor(state.designId).layers,amount,canvas.querySelector('.phone-case').clientWidth/canvas.querySelector('.phone-case').clientHeight);else target.rotation=rotationFromPointer({rotation:target.rotation,startAngle:0,angle:amount*Math.PI/180});}
 else target[delta[0]]=Math.max(0,Math.min(100,target[delta[0]]+amount));
 const selector=handle?'.'+[...handle.classList].find(c=>c!=='artwork-handle'):(selectedArtwork==='photo'?'[data-photo-layer]':`[data-layer-id="${selectedArtwork}"]`);save();updatePreview();canvas.querySelector(selector)?.focus({preventScroll:true});
});
app.addEventListener('toggle',event=>{const el=event.target;if(!el.isConnected||!el.matches('.pickup-stations .station-navigation'))return;const key=el.closest('[data-station-key]')?.dataset.stationKey;if(key){if(el.open)openStationMaps.add(key);else openStationMaps.delete(key);}},true);
app.addEventListener('click',event=>{if(event.target.closest('.pickup-stations a,.pickup-choice a')&&(stationFinder.state.error||Date.now()-stationFinder.state.loadedAt>60000)){event.preventDefault();void stationFinder.refresh();}},true);
function syncWorksSearch(form,{navigateRoute=false}={}){
 if(!form||form.id!=='works-center-filters')return;
 const params=new URLSearchParams(new FormData(form));
 const href=worksListHref(params);
 if(navigateRoute){go(href.slice(1));return;}
 history.replaceState(null,'',href);
 const resultsEl=document.getElementById('works-center-results');
 if(!resultsEl){go(href.slice(1));return;}
 const query=String(params.get('q')||'').trim().slice(0,100);
 const category=String(params.get('category')||'all');
 const {html}=worksResultsMarkup({works:designs,preview:casePreview,lang:locale(),filters:{category,query}});
 resultsEl.innerHTML=html;
 const clearBtn=form.querySelector('[data-action="clear-works-search"]');
 if(clearBtn)clearBtn.hidden=!query;
 document.querySelectorAll('.works-center-categories a[data-work-category]').forEach(link=>{
  const cat=link.dataset.workCategory||'all';
  const next=new URLSearchParams();
  if(cat!=='all')next.set('category',cat);
  if(query)next.set('q',query);
  link.setAttribute('href',worksListHref(next));
 });
 if(typeof cleanupWorkLikes==='function')cleanupWorkLikes();
 if(typeof mountWorkLikes==='function')cleanupWorkLikes=mountWorkLikes(app,{read:()=>privateRead('liked-templates-v1'),update:fn=>privateUpdate('liked-templates-v1',fn,[]),active:()=>workspace.active,onError:()=>notify(locale()==='zh-CN'?'喜欢状态未能保存，请重试。':'Your like could not be saved. Please try again.')});
}
app.addEventListener('change',async event=>{
 const worksFilters=event.target.form;
 if(worksFilters?.id==='works-center-filters'){
  syncWorksSearch(worksFilters,{navigateRoute:event.target.id!=='works-center-search'});
  return;
 }
  if(event.target.matches('#ai-credit-form [name=accepted]'))aiUi.accepted=event.target.checked;
  if(event.target.matches('#courier-address-form select[name="country"]')){
    syncAddressCountryFields(event.target.form,locale());
    markCourierAddressChanged(event.target.form);
    return;
  }
  if(event.target.name==='fulfillment_type'&&checkoutDraft&&!checkoutDraft.editId){
    if(kiosk.active||passBusy)return;
    if(!['pickup','courier'].includes(event.target.value))return;
    checkoutDraft.fulfillmentType=event.target.value;checkoutDraft.requestKey=crypto.randomUUID();
    if(checkoutDraft.fulfillmentType==='courier')applySavedAddressSelection();
    await privateWrite('checkout-draft',checkoutDraft);syncStationFinder();
    if(checkoutDraft.step==='delivery'){
     paymentConfig=null;paymentError='';paymentLoading=true;render(true);
     void loadCheckoutPaymentConfig(checkoutDraft.fulfillmentType,navigationId,{background:true}).then(()=>{if(location.hash.split('?')[0]==='#checkout')syncCheckoutPricingUI();});
     return;
    }
    paymentConfig=null;paymentLoading=true;render(true);await navigate();return;
  }
  if(event.target.id==='language'){
    if(aiBusy||photoBusy||passBusy)return;
    finishInlineText();
    const fields=[...app.querySelectorAll('input:not([type=file]),textarea,select:not(#language)')].map(el=>({id:el.id,name:el.name,form:el.form?.id,type:el.type,value:el.value,checked:el.checked}));
    const details=[...app.querySelectorAll('details')].map(el=>el.open);
    setLocale(event.target.value);render(true);
    for(const field of fields){const el=[...app.querySelectorAll('input:not([type=file]),textarea,select:not(#language)')].find(el=>field.id?el.id===field.id:field.name&&el.name===field.name&&el.form?.id===field.form&&(field.type!=='radio'||el.value===field.value));if(el){if(el.type!=='radio')el.value=field.value;if('checked' in el)el.checked=field.checked;}}
    [...app.querySelectorAll('details')].forEach((el,i)=>{if(details[i]!==undefined)el.open=details[i];});
    document.querySelector('#language').focus({preventScroll:true});return;
  }
  if(event.target.id==='station'){state.stationId=event.target.value;save();render(true);document.querySelector('#station')?.focus({preventScroll:true});}
  if(event.target.id==='photo-file'){
    await receivePhoto(event.target.files[0],{startFresh:event.target.hasAttribute('data-home-upload')});
  }
});
app.addEventListener('input',event=>{
  if(event.target.id==='works-center-search'){
    if(!event.isComposing)syncWorksSearch(event.target.form);
    return;
  }
  if(event.target.id==='v35-my-designs-search'){
    if(!event.isComposing){myDesignsUI.query=event.target.value.slice(0,80);myDesignsUI.visibleCount=typeof DESIGNS_PAGE_SIZE==='number'?DESIGNS_PAGE_SIZE:12;if(!syncMyDesignsBody())render(true);}
    return;
  }
  if(event.target.closest('#courier-address-form')&&checkoutDraft&&!checkoutDraft.editId){
    markCourierAddressChanged(event.target.form);return;
  }

  if(event.target.id==='photo-size'){if(photoBusy||passBusy||aiBusy||!state.photo)return;photoTarget().scale=Number(event.target.value);selectedArtwork=null;reviewPass=null;save();updatePreview();return;}
  if(event.target.matches('.look-wipe')){const host=event.target.closest('.v35-ai-inline-root,.look-browser');if(host)aiUi.lookCompare=setLookComparison(host,event.target.value);return;}
  if(event.target.id==='canvas-size'&&selectedArtwork){artworkTarget()[selectedArtwork==='all'?'zoom':'scale']=Number(event.target.value);save();updatePreview();return;}
 if(event.target.matches('[data-ai-compare]')){aiUi.compare=setAIComparison(app,event.target.value);return;}
 if(event.target.matches('[data-a3-adjust]')){
  const key=event.target.dataset.a3Adjust,val=Number(event.target.value);
  if(key==='zoom')aiUi.caseZoom=val;
  if(key==='x')aiUi.caseX=val;
  if(key==='y')aiUi.caseY=val;
  Object.assign(aiUi,syncA3CasePreview(app,{zoom:aiUi.caseZoom,x:aiUi.caseX,y:aiUi.caseY}));
  return;
 }
 if(event.target.matches('[data-inline-text]')){if(!event.isComposing){writeInlineText(event.target);highlightArtwork();}return;}
 if(event.target.matches('[data-panel-text-input]')){
  if(state.source==='photo'&&!state.photo&&!state.keepCollection)return;
  const val=event.target.value.slice(0,80);
  const current=selectedText();
  if(!current){
   if(!val.trim()||extraArtwork().length>=20)return;
   const item={id:'extra-'+crypto.randomUUID(),type:'text',...textDraft,text:val,x:50,y:47,scale:100,rotation:0};
   extraArtwork().push(item);selectedArtwork=item.id;
  }else{
   Object.assign(artworkTarget(),{text:val,font:current.font,color:current.color});
  }
  save();updatePreview();return;
 }
 if(event.target.matches('[data-panel-color-custom]')){
  textDraft.color=event.target.value;
  if(selectedText())applyTextStyle('color',event.target.value);
  app.querySelectorAll('[data-panel-color]').forEach(b=>b.setAttribute('aria-pressed','false'));
  return;
 }
 if(event.target.matches('[data-panel-text-size]')){
  const size=Number(event.target.value)||100;
  const out=app.querySelector('[data-panel-text-size-out]');if(out)out.textContent=size+'%';
  if(selectedText()){artworkTarget().scale=size;save();updatePreview();}
  return;
 }
 if(event.target.dataset.textField){applyTextStyle(event.target.dataset.textField,event.target.value);return;}

  if(event.target.dataset.artwork){const key=event.target.dataset.artwork;setArtwork(key,Number(event.target.value));}
  if(event.target.dataset.crop){const key=event.target.dataset.crop;state[key]=Number(event.target.value);document.getElementById(key+'-value').textContent=state[key]+'%';updatePreview();save();}
  if(event.target.id==='effect-strength'){state.intensity=Number(event.target.value);document.getElementById('intensity-value').textContent=state.intensity+'%';document.getElementById('selected-strength').textContent=state.intensity+'%';updatePreview();save();}
});
function syncCheckoutPricingUI(){
 const root=app.querySelector('.v35-checkout-unified');
 if(!root||!checkoutDraft){render(true);return;}
 const tpl=document.createElement('template');
 tpl.innerHTML=checkoutPage();
 const nextRoot=tpl.content.querySelector('.v35-checkout-unified');
 if(!nextRoot){render(true);return;}
 for(const selector of ['.v35-checkout-quote-card','.checkout-heading .checkout-status','.checkout-summary']){
  const cur=root.querySelector(selector),next=nextRoot.querySelector(selector);
  if(cur&&next)cur.innerHTML=next.innerHTML;
 }
 const curHint=root.querySelector('.v35-checkout-tab[data-delivery="courier"] small'),nextHint=nextRoot.querySelector('.v35-checkout-tab[data-delivery="courier"] small');
 if(curHint&&nextHint)curHint.textContent=nextHint.textContent;
}
function markCourierAddressChanged(form){
 if(!form||!checkoutDraft||checkoutDraft.editId)return;
 const next=Object.fromEntries(new FormData(form));
 const stateEl=form.querySelector?.('[data-combo-input="state"]');
 if(stateEl)next.stateText=stateEl.value;
 checkoutDraft.deliveryAddress=next;
 checkoutDraft.deliveryAddressSaved=false;
 const st=form.querySelector('.address-status');
 if(st){
  st.classList?.remove('is-error');
  st.textContent=locale()==='zh-CN'?'地址有变更，可先保存或继续提交自动保存。':'Address changed. Save or continue to submit to auto-save.';
 }
}
async function persistCourierAddress(form,{rerender=true}={}){
 const status=form.querySelector('.address-status'),button=form.querySelector('button[type="submit"]');
 const {address,valid}=parseCourierAddress(form);
 if(!validateAddressForm(form,locale())||!valid){
  if(status){
   status.classList?.add('is-error');
   status.textContent=locale()==='zh-CN'?'请先完善标红的必填项。':'Please fix the highlighted fields above.';
  }
  return false;
 }
 if(status)status.classList?.remove('is-error');
 if(button)button.disabled=true;
 const draft=checkoutDraft;
 try{
  workspace.check();draft.deliveryAddress=address;draft.deliveryAddressSaved=false;
  let savedAddress=address;
  try{
   const record=await addressBook.save(address,{setDefault:savedAddresses.length===0});
   savedAddresses=await addressBook.list();
   selectedAddressId=record.id;
   savedAddress={...record};
  }catch{}
  if(checkoutDraft!==draft||draft.deliveryAddress!==address)return false;
  draft.deliveryAddress=savedAddress;
  await privateWrite('checkout-draft',{...draft,deliveryAddressSaved:true});
  if(checkoutDraft!==draft)return false;
  draft.deliveryAddressSaved=true;
  if(rerender)render(true);
  if(status){
   status.classList?.remove('is-error');
   status.textContent=locale()==='zh-CN'?'收货地址已保存。':'Address saved.';
  }
  return true;
 }catch{
  if(status){
   status.classList?.add('is-error');
   status.textContent=locale()==='zh-CN'?'地址未能保存，请重试。':'Could not save your address. Please try again.';
  }
  return false;
 }finally{if(button)button.disabled=false;}
}
app.addEventListener('submit',async event=>{
  if(sessionCheckBusy){event.preventDefault();return;}
  if(event.target.id==='works-center-filters'){event.preventDefault();syncWorksSearch(event.target);return;}
  if(event.target.id==='orders-search-form'){event.preventDefault();orderSearch=String(new FormData(event.target).get('q')||'').trim();orderPage=1;entryOrders=null;await navigate();return;}
  if(event.target.id==='courier-address-form'){
    event.preventDefault();if(!checkoutDraft||checkoutDraft.editId||checkoutDraft.fulfillmentType!=='courier')return;
    await persistCourierAddress(event.target);return;
  }
  if(event.target.id==='customer-profile-form'){event.preventDefault();await handleCustomer('profile',new FormData(event.target));return;}
  if(event.target.id==='customer-email-form'){event.preventDefault();const fields=new FormData(event.target);await handleCustomer(customerUI.codeSent?'verify':'send',fields);return;}
  if(event.target.id==='ai-credit-form'||event.target.id==='ai-subscription-form'){
    event.preventDefault();if(aiBusy)return;const accepted=new FormData(event.target).has('accepted');
    await confirmAI(event.target.id==='ai-credit-form',accepted);return;
  }

  if(event.target.id==='print-checkout-form'){event.preventDefault();if(passBusy||!checkoutDraft)return;passBusy=true;
    const button=event.target.querySelector('button'),prevButtonText=button.textContent;let preserveCheckoutForm=false;
    button.disabled=true;button.textContent=t('Saving your order…');
    try{
      await syncAIAccount();workspace.check();
      const values=new FormData(event.target),accepted=values.has('accepted'),existing=orderBook.orders[checkoutDraft.editId];let order;
      if(kiosk.active&&!devicePrinting.simulated&&!membership.authenticated){
        throw Error(locale()==='zh-CN'?'请先登录，离开设备后也能找回订单。':'Sign in first so you can recover this order after leaving the kiosk.');
      }
      if(kiosk.active&&(!scannedStation||existing||checkoutDraft.fulfillmentType!=='pickup'||!kioskPaymentAvailable(paymentConfig,devicePrinting.simulated))){
        throw Error(locale()==='zh-CN'?'当前设备或支付渠道暂时不可用，请重新核对后再试。':'Station payment is unavailable. Verify the station and try again.');
      }
      if(!existing&&!['pickup','courier'].includes(checkoutDraft.fulfillmentType||'pickup'))throw Error(t('Choose nearby printing or courier delivery.'));
      if(!existing&&checkoutDraft.fulfillmentType==='courier'){
        if(!checkoutDraft.deliveryAddressSaved){
          const addrForm=document.querySelector('#courier-address-form');
          if(addrForm){
            const saved=await persistCourierAddress(addrForm,{rerender:false});
            if(!saved){
              preserveCheckoutForm=true;
              throw Error(locale()==='zh-CN'?'请先完善收货地址必填项后再支付。':'Please complete the required delivery address fields before payment.');
            }
          }
        }
        if(!checkoutDraft.deliveryAddressSaved||paymentConfig?.fulfillment_type!=='courier')throw Error(t('Save your delivery address and reload courier pricing before payment.'));
      }
      if(!existing&&checkoutDraft.fulfillmentType!=='courier'){
        if(!pickupCheckoutReady()&&pickupCheckoutReady({allowStale:true}))await stationFinder.refresh();
        if(!pickupCheckoutReady())throw Error(locale()==='zh-CN'?'请先刷新并确认有该机型库存的网点。':'Refresh station stock and confirm availability before checkout.');
      }
      if(!existing&&!paymentConfig?.available)throw Error('Payment is unavailable. Please reload and try again.');
      if(checkoutDraft.editId&&!existing)throw Error('This order could not be loaded. Open it from My orders and retry.');
      if(existing&&!existing.server){let result;orderBook=await updateDesign('print-orders-v1',b=>{result=commitPrintOrder(b,checkoutDraft.pass,{accepted,editId:existing.id});return result.book;},freshOrders());order=result.order;}
      else{
        checkoutDraft.requestKey||=crypto.randomUUID();await privateWrite('checkout-draft',checkoutDraft);
        const amount=checkoutDraft.fulfillmentType==='courier'?paymentConfig.quote.total_amount:(PRINT_PRICE_CENTS/100).toFixed(2);
        const usingMockStation=(checkoutDraft.fulfillmentType||'pickup')==='pickup'&&stationFinder.state.rows.some(s=>s.localMock);
        if(!existing&&(paymentConfig?.localMock||usingMockStation)){
          order=await createLocalMockOrder(checkoutDraft,{email:String(values.get('email')||''),amount});
          orderBook=await updateDesign('print-orders-v1',book=>{book.orders[order.id]=order;return book;},freshOrders());
        }else{
          try{
            const data=existing?await orderRequest(existing.id+'/',{method:'PATCH',body:{quantity:1,accepted,revision:checkoutDraft.revision??existing.revision,snapshot:checkoutDraft.pass}}):await orderRequest('',{method:'POST',body:checkoutBody(checkoutDraft,{accepted,email:String(values.get('email')||''),account:membership,amount,provider:paymentConfig.provider,mode:paymentConfig.mode})});
            order=await rememberOrder(data);
          }catch(err){
            if(kiosk.active||existing||!isLocalPreviewHost||(err?.status&&err.status<500&&err.status!==404))throw err;
            localMockBackend=true;
            order=await createLocalMockOrder(checkoutDraft,{email:String(values.get('email')||''),amount});
            orderBook=await updateDesign('print-orders-v1',book=>{book.orders[order.id]=order;return book;},freshOrders());
          }
        }
      }
      if(!existing)orderSuccessTracker.arm(order.id);
      if(isPickup(order)&&devicePrinting.enabled&&isProviderOrder(order)&&!order.localMock)order=await prepareDeviceOrder(order,stockScope,{save:rememberOrder});
      state.pass=order.pass;state.job=null;state.editOrderId=null;checkoutDraft=null;await privateWrite('checkout-draft',null);save();
      if(isProviderOrder(order)){paymentOrder=order;go('payment?order='+order.id);if(order.status==='pending'&&!order.localMock){render(true);await openPaymentCheckout(order.id);}}else go('pass');
    }
    catch(error){
      if(paymentOrder)paymentError=error.message;
      if(error.reason==='Your sign-in changed. Reload checkout to review your email.'){paymentError=error.message;paymentConfig=null;preserveCheckoutForm=false;}
      else if(checkoutDraft&&!paymentOrder&&!paymentError&&document.querySelector('#print-checkout-form'))preserveCheckoutForm=true;
      notify(error.message);
    }finally{
      passBusy=false;
      if(preserveCheckoutForm&&button?.isConnected){button.disabled=false;button.textContent=prevButtonText;}
      else render(true);
    }return;
  }
  if(event.target.id==='design-form'){
    event.preventDefault();if(passBusy||photoBusy)return;
    const proceedToReview=async()=>{
      if(!phoneModels.includes(state.model)){openModelPicker();notify('Choose your phone model first.');return;}
      const submitted={...state},submittedHash=location.hash;passBusy=true;render(true);
      try{
        const pass=await prepareDesignReview(submitted);
        if(location.hash!==submittedHash)return;
        reviewPass=pass;reviewSaved=false;comparing=false;go('review');
      }catch(error){notify(error.message||'The design could not be saved. Please try again.');}
      finally{passBusy=false;if(location.hash.startsWith('#choose')||location.hash.startsWith('#design'))render(true);}
    };
    if(!state.model&&phoneModels.length)state.model=phoneModels[0];
    await proceedToReview();
  }
  if(event.target.id==='v35-work-search'){event.preventDefault();const fields=new FormData(event.target),params=new URLSearchParams({category:String(fields.get('category')||'all'),q:String(fields.get('q')||'').slice(0,100)});go('designs?'+params);}
});
app.addEventListener('click',async event=>{
  const el=event.target.closest('[data-photo-fit],[data-photo-turn],[data-editor-tool],[data-sticker-cat],[data-live-frame],[data-layer-select],[data-layer-remove],[data-layer-hide],[data-layer-up],[data-text-preset],[data-text-layout],[data-text-subtab],[data-panel-font],[data-panel-color],[data-a3-adjust-reset],[data-review-view],[data-case-material],[data-phone-color],[data-action],[data-design],[data-start-design],[data-source],[data-effect],[data-ai-action],[data-ai-look-example],[data-ai-look-step],[data-look-action],[data-look-mode],[data-ai-group],[data-ai-view],[data-a3-view],[data-artwork-item],[data-add-graphic],[data-quick-font],[data-quick-color]');if(!el||el.disabled||photoBusy||passBusy||aiBusy||sessionCheckBusy)return;
  if(el.dataset.action==='lowres-to-ai'){openAIStudio();return;}
  if(el.dataset.photoFit||el.dataset.photoTurn||['crop-photo','reset-photo-fit'].includes(el.dataset.action)){
   if(state.source!=='photo'||!state.photo)return;
   finishInlineText();const p=photoTarget();selectedArtwork=null;editorTool='photo';editorToolsOpen=true;
   if(el.dataset.photoFit){if(!['cover','contain','blur'].includes(el.dataset.photoFit))return;if(el.dataset.photoFit==='cover')delete p.fit;else p.fit=el.dataset.photoFit;state.x=50;state.y=50;cropPanelOpen=false;}
   if(el.dataset.photoTurn)p.rotation=((p.rotation+Number(el.dataset.photoTurn)+540)%360)-180;
   if(el.dataset.action==='crop-photo'){cropPanelOpen=!cropPanelOpen;if(cropPanelOpen)delete p.fit;}
   if(el.dataset.action==='reset-photo-fit'){state.photoPlacement={x:50,y:50,scale:100,rotation:0};state.zoom=100;state.x=50;state.y=50;cropPanelOpen=false;}
   reviewPass=null;save();render(true);
   if(el.dataset.action==='crop-photo'&&cropPanelOpen)document.querySelector('#photo-crop-x')?.focus({preventScroll:true});return;
  }
  if(el.dataset.stickerCat){
   const cat=el.dataset.stickerCat;
   if(!['recent','hand','patch','char','object'].includes(cat))return;
   stickerCat=cat;render(true);
   document.querySelector(`[data-sticker-cat="${cat}"]`)?.focus({preventScroll:true});return;
  }
  if(el.dataset.action==='close-mobile-sheet'){
   mobileSheetOpen=false;render(true);
   document.querySelector(`[data-editor-tool="${editorTool==='base'?(state.source==='photo'?'photo':'templates'):editorTool}"]`)?.focus({preventScroll:true});return;
  }
  if(el.dataset.editorTool){
   const tool=el.dataset.editorTool;
   if(!['templates','photo','frames','stickers','text','base'/* ,'draw' */].includes(tool))return;
   finishInlineText();
   if(tool==='templates'&&state.source==='photo'&&!state.photo&&!state.keepCollection){state.source='collection';save();}
   else if(tool==='photo'&&state.photo&&state.source!=='photo'){state.source='photo';state.keepCollection=false;selectedArtwork='photo';save();}
   editorTool=tool;editorToolsOpen=true;mobileSheetOpen=true;render(true);
   document.querySelector(`[data-editor-tool="${tool}"]`)?.focus({preventScroll:true});return;
  }
  if(el.dataset.textSubtab){
   if(!['font','color','size'].includes(el.dataset.textSubtab))return;
   textSubTab=el.dataset.textSubtab;render(true);
   document.querySelector(`[data-text-subtab="${textSubTab}"]`)?.focus({preventScroll:true});return;
  }
  if(el.dataset.textPreset){
   if(state.source==='photo'&&!state.photo&&!state.keepCollection)return;
   const val=el.dataset.textPreset.slice(0,80);
   finishInlineText();
   const current=selectedText();
   if(!current){
    if(extraArtwork().length>=20){notify('You can add up to 20 graphics and text elements.');return;}
    const item={id:'extra-'+crypto.randomUUID(),type:'text',...textDraft,text:val,x:50,y:47,scale:100,rotation:0};
    extraArtwork().push(item);selectedArtwork=item.id;
   }else{
    Object.assign(artworkTarget(),{text:val,font:current.font,color:current.color});
   }
   const input=app.querySelector('[data-panel-text-input]');if(input)input.value=val;
   save();updatePreview();return;
  }
  if(el.dataset.textLayout){
   if(state.source==='photo'&&!state.photo&&!state.keepCollection)return;
   const preset=TEXT_LAYOUT_PRESETS[el.dataset.textLayout];if(!preset)return;
   finishInlineText();
   const current=selectedText();
   const input=app.querySelector('[data-panel-text-input]');
   const val=(current?.text||input?.value?.trim()||'POPOMO').slice(0,80);
   if(!current){
    if(extraArtwork().length>=20){notify('You can add up to 20 graphics and text elements.');return;}
    const item={id:'extra-'+crypto.randomUUID(),type:'text',...textDraft,text:val,...preset};
    extraArtwork().push(item);selectedArtwork=item.id;
   }else{
    Object.assign(artworkTarget(),{text:val,color:current.color,...preset});
   }
   textDraft.font=preset.font;
   if(input)input.value=val;
   save();updatePreview();return;
  }
  if(el.dataset.action==='add-text-line'){
   if(state.source==='photo'&&!state.photo&&!state.keepCollection)return;
   if(extraArtwork().length>=20){notify('You can add up to 20 graphics and text elements.');return;}
   finishInlineText();
   const count=extraArtwork().filter(i=>i.type==='text').length;
   const val=locale()==='zh-CN'?'专属文字':'POPOMO';
   const item={id:'extra-'+crypto.randomUUID(),type:'text',...textDraft,text:val,x:50,y:Math.min(78,44+(count%4)*9),scale:100,rotation:0};
   extraArtwork().push(item);selectedArtwork=item.id;save();updatePreview();
   const input=app.querySelector('[data-panel-text-input]');if(input){input.value=val;input.focus({preventScroll:true});input.select();}
   return;
  }
  if(el.dataset.panelFont){
   textDraft.font=el.dataset.panelFont;
   if(selectedText())applyTextStyle('font',el.dataset.panelFont);
   app.querySelectorAll('[data-panel-font]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.panelFont===textDraft.font)));
   return;
  }
  if(el.dataset.panelColor){
   textDraft.color=el.dataset.panelColor;
   if(selectedText())applyTextStyle('color',el.dataset.panelColor);
   app.querySelectorAll('[data-panel-color]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.panelColor===textDraft.color.toLowerCase())));
   const custom=app.querySelector('[data-panel-color-custom]');if(custom)custom.value=textDraft.color;
   return;
  }
  if(el.dataset.liveFrame){
   const nextFrame=el.dataset.liveFrame;
   if(!LIVE_FRAMES.some(([id])=>id===nextFrame))return;
   activeFrame=nextFrame;
   state.frame=nextFrame;
   if(activeFrame==='none')hiddenLayers.delete('frame');
   reviewPass=null;
   save();
   updatePreview();
   document.querySelectorAll('[data-live-frame]').forEach(btn=>{if(btn.classList.contains('v35-frame-card'))btn.setAttribute('aria-pressed',String(btn.dataset.liveFrame===activeFrame));});
   return;
  }
  if(el.dataset.action==='toggle-layer-dock'){
   layerDockOpen=!layerDockOpen;syncLayerDock();
   document.querySelector('[data-action="toggle-layer-dock"]')?.focus({preventScroll:true});return;
  }
  if(el.dataset.action==='clear-all-layers'){
   finishInlineText();
   state.photoArtwork=[];
   const layout=artworkLayout();layout.addedArtwork=[];
   activeFrame='none';state.frame='none';hiddenLayers.clear();selectedArtwork=null;lastArtworkTap=null;
   save();render(true);return;
  }
  if(el.dataset.layerHide){
   const id=el.dataset.layerHide;
   if(hiddenLayers.has(id))hiddenLayers.delete(id);else hiddenLayers.add(id);
   applyHiddenLayers();syncLayerDock();return;
  }
  if(el.dataset.layerUp){
   const id=el.dataset.layerUp,list=extraArtwork(),idx=list.findIndex(item=>item.id===id);
   if(idx>=0&&idx<list.length-1){[list[idx],list[idx+1]]=[list[idx+1],list[idx]];save();updatePreview();}
   return;
  }
  if(el.dataset.layerSelect){
   const id=el.dataset.layerSelect;
   if(id==='frame'){editorTool='frames';editorToolsOpen=true;render(true);return;}
   finishInlineText();
   selectedArtwork=id==='base-template'?'all':id;
   const nextTool=id==='photo'?'photo':selectedText()?'text':null;
   if(nextTool&&editorTool!==nextTool){editorTool=nextTool;editorToolsOpen=true;render(true);return;}
   highlightArtwork();syncLayerDock();return;
  }
  if(el.dataset.layerRemove){
   const id=el.dataset.layerRemove;
   finishInlineText();
   hiddenLayers.delete(id);
   state.photoArtwork=state.photoArtwork.filter(item=>item.id!==id);
   const layout=artworkLayout();layout.addedArtwork=(layout.addedArtwork||[]).filter(item=>item.id!==id);
   if(selectedArtwork===id)selectedArtwork=null;
   lastArtworkTap=null;save();updatePreview();return;
  }
  if(el.dataset.action==='toggle-editor-tools'){editorToolsOpen=!editorToolsOpen;render(true);document.querySelector('[data-action="toggle-editor-tools"]')?.focus({preventScroll:true});return;}
  if(el.dataset.action==='toggle-safe-guide'){
   safeGuidePinned=!safeGuidePinned;
   el.classList.toggle('is-active',safeGuidePinned);
   el.setAttribute('aria-pressed',String(safeGuidePinned));
   document.querySelectorAll('.v35-safe-guide-overlay').forEach(node=>node.classList.toggle('is-visible',safeGuidePinned));
   return;
  }
  if(['undo-design','redo-design'].includes(el.dataset.action)){
   finishInlineText();const changed=editorHistory[el.dataset.action==='undo-design'?'undo':'redo'](state,workspace.owner);
   if(changed){activeFrame=LIVE_FRAMES.some(([id])=>id===state.frame)?state.frame:'none';selectedArtwork=null;reviewPass=null;save();updatePreview();syncEditorHistoryButtons();}return;
  }
  if(el.dataset.action==='choose-phone'){openModelPicker();return;}
  if(el.dataset.action==='ai-choose-phone'){openModelPicker(true);return;}
  if(el.dataset.action==='home-photo'){
   event.preventDefault();
   if(typeof kiosk!=='undefined'&&kiosk.active){if(!state.model||!state.modelConfirmed)openHomePhone({nextRoute:'choose?source=photo'});else go('choose?source=photo');return;}
   if(!state.model&&phoneModels.length){const m=phoneModels[0];state.model=m;state.caseMaterial=defaultCaseMaterial(stockSelection(m));const c=stockSelection(m,state.caseMaterial);state.phoneTemplateId=c?.templateId;selectSupplierTemplate(m,state.phoneTemplateId);save();}
   go('choose?source=photo');return;
  }
  if(el.dataset.action==='home-ai'){
   event.preventDefault();
   if(typeof kiosk!=='undefined'&&kiosk.active){openHomePhone({nextRoute:'choose?source=photo&studio=1'});return;}
   if(!state.model&&phoneModels.length){const m=phoneModels[0];state.model=m;state.caseMaterial=defaultCaseMaterial(stockSelection(m));const c=stockSelection(m,state.caseMaterial);state.phoneTemplateId=c?.templateId;selectSupplierTemplate(m,state.phoneTemplateId);save();}
   go('choose?source=photo&studio=1');return;
  }
  if(['reload-private-workspace','reload-account'].includes(el.dataset.action)){location.reload();return;}
  if(el.dataset.action==='close-design-review'){
  if(location.hash==='#review?from=checkout')go('checkout');
  else closeDesignReview();
  return;
 }
  if(el.dataset.action==='checkout-step-delivery'){
   event.preventDefault();if(!checkoutDraft||checkoutDraft.editId||kiosk.active)return;
   checkoutDraft.step='delivery';await privateWrite('checkout-draft',checkoutDraft);go('checkout');return;
  }
  if(el.dataset.action==='checkout-next-pay'){
   event.preventDefault();if(!checkoutDraft||passBusy)return;
   const fType=checkoutDraft.fulfillmentType||'pickup';
   if(fType==='courier'){
    const form=app.querySelector('#courier-address-form');
    if(!form)return;
    const saved=await persistCourierAddress(form,{rerender:false});
    if(!saved)return;
   }else{
    if(!pickupCheckoutReady()){
     if(typeof stationFinder!=='undefined'&&!stationFinder.state.busy&&(stationFinder.state.error||Date.now()-stationFinder.state.loadedAt>60000))void stationFinder.refresh();
     notify(locale()==='zh-CN'?'请先确认有该机型库存的自取网点后再继续。':'Refresh station stock and confirm an available station before continuing.');
     return;
    }
   }
   checkoutDraft.step='pay';await privateWrite('checkout-draft',checkoutDraft);go('checkout?step=pay');return;
  }
  if(el.dataset.action==='copy-text'){
   event.preventDefault();
   const val=el.dataset.copyValue||'';
   if(!val)return;
   const zh=locale()==='zh-CN';
   try{
    if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(val);
    else{const ta=document.createElement('textarea');ta.value=val;ta.style.position='fixed';ta.style.opacity='0';document.body.append(ta);ta.select();document.execCommand('copy');ta.remove();}
    const prev=el.textContent;
    el.textContent=zh?'已复制 ✓':'Copied ✓';
    setTimeout(()=>{if(el.isConnected)el.textContent=prev;},1600);
    notify(zh?`已复制：${val}`:`Copied: ${val}`);
   }catch{notify(zh?'复制失败，请手动长按复制。':'Could not copy automatically.');}
   return;
  }
  if(el.dataset.action==='clear-works-search'){
   event.preventDefault();
   const input=document.getElementById('works-center-search');
   if(input){input.value='';syncWorksSearch(input.form);input.focus({preventScroll:true});}
   return;
  }
  if(el.dataset.action==='save-editor-draft'){
   event.preventDefault();
   if(!phoneModels.includes(state.model)){openModelPicker();notify(locale()==='zh-CN'?'请先选择手机型号后再存草稿。':'Choose your phone model first to save a draft.');return;}
   if(state.source==='photo'&&!isPhoto(state.photo)&&!state.keepCollection){notify(locale()==='zh-CN'?'请先上传照片或选择主题设计。':'Upload a photo or pick a template before saving.');return;}
   finishInlineText();
   passBusy=true;render(true);
   try{
    workspace.check();save();
    try{
     const pass=await prepareDesignReview({...state});
     await library.save(pass,phoneTemplate(pass.model,pass.phoneTemplateId));
    }catch(err){
     if(state.source==='photo'&&isPhoto(state.photo))await photoDraftLibrary.save(state);
     else throw err;
    }
    draftSaved=true;
    notify(locale()==='zh-CN'?'草稿已保存到「我的设计」。':'Draft saved to My designs.');
   }catch(error){
    notify(error.message||(locale()==='zh-CN'?'草稿保存失败，请重试。':'Could not save draft. Please try again.'));
   }finally{
    passBusy=false;render(true);
   }
   return;
  }
  if(el.dataset.action==='design-filter'){
   const nextFilter=['all','saved','auto','ai','diy'].includes(el.dataset.filter)?el.dataset.filter:'all';
   myDesignsUI.filter=nextFilter;myDesignsUI.visibleCount=typeof DESIGNS_PAGE_SIZE==='number'?DESIGNS_PAGE_SIZE:12;render(true);
   document.querySelector(`[data-action="design-filter"][data-filter="${nextFilter}"]`)?.focus({preventScroll:true});return;
  }
  if(['clear-design-search','reset-design-filters'].includes(el.dataset.action)){
   myDesignsUI.query='';myDesignsUI.visibleCount=typeof DESIGNS_PAGE_SIZE==='number'?DESIGNS_PAGE_SIZE:12;
   if(el.dataset.action==='reset-design-filters')myDesignsUI.filter='all';
   render(true);document.querySelector('#v35-my-designs-search')?.focus({preventScroll:true});return;
  }
  if(el.dataset.action==='show-more-designs'){
   myDesignsUI.visibleCount+=(typeof DESIGNS_PAGE_SIZE==='number'?DESIGNS_PAGE_SIZE:12);if(!syncMyDesignsBody())render(true);return;
  }
  if(el.dataset.action==='toggle-design-select'){
   myDesignsUI.selectMode=!myDesignsUI.selectMode;
   if(!myDesignsUI.selectMode)myDesignsUI.selectedKeys.clear();
   render(true);document.querySelector('[data-action="toggle-design-select"]')?.focus({preventScroll:true});return;
  }
  if(el.dataset.action==='toggle-select-design'){
   const key=el.dataset.selectKey;if(!key)return;
   if(myDesignsUI.selectedKeys.has(key))myDesignsUI.selectedKeys.delete(key);
   else myDesignsUI.selectedKeys.add(key);
   if(!syncMyDesignsSelectionDOM())render(true);
   return;
  }
  if(el.dataset.action==='select-all-designs'){
   const filtered=filterDesigns(normalizeDesigns({rows:localDesigns,photoDrafts:localPhotoDrafts}),{filter:myDesignsUI.filter,query:myDesignsUI.query,lang:locale()});
   filtered.forEach(item=>myDesignsUI.selectedKeys.add(item.selectKey));
   if(!syncMyDesignsSelectionDOM())render(true);return;
  }
  if(el.dataset.action==='clear-selected-designs'){
   myDesignsUI.selectedKeys.clear();if(!syncMyDesignsSelectionDOM())render(true);return;
  }
  if(['share-design','share-photo-draft'].includes(el.dataset.action)){
   event.preventDefault();
   const photoDraft=el.dataset.action==='share-photo-draft';
   const row=(photoDraft?localPhotoDrafts:localDesigns).find(item=>item.id===el.dataset.id);
   if(!row){notify(locale()==='zh-CN'?'未能找到该设计记录。':'This saved design could not be found.');return;}
   const previewHtml=photoDraft?personalizedPreview(row.snapshot,row.snapshot.model||'',locale()==='zh-CN'?'你的设计':'Your design'):passPreview(row.pass);
   openDesignShareDialog({row,photoDraft,previewHtml,lang:locale(),onNotify:notify});
   return;
  }
  if(['delete-design','delete-photo-draft','clear-auto-drafts','delete-selected-designs'].includes(el.dataset.action)){
   event.preventDefault();
   const zh=locale()==='zh-CN';
   let ok=false;
   if(el.dataset.action==='delete-design'){
    const row=localDesigns.find(r=>r.id===el.dataset.id);
    const name=row?.pass?.title||row?.pass?.designName||row?.pass?.model||'';
    ok=await confirmDesignDelete({
     lang:locale(),
     title:zh?'确认删除这个设计？':'Delete this design?',
     message:name
      ?(zh?`「${name}」删除后将无法恢复，已创建的订单不受影响。`:`"${name}" will be permanently removed. Existing orders are not affected.`)
      :(zh?'删除后将无法恢复，已创建的订单不受影响。':'This design will be permanently removed. Existing orders are not affected.')
    });
   }else if(el.dataset.action==='delete-photo-draft'){
    ok=await confirmDesignDelete({
     lang:locale(),
     title:zh?'确认删除这条草稿？':'Delete this draft?',
     message:zh?'删除后将无法恢复，已创建的订单不受影响。':'This auto-saved draft will be permanently removed. Existing orders are not affected.'
    });
   }else if(el.dataset.action==='clear-auto-drafts'){
    const count=localPhotoDrafts.length;
    if(!count)return;
    ok=await confirmDesignDelete({
     lang:locale(),
     title:zh?`确认清空全部 ${count} 条自动草稿？`:`Clear all ${count} auto-drafts?`,
     message:zh?'清空后自动草稿将无法恢复，手动保存的作品会完整保留。':'Auto-drafts will be permanently removed. Manually saved designs remain untouched.'
    });
   }else if(el.dataset.action==='delete-selected-designs'){
    const count=myDesignsUI.selectedKeys.size;
    if(!count)return;
    ok=await confirmDesignDelete({
     lang:locale(),
     title:zh?`确认删除所选的 ${count} 个设计？`:`Delete ${count} selected ${count===1?'design':'designs'}?`,
     message:zh?'删除后将无法恢复，已创建的订单不受影响。':'These designs will be permanently removed. Existing orders are not affected.'
    });
   }
   if(!ok)return;
   passBusy=true;
   try{
    workspace.check();
    if(el.dataset.action==='delete-design'){
     await library.remove(el.dataset.id);await loadLocalDesigns();
     notify(zh?'设计已删除。':'Design deleted.');
    }else if(el.dataset.action==='delete-photo-draft'){
     await photoDraftLibrary.remove(el.dataset.id);await loadLocalDesigns();
     notify(zh?'草稿已删除。':'Draft deleted.');
    }else if(el.dataset.action==='clear-auto-drafts'){
     const removed=localPhotoDrafts.length;
     await photoDraftLibrary.clear();await loadLocalDesigns();
     notify(zh?`已清空 ${removed} 条自动草稿，手动保存的作品已完整保留。`:`Cleared ${removed} auto-drafts. Manually saved designs remain untouched.`);
    }else if(el.dataset.action==='delete-selected-designs'){
     const keys=[...myDesignsUI.selectedKeys];
     const designIds=keys.filter(k=>k.startsWith('design:')).map(k=>k.slice(7));
     const draftIds=keys.filter(k=>k.startsWith('photo-draft:')).map(k=>k.slice(12));
     await Promise.all([designIds.length?library.removeMany(designIds):Promise.resolve(),draftIds.length?photoDraftLibrary.removeMany(draftIds):Promise.resolve()]);
     myDesignsUI.selectedKeys.clear();myDesignsUI.selectMode=false;
     await loadLocalDesigns();
     notify(zh?`已删除所选 ${keys.length} 个设计。`:`Deleted ${keys.length} selected ${keys.length===1?'design':'designs'}.`);
    }
   }catch(error){notify(error.message);}
   finally{passBusy=false;render(true);}
   return;
  }
  if(el.dataset.action==='share-review-wallpaper'){
   event.preventDefault();
   if(!reviewPass){notify(locale()==='zh-CN'?'请先返回确认设计后再分享。':'Preview your design again before sharing.');return;}
   openDesignShare({
    design:reviewPass,
    model:reviewPass.model||state.model||'',
    key:`review:${reviewPass.id||Date.now()}`,
    lang:locale(),
    opener:el,
    check:()=>workspace.check(),
    onNotify:msg=>notify(msg),
   });
   return;
  }
  if(['save-local-design','continue-design-checkout','restore-design','refresh-designs','restore-legacy-draft','restore-photo-draft','print-design','print-photo-draft'].includes(el.dataset.action)){
   event.preventDefault();passBusy=true;
   try{
    workspace.check();
    if(el.dataset.action==='save-local-design'){
     if(!reviewPass)throw Error('Preview your design again before saving.');
     await library.save(reviewPass,phoneTemplate(reviewPass.model,reviewPass.phoneTemplateId));reviewSaved=true;
     notify(locale()==='zh-CN'?'设计已保存到「我的设计」。':'Design saved to My designs.');
    }else if(el.dataset.action==='continue-design-checkout'){
     if(!reviewPass)throw Error('Preview your design again before ordering.');
     if(!PRINT_AVAILABLE&&!state.editOrderId)throw Error('Printing is unavailable. Your local design can still be saved.');
     await refreshStockChoices();const available=stockSelection(reviewPass.model,reviewPass.caseMaterial);
     if(!available||available.templateId!==reviewPass.phoneTemplateId)throw Error('The phone template changed. Please review your design again.');
     assertCurrentColor(reviewPass,available);
     const pass=reviewPass;
     checkoutDraft={quantity:1,pass,step:(typeof kiosk!=='undefined'&&kiosk.active)||state.editOrderId?'pay':'delivery',fulfillmentType:(typeof kiosk!=='undefined'&&kiosk.active)?'pickup':orderBook.orders[state.editOrderId]?.fulfillmentType||checkoutDraft?.fulfillmentType||'pickup',phoneTemplate:phoneTemplate(pass.model,pass.phoneTemplateId),editId:state.editOrderId||null,requestKey:crypto.randomUUID(),revision:orderBook.orders[state.editOrderId]?.revision};
     await privateWrite('checkout-draft',checkoutDraft);reviewPass=null;go(checkoutDraft.step==='pay'?'checkout?step=pay':'checkout');
    }else if(el.dataset.action==='refresh-designs')await loadLocalDesigns();
    else if(el.dataset.action==='restore-design'){
     const row=localDesigns.find(row=>row.id===el.dataset.id);if(!row)throw Error('This saved design could not be found.');
     await restoreLocalDesign(row.pass);
    }else if(['print-design','print-photo-draft'].includes(el.dataset.action)){
     const photoDraft=el.dataset.action==='print-photo-draft';
     const row=(photoDraft?localPhotoDrafts:localDesigns).find(row=>row.id===el.dataset.id);if(!row)throw Error('This saved design could not be found.');
     await reviewSavedDesign(row,photoDraft);
    }else if(el.dataset.action==='restore-photo-draft'){
     const row=localPhotoDrafts.find(row=>row.id===el.dataset.id);if(!row)throw Error('This photo draft could not be found.');
     await restorePhotoDraft(row.snapshot);
    }else if(el.dataset.action==='restore-legacy-draft'){
     if(workspace.owner!=='guest')throw Error('Older browser drafts are separate from signed-in accounts.');
     const legacy=JSON.parse(localStorage.getItem('popomo-simple-v1')||'null');
     if(!legacy)throw Error('No older browser draft was found.');
     const photo=await readDesign('draft-photo');
     // Copy only validated design fields, never legacy identity, jobs or orders.
     const pass=createPersonalPass({...layoutSelection({...legacy,photo:legacy.source==='photo'?photo:''}),ai:null});
     await restoreLocalDesign(pass);
    }
   }catch(error){notify(error.message);}
   finally{passBusy=false;render(true);}
   return;
  }
  if(el.dataset.lookAction==='open'){openAIStudio();return;}
  if(el.dataset.lookAction==='close'){closeAIStudio();return;}
  if(el.dataset.lookAction==='zoom'){zoomAIStudio();return;}
  if(el.dataset.lookMode){const host=el.closest('.v35-ai-inline-root,.look-browser');if(!host)return;aiUi.lookMode=setLookMode(host,el.dataset.lookMode);updateLookImageState(host);return;}
  if(el.dataset.aiLookStep){
   const {group,index}=activeLook(state),next=group.looks[(index+Number(el.dataset.aiLookStep)+group.looks.length)%group.looks.length];
   state.aiExample=next.example.id;state.aiStyle=next.style.id;save();refreshAIStudio();return;
  }
  if(el.dataset.action==='reload-catalog'){location.reload();return;}
  if(el.dataset.action==='refresh-models'){await refreshStockChoices();render(true);return;}
  if(el.dataset.action==='open-canvas'){openCanvasEditor();return;}
  if(el.dataset.action==='close-canvas'){closeCanvasEditor();return;}
  if(el.dataset.action==='rotate-canvas-artwork'&&selectedArtwork){
   const target=artworkTarget();
   if(selectedArtwork==='all'){const phone=document.querySelector('.artwork-canvas .phone-case');target.artworkEdits=rotateGroup(target.artworkEdits,designFor(state.designId).layers,15,phone.clientWidth/phone.clientHeight);}
   else target.rotation=rotationFromPointer({rotation:target.rotation||0,startAngle:0,angle:Math.PI/12});
   save();updatePreview();return;
  }
  if(el.dataset.caseMaterial){const choice=stockSelection(state.model,el.dataset.caseMaterial);if(!choice)return;state.caseMaterial=choice.caseMaterial;state.phoneTemplateId=choice.templateId;syncDraftColor();colorNotice=false;reviewPass=null;selectSupplierTemplate(state.model,choice.templateId);phoneSettingsOpen=Boolean(choice.colors?.length);save();render(true);if(!phoneSettingsOpen)document.querySelector('.phone-settings-summary')?.focus({preventScroll:true});return;}
  if(el.dataset.phoneColor){const color=stockSelection(state.model,state.caseMaterial)?.colors?.find(c=>c.code===el.dataset.phoneColor);if(!color)return;state.phoneColor=structuredClone(color);colorNotice=false;reviewPass=null;save();phoneSettingsOpen=false;render(true);document.querySelector('.phone-settings-summary')?.focus({preventScroll:true});return;}
  if(el.dataset.quickFont){applyTextStyle('font',el.dataset.quickFont);return;}
  if(el.dataset.quickColor){applyTextStyle('color',el.dataset.quickColor);return;}
  if(el.dataset.addGraphic){
   const stickerId=el.dataset.addGraphic;
   if(extraArtwork().length>=20){notify('You can add up to 20 graphics and text elements.');return;}
   if(!stickers.some(a=>a.id===stickerId)||state.source==='photo'&&!state.photo&&!state.keepCollection)return;
   finishInlineText();
   recentStickerIds=[stickerId,...recentStickerIds.filter(id=>id!==stickerId)].slice(0,8);
   const offset=(extraArtwork().length%4)*4;
   const item={id:'extra-'+crypto.randomUUID(),type:'sticker',asset:stickerId,x:Math.min(76,48+offset),y:Math.min(76,45+offset),scale:100,rotation:0};
   extraArtwork().push(item);selectedArtwork=item.id;save();updatePreview();
   app.querySelectorAll('[data-add-graphic]').forEach(btn=>btn.classList.toggle('is-picked',btn.dataset.addGraphic===stickerId));
   return;
  }
  if(el.dataset.artworkItem){selectedArtwork=el.dataset.artworkItem;refreshArtworkControls();document.querySelector(`[data-artwork-item="${selectedArtwork}"]`)?.focus({preventScroll:true});return;}
  if(el.dataset.aiGroup){
   const group=activeLook(state).groups.find(g=>g.example.id===el.dataset.aiGroup);if(!group)return;
   const next=group.looks.find(l=>l.style.id===state.aiStyle)||group.looks[0];state.aiExample=next.example.id;state.aiStyle=next.style.id;save();refreshAIStudio({resetScroll:true});
   document.querySelector(`[data-ai-group="${CSS.escape(el.dataset.aiGroup)}"]`)?.focus({preventScroll:true});return;
  }
  if(el.dataset.aiView){aiUi.mode=setAIView(app,el.dataset.aiView);return;}
  if(el.dataset.reviewView){
   const mode=el.dataset.reviewView==='cutout'?'cutout':'case';
   const host=el.closest('.v35-review-case');
   if(host){host.dataset.reviewMode=mode;host.querySelectorAll('[data-review-view]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.reviewView===mode)));}
   return;
  }
  if(el.dataset.a3View){aiUi.mode=setA3View(app,el.dataset.a3View);return;}
   if(el.hasAttribute('data-a3-adjust-reset')){
   Object.assign(aiUi,syncA3CasePreview(app));
   el.closest('.studio-render-flow')?.querySelector('[data-a3-view="case"]')?.focus({preventScroll:true});
   return;
  }
  if(el.dataset.aiLookExample){
   const example=aiExamples.find(e=>e.id===el.dataset.aiLookExample),styleId=el.dataset.aiLookStyle;
   if(!example?.results[styleId])return;
   state.aiExample=example.id;state.aiStyle=styleId;effectPanelOpen=true;save();refreshAIStudio();
   document.querySelector(`[data-ai-look-example="${CSS.escape(example.id)}"][data-ai-look-style="${CSS.escape(styleId)}"]`)?.focus({preventScroll:true});return;
  }
  if(el.dataset.aiAction){await handleAI(el.dataset.aiAction);return;}
  if(el.dataset.source){
   if(el.dataset.source==='photo'){openPhotoPicker();return;}
   finishInlineText();
   selectedArtwork=null;state.source=el.dataset.source;editorPanels.collection=true;editorTool='base';editorToolsOpen=true;comparing=false;history.replaceState(null,'','#choose');save();render(true);return;
  }
  if(el.dataset.design||el.dataset.startDesign){
   event.preventDefault();const startFresh=Boolean(el.dataset.startDesign);
   const hadPhoto=!startFresh&&state.source==='photo'&&Boolean(state.photo);
   photoBusy=true;
   try{await selectCollectionDesign(el.dataset.design||el.dataset.startDesign,{startFresh});}
   catch(error){notify(error.message||'Your design could not be saved. Please try again.');return;}
   finally{photoBusy=false;}
   editorPanels.collection=false;editorTool='templates';history.replaceState(null,'',`#choose?design=${state.designId}`);render(!startFresh);(document.querySelector('[data-editor-panel=collection]>summary')||document.querySelector(`[data-design="${CSS.escape(state.designId)}"]`))?.focus({preventScroll:true});if(startFresh)notify('New design started. Previous edits cleared.');else if(hadPhoto)notify(locale()==='zh-CN'?'已切换为主题，点「照片」可随时切回原图。':'Switched to theme. Tap Photo anytime to restore your image.');
   return;
  }
  if(el.dataset.effect){state.effect=el.dataset.effect;comparing=false;effectPanelOpen=true;save();render(true);document.querySelector(`[data-effect="${state.effect}"]`)?.focus({preventScroll:true});return;}
  try {
    if(['refresh-stations','more-stations'].includes(el.dataset.action)){syncStationFinder();await stationFinder.refresh(el.dataset.action==='more-stations');return;}
    if(el.dataset.action==='open-station-picker'){showStationPicker();return;}
    if(el.dataset.action==='open-address-picker'){event.preventDefault();showAddressPicker('list');return;}
    if(el.dataset.action==='add-address'){event.preventDefault();showAddressPicker('form');return;}
    if(el.dataset.action==='edit-address'){event.preventDefault();showAddressPicker('form',{editId:el.dataset.addrId||selectedAddressId});return;}
    if(el.dataset.action==='toggle-promo-box'){event.preventDefault();promoExpanded=!promoExpanded;syncCheckoutPricingUI();document.querySelector('[data-action="toggle-promo-box"]')?.focus({preventScroll:true});return;}
    if(el.dataset.action==='locate-stations'){await requestStationLocation({force:true});return;}
    if(el.dataset.action==='scan-station'){
      if(kiosk.active)return;
      openStationScanner({lang:locale(),onScan:async (destination,{signal})=>{
        const url=new URL(destination),ids=scopeIds(url.search);
        await loadDeviceInfo({deviceId:ids.device_id,shopId:ids.shop_id});
        if(!signal.aborted)location.assign(url.href);
      }});return;
    }
    if(el.dataset.action==='kiosk-photo-transfer'){
      if(kiosk.active&&scannedStation&&!photoBusy&&!aiBusy&&!passBusy)openKioskPhotoTransfer({station:scannedStation,lang:locale(),onPhoto:receivePhoto});
      return;
    }
    if(el.dataset.action==='refresh-device-info'){if(passBusy)return;passBusy=true;render(true);try{scannedStation=await readScannedStation();}finally{passBusy=false;render(true);}return;}
    if(el.dataset.action==='confirm-pickup'){
      if(passBusy||!paymentOrder)return;passBusy=true;render(true);
      try{paymentOrder=await rememberOrder(await orderRequest(paymentOrder.id+'/fulfillment/',{method:'POST',body:{fulfillment_type:'pickup',confirmed:true}}));paymentError='';}
      catch(e){paymentError=e.message;notify(e.message);}
      finally{passBusy=false;render(true);}return;
    }
    if(['send-device-order','confirm-device-print'].includes(el.dataset.action)){
      if(passBusy)return;
      try{
        requireDisplayedOrder(paymentOrder,el.closest('[data-active-order]')?.dataset.activeOrder,location.hash);
        if(kiosk.active){
          const bound=paymentOrder.fulfillment;
          if(!scannedStation||!isPickup(paymentOrder)||
             (bound?.device_id&&bound.device_id!==scannedIds.device_id)||(bound?.shop_id&&bound.shop_id!==scannedIds.shop_id)){
            throw Error(locale()==='zh-CN'?'此订单不属于当前设备，请在原设备操作。':'This order is not assigned to this station.');
          }
        }
        passBusy=true;orderActionError='';render(true);
        if(el.dataset.action==='send-device-order')paymentOrder=await prepareDeviceOrder(paymentOrder,stockScope,{save:rememberOrder});
        else{await orderRequest(paymentOrder.id+'/confirm-print/',{method:'POST',body:{confirm:true}});paymentOrder=await refreshOrder(paymentOrder.id);}
        paymentError='';syncStationFinder();schedulePaymentPoll();
      }catch(e){orderActionError=e.message;notify(e.message);}finally{passBusy=false;render(true);}return;
    }
    if(el.dataset.action==='toggle-library'){libraryExpanded=!libraryExpanded;render(true);return;}
    if(el.dataset.action==='edit-text'){if(inlineTextId)finishInlineText();else beginInlineText();return;}
    if(el.dataset.action==='text-submit'){
     if(extraArtwork().length>=20){notify('You can add up to 20 graphics and text elements.');return;}
     finishInlineText();
     const item={id:'extra-'+crypto.randomUUID(),type:'text',...textDraft,text:'Your text',x:50,y:65,scale:100,rotation:0};extraArtwork().push(item);selectedArtwork=item.id;save();updatePreview();openCanvasEditor();beginInlineText();return;
    }
    if(el.dataset.action==='delete-artwork'){deleteSelectedArtwork();return;}
    if(el.dataset.action==='duplicate-artwork'){duplicateSelectedArtwork();return;}
    if(el.dataset.action==='reset-artwork'){
     if(selectedArtwork==='photo'){state.photoPlacement={x:50,y:50,scale:100,rotation:0};state.zoom=100;state.x=50;state.y=50;save();updatePreview();return;}
     if(selectedArtwork?.startsWith('extra-')){Object.assign(artworkTarget(),{x:50,y:55,scale:100,rotation:0});save();updatePreview();return;}
if(selectedArtwork==='all'){const layout=artworkLayout();layout.zoom=100;layout.x=50;layout.y=50;for(const id of Object.keys(layout.artworkEdits))resetPresetLayer(id);}else resetPresetLayer(selectedArtwork);save();updatePreview();refreshArtworkControls();}
    if(el.dataset.action==='center-artwork'){const target=artworkTarget();target.x=50;target.y=50;save();updatePreview();refreshArtworkControls();}
    if(el.dataset.action?.startsWith('nudge-')){const direction=el.dataset.action.slice(6),key=['left','right'].includes(direction)?'x':'y',delta=['left','up'].includes(direction)?-5:5,target=artworkTarget();setArtwork(key,Math.max(0,Math.min(100,target[key]+delta)));render(true);}
    if(el.dataset.action==='compare'){comparing=!comparing;render(true);document.querySelector('[data-action="compare"]')?.focus({preventScroll:true});}
    if(el.dataset.action==='reset-crop'){state.zoom=100;state.x=50;state.y=50;save();render(true);}
    if(['edit-pass','new-order-from-pass'].includes(el.dataset.action)){
      event.preventDefault();const current=orderForCode(orderBook,state.pass.code);if(current?.server){const latest=await refreshOrder(current.id);state.pass=latest.pass;}const p=state.pass;orderBook=await readDesign('print-orders-v1')||freshOrders();const order=orderForCode(orderBook,p.code);selectedArtwork=null;if(p.source==='collection')state.artworkLayouts[p.designId]={zoom:p.zoom,x:p.x,y:p.y,artworkEdits:structuredClone(p.artworkEdits||{}),addedArtwork:structuredClone(p.addedArtwork||[])};state.editOrderId=el.dataset.action==='edit-pass'&&order?.mode==='demo'&&order?.status==='paid'?order.id:null;
      const restoredFrame=p.frame||passFrames[p.code]||'none';
      if(p.version===2){if(p.source==='photo')await privateWrite('draft-photo',p.photo);Object.assign(state,{source:p.source,designId:p.designId,model:p.model,caseMaterial:p.caseMaterial||'',frame:LIVE_FRAMES.some(([id])=>id===restoredFrame)?restoredFrame:'none',phoneTemplateId:p.phoneTemplateId,phoneColor:p.phoneColor||null,photo:p.source==='photo'?p.photo:state.photo,effect:p.effect,intensity:p.intensity,zoom:p.zoom,x:p.x,y:p.y,ai:p.ai||null,photoOrigin:'upload',...(p.source==='photo'?{photoArtwork:structuredClone(p.addedArtwork||[]),photoPlacement:structuredClone(p.photoPlacement||null),keepCollection:Boolean(p.collectionLayout)}:{})});}
      else Object.assign(state,{source:'collection',designId:p.designId,model:p.model,caseMaterial:'',frame:'none',phoneColor:null,effect:'original'});
      activeFrame=state.frame;
      if(!phoneModels.includes(state.model))state.model='';
      if(stockCatalogStatus==='ready'&&!stockSelection(state.model,state.caseMaterial))state.caseMaterial='';
      state.phoneTemplateId=stockSelection(state.model,state.caseMaterial)?.templateId;selectSupplierTemplate(state.model,state.phoneTemplateId);syncDraftColor();
      if(p.source==='photo'&&p.collectionLayout)state.artworkLayouts[p.designId]={...structuredClone(p.collectionLayout),addedArtwork:structuredClone(p.addedArtwork||[])};
      comparing=false;effectPanelOpen=false;editorTool=state.source==='photo'?'photo':'templates';editorToolsOpen=true;save();go('choose');
    }
    if(el.dataset.action==='copy-code'){
      try{await navigator.clipboard.writeText(state.pass.code);notify('Design code copied.');}
      catch{notify('Your design code: '+state.pass.code);}
    }
    if(el.dataset.action==='view-order'){const target=await savedOrderRoute(el.dataset.id);go(target+(['printer','nearby'].includes(el.dataset.orderSection)?(target.includes('?')?'&':'?')+'section='+el.dataset.orderSection:''));}
    if(el.dataset.action==='cancel-order'){const order=orderForCode(orderBook,state.pass.code);if(order?.server){await orderAction(order,'cancel');notify('Test order cancelled. No money was charged.');render(true);}}
    if(el.dataset.action==='filter-orders'){orderFilter=el.dataset.filter;orderPage=1;entryOrders=null;await navigate();}
    if(el.dataset.action==='orders-page'){orderPage=Number(el.dataset.page);await navigate();}
    if(el.dataset.action==='refresh-orders'||el.dataset.action==='refresh-payment')await navigate();
    if(el.dataset.action==='pay-provider'){if(passBusy)return;passBusy=true;paymentError='';render(true);try{await openPaymentCheckout(el.dataset.id);}catch(e){paymentError=e.message;}finally{passBusy=false;render(true);}}
    if(el.dataset.action==='mock-advance-order'){if(passBusy)return;passBusy=true;paymentError='';render(true);try{const next=await advanceLocalMockOrder(el.dataset.id);if(next){paymentOrder=next;state.pass=next.pass;save();const isC=next.fulfillmentType==='courier';notify(next.status==='printing'?(locale()==='zh-CN'?(isC?'已切换为工厂制作中。':'已开始模拟打印。'):(isC?'Order moved to crafting.':'Simulated printing started.')):(locale()==='zh-CN'?(isC?'订单已标记为送达完成！':'订单已标记为打印完成！'):(isC?'Order marked as delivered!':'Order marked as printed & complete!')));}}catch(e){paymentError=e.message;}finally{passBusy=false;render(true);}}
    if(el.dataset.action==='mock-reset-order'){if(passBusy)return;passBusy=true;paymentError='';render(true);try{const next=await resetLocalMockOrder(el.dataset.id);if(next){paymentOrder=next;state.pass=next.pass;save();notify(locale()==='zh-CN'?'已重置为已付款状态。':'Reset order to paid status.');}}catch(e){paymentError=e.message;}finally{passBusy=false;render(true);}}
  } catch(error){notify(error.message||'Your design could not be saved. Please try again.');}
});
document.querySelector('.skip-link').addEventListener('click',event=>{event.preventDefault();document.querySelector('#main')?.focus();});
let stockRefreshedAt=Date.now();
async function refreshStockChoices(){
 const before=JSON.stringify(phoneModels.map(model=>stockSelection(model))),beforeStatus=stockCatalogStatus;
 ensureStockCatalog(await loadStockCatalog(undefined,stockScope));stockRefreshedAt=Date.now();
 if(stockCatalogStatus==='ready'&&state.model&&!phoneModels.includes(state.model)){state.model='';state.caseMaterial='';state.phoneTemplateId=undefined;save();}
 if(stockCatalogStatus==='ready'){
  const previousMaterial=state.caseMaterial;
  if(!stockSelection(state.model,state.caseMaterial))state.caseMaterial=stockScope&&!state.editOrderId?defaultCaseMaterial(stockSelection(state.model)):'';
  state.phoneTemplateId=stockSelection(state.model,state.caseMaterial)?.templateId;
  selectSupplierTemplate(state.model,state.phoneTemplateId);
  if(previousMaterial!==state.caseMaterial){syncDraftColor();save();}
 }
 if(stockCatalogStatus==='ready'&&(state.phoneColor||stockSelection(state.model,state.caseMaterial)?.colors?.length)){syncDraftColor();save();}
 return before!==JSON.stringify(phoneModels.map(model=>stockSelection(model)))||beforeStatus!==stockCatalogStatus;
}
async function loadCheckoutPaymentConfig(fType,currentNavId,{background=false}={}){
 if(!background){paymentConfig=null;paymentError='';paymentLoading=true;render(true);}
 else if(!paymentConfig){paymentError='';paymentLoading=true;}
 const [config,account]=await Promise.allSettled([getPaymentConfig(fetch,undefined,fType),syncAIAccount()]);
 if(currentNavId!==navigationId)return;
 paymentLoading=false;
 if(typeof kiosk!=='undefined'&&kiosk.active){
  if(config.status==='fulfilled'&&kioskPaymentAvailable(config.value,devicePrinting.simulated)&&scannedStation){
   paymentConfig=config.value;
   paymentError=account.status==='rejected'?account.reason.message:'';
  }else{
   paymentError=locale()==='zh-CN'?'当前设备的真实支付渠道暂未就绪，请稍后重试。':'Live checkout is unavailable for this station. Please try again later.';
  }
 }else if(config.status==='fulfilled'&&(config.value?.available||!(typeof isLocalPreviewHost!=='undefined'&&isLocalPreviewHost))){
  paymentConfig=config.value;
  paymentError=account.status==='rejected'?account.reason.message:'';
  if(typeof checkoutPaymentCache!=='undefined'&&typeof checkoutPaymentCache?.set==='function')checkoutPaymentCache.set(cachedPaymentKey(fType),config.value);
 }else if(typeof isLocalPreviewHost!=='undefined'&&isLocalPreviewHost&&(!config.reason?.status||config.reason.status>=500||config.reason.status===404)){
  localMockBackend=true;
  const printAmt=(PRINT_PRICE_CENTS/100).toFixed(2),shipAmt='0.00',totalAmt=printAmt;
  paymentConfig=fType==='courier'
   ? {provider:'stripe',mode:'test',available:true,fulfillment_type:'courier',quote:{version:1,currency:'USD',print_amount:printAmt,shipping_amount:shipAmt,total_amount:totalAmt},localMock:true}
   : {provider:'stripe',mode:'test',available:true,fulfillment_type:'pickup',localMock:true};
  paymentError='';
 }else{
  paymentConfig=null;paymentError=config.reason?.message||t('Payment is unavailable. Please reload and try again.');
 }
}
setInterval(async()=>{if(document.hidden||passBusy||photoBusy||aiBusy||canvasExpanded||(stockCatalogStatus==='ready'&&Date.now()-stockRefreshedAt<60000))return;const changed=await refreshStockChoices();if(changed&&(location.hash.startsWith('#choose')||location.hash.startsWith('#design')))render(true);},10000);
async function navigate({useInitialAccount=false}={}){
 let verifiedNoticeOrder=null;
 const currentNavigation=++navigationId;
 const [rawRoute,query='']=location.hash.slice(1).split('?');const route=rawRoute==='design'?'choose':rawRoute;const params=new URLSearchParams(query);
 if(['choose','review','ai','my-designs','pass','orders','payment'].includes(route))try{await syncAIAccount();}catch(error){if(currentNavigation!==navigationId)return;customerUI.error=error.message;}
 // Identity reads may finish after a newer navigation has already rendered.
 // Retire the old route before it can restart loading or consume entry data.
 if(currentNavigation!==navigationId)return;
 if(!workspace.active&&route!=='account'){render();return;}
 if(route==='choose'){reviewPass=null;reviewSaved=false;await refreshStockChoices();if(currentNavigation!==navigationId)return;}
 if(route==='review'&&params.get('from')==='checkout'&&!checkoutDraft){go('checkout');return;}
 if(route==='review'&&params.get('from')!=='checkout'&&!reviewPass){try{const prepared=await prepareDesignReview({...state});if(currentNavigation!==navigationId)return;reviewPass=prepared;reviewSaved=false;}catch(error){if(currentNavigation!==navigationId)return;notify(error.message);go('choose');return;}}
 if(route==='my-designs'){localDesigns=[];localDesignBusy=true;myDesignsUI.visibleCount=typeof DESIGNS_PAGE_SIZE==='number'?DESIGNS_PAGE_SIZE:12;myDesignsUI.selectMode=false;myDesignsUI.selectedKeys=new Set();render(true);await loadLocalDesigns();}
 if(typeof kiosk!=='undefined'&&kiosk.active&&!invalidKiosk&&!membership.authenticated&&!devicePrinting.simulated){
  if(route==='orders'){go('account?next=orders');return;}
  if(['choose','review','checkout','payment'].includes(route)){go('account?next=design');return;}
 }
 if(route==='account'){
  if(typeof kiosk!=='undefined'&&kiosk.active&&['orders','design'].includes(params.get('next')))customerUI.next=params.get('next');
  customerUI.loading=true;
  customerUI.unavailable=false;
  try{
   if(useInitialAccount){
    if(!workspace.active)throw Error('Sign-in options are unavailable');
   }else await syncAIAccount();
   if(currentNavigation!==navigationId)return;
   if(params.has('social')){
    customerUI.next=params.get('next')==='ai'?'ai':'choose';
    customerUI.error=socialReturnMessage(params.get('social'));
    if(params.get('social')==='verify_email')customerUI.error='';
    history.replaceState(null,'',location.pathname+location.search+'#account');
   }
   if(membership.socialPending&&!customerUI.email)customerUI.email=membership.socialPending.email||'';
   if(membership.authenticated)await Promise.all([loadCustomerCredits(true),syncSavedAddresses(currentNavigation),syncProfileAvatar(currentNavigation)]);
  }catch{
   if(currentNavigation!==navigationId)return;
   customerUI.unavailable=true;
  }finally{
   if(currentNavigation===navigationId)customerUI.loading=false;
  }
 }else if(route==='membership'){
  try{await syncAIAccount();}catch(error){if(currentNavigation===navigationId)customerUI.error=error.message;}
 }
 if(currentNavigation!==navigationId)return;
 stopPaymentPolling();paymentPollCount=0;
 if(route==='checkout'){
  await syncSavedAddresses(currentNavigation);
  if(currentNavigation!==navigationId)return;
  if(checkoutDraft){
   const kioskOrEdit=(typeof kiosk!=='undefined'&&kiosk.active)||Boolean(checkoutDraft.editId);
   const urlStep=params.get('step');
   checkoutDraft.step=kioskOrEdit?'pay':(urlStep==='pay'?'pay':'delivery');
  }
  const fType=checkoutDraft?.fulfillmentType||'pickup';
  const isDeliveryStep=checkoutDraft?.step==='delivery';
  syncStationFinder();
  if(isDeliveryStep){paymentConfig=null;paymentError='';paymentLoading=true;render(true);}
  await loadCheckoutPaymentConfig(fType,currentNavigation,{background:isDeliveryStep});
  if(currentNavigation!==navigationId)return;
 }else paymentLoading=false;
 if(route==='payment'){
  const paymentHash=location.hash;paymentError='';orderActionError='';paymentOrder=null;render(true);
  try{const latest=await refreshOrder(params.get('order'));if(location.hash!==paymentHash)return;paymentOrder=latest;verifiedNoticeOrder=latest;state.pass=paymentOrder.pass;save();}
  catch(e){if(location.hash!==paymentHash)return;paymentError=e.message;}
  schedulePaymentPoll();
 }
 if(route==='pass'||route==='kiosk'){
   orderBook=await readDesign('print-orders-v1')||freshOrders();const order=state.pass&&orderForCode(orderBook,state.pass.code);
   if(currentNavigation!==navigationId)return;
   const detailRoute=route==='pass'&&providerOrderRoute(order);
   if(detailRoute){history.replaceState(null,'','#'+detailRoute);return navigate();}
   if(order?.server)try{const latest=await refreshOrder(order.id);verifiedNoticeOrder=latest;state.pass=latest.pass;if(state.job?.orderId===latest.id)state.job={...state.job,status:latest.status,pass:latest.pass};}catch(e){notify(e.message);}
 }
 if(route==='orders'){orderLoading=true;orderError='';render(true);try{if(entryOrderError)throw Error(entryOrderError);const data=await loadOrderHistory({request:typeof orderHistoryRequest==='function'?orderHistoryRequest:orderRequest,page:orderPage,filter:orderFilter,search:orderSearch,initial:entryOrders,alive:()=>currentNavigation===navigationId});if(currentNavigation!==navigationId)return;orderRows=data.results;orderHasMore=data.has_more;orderCounts=data.counts||null;orderError='';}catch(e){if(currentNavigation!==navigationId)return;orderError=e.message;}finally{if(currentNavigation===navigationId)orderLoading=false;entryOrders=null;entryOrderError='';}}
 const workId=params.get('design');
 const galleryEntry=route==='choose'&&params.get('from')==='works';
 const openStudio=params.get('studio')==='1'||galleryEntry&&params.get('studio')!=='0';
 if(galleryEntry){
  const sample=worksSample(workId);
  const template=designs.some(design=>design.id===workId);
  if(!sample&&!template){go('designs');return;}
  photoBusy=true;
  try{
   const image=sample?await loadAssetPhoto(sample.image):null;
   if(currentNavigation!==navigationId)return;
   finishInlineText();
   await photoDraftLibrary.save(state);
   if(currentNavigation!==navigationId)return;
   if(image){
    await privateWrite('draft-photo',image);
    if(currentNavigation!==navigationId)return;
    Object.assign(state,{source:'photo',photo:image,photoOrigin:'upload',ai:null,effect:'original',intensity:65,x:50,y:50,zoom:100});
    if(sample?.aiExample&&typeof exampleFor==='function'){
     const matchedExample=exampleFor(sample.aiExample);
     if(matchedExample?.id){
      state.aiExample=matchedExample.id;
      if(sample.aiStyle&&matchedExample.results?.[sample.aiStyle])state.aiStyle=sample.aiStyle;
     }
    }
    clearPreviousPhotoArtwork();
    editorTool='base';
   }else{
    await selectCollectionDesign(workId);
    editorTool='templates';
   }
   state.editOrderId=null;
   effectPanelOpen=openStudio;
   cropPanelOpen=false;
   save();
   history.replaceState(null,'',image?'#choose?source=photo':'#choose?design='+encodeURIComponent(workId));
  }catch(error){
   if(currentNavigation===navigationId){notify(error.message||'The design could not be opened.');go('designs');}
   return;
  }finally{photoBusy=false;}
 }else if(route==='choose'&&designs.some(design=>design.id===workId)){state.designId=workId;state.source='collection';}
 if(route==='choose'&&params.get('source')==='photo'){
  // Only explicit fresh=1 discards an existing photo draft; studio=1 keeps it.
  if(params.get('fresh')==='1'){
   photoBusy=true;
   try{await clearPhotoDraft();state.editOrderId=null;}
   catch(error){notify(error.message||'Your design could not be saved. Please try again.');return;}
   finally{photoBusy=false;}
   if(currentNavigation!==navigationId)return;
   params.delete('fresh');
   const consumed=new URLSearchParams(params);consumed.delete('studio');
   history.replaceState(null,'',consumed.size?`#choose?${consumed}`:'#choose');
  }
  state.source='photo';
  if(!openStudio){state.keepCollection=false;editorTool='photo';editorToolsOpen=true;}
  save();
 }
 if(route==='choose'&&openStudio){
  effectPanelOpen=true;editorTool='base';editorToolsOpen=true;
  if(params.has('studio')){
   const consumed=new URLSearchParams(params);consumed.delete('studio');
   history.replaceState(null,'',consumed.size?`#choose?${consumed}`:'#choose');
  }
 }
 if(currentNavigation!==navigationId)return;
 syncStationFinder();
 if(route==='checkout'&&checkoutDraft?.step==='delivery'&&app.querySelector('.v35-checkout-unified'))syncCheckoutPricingUI();
 else{render();document.querySelector('#main')?.focus({preventScroll:true});}
 if(verifiedNoticeOrder)confirmOrderSuccess(verifiedNoticeOrder,{returned:params.get('result')==='success'});
 if(route==='choose'&&openStudio)openAIStudio();
 if(route==='choose'&&!state.model&&typeof phoneModels!=='undefined'&&Array.isArray(phoneModels)&&phoneModels.length>0){
  const m=phoneModels[0];state.model=m;state.caseMaterial=defaultCaseMaterial(stockSelection(m));const c=stockSelection(m,state.caseMaterial);state.phoneTemplateId=c?.templateId;selectSupplierTemplate(m,state.phoneTemplateId);save();render(true);
 }
 if(route==='choose'&&params.get('step')==='model'){if(typeof modelPromptedThisSession!=='undefined')modelPromptedThisSession=true;openModelPicker();}
 if(route==='payment'&&params.get('section')==='nearby')showStationPicker();
 if(['payment','pass'].includes(route)&&params.get('section')==='printer')(document.querySelector('.device-fulfillment')||document.querySelector('#pickup-station-panel'))?.scrollIntoView({block:'start'});
}
const entryHash=location.hash;
const entry=await stationEntry({scope:stockScope,hash:entryHash,station:scannedStation});
if(entry&&location.hash===entryHash){
 entryOrderError=entry.error||'';
 let target=entry.route;
 if(entry.reference)try{target=await savedOrderRoute(entry.reference);}catch(error){target='orders';entryOrderError=error.message;}
 entryOrders=target==='orders'?(entry.data||null):null;
 if(location.hash===entryHash)history.replaceState(null,'','#'+target);
}
window.addEventListener('hashchange',navigate);
let sessionCheckBusy=false;
async function checkVisibleSession(){
 if(document.hidden||sessionCheckBusy||(customerUI.loading&&location.hash.split('?')[0]==='#account'))return;
 sessionCheckBusy=true;
 try{await syncAIAccount();}catch(error){customerUI.error=error.message;render(true);}
 finally{sessionCheckBusy=false;}
}
// Another tab can change the session. Block submissions during this check;
// keep the file input alive when the native picker returns window focus.
window.addEventListener('focus',checkVisibleSession);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkVisibleSession();});
window.addEventListener('resize',()=>{if(!artworkDrag)highlightArtwork();});
app.addEventListener('load',event=>{if(!artworkDrag&&event.target.closest?.('.artwork-canvas'))highlightArtwork();},true);
for(const type of ['load','error'])app.addEventListener(type,event=>{if(event.target.matches?.('.look-comparison img'))updateLookImageState(event.target.closest('.v35-ai-inline-root,.look-browser'));},true);
startVisiblePolling({interval:60000,enabled:()=>Boolean(pickupContext())&&!passBusy&&!stationFinder.state.busy,refresh:()=>stationFinder.refresh()});
await navigate({useInitialAccount:accountEntry&&location.hash===initialHash});

async function loadAssetPhoto(url){
 const response=await fetch(url);if(!response.ok)throw Error('The style sample could not be loaded. Please try again.');
 const blob=await response.blob();return importPhoto(new File([blob],'sample.png',{type:blob.type}));
}
async function mergeAIAccount(data){
 const owner=designOwner(data);
 if(!owner)throw Error('Your sign-in could not be verified. Please reload.');
 if(!workspace.active||owner!==workspace.owner){
  lockPrivateWorkspace();location.reload();
  throw Error('Your sign-in changed. Reloading your private workspace.');
 }
 if(membership.customer?.id!==data.customer?.id)Object.assign(customerUI,{ledger:[],ledgerNext:null,ledgerError:'',ledgerBusy:false,ledgerOpen:false});
 if(aiJob&&(aiJob.customerId&&aiJob.customerId!==data.customer?.id||aiJob.remoteId&&!aiJob.customerId)){aiJob=null;state.aiJobId=null;save();}
 membership=await privateUpdate('ai-membership-v1',a=>({...a,...data,jobs:a.customer?.id===data.customer?.id?a.jobs||{}:{}}),freshMembership());
 if(typeof syncProfileAvatar==='function')await syncProfileAvatar();
}
function lockPrivateWorkspace(){
 orderSuccessDialog?.close();
 if(typeof avatarDialog!=='undefined'&&avatarDialog){avatarDialog.close();avatarDialog=null;}
 if(typeof profileAvatar!=='undefined')profileAvatar=typeof fallbackAvatar==='string'?fallbackAvatar:'./assets/v35/avatar-popomo.svg';
 workspace.lock();
 // Keep committed data in its original namespace while removing private views.
 Object.assign(state,{photo:'',frame:'none',phoneColor:null,pass:null,job:null,ai:null,aiJobId:null,artworkLayouts:{},photoArtwork:[],photoPlacement:null,editOrderId:null});
 activeFrame='none';passFrames={};
 if(typeof checkoutPaymentCache!=='undefined'&&typeof checkoutPaymentCache?.clear==='function')checkoutPaymentCache.clear();
 reviewPass=null;reviewSaved=false;checkoutDraft=null;aiJob=null;localDesigns=[];localPhotoDrafts=[];if(typeof myDesignsUI==='object'&&myDesignsUI)myDesignsUI={filter:'all',query:'',visibleCount:typeof DESIGNS_PAGE_SIZE==='number'?DESIGNS_PAGE_SIZE:12,selectMode:false,selectedKeys:new Set()};orderRows=[];paymentOrder=null;orderBook=freshOrders();
 membership={...freshMembership(),server:true,authenticated:false,customer:null};
 Object.assign(customerUI,{email:'',codeSent:false,unavailable:true,ledger:[],ledgerNext:null,ledgerOpen:false});
}
async function syncAIAccount(){try{await mergeAIAccount(await getAIAccount());localMockBackend=false;}catch(error){if(workspace.owner==='guest'&&!membership.authenticated){localMockBackend=true;return;}lockPrivateWorkspace();throw error;}}
async function rememberLiveJob(job){
 job={...job,customerId:job.customerId||membership.customer?.id||null};
 membership=await privateUpdate('ai-membership-v1',a=>({...a,jobs:{...a.jobs,[job.id]:job}}),freshMembership());
 aiJob=job;state.aiJobId=job.id;save();
}
async function changeAIPhoneModel(model){
 if(aiBusy||photoBusy||passBusy||sessionCheckBusy||aiJob?.mode!=='live'||aiJob.status!=='awaiting_confirmation'||aiJob.remoteId||aiJob.submissionAttempted||model===aiJob.model)return;
 const jobId=aiJob.id;aiBusy=true;aiUi.error='';render(true);
 try{
  await syncAIAccount();workspace.check();await refreshStockChoices();
  if(!aiJob||aiJob.id!==jobId||aiJob.status!=='awaiting_confirmation'||aiJob.remoteId||aiJob.submissionAttempted)throw Error('This render has changed. Please review it again.');
  if(stockCatalogStatus!=='ready'||!phoneModels.includes(model))throw Error('This phone model is unavailable. Please choose again.');
  // Preserve the request key, photo and style. Changing a draft must not submit a render.
  const caseMaterial=defaultCaseMaterial(stockSelection(model)),choice=stockSelection(model,caseMaterial);
  if(!choice)throw Error('This station has no available case style for this phone model.');
  await rememberLiveJob({...aiJob,model,caseMaterial,phoneTemplateId:choice.templateId||''});
  Object.assign(state,{model,modelConfirmed:true,caseMaterial,phoneTemplateId:choice.templateId,phoneColor:null});
  modelPromptedThisSession=true;
  selectSupplierTemplate(model,state.phoneTemplateId);colorNotice=false;reviewPass=null;aiUi.accepted=false;save();
 }catch(error){aiUi.error=error.message;notify(error.message);}
 finally{aiBusy=false;render(true);document.querySelector('#ai-phone-model')?.focus({preventScroll:true});}
}
async function confirmAI(generation,accepted){
 if(aiBusy)return;
 if(!membership.authenticated){customerUI.next='ai';go('account');return;}
 aiBusy=true;aiUi.error='';aiUi.accepted=accepted;render(true);
 try{
  await syncAIAccount();workspace.check();
  if(generation){
   if(aiJob?.mode!=='live')throw Error('Choose your photo and start a new AI render.');
   if(!accepted)throw Error('Confirm using one AI generation first.');
   if(!aiJob.submissionAttempted){
    await refreshStockChoices();
    if(stockCatalogStatus!=='ready'||!phoneModels.includes(aiJob.model))throw Error('This phone model is unavailable. Please choose again.');
   }
   // Freeze model changes before sending: a timeout may already have reserved a credit.
   await rememberLiveJob({...aiJob,submissionAttempted:true});
   await rememberLiveJob(await submitLiveRender(aiJob,accepted));
   await syncAIAccount();
  }else await mergeAIAccount(await changeAIAccount('subscribe',accepted));
 }catch(error){aiUi.error=error.message||'The AI service could not be reached. Please try again.';notify(aiUi.error);}
 finally{aiBusy=false;render(true);if(location.hash==='#ai')document.querySelector('#main')?.focus({preventScroll:true});}
}
async function newAI(input){
 if(!AI_GENERATION_CONNECTED)throw Error('AI generation is not configured. Please contact the store.');
 const model=input.model||state.model;
 const selected=phoneTemplate(model,state.phoneTemplateId);
 const job=createLiveRender({...input,model,caseMaterial:state.caseMaterial||'standard',phoneTemplateId:selected?.id||''});
 if(aiJob?.mode==='live'&&aiJob.status==='awaiting_confirmation'&&!aiJob.remoteId)await rememberLiveJob({...aiJob,status:'cancelled'});
 Object.assign(aiUi,{mode:'case',compare:50,caseZoom:100,caseX:50,caseY:50,accepted:false,error:'',reconnecting:false});
 await rememberLiveJob(job);
 if(!membership.authenticated){customerUI.next='ai';go('account');}else go('ai');
}
let a3Drag=null;
app.addEventListener('pointerdown',event=>{
 const modelEl=event.target.closest('.studio-render-dialog .studio-case-model');
 if(!modelEl||event.button!==0||event.isPrimary===false)return;
 const rect=modelEl.getBoundingClientRect();
 a3Drag={el:modelEl,pointerId:event.pointerId,startX:event.clientX,startY:event.clientY,origX:aiUi.caseX??50,origY:aiUi.caseY??50,w:Math.max(60,rect.width),h:Math.max(120,rect.height)};
 modelEl.setPointerCapture?.(event.pointerId);
 event.preventDefault();
});
app.addEventListener('pointermove',event=>{
 if(!a3Drag||event.pointerId!==a3Drag.pointerId)return;
 const dx=event.clientX-a3Drag.startX,dy=event.clientY-a3Drag.startY;
 aiUi.caseX=Math.max(0,Math.min(100,Math.round(a3Drag.origX-(dx/a3Drag.w)*100)));
 aiUi.caseY=Math.max(0,Math.min(100,Math.round(a3Drag.origY-(dy/a3Drag.h)*100)));
 Object.assign(aiUi,syncA3CasePreview(app,{zoom:aiUi.caseZoom,x:aiUi.caseX,y:aiUi.caseY}));
 event.preventDefault();
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])app.addEventListener(type,event=>{
 if(a3Drag&&event.pointerId===a3Drag.pointerId){if(a3Drag.el.hasPointerCapture?.(event.pointerId))a3Drag.el.releasePointerCapture(event.pointerId);a3Drag=null;}
});
app.addEventListener('wheel',event=>{
 const modelEl=event.target.closest('.studio-render-dialog .studio-case-model');
 if(!modelEl)return;
 event.preventDefault();
 const step=event.deltaY<0?5:-5;
 aiUi.caseZoom=Math.max(100,Math.min(180,Math.round((aiUi.caseZoom??100)+step)));
 Object.assign(aiUi,syncA3CasePreview(app,{zoom:aiUi.caseZoom,x:aiUi.caseX,y:aiUi.caseY}));
},{passive:false});
let a3Pinch=null;
app.addEventListener('touchstart',event=>{
 const modelEl=event.target.closest('.studio-render-dialog .studio-case-model');
 if(!modelEl||event.touches.length!==2)return;
 a3Drag=null;
 const [t1,t2]=event.touches;
 a3Pinch={startDist:Math.max(1,Math.hypot(t1.clientX-t2.clientX,t1.clientY-t2.clientY)),startZoom:aiUi.caseZoom??100};
},{passive:true});
app.addEventListener('touchmove',event=>{
 if(!a3Pinch||event.touches.length!==2)return;
 event.preventDefault();
 const [t1,t2]=event.touches;
 const dist=Math.hypot(t1.clientX-t2.clientX,t1.clientY-t2.clientY);
 aiUi.caseZoom=Math.max(100,Math.min(180,Math.round(a3Pinch.startZoom*(dist/a3Pinch.startDist))));
 Object.assign(aiUi,syncA3CasePreview(app,{zoom:aiUi.caseZoom,x:aiUi.caseX,y:aiUi.caseY}));
},{passive:false});
for(const type of ['touchend','touchcancel'])app.addEventListener(type,event=>{
 if(a3Pinch&&event.touches.length<2)a3Pinch=null;
},{passive:true});
function openAIStyleGallery(){
 document.querySelector('.v35-ai-gallery-dialog')?.remove();
 const dialog=document.createElement('dialog');
 dialog.className='v35-ai-gallery-dialog';
 dialog.setAttribute('aria-label',locale()==='zh-CN'?'全部 AI 风格':'All AI Styles');
 let cat='all';
 const paint=()=>{dialog.innerHTML=aiStyleGalleryContent(state,locale(),cat);localize(dialog);};
 paint();
 document.body.append(dialog);
 dialog.addEventListener('click',event=>{
  if(event.target===dialog||event.target.closest('[data-gallery-close]')){dialog.close();return;}
  const catBtn=event.target.closest('[data-gallery-cat]');
  if(catBtn){cat=catBtn.dataset.galleryCat;paint();dialog.querySelector(`[data-gallery-cat="${CSS.escape(cat)}"]`)?.focus({preventScroll:true});return;}
  const card=event.target.closest('[data-gallery-pick-example]');
  if(card){
   state.aiExample=card.dataset.galleryPickExample;
   state.aiStyle=card.dataset.galleryPickStyle;
   save();dialog.close();
   if(location.hash.split('?')[0]==='#ai'){
    if(aiJob?.mode==='preview')startAIDemoFlow();
    else{effectPanelOpen=true;go('choose');}
   }else refreshAIStudio();
  }
 });
 dialog.addEventListener('close',()=>dialog.remove());
 dialog.showModal();
}
let aiDemoTimers=[];
function clearAIDemoTimers(){for(const id of aiDemoTimers)clearTimeout(id);aiDemoTimers=[];}
function startAIDemoFlow(){
 clearAIDemoTimers();
 const {group,look}=activeLook(state);if(!look)return;
 const origPhoto=state.source==='photo'&&state.photo?state.photo:group.original;
 const resPhotoReady=isPhoto(look.image)?Promise.resolve(look.image):loadAssetPhoto(look.image).catch(()=>look.image);
 const previewId='preview-'+Date.now();
 aiJob={id:previewId,mode:'preview',status:'queued',previewProgress:18,styleId:look.style.id,exampleId:look.example.id,model:state.model||phoneModels[0]||'iPhone 16 Pro',photo:origPhoto,resultPhoto:null,createdAt:Date.now()};
 Object.assign(aiUi,{mode:'case',caseZoom:100,caseX:50,caseY:50,compare:50,error:'',reconnecting:false});
 go('ai');render(true);
 const advance=(patch)=>{if(aiJob?.id!==previewId)return;aiJob={...aiJob,...patch};render(true);};
 aiDemoTimers.push(
  setTimeout(()=>advance({status:'generating',previewProgress:56}),900),
  setTimeout(()=>advance({status:'generating',previewProgress:86}),2100),
  setTimeout(()=>{resPhotoReady.then(dataUrl=>advance({status:'ready',previewProgress:100,resultPhoto:dataUrl}));},3200)
 );
}
async function handleAI(action){
 if(action==='upload'){openPhotoPicker();return;}
 if(action==='replace-photo'){
  if(document.querySelector('#photo-file')){openPhotoPicker();return;}
  if(photoBusy||aiBusy||passBusy)return;
  const picker=document.createElement('input');
  picker.type='file';picker.accept='image/jpeg,image/png,image/webp';
  picker.addEventListener('change',async()=>{
   const file=picker.files?.[0];
   if(!file)return;
   const ok=await receivePhoto(file);
   if(ok){clearAIDemoTimers();effectPanelOpen=true;go('choose');}
  },{once:true});
  picker.click();
  return;
 }
 if(action==='more-styles'){openAIStyleGallery();return;}
 if(action==='change-style'){clearAIDemoTimers();effectPanelOpen=true;go('choose');openAIStudio();return;}
 if(action==='demo-flow'||(action==='create'&&aiUi.demoAllowed&&!AI_GENERATION_CONNECTED)||(action==='retry'&&aiJob?.mode==='preview')){startAIDemoFlow();return;}
 if(action==='cancel'&&aiJob?.mode==='preview'){clearAIDemoTimers();aiJob=null;effectPanelOpen=true;go('choose');openAIStudio();return;}
 aiBusy=true;aiUi.error='';aiUi.busyAction=action;render(true);
 let afterAIRender=null;
 try{
  if(action==='cancel'){
   const unsubmitted=aiJob?.status==='awaiting_confirmation';
   if(aiJob?.mode==='live')await rememberLiveJob(await cancelLiveRender(aiJob));
   await syncAIAccount();
   if(unsubmitted)go('choose');
  }
  if(action==='stop-renewal'||action==='resume-renewal')await mergeAIAccount(await changeAIAccount(action,true));
  if(action==='sample'){
   const example=exampleFor(state.aiExample);const photo=await loadAssetPhoto(example.original);await privateWrite('draft-photo',photo);
   Object.assign(state,{photo,source:'photo',photoOrigin:example.origin,ai:null,effect:'original',intensity:65,zoom:100,x:50,y:50});clearPreviousPhotoArtwork();effectPanelOpen=true;save();render(true);
  }
  if(action==='create'){
   if(aiJob?.mode==='live'&&['queued','generating'].includes(aiJob.status)){go('ai');notify('Finish or cancel your current render before starting another.');}
   else await newAI({photo:state.photo,sourceKind:state.photoOrigin===exampleFor(state.aiExample).origin?'sample':'upload',styleId:state.aiStyle,exampleId:state.aiExample});
  }
  if(action==='retry')await newAI({photo:aiJob.photo,sourceKind:aiJob.sourceKind,styleId:aiJob.styleId,exampleId:aiJob.exampleId,model:state.model||aiJob.model});
  if(action==='refresh')await rememberLiveJob(await refreshLiveRender(aiJob));
  if(action==='share-wallpaper'){
   if(!aiJob?.resultPhoto)return;
   const photo=isPhoto(aiJob.resultPhoto)?aiJob.resultPhoto:await loadAssetPhoto(aiJob.resultPhoto);
   const model=aiJob.model||state.model||phoneModels[0]||'iPhone 16 Pro';
   const z=Math.max(100,Math.min(180,Number.isFinite(Number(aiUi.caseZoom))?Number(aiUi.caseZoom):100));
   const px=Math.max(0,Math.min(100,Number.isFinite(Number(aiUi.caseX))?Number(aiUi.caseX):50));
   const py=Math.max(0,Math.min(100,Number.isFinite(Number(aiUi.caseY))?Number(aiUi.caseY):50));
   const adjusted=z!==100||px!==50||py!==50;
   const design={
    source:'photo',
    photo,
    model,
    caseMaterial:aiJob.caseMaterial||state.caseMaterial||'standard',
    phoneColor:state.phoneColor||'',
    effect:'original',
    zoom:z,
    x:px,
    y:py,
    photoPlacement:adjusted?{x:px,y:py,scale:z,rotation:0}:generatedPhotoPlacement(aiJob),
    ai:{styleId:aiJob.styleId,jobId:aiJob.id,mode:aiJob.mode||'live'},
   };
   openDesignShare({design,model,key:`ai:${aiJob.id||'preview'}`,lang:locale(),onNotify:notify});
   return;
  }
  if(action==='apply'||action==='apply-and-review'){
   const toReview=action==='apply-and-review';
   const z=Math.max(100,Math.min(180,Number.isFinite(Number(aiUi.caseZoom))?Number(aiUi.caseZoom):100));
   const px=Math.max(0,Math.min(100,Number.isFinite(Number(aiUi.caseX))?Number(aiUi.caseX):50));
   const py=Math.max(0,Math.min(100,Number.isFinite(Number(aiUi.caseY))?Number(aiUi.caseY):50));
   const adjusted=z!==100||px!==50||py!==50;
   const goDirectCheckout=async()=>{
    const runCheckout=async()=>{
     if(!PRINT_AVAILABLE&&!state.editOrderId)throw Error('Printing is unavailable. Your local design can still be saved.');
     const pass=await prepareDesignReview({...state});
     const available=stockSelection(pass.model,pass.caseMaterial);
     if(!available||available.templateId!==pass.phoneTemplateId)throw Error('The phone template changed. Please review your design again.');
     assertCurrentColor(pass,available);
     checkoutDraft={quantity:1,pass,step:(typeof kiosk!=='undefined'&&kiosk.active)||state.editOrderId?'pay':'delivery',fulfillmentType:orderBook.orders[state.editOrderId]?.fulfillmentType||checkoutDraft?.fulfillmentType||'pickup',phoneTemplate:phoneTemplate(pass.model,pass.phoneTemplateId),editId:state.editOrderId||null,requestKey:crypto.randomUUID(),revision:orderBook.orders[state.editOrderId]?.revision};
     await privateWrite('checkout-draft',checkoutDraft);reviewPass=null;reviewSaved=false;comparing=false;go(checkoutDraft.step==='pay'?'checkout?step=pay':'checkout');
    };
    if(!state.model&&phoneModels.length)state.model=phoneModels[0];
    await runCheckout();
   };
   if(aiJob?.mode==='preview'&&aiJob.resultPhoto){
    const photo=isPhoto(aiJob.resultPhoto)?aiJob.resultPhoto:await loadAssetPhoto(aiJob.resultPhoto);
    await privateWrite('draft-photo',photo);
    Object.assign(state,{photo,source:'photo',keepCollection:false,photoOrigin:'upload',effect:'original',zoom:z,x:px,y:py,photoPlacement:adjusted?{x:px,y:py,scale:z,rotation:0}:null,ai:null});
    if(!phoneModels.includes(state.model)&&phoneModels.length)state.model=phoneModels.includes(aiJob.model)?aiJob.model:phoneModels[0];
    if(!state.caseMaterial)state.caseMaterial=defaultCaseMaterial(stockSelection(state.model))||'standard';
    effectPanelOpen=false;editorTool='stickers';editorToolsOpen=true;selectedArtwork='photo';save();
    if(toReview){
     try{await goDirectCheckout();return;}
     catch(err){notify(err.message||'Review your design before ordering.');go('choose');return;}
    }
    go('choose');notify(locale()==='zh-CN'?'已进入自定义二次编辑：可裁剪或更换图片，添加相框、贴纸与文字。':'Opened in Custom Design: crop or replace your photo, or add frames, stickers & text.');
    return;
   }
   if(aiJob?.mode!=='live')throw Error('Choose your photo and start a new AI render.');
   await rememberLiveJob(await refreshLiveRender(aiJob));
   if(!canApplyAIOrder(aiJob))throw Error('Wait until the render is ready before using its result.');
   if(aiJob.composition?.case_material&&aiJob.composition.case_material!==state.caseMaterial)throw Error('Choose the case style used for this AI image before applying it.');
   if(aiJob.model!==state.model)throw Error('Choose the phone model used for this AI image before applying it.');
   if(aiJob.composition?.template_id&&phoneTemplate(state.model,state.phoneTemplateId)?.id!==aiJob.composition.template_id)throw Error('The case template has changed. Choose the original template or generate a new image.');
   const photo=aiJob.resultPhoto;await privateWrite('draft-photo',photo);
   Object.assign(state,{photo,source:'photo',keepCollection:false,photoOrigin:'upload',effect:'original',zoom:z,x:px,y:py,photoPlacement:adjusted?{x:px,y:py,scale:z,rotation:0}:generatedPhotoPlacement(aiJob),ai:{styleId:aiJob.styleId,jobId:aiJob.id,mode:'live'}});
   effectPanelOpen=false;editorTool='stickers';editorToolsOpen=true;selectedArtwork='photo';save();
   if(toReview){
    try{await goDirectCheckout();return;}
    catch(err){notify(err.message||'Review your design before ordering.');go('choose');return;}
   }
   go('choose');notify(locale()==='zh-CN'?'已进入自定义二次编辑：可裁剪或更换图片，添加相框、贴纸与文字。':'Opened in Custom Design: crop or replace your photo, or add frames, stickers & text.');
  }
 }catch(error){aiUi.error=error.message||'The AI service could not be reached. Please try again.';notify(aiUi.error);}
 finally{aiBusy=false;aiUi.busyAction='';render(true);if(afterAIRender)afterAIRender();}
}
let pollBusy=false,pollErrors=0;
const autoSavedAiJobs=new Set();
async function autoSaveAiResultDraft(job){
 if(!job||job.status!=='ready'||!job.resultPhoto||autoSavedAiJobs.has(job.id))return;
 autoSavedAiJobs.add(job.id);
 try{
  const photo=isPhoto(job.resultPhoto)?job.resultPhoto:await loadAssetPhoto(job.resultPhoto);
  if(!isPhoto(photo))return;
  await photoDraftLibrary.save({
   ...state,
   model:job.model||state.model,
   caseMaterial:job.caseMaterial||state.caseMaterial,
   phoneTemplateId:job.phoneTemplateId||state.phoneTemplateId,
   source:'photo',
   photo,
   effect:'original',
   intensity:0,
   ai:{jobId:job.id,styleId:job.styleId,styleName:job.styleName,styleNameZh:job.styleNameZh},
  });
 }catch{autoSavedAiJobs.delete(job.id);}
}
setInterval(async()=>{
 if(!aiJob||aiJob.mode!=='live'||aiBusy||pollBusy||!(['queued','generating'].includes(aiJob.status)||aiJob.status==='ready'&&!aiJob.resultPhoto))return;
 pollBusy=true;const pollingJob=aiJob;
 try{
  const previous=aiJob.status,hadImage=Boolean(aiJob.resultPhoto);
  const updated=await refreshLiveRender(pollingJob);
  if(aiJob?.id!==pollingJob.id)return;
  await rememberLiveJob(updated);pollErrors=0;aiUi.reconnecting=false;
  if(previous!==aiJob.status||hadImage!==Boolean(aiJob.resultPhoto)){
   if(['ready','failed','cancelled'].includes(aiJob.status))try{await syncAIAccount();}catch{/* Show the finished image even if the balance refresh is unavailable. */}
   render(true);
   if(aiJob.status==='ready'){void autoSaveAiResultDraft(aiJob);notify('Your AI image is ready. Open AI studio to use it.');}
  }
 }catch{if(aiJob?.id===pollingJob.id){aiUi.reconnecting=true;if(++pollErrors===1)notify('We could not update your render. Reconnecting…');}}
 finally{pollBusy=false;}
},3000);

function showFeatureComingSoon(kind,label=''){
 document.querySelector('.v35-soon-dialog')?.remove();
 const zh=locale()==='zh-CN';
 const copy={
  'change-email':[zh?'换绑邮箱功能开发中':'Change email is coming soon',zh?'当前暂不支持在线修改或换绑登录邮箱。后续将支持新邮箱验证码校验换绑，敬请期待。':'Changing your sign-in email is currently in development and not available yet.'],
  'social-bind':[zh?`绑定 ${label} 功能开发中`:`Link ${label} is coming soon`,zh?`个人中心内直接绑定 ${label} 账号功能正在开发中。暂可继续使用当前邮箱或已有登录方式使用。`:`Linking ${label} from your account settings is currently in development.`],
  'social-unbind':[zh?`解绑 ${label} 功能开发中`:`Unlink ${label} is coming soon`,zh?`解除已绑定 ${label} 账号的流程正在开发中，当前暂不支持在线解绑，敬请期待。`:`Unlinking ${label} from your account settings is currently in development.`],
  'social-coming':[zh?`${label} 登录开发中`:`${label} sign-in is coming soon`,zh?`当前后端尚未接入 ${label} 第三方登录渠道，功能正在开发中，敬请期待。`:`${label} sign-in is currently in development and pending backend integration.`]
 }[kind]||[zh?'功能开发中':'Coming soon',zh?'该功能正在开发中，敬请期待。':'This feature is currently in development.'];
 const dialog=document.createElement('dialog');
 dialog.className='v35-soon-dialog';
 dialog.setAttribute('aria-label',copy[0]);
 dialog.innerHTML=`<div class="v35-soon-card"><p class="v35-kicker">${zh?'功能开发中':'IN DEVELOPMENT'}</p><h2>${esc(copy[0])}</h2><p>${esc(copy[1])}</p><div class="v35-soon-actions"><button type="button" class="button primary" data-soon-close>${zh?'我知道了':'Got it'}</button></div></div>`;
 document.body.append(dialog);
 dialog.addEventListener('click',e=>{if(e.target===dialog||e.target.closest('[data-soon-close]'))dialog.close();});
 dialog.addEventListener('close',()=>dialog.remove());
 dialog.showModal();
}
function showOAuthComingSoon(providerLabel){
 showFeatureComingSoon('social-coming',providerLabel);
}
function downloadHdWallpaper(src){
 const zh=locale()==='zh-CN';
 const img=new Image();
 img.crossOrigin='anonymous';
 img.onload=()=>{
  try{
   const w=1170,h=2532,canvas=document.createElement('canvas');
   canvas.width=w;canvas.height=h;
   const ctx=canvas.getContext('2d');
   ctx.fillStyle='#18071a';ctx.fillRect(0,0,w,h);
   const scale=Math.max(w/img.width,h/img.height),dw=img.width*scale,dh=img.height*scale;
   ctx.drawImage(img,(w-dw)/2,(h-dh)*0.32,dw,dh);
   const grad=ctx.createLinearGradient(0,0,0,520);
   grad.addColorStop(0,'rgba(24,7,26,0.42)');grad.addColorStop(1,'rgba(24,7,26,0)');
   ctx.fillStyle=grad;ctx.fillRect(0,0,w,520);
   const a=document.createElement('a');
   a.href=canvas.toDataURL('image/png');
   a.download='popomo-hd-wallpaper.png';
   a.click();
   notify(zh?'已导出高清锁屏壁纸 (1170×2532)。':'HD lockscreen wallpaper (1170×2532) downloaded.');
  }catch{
   const a=document.createElement('a');a.href=src;a.download='popomo-hd-wallpaper.png';a.target='_blank';a.rel='noopener';a.click();
   notify(zh?'已在新标签打开高清原图。':'Opened HD artwork for download.');
  }
 };
 img.onerror=()=>notify(zh?'高清壁纸导出失败，请稍后重试。':'Could not export HD wallpaper. Please try again.');
 img.src=src;
}
app.addEventListener('change',event=>{
 if(event.target.id!=='kiosk-s1-file')return;
 const file=event.target.files?.[0];
 if(!file)return;
 const reader=new FileReader();
 reader.onload=()=>{kioskS1.photo=String(reader.result||'');kioskS1.file=file;kioskS1.fileName=file.name;kioskS1.uploaded=false;kioskS1.error='';render(true);};
 reader.onerror=()=>{kioskS1.error=locale()==='zh-CN'?'照片读取失败，请重试。':'Could not read that photo. Please try again.';render(true);};
 reader.readAsDataURL(file);
});
app.addEventListener('click',async event=>{
 const modeBtn=event.target.closest('[data-workspace-mode]');
 if(modeBtn){
  event.preventDefault();
  if(modeBtn.dataset.workspaceMode==='ai'){if(!effectPanelOpen)openAIStudio();}
  else{if(effectPanelOpen)closeAIStudio();}
  return;
 }
 const soon=event.target.closest('[data-oauth-soon]');
 if(soon){event.preventDefault();showOAuthComingSoon(soon.dataset.oauthLabel||soon.dataset.oauthSoon);return;}
 const featureSoon=event.target.closest('[data-feature-soon]');
 if(featureSoon){event.preventDefault();showFeatureComingSoon(featureSoon.dataset.featureSoon,featureSoon.dataset.featureLabel||'');return;}
 const doodleBtn=event.target.closest('[data-action="open-doodle-studio"]');
 if(doodleBtn){
  event.preventDefault();
  openDoodleStudio({
   initialPhoto:state.photo||'',
   onApply:dataUrl=>{
    state.source='photo';state.photo=dataUrl;state.photoPlacement=null;state.zoom=100;state.x=50;state.y=50;
    save();render(true);
    notify(locale()==='zh-CN'?'已将手绘与相框应用到手机壳。':'Sketch & frame applied to your case.');
   }
  });
  return;
 }
 const promoBtn=event.target.closest('[data-action="apply-promo-code"]');
 if(promoBtn){
  event.preventDefault();
  const input=app.querySelector('#checkout-promo-code'),status=app.querySelector('[data-promo-status]');
  const code=String(input?.value||'').trim().toUpperCase(),zh=locale()==='zh-CN';
  if(!code){if(status)status.textContent=zh?'请先输入优惠码。':'Please enter a promo code first.';input?.focus();return;}
  if(status)status.textContent=zh?`优惠码「${code}」已记录，后端优惠码核销接口待对接，暂不抵扣金额。`:`Promo code "${code}" noted — backend coupon redemption API is pending integration.`;
  return;
 }
 const wpBtn=event.target.closest('[data-hd-wallpaper-download]');
 if(wpBtn){event.preventDefault();downloadHdWallpaper(wpBtn.dataset.hdWallpaperDownload);return;}
 const s1Btn=event.target.closest('[data-s1-action]');
 if(s1Btn){
  event.preventDefault();
  const act=s1Btn.dataset.s1Action,zh=locale()==='zh-CN';
  if(act==='pick'){app.querySelector('#kiosk-s1-file')?.click();return;}

  if(act==='send'){
   const transfer=new URLSearchParams(location.hash.split('?')[1]||'').get('transfer');
   if(transfer){
    if(kioskS1.busy||kioskS1.uploaded)return;
    if(!kioskS1.file){kioskS1.error=zh?'请先从相册选择照片。':'Choose a photo first.';render(true);return;}
    kioskS1.busy=true;kioskS1.error='';render(true);
    try{
     await uploadKioskPhoto(transfer,kioskS1.file,locale());
     kioskS1.uploaded=true;kioskS1.file=null;kioskS1.photo='';
    }catch(error){kioskS1.error=error.message;}
    finally{kioskS1.busy=false;render(true);}
    return;
   }
   return;
  }
 }
 const button=event.target.closest('[data-customer-action]');
 if(!button)return;event.preventDefault();await handleCustomer(button.dataset.customerAction);
});
async function handleCustomer(action,fields){
 if(action==='edit-name'){customerUI.editingName=true;customerUI.error='';customerUI.success='';render(true);const input=document.getElementById('customer-name');input?.focus({preventScroll:true});input?.select?.();return;}
 if(action==='cancel-name'){customerUI.editingName=false;customerUI.error='';render(true);return;}
 if(action==='edit-portrait'){
  if(avatarDialog||typeof openAvatarDialog!=='function')return;
  const zh=locale()==='zh-CN';
  avatarDialog=openAvatarDialog({
   currentAvatar:profileAvatar,
   lang:locale(),
   onSave:async nextAvatar=>{
    const safe=typeof nextAvatar==='string'&&/^(?:\.\/|\/(?!\/)|data:image\/)/.test(nextAvatar)?nextAvatar:fallbackAvatar;
    if(workspace.active)await privateWrite('profile-avatar-v1',safe);
    profileAvatar=safe;
    render(true);
    notify(zh?'头像已更新。':'Avatar updated.');
   },
   onReset:async()=>{
    if(workspace.active)await privateWrite('profile-avatar-v1',fallbackAvatar);
    profileAvatar=fallbackAvatar;
    render(true);
    notify(zh?'已恢复默认头像。':'Default avatar restored.');
   },
   onClose:()=>{
    avatarDialog=null;
    document.querySelector('[data-customer-action="edit-portrait"]')?.focus({preventScroll:true});
   }
  });
  return;
 }
 if(action==='manage-addresses'){showAddressPicker('list',{fromAccount:true});return;}
 if(action==='add-address'){showAddressPicker('form',{fromAccount:true});return;}
 if(action==='credits-toggle'){customerUI.ledgerOpen=!customerUI.ledgerOpen;render(true);return;}
 if(action==='credits-more'||action==='credits-refresh'){const loading=loadCustomerCredits(action==='credits-refresh');render(true);await loading;render(true);return;}
 if(customerUI.busy)return;
 if(action==='change-email'){customerUI.codeSent=false;customerUI.error='';render(true);return;}
 customerUI.busy=true;customerUI.error='';customerUI.success='';
 if(action==='send')customerUI.email=String(fields.get('email')||'').trim();
 const code=String(fields?.get('code')||'').trim();
 render(true);
 try{
  if(action==='social-google'||action==='social-facebook'){
   save();
   const url=await startSocialLogin(action.slice(7),{next:customerUI.next,search:location.search});
   location.assign(url);return;
  }else if(action==='cancel-social'){
   await signOutCustomer();customerUI.email='';customerUI.codeSent=false;await syncAIAccount();
  }else if(action==='profile'){
   await updateCustomerName(String(fields.get('displayName')||'').trim());await syncAIAccount();customerUI.editingName=false;customerUI.success=locale()==='zh-CN'?'个人资料已保存。':'Your profile has been saved.';
  }else if(action==='send'||action==='resend'){
   await sendEmailCode(customerUI.email);customerUI.codeSent=true;customerUI.resendAt=Date.now()+60000;
   clearTimeout(resendTimer);resendTimer=setTimeout(()=>{const button=app.querySelector('[data-customer-action="resend"]');if(button&&!customerUI.busy)button.disabled=false;},60000);
  }else if(action==='verify'){
   await verifyEmailCode(customerUI.email,code);
   if(kiosk.active){
    const next=customerUI.next==='orders'?'orders':'choose?step=model&source=photo';
    lockPrivateWorkspace();
    const destination=new URL(location.href);destination.hash=next;history.replaceState(null,'',destination);location.reload();
    return;
   }
   await syncAIAccount();customerUI.codeSent=false;
   customerUI.busy=false;go(customerUI.next==='ai'&&aiJob?'ai':'choose');
  }else if(action==='logout'){
   try{await signOutCustomer();}finally{lockPrivateWorkspace();}
   location.reload();return;
  }
 }catch(error){const msg=error.message||'Sign-in could not be reached. Please try again.';customerUI.error=typeof t==='function'?t(msg):msg;}
 finally{customerUI.busy=false;render(true);if(customerUI.codeSent)document.getElementById('customer-code')?.focus({preventScroll:true});}
}
async function loadCustomerCredits(reset=false){
 if(!membership.authenticated||customerUI.ledgerBusy)return;
 const id=membership.customer.id;customerUI.ledgerBusy=true;customerUI.ledgerError='';
 try{const data=await getCustomerCredits(reset?null:customerUI.ledgerNext);if(membership.customer?.id===id){customerUI.ledger=reset?data.results:[...customerUI.ledger,...data.results];customerUI.ledgerNext=data.nextCursor;}}
 catch(error){if(membership.customer?.id===id)customerUI.ledgerError=error.message;}
 finally{if(membership.customer?.id===id)customerUI.ledgerBusy=false;}
}
}

// A failed startup must not install navigation, polling, or business handlers.
// Reload retries the original URL and session without deleting browser data.
if(await startStorefront()==='storage-unavailable')showStorageStartupError(document.querySelector('#app'));
