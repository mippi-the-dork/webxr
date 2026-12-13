import {MASTER_CATALOG,SAMPLE_RATE,BIT_DEPTH} from './catalog.mjs';
import {synthesizeAsset} from './synthesis.mjs';
const entries=new Map(MASTER_CATALOG.map(a=>[a.relPath,a]));
export {SAMPLE_RATE,BIT_DEPTH};
export function listPresets(){return MASTER_CATALOG.map(a=>({...a}))}
export function renderPreset(path){const preset=entries.get(path);if(!preset)throw new RangeError('Unknown audio preset: '+path);const meta={...preset};return {...synthesizeAsset(meta),meta}}
