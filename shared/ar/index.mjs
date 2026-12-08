export {NativeProvider,nativeSupported,requestNativeSession,createNativeHitSource,readNativeFrame} from './native.mjs';
export {cameraRay,groundIntersection,containRect,projectionFromIntrinsics,horizontalHit} from './math.mjs';
// Keep WebAssembly / TensorFlow off the native and screen-mode loading path.
export async function makeProvider(id,options){
  if(id==='native'){const {NativeProvider}=await import('./native.mjs');return new NativeProvider(options);}
  if(id==='marker'){const {SurfaceProvider}=await import('./surface.mjs');return new SurfaceProvider({...options,markerWidthMeters:options?.markerWidthMeters??.15});}
  if(id==='tinyvio'){const {SurfaceProvider}=await import('./surface.mjs');return new SurfaceProvider(options);}
  if(id==='mindar'){const {ImageProvider}=await import('./image.mjs');return new ImageProvider(options);}
  throw new Error('Unknown tracking provider: '+id);
}
export {BrowserARView,coverProjection} from './browser-view.mjs';
export {ManagedProvider,cameraInterrupted} from './lifecycle.mjs';
export {TrackingGate,rigidMatrix} from './tracking-gate.mjs';
