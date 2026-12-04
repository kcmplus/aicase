import {can} from './api.js';

export const inventorySections=[
 {key:'products',title:'商品总表',unit:'件商品',hint:'库存同步成功时会自动关联机型。选择设备也可以补齐已有商品的机型映射，保留人工设置，新机型默认停用。底图在机型管理中导入。',label:'商品管理',permission:'view_supplierproduct',path:'inventory/products'},
 {key:'stocks',title:'库存快照',unit:'条快照',hint:'数量为该商品各货道的库存合计。超过 15 分钟标记为过期；有库存不代表设备在线或已开放打印。来源价格不影响当前销售套餐。',label:'设备库存',permission:'view_deviceproduct',path:'inventory/stocks'},
 {key:'devices',title:'设备清单',unit:'台设备',hint:'同步会更新库存、机型和底图。符合条件的新商品自动上架，人工停用项保持停用。库存以设备方为准，同步不会下单或打印。',label:'设备管理',permission:'view_device',path:'devices'},
 {key:'runs',title:'同步记录',unit:'条记录',hint:'同步记录只反映库存快照变化。展开记录可比较本次库存与上次库存。',label:'同步记录',permission:'view_inventorysyncrun',path:'inventory/sync-runs'},
];

export const visibleInventorySections=()=>inventorySections.filter(section=>can('management_api.'+section.permission));
