import {apiError} from '../../storefront/api-error.js';
import {reactive} from 'vue';
import {registerImageVariants} from '../../storefront/image-view.js';
export const session = reactive({user:null,ready:false});
let csrfToken = '';
export function can(permission){return Boolean(session.user?.is_superuser || session.user?.permissions.includes(permission));}
export async function api(path,options={}){
  // 已停用 ?demo=1 本地调试模拟数据，统一请求真实后端接口
  // if(import.meta.env.DEV && path.startsWith('admin/') &&
  //   /^\/admin\/(?:brands|inventory(?:\/[^/]+)?)\/?$/i.test(window.location.pathname) &&
  //   new URLSearchParams(window.location.search).get('demo')==='1'){
  //   const {demoAdminApi}=await import('./admin-demo.js');
  //   return demoAdminApi(path,options);
  // }
  const method=options.method||'GET';
  if(!['GET','HEAD'].includes(method)&&!csrfToken){const result=await api('auth/csrf/');csrfToken=result.csrfToken;}
  const headers={Accept:'application/json',...options.headers};
  let body=options.body;
  if(body!==undefined && !(body instanceof FormData)){headers['Content-Type']='application/json';body=JSON.stringify(body);}
  if(!['GET','HEAD'].includes(method))headers['X-CSRFToken']=csrfToken;
  const {responseType,...fetchOptions}=options;
  const response=await fetch('/api/v1/'+path,{...fetchOptions,method,body,headers,credentials:'same-origin'});
  if(response.ok && responseType==='png'){
    if(response.headers.get('Content-Type')!=='image/png')throw Error('服务未返回打印 PNG。');
    return response.blob();
  }
  let data=null;
  if(response.status!==204){const text=await response.text();try{data=JSON.parse(text);}catch{data={detail:'服务暂时不可用，请稍后重试。'};}}
  if(!response.ok){
    if(response.status===401 || (response.status===403 && data?.code==='not_authenticated')){session.user=null;if(window.location.pathname!=='/admin/login')window.location.assign('/admin/login');}
    throw apiError(data,response.status,{admin:true});
  }
  if(data?.csrfToken)csrfToken=data.csrfToken;
  registerImageVariants(data?.image_variants);
  if(Array.isArray(data?.results))for(const record of data.results)registerImageVariants(record.image_variants);
  return data;
}
export async function restoreSession(){
  try{session.user=await api('auth/session/');}catch(error){if(error.status!==403&&error.status!==401)throw error;session.user=null;if(window.location.pathname!=='/admin/login')window.location.assign('/admin/login');}
  finally{session.ready=true;}
}
export async function allRecords(resource,filters={}){
  const rows=[];let page=1;
  while(true){
    const query=new URLSearchParams({...filters,page:String(page)});
    const result=await api(`admin/${resource}/?${query}`);
    rows.push(...result.results);
    if(!result.next)break;
    page++;
    if(page>100)throw new Error('选项过多，请先精简筛选。');
  }
  return rows;
}
