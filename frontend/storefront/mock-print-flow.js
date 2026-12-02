const stations = [
 {device_id:'9001',shop_id:'901',name:'示例网点 · SoHo',location:'SoHo, Manhattan, New York, NY',quantity:8,latitude:40.723,longitude:-74.001},
 {device_id:'9002',shop_id:'902',name:'示例网点 · Williamsburg',location:'Williamsburg, Brooklyn, New York, NY',quantity:4,latitude:40.714,longitude:-73.961},
];

export function mockPrintStations(lang){
 return {applicable:true,bound:false,has_more:false,results:stations.map(({latitude,longitude,...station})=>({
  ...station,name:lang==='zh-CN'?station.name:station.name.replace('示例网点','Sample station'),
  coordinates:{coordinate_type:'WGS84',latitude,longitude},availability:'available',updated_at:new Date().toISOString(),
 }))};
}

export function createMockPrintOrder(pass,station){
 return {
  id:'MOCK-'+crypto.randomUUID().slice(0,8).toUpperCase(),pass,station,createdAt:Date.now(),
  startedAt:null,mode:'demo',fulfillmentType:'pickup',priceCents:0,currency:'USD',mockPrint:true,
 };
}

export function mockPrintStatus(order,now=Date.now()){
 const elapsed=order.startedAt===null?null:Math.max(0,now-order.startedAt);
 const [code,status,group,offset]=elapsed===null?['awaiting_confirmation','paid','pending',0]
  :elapsed<10000?['printing','printing','printing',0]
  :elapsed<15000?['delivering','printing','printing',10000]
  :['dispensed','ready','printed',15000];
 const {device_id,name,location}=order.station;
 return {...order,status,progress:{code,group,payment:'free',device:{device_id,name,location},updated_at:new Date((order.startedAt??order.createdAt)+offset).toISOString(),simulated:true}};
}

export function mockOrderRow(order){
 const {id,pass,createdAt,mode,status,progress,currency}=mockPrintStatus(order);
 return {reference:id,model_name:pass.model,case_material:pass.caseMaterial,design_source:pass.source,design_id:pass.designId,
  created_at:new Date(createdAt).toISOString(),mode,status,progress,currency,amount:'0.00',fulfillment_type:'pickup',mockPrint:true};
}
