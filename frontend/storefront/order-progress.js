import {esc} from './art.js';

export function stationOrderEnding(progress,lang){
 const ending=progress?.station_order_ending;
 if(!ending)return '';
 const label=lang==='zh-CN'?'取件尾号':'Pickup ending';
 return `<p class="station-order-ending">${label} <strong>${esc(ending)}</strong></p>`;
}

const stages={
 awaiting_payment:['等待付款','Awaiting payment','付款完成后即可前往设备打印。','Complete payment to continue to printing.'],
 unbound:['待扫码绑定设备','Scan at a station','到设备前扫描屏幕上的二维码，即可准备开印。','Scan the QR code on the station screen when you arrive.'],
 awaiting_dispatch:['待连接设备','Ready to connect','确认面前的设备无误后，点击开始准备打印。','Confirm the station in front of you to prepare printing.'],
 submitting:['正在连接设备','Connecting to station','正在为设备发送你的设计，请稍候，无需重复点击。','Sending your design to the station. Please wait without tapping again.'],
 awaiting_confirmation:['待确认开印','Ready to start printing','请在设备前点击「立即打印」，开始制作你的手机壳。','Tap Print now at the station to start making your case.'],
 waiting_device:['设备准备中','Station getting ready','已收到你的开印确认，设备正在启动，请稍候片刻。','Print confirmed. The station is starting up—please wait a moment.'],
 printing:['正在打印','Printing your case','设备正在为你印制专属手机壳，请稍候。','The station is printing your custom case.'],
 printed:['打印完成，即将出货','Print finished · dispensing soon','印制已完成，设备正在准备出货，请稍候。','Printing is complete. Your case will dispense shortly.'],
 delivering:['正在出货','Dispensing your case','手机壳正在送往取件口，请在取件口稍候。','Your case is on its way to the pickup slot.'],
 dispensed:['已出货，请取走手机壳','Ready for pickup','请在设备取件口取走你的专属手机壳。','Please collect your custom case from the pickup slot.'],
 print_failed:['打印遇到小状况','Printing paused','别担心，你的设计已保存。请联系现场工作人员协助处理，无需重复付款。','Don’t worry—your design is saved. Please ask station staff for help; no need to pay again.'],
 delivery_failed:['取件遇到小状况','Pickup needs a hand','手机壳未能顺利出货，请联系现场工作人员帮你取出。','Your case needs a quick hand to dispense. Please ask station staff to help collect it.'],
 rejected:['未能连接到设备','Could not reach the station','你的设计和订单已安全保存，请刷新状态后重试，或换一台设备扫码。','Your design and order are safely saved. Refresh and try again, or scan another station.'],
 unverified:['正在同步最新进度','Syncing latest status','暂时未获取到设备最新状态，请稍等片刻后刷新查看，或联系现场工作人员协助。','Waiting for the latest update from the station. Refresh in a moment or ask station staff for help.'],
 cancelled:['订单已取消','Order cancelled','本订单已取消，如需了解退款进度请查看退款状态。','This order has been cancelled. Check the refund status for details.'],
 refund_pending:['退款处理中','Refund in progress','退款正在处理中，打印已为你暂停。','Your refund is being processed and printing has been paused.'],
 refunded:['已退款','Refunded','款项已原路退回，本订单已完成关闭。','Your payment has been refunded and this order is closed.'],
 closed:['订单已完成','Order closed','',''],
 test:['演示测试订单','Demo test order','本订单仅用于流程体验，不会触发真实打印。','This is a demo order for preview only and will not print a physical case.'],
 delivery:['快递制作配送中','Shipping to your address','本订单将由工厂制作并快递寄出，预计 3–5 个工作日送达，无需到店打印。','Your case will be crafted and shipped to you (est. 3–5 business days). No station visit needed.'],
 unspecified:['配送方式待确认','Confirm delivery method','请选择门店自提或快递到家。','Please choose station pickup or home delivery.'],
};
const simulatedStages={
 awaiting_confirmation:['待确认打印','Ready for print confirmation','点击「模拟开始打印」查看进度。','Select Start simulated printing to view progress.'],
 printing:['打印中','Printing','正在模拟打印手机壳。','Simulating case printing.'],
 delivering:['出货中','Dispensing','正在模拟出货。','Simulating dispensing.'],
 dispensed:['模拟出货完成','Simulated dispensing complete','本次打印演示已结束。','This print simulation is complete.'],
};
export function progressText(progress,lang='en-US'){
 const entry=(progress?.simulated&&simulatedStages[progress.code])||stages[progress?.code]||stages.unverified,zh=lang==='zh-CN';
 const tone=['print_failed','delivery_failed','rejected'].includes(progress?.code)?'danger':progress?.code==='dispensed'?'success':['unverified','refund_pending'].includes(progress?.code)?'warning':'info';
 return {label:entry[zh?0:1],description:entry[zh?2:3],tone};
}
export function progressPaymentText(progress,lang='en-US'){
 const labels={paid:['已付款','Paid'],unpaid:['待付款','Awaiting payment'],free:['0 元免付已确认','No-charge order confirmed'],test:['测试付款','Test payment'],unverified:['支付状态同步中','Confirming payment']};
 return (labels[progress?.payment]||labels.unverified)[lang==='zh-CN'?0:1];
}
export function progressTime(progress,lang='en-US'){
 const time=Date.parse(progress?.updated_at);
 return Number.isFinite(time)?new Date(time).toLocaleString(lang):lang==='zh-CN'?'等待设备同步':'Waiting for station sync';
}
const printSteps=[['awaiting_dispatch','连接设备','Connect'],['awaiting_confirmation','确认打印','Confirm print'],['printing','打印','Printing'],['delivering','出货','Dispensing'],['dispensed','取件','Collect']];
const normalizedStage={unbound:'awaiting_dispatch',submitting:'awaiting_dispatch',waiting_device:'awaiting_confirmation',printed:'printing'};
export function progressPanel(progress,{lang='en-US',compact=false,includeDevice=true,detail=false,previewHtml=''}={}){
 const zh=lang==='zh-CN',text=progressText(progress,lang),device=progress?.device;
 const current=normalizedStage[progress?.code]||progress?.code,currentIndex=printSteps.findIndex(([key])=>key===current);
 const showStage=detail&&previewHtml&&['printing','printed','delivering','dispensed'].includes(progress?.code);
 const liveStage=showStage?`<div class="h5-print-stage" data-stage="${esc(progress.code)}" aria-hidden="true"><div class="h5-print-case">${previewHtml}${['printing','printed'].includes(progress.code)?'<span class="h5-scan-beam"></span>':''}${progress.code==='dispensed'?`<span class="h5-dispensed-badge">✓ ${zh?'已出货':'Dispensed'}</span>`:''}</div>${progress.code==='delivering'?'<div class="h5-deliver-slot"></div>':''}</div>`:'';
 const timeline=!compact&&currentIndex>=0?`<ol class="print-steps" aria-label="${zh?'打印流程':'Printing stages'}">${printSteps.map(([key,cn,en],index)=>`<li class="${index<currentIndex?'is-complete':index===currentIndex?'is-current':'is-upcoming'}" ${key===current?'aria-current="step"':''}><b aria-hidden="true">${index<currentIndex?'✓':index+1}</b><span>${zh?cn:en}</span></li>`).join('')}</ol>`:'';
 const deviceLine=includeDevice&&device?`<p class="progress-device"><strong>${esc(device.name)}</strong>${device.location?`<span>${esc(device.location)}</span>`:''}</p>`:'';
 const feedbackLabel=progress?.simulated?(zh?' · 模拟更新':' · Simulation update'):(zh?' · 最近更新':' · Last updated');
 const feedback=`<small class="progress-feedback">${esc(progressTime(progress,lang))}${progress?.updated_at?feedbackLabel:''}</small>`;
 return `<section class="order-progress ${detail?'order-progress-detail ':''}tone-${text.tone}" aria-label="${zh?'打印进度':'Print progress'}"><div class="progress-summary"><div><p class="eyebrow">${zh?'打印进度':'PRINT PROGRESS'}</p><strong class="print-progress-label">${esc(text.label)}</strong></div>${detail?`<span class="progress-signal ${progress?.stale?'is-stale':''}"><i aria-hidden="true"></i>${progress?.stale?(zh?'等待更新':'Awaiting update'):(zh?'自动更新':'Auto refresh')}</span>`:''}</div>${!compact&&text.description?`<p class="progress-description">${esc(text.description)}</p>`:''}${liveStage}${timeline}${deviceLine}${!compact&&progress?.message?`<p class="progress-message">${esc(progress.message)}</p>`:''}${feedback}${progress?.stale?`<p class="progress-stale">${zh?'状态同步稍有延迟，当前显示最近一次进度，可稍后刷新查看。':'Updates are slightly delayed. Showing the latest known status—refresh in a moment.'}</p>`:''}</section>`;
}
