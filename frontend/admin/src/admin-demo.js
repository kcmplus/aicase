// Local development fixtures. Records and edits live in this browser tab's memory.
const pageSize = 20;
const now = Date.now();
const timestamp = minutesAgo => new Date(now - minutesAgo * 60_000).toISOString();
const brandNames = [
  ['apple','Apple'],['samsung','Samsung'],['google','Google'],['huawei','华为'],
  ['xiaomi','小米'],['oppo','OPPO'],['vivo','vivo'],['honor','荣耀'],
  ['oneplus','一加'],['realme','真我'],['motorola','Motorola'],['nothing','Nothing'],
  ['sony','Sony'],['asus','ASUS'],['meizu','魅族'],['zte','中兴'],
  ['nubia','努比亚'],['redmi','Redmi'],['iqoo','iQOO'],['lenovo','联想'],
  ['sharp','Sharp'],['nokia','Nokia'],['htc','HTC'],['tcl','TCL'],
];
const brands = brandNames.map(([code,name],index)=>({id:8101+index,code,name,sort_order:(index+1)*10,active:index<19}));
const families = [
  [0,'iPhone 17 Pro Max'],[0,'iPhone 17 Pro'],[0,'iPhone Air'],[0,'iPhone 16 Pro'],
  [0,'iPhone 16'],[0,'iPhone 16e'],[1,'Galaxy S25 Ultra'],[1,'Galaxy S25'],
  [1,'Galaxy Z Flip7'],[2,'Pixel 10 Pro'],[2,'Pixel 10'],[3,'Mate 80 Pro'],
  [4,'小米 17 Pro'],[5,'Find X9 Pro'],[6,'vivo X300 Pro'],[7,'荣耀 Magic8'],
];
const phoneModels=families.map(([brand,name],index)=>({id:8301+index,name,brand,active:index!==14,print_ready:index%5!==3}));
const connections=[
  {id:8501,name:'华东供应商连接',shop_id:'DEMO-EAST',active:true},
  {id:8502,name:'华南供应商连接',shop_id:'DEMO-SOUTH',active:true},
  {id:8503,name:'联调供应商连接',shop_id:'DEMO-LAB',active:false},
];
const locations=[
  ['上海静安体验店','静安体验店 · 一楼服务台'],['杭州湖滨体验店','湖滨体验店 · 二楼入口'],
  ['苏州中心门店','苏州中心店 · 三楼收银区'],['南京新街口门店','新街口门店 · 南门旁'],
  ['广州天河体验店','天河体验店 · 一楼东门'],['深圳南山门店','南山门店 · 二楼中庭'],
  ['佛山岭南门店','岭南门店 · 一楼展区'],['东莞松山湖门店','松山湖门店 · 服务台旁'],
  ['华东备机','华东仓 · 样机区'],['打印联调设备','测试区 · 维护台'],
];
function deviceRecord(id,name,location,connection,index){
  const active=index<8;
  const health=index===2?'failed':index>7?'never':'success';
  return {
    id,name,location_note:location,active,
    connection:connection.id,connection_active:connection.active,shop_id:connection.shop_id,
    vendor_device_id:'DEMO-'+String(index+1).padStart(3,'0'),
    revision:1,name_source:index%3===0?'manual':'supplier',location_source:index%4===0?'manual':'supplier',
    installation_note:'',supplier_coordinate_type:'',provider_profile:{device_name:name,device_num:'PC-'+(1201+index),address:location},
    display_identity:{name,location},provider_profile_at:timestamp(10+index*4),
    sync_status:health,stale:index===3,sync_message:health==='failed'?'设备响应超时，保留上次快照':health==='success'?'库存快照更新成功':'',
    last_success_at:health==='never'?null:timestamp(4+index*9),
  };
}
const devices=locations.map(([name,location],index)=>deviceRecord(8601+index,name,location,connections[index<4?0:index<9?1:2],index));
const products=families.flatMap(([brand,model],index)=>['standard','magnetic'].map((material,variant)=>{
  const id=8701+index*2+variant;
  const modelId=material==='magnetic'&&index%5===3?null:phoneModels[index].id;
  return {
    id,goods_id:'DEMO-SKU-'+String(id-8700).padStart(4,'0'),connection:connections[Number(index>=8)].id,brand_name:brandNames[brand][1],
    name:model+' '+(material==='magnetic'?'磁吸透明壳':'透明手机壳'),display_name:'',
    case_material:material,specs:[{spec_name:'版本',spec_value:material==='magnetic'?'磁吸款':'普通款'},{spec_name:'颜色',spec_value:'透明'}],
    phone_model:modelId,active:!!modelId&&index%6!==4,updated_at:timestamp(20+id-8701),
  };
}));
function productView(row){
  const model=phoneModels.find(item=>item.id===row.phone_model);
  return {...row,connection_name:connections.find(item=>item.id===row.connection)?.name,
    phone_model_name:model?.name||'',print_ready:!!model?.print_ready,
    publication_notes:!model?['尚未关联机型']:!row.active?['商品已停用']:[]};
}

