// Logical viewport coordinates for browsers that refuse native orientation lock.
export const compatLandscape=()=>document.body.classList.contains("compat-landscape");
export const viewportWidth=()=>compatLandscape()?innerHeight:innerWidth;
export const viewportHeight=()=>compatLandscape()?innerWidth:innerHeight;
export function logicalPoint(e){
  return compatLandscape()?{x:e.clientY,y:innerWidth-e.clientX}:{x:e.clientX,y:e.clientY};
}
export function elementPoint(e,element){
  const r=element.getBoundingClientRect(), p=logicalPoint(e);
  return compatLandscape()?{x:p.x-r.top,y:p.y-(innerWidth-r.right),width:r.height,height:r.width}:
    {x:p.x-r.left,y:p.y-r.top,width:r.width,height:r.height};
}
export function updateCompatViewport(){
  // If native/device rotation does succeed, do not apply a second rotation.
  if(compatLandscape() && innerWidth>=innerHeight)document.body.classList.remove("compat-landscape");
  document.body.style.setProperty("--physical-w",innerWidth+"px");
  document.body.style.setProperty("--physical-h",innerHeight+"px");
  document.body.style.setProperty("--view-w",viewportWidth()+"px");
  document.body.style.setProperty("--view-h",viewportHeight()+"px");
}
export function setCompatLandscape(on){
  document.body.classList.toggle("compat-landscape",on && innerWidth<innerHeight);
  updateCompatViewport();
  window.dispatchEvent(new Event("resize"));
}
