self.addEventListener("notificationclick",event=>{
 event.notification.close();
 const target=event.notification.data?.url||"./#rules";
 event.waitUntil((async()=>{
  const windows=await clients.matchAll({type:"window",includeUncontrolled:true});
  for(const client of windows){
   if("focus" in client){await client.focus();if("navigate" in client)await client.navigate(target);return;}
  }
  if(clients.openWindow)await clients.openWindow(target);
 })());
});
self.addEventListener("install",event=>self.skipWaiting());
self.addEventListener("activate",event=>event.waitUntil(clients.claim()));