const stocks=products.flatMap((product,index)=>[index%8,(index+3)%8].map((deviceIndex,offset)=>{
  const quantity=(index*7+offset*4)%19;
  const id=8901+index*2+offset;
  const observed_at=timestamp(index%7===0?34+offset:3+index%10);
  const half=Math.floor(quantity/2);
  const lanes=[
    {lane_number:'A'+(index%6+1),vendor_record_id:'L-'+id+'-1',stock:half,observed_at},
    {lane_number:'B'+(index%6+1),vendor_record_id:'L-'+id+'-2',stock:quantity-half,observed_at},
  ];
  return {id,product:product.id,device:devices[deviceIndex].id,stock:quantity,lanes,observed_at,stale:index%7===0,active:index%11!==5,
    low_stock_threshold:index%4===0?5:3,source_price:(3.2+index%6*0.65).toFixed(2),source_currency:'USD'};
}));
function stockView(row){
  const product=products.find(item=>item.id===row.product);
  const device=devices.find(item=>item.id===row.device);
  return {...row,device_name:device.name,device_active:device.active&&device.connection_active,vendor_device_id:device.vendor_device_id,
    product_name:product.display_name||product.name,goods_id:product.goods_id,case_material:product.case_material,specs:product.specs,
    phone_model_name:phoneModels.find(model=>model.id===product.phone_model)?.name||'',low_stock:row.stock<=row.low_stock_threshold};
}

const runs=Array.from({length:27},(_,index)=>{
  const device=devices[index%8];
  const records=stocks.filter(row=>row.device===device.id).slice(0,3);
  const failed=index%7===3;
  return {
    id:9101+index,device:device.id,device_name:device.name,actor_name:index%3===0?'演示管理员':'定时任务',
    status:failed?'failed':'success',message:failed?'设备未响应，保留上一次库存快照':'库存同步完成，已更新 '+records.length+' 项商品',
    started_at:timestamp(5+index*18),
    changes:failed?[]:records.map((row,i)=>({goods_id:products.find(product=>product.id===row.product).goods_id,before:row.stock+i+1,after:row.stock})),
  };
});
const resources={'brands':brands,'inventory/products':products,'inventory/stocks':stocks,'devices':devices,'inventory/sync-runs':runs};
const nextId = rows => Math.max(9500,...rows.map(row=>row.id))+1;
const includes = (value,keyword) => String(value??'').toLowerCase().includes(keyword);

function listRecords(resource, params) {
  const keyword=(params.get('search')||'').trim().toLowerCase();
  const device=Number(params.get('device'));
  const active=params.get('active');
  const state=params.get('state');
  return resources[resource].map(row=>resource==='inventory/products'?productView(row):resource==='inventory/stocks'?stockView(row):row).filter(row=>{
    if(keyword&&![row.name,row.display_name,row.code,row.goods_id,row.brand_name,row.phone_model_name,row.device_name,row.vendor_device_id,row.location_note,row.product_name,row.actor_name].some(value=>includes(value,keyword)))return false;
    if(resource==='brands'&&active&&String(row.active)!==active)return false;
    if(resource==='inventory/products'){
      if(params.get('unmapped')==='true'&&row.phone_model)return false;
      if(device&&!stocks.some(stock=>stock.device===device&&stock.product===row.id))return false;
    }
    if((resource==='inventory/stocks'||resource==='inventory/sync-runs')&&device&&row.device!==device)return false;
    if(resource==='inventory/stocks'&&state){
      if(state==='empty'&&row.stock!==0)return false;
      if(state==='low'&&!row.low_stock)return false;
      if(state==='stale'&&!row.stale)return false;
    }
    return true;
  });
}

