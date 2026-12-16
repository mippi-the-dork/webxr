// Production-road fixture for gameplay contracts that do not depend on ring coordinates.
import {create} from './sim.mjs';
import {rulesFor} from './stages.mjs';
export function createCampaignFixture(seed=123,vehicle=null,garage={},rules=rulesFor()){
 const s=create(seed,vehicle,garage,rules,{authoredRoad:true,manualEncounters:true});
 if(!s.roadSession)throw Error('Expected authored campaign fixture: '+rules.stage);
 return s;
}
