import {can,session} from './api.js';

export const aiSections=[
  {key:'examples',label:'AI 案例',permission:'view_aiexample',path:'/ai/examples'},
  {key:'styles',label:'风格与提示词',permission:'view_aistyle',path:'/ai/styles'},
  {key:'models',label:'机型适配',permission:'view_phonemodel',path:'/ai/models'},
  {key:'usage',label:'统计与日志',superuserOnly:true,path:'/ai/usage'},
];

export const visibleAISections=()=>aiSections.filter(section=>
  section.superuserOnly
    ? Boolean(session.user?.is_superuser)
    : can('management_api.'+section.permission)
);