function paginated(resource,params){
  const all=listRecords(resource,params);
  const page=Math.max(1,Number(params.get('page'))||1);
  const from=(page-1)*pageSize;
  const next=new URLSearchParams(params);
  next.set('page',String(page+1));
  return {count:all.length,next:all.length>from+pageSize?'/api/v1/admin/'+resource+'/?'+next:null,results:all.slice(from,from+pageSize)};
}

function addRecord(resource,body){
  const records=resources[resource];
  if(resource==='brands'){
    if(!body.name?.trim()||!body.code?.trim())throw Error('请填写品牌名称和标识。');
    if(records.some(row=>row.code===body.code))throw Error('这个品牌标识已存在。');
    const row={...body,id:nextId(records)};
    records.push(row);
    return row;
  }
  const connection=connections.find(item=>item.id===body.connection);
  if(!connection||!body.vendor_device_id?.trim())throw Error('请选择连接并填写设备编号。');
  const row=deviceRecord(nextId(records),body.name||('演示设备 '+body.vendor_device_id),body.location_note,connection,records.length);
  Object.assign(row,body,{name:body.name||row.name,sync_status:'never',last_success_at:null});
  row.display_identity={name:row.name,location:row.location_note};
  records.push(row);
  return row;
}

function syncDevice(row, action){
  if(action==='sync-profile'){
    row.provider_profile_at=timestamp(0);
    row.profile_sync_message='演示：设备资料已更新';
    return {status:'success',message:row.profile_sync_message};
  }
  const affected=stocks.filter(item=>item.device===row.id);
  row.sync_status='success';
  row.stale=false;
  row.last_success_at=timestamp(0);
  row.sync_message='演示：库存快照已刷新';
  for(const stock of affected){stock.stale=false;stock.observed_at=timestamp(0);}
  runs.unshift({id:nextId(runs),device:row.id,device_name:row.name,actor_name:'演示管理员',status:'success',
    message:row.sync_message,started_at:row.last_success_at,changes:[]});
  return {status:'success',message:row.sync_message};
}

export function demoAdminApi(path, options) {
  const url=new URL(path,'http://localhost/');
  const method=options.method||'GET';
  const body=options.body||{};
  let result;
  if(url.pathname==='/admin/inventory/options/'&&method==='GET'){
    result={devices,phone_models:phoneModels,connections,base_urls:[],can_sync_models:true};
  }else if(url.pathname==='/admin/inventory/products/sync-models/'&&method==='POST'){
    const device=devices.find(row=>row.id===body.device);
    if(!device)throw Error('请先选择设备。');
    const assigned=new Set(stocks.filter(row=>row.device===device.id).map(row=>row.product));
    const missing=products.filter(row=>assigned.has(row.id)&&!row.phone_model);
    for(const row of missing)row.phone_model=phoneModels.find(model=>row.name.startsWith(model.name))?.id||null;
    result={message:'演示：已检查 '+assigned.size+' 个商品的机型映射',device_name:device.name,items:[],skipped:0};
  }else{
    const match=/^\/admin\/(brands|inventory\/products|inventory\/stocks|devices|inventory\/sync-runs)\/(?:(\d+)\/(?:(sync|sync-profile)\/)?)?$/.exec(url.pathname);
    if(!match)throw Error('这个接口没有演示数据。');
    const [,resource,id,action]=match;
    const rows=resources[resource];
    if(!id&&method==='GET')result=paginated(resource,url.searchParams);
    else if(!id&&method==='POST'&&['brands','devices'].includes(resource))result=addRecord(resource,body);
    else if(id){
      const index=rows.findIndex(row=>row.id===Number(id));
      if(index<0)throw Error('没有这条演示记录。');
      const row=rows[index];
      if(method==='POST'&&resource==='devices'&&action)result=syncDevice(row,action);
      else if(method==='PATCH'&&!action&&resource!=='inventory/sync-runs'){
        Object.assign(row,body);
        if(resource==='devices')row.display_identity={name:row.name,location:row.location_note};
        if(resource==='inventory/products')row.updated_at=timestamp(0);
        result=row;
      }else if(method==='DELETE'&&resource==='brands'&&!action){rows.splice(index,1);result=null;}
    }
  }
  if(result===undefined)throw Error('这个操作没有演示实现。');
  return structuredClone(result);
}
