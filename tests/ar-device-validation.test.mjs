import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PhysicalValidation,sanitizeLabReport} from '../shared/ar/device-validation.mjs';
import {ARDiagnostics} from '../shared/ar/diagnostics.mjs';
test('device guide separates measurements, observations and telemetry, never auto-passes',()=>{
 const r=new PhysicalValidation('marker');assert.equal(r.snapshot().completed,0);
 r.record('placement','pass','Board is aligned');r.record('marker','skipped','No printer');r.measure('widthMm',198);r.measure('driftMm','0');
 const d=new ARDiagnostics({provider:'marker',now:10});d.frame({tracking:'tracking',cameraMatrix:[1,2,3],marker:{state:'marker',scale:1.2}},20);
 const report=d.snapshot(30);report.rawCamera='sensitive';report.lastSample.cameraMatrix=[1,2,3];r.addReport(report);
 const data=r.snapshot();assert.equal(data.completed,2);assert.equal(data.measurements.driftMm,0);assert.equal(data.diagnostics[0].lastSample.marker.scale,1.2);assert.equal(data.diagnostics[0].rawCamera,undefined);assert.equal(data.diagnostics[0].lastSample.cameraMatrix,undefined);assert.equal(data.observations.find(c=>c.id==='loss').outcome,'not tested');
 assert.throws(()=>r.measure('widthMm',-1));assert.throws(()=>r.record('x','pass'));
 assert.throws(()=>new PhysicalValidation('native').addReport(report),/does not match/);
 assert.throws(()=>sanitizeLabReport({}),/Not an AR/);
});
test('diagnostics must identify expected calibration and synchronization',()=>{
 const r={schema:1,provider:'tinyvio',frames:0,durationMs:0,capabilities:{},lastSample:{timing:{processed:5},calibrationSource:'estimated'}};
 assert.throws(()=>new PhysicalValidation('tinyvio').addReport(r));assert.throws(()=>new PhysicalValidation('tinyvio-calibrated').addReport(r));new PhysicalValidation('tinyvio-sync').addReport(r);
});
