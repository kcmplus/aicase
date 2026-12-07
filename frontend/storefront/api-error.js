// Only known customer-facing copy is displayed. DRF may nest errors under
// serializer fields, non_field_errors, or list indexes.
import {knownTranslation, t} from './simple-i18n.js';

const fieldHints = {
 delivery_address:'Check the recipient, phone number and delivery address.',
 recipient:'Enter the recipient’s name.', phone:'Check the delivery phone number.',
 street:'Enter the street address.', region:'Check the country, state and city.',
 postal:'Check the postal code.', customer_email:'Enter a valid email address.',
 email:'Enter a valid email address.', accepted:'Confirm the design preview before continuing.',
 snapshot:'Review your design and try again.', code:'Check your code and try again.',
};

function findMessage(value, field, admin){
 if(typeof value==='string'){
  const text=value.trim();
  if(knownTranslation(text))return text;
  if(/^The order price changed to [A-Z]{3} \d+(\.\d+)?\. Reload to review the new price\.$/.test(text))return 'Price changed. Reload checkout to review the new total.';
  if(text==='Price changed')return 'Price changed. Reload checkout to review the new total.';
  if(text==='Code expired')return 'Code expired. Request a new verification code.';
  if(text.startsWith('{')||text.startsWith('[')){
   try{return findMessage(JSON.parse(text),field,admin);}catch{/* Use a field hint for malformed responses. */}
  }
  // The admin API already supplies localized operational validation messages.
  if(admin&&/[一-鿿]/u.test(text)&&!/[{}<>]/.test(text)&&text.length<=250)return text;
 }else if(value&&typeof value==='object'){
  const messages=[];
  for(const [key,child] of Object.entries(value)){
   // DRF can include a machine code alongside detail or nested field errors.
   // Validation messages for an actual verification-code field are still useful.
   if(key==='status')continue;
   if(key==='code'&&(Object.hasOwn(value,'detail')||
      (typeof child==='string'&&/^[a-z][a-z0-9_-]*$/.test(child)&&Object.keys(value).length>1)))continue;
   const message=findMessage(child,Object.hasOwn(fieldHints,key)?key:field,admin);
   if(message&&!messages.includes(message))messages.push(message);
  }
  if(messages.length)return messages.join('\n');
 }
 return Object.hasOwn(fieldHints,field)?fieldHints[field]:'';
}

export function apiError(payload,status,{admin=false}={}){
 const fallback=status===401?'Please sign in and try again.':status===403?'Refresh the page and check your sign-in before continuing.':
  status===404?'The requested item is unavailable.':status===409?'The order has changed. Refresh it before continuing.':
  status===429?'Too many requests. Please wait a moment.':status>=500?'The service is temporarily unavailable. Please check again later.':'Check the information you entered and try again.';
 const source=findMessage(payload,'',admin)||fallback;
 const error=new Error(source.split('\n').map(line=>t(line,admin?'zh-CN':undefined)).join('\n'));
 error.status=status;
 error.reason=source;
 return error;
}
