// Exact weighted frontier enumeration. Compile with c++ -O3 -std=c++17.
#include <bits/stdc++.h>
using namespace std;
using U=unsigned long long;
U LIMIT=1000001;
U bounded(U a,U b,U w){return min(LIMIT,a+b*w);}
struct Counts {U pass=0,perfect=0,mastery=0,better=0;void add(const Counts& a,U w=1){pass=bounded(pass,a.pass,w);perfect=bounded(perfect,a.perfect,w);mastery=bounded(mastery,a.mastery,w);better=bounded(better,a.better,w);}};
struct Opt{int cost,cart,type,weight;vector<int> ev;};
struct Lot{int first;vector<Opt> opts;};
struct Event{int j,log,drop,fixed;};
int budget,par,cartPar,refCost,refCarts,need,nSpec,nEvent,nLot,cap,total;
bool passOnly=false,perfectOnly=false,masteryOnly=false,bonusMode=false,interrupted=false;
U confirmed=0,visits=0;long long timeoutMs=0;
chrono::steady_clock::time_point began;
uint64_t pendingBits[4]={},mandatoryBits[4]={};
vector<int> weights;
vector<string> stackv,recipe;
vector<Event> events;
vector<Lot> lots;
vector<int> pending,allowed,terminal,nextEvent,maxRemove,maxAdd;
vector<vector<int>> futureTypes, futureLots;
vector<unordered_map<string,Counts>> cache;
vector<unordered_map<string,bool>> reach;
long long states=0;
string hazard(string s,const Event&e){for(int i=0;i<e.log&&!s.empty();i++)s.pop_back();if(e.drop&&!s.empty())s.back()=char((unsigned char)s.back()|16);return s;}
string action(string s,int t){if(!t||t==9)return s;if(t==8){if(!s.empty())s.pop_back();}else if((s.empty()||(s.back()&15)!=7)&&(t!=7||!s.empty()))s+=char(t);return s;}
// Flavor identity above the first wrong layer is immaterial: every such
// layer must be popped before a recipe can match. Preserve cap behavior.
string canonical(string s,int j){bool wrong=false;for(int i=0;i<(int)s.size();i++){wrong=wrong||i>=(int)recipe[j].size()||s[i]!=recipe[j][i];if(wrong)s[i]=char((s[i]&15)==7?23:10);}return s;}
bool possible(int k,const string&s,int j){if(k==nEvent)return s==recipe[j];int prefix=0;while(prefix<(int)s.size()&&prefix<(int)recipe[j].size()&&s[prefix]==recipe[j][prefix])prefix++;
 if((int)s.size()-prefix>maxRemove[k]||(int)recipe[j].size()-prefix>maxAdd[k])return false;auto &m=reach[k];auto it=m.find(s);if(it!=m.end())return it->second;auto h=hazard(s,events[k]);bool ok=false;for(int t=0;t<=10&&!ok;t++)if(allowed[k]&(1<<t))ok=possible(nextEvent[k],canonical(action(h,t),j),j);m.emplace(s,ok);return ok;}
int combine(int a,int b){return !b?a:!a?b:9;}
int norm(int k,int t){return t>=1&&t<=6&&recipe[events[k].j].find(char(t))==string::npos?10:t;}
int futureMask(int k,int i){int f=combine(events[k].fixed,pending[k]);if(f==9)return 1<<9;if(f)return (1<<f)|(futureLots[i][k]?1<<9:0);return 1|futureTypes[i][k]|(futureLots[i][k]>=2?1<<9:0);}
bool bounds(int k,int i,int j,const string&s){
 int prefix=0;while(prefix<(int)s.size()&&prefix<(int)recipe[j].size()&&s[prefix]==recipe[j][prefix])prefix++;
 int wrong=s.size()-prefix,matched=prefix;
 for(int e=k;e<nEvent;e++)if(events[e].j==j){
  int mask=futureMask(e,i);
  wrong=max(0,wrong-events[e].log);
  if(wrong){if(mask&(1<<8))wrong--;continue;}
  if(matched<(int)recipe[j].size()&&(mask&(1<<(unsigned char)recipe[j][matched])))matched++;
 }
 return !wrong&&matched==(int)recipe[j].size();
}
// Stronger optimistic feasibility: all unresolved cart actions are allowed
// independently. Exact within that relaxation, so a rejection is safe.
int dynStamp=0;
int dynSeen[256][8][128][2],dynValue[256][8][128][2],dynMask[256],dynRemove[256],dynAdd[256];
bool dyn(int k,int j,int p,int w,int cap){
 if(k==nEvent)return !w&&p==(int)recipe[j].size();
 if(w>dynRemove[k]||(int)recipe[j].size()-p>dynAdd[k])return false;
 if(w>=128)return false;
 int &seen=dynSeen[k][p][w][cap],&value=dynValue[k][p][w][cap];if(seen==dynStamp)return value;seen=dynStamp;
 if(events[k].log){for(int l=0;l<events[k].log;l++){if(w)w--;else if(p)p--;cap=0;}}
 if(events[k].drop&&p&&!w){p--;w++;}
 int mask=dynMask[k],next=nextEvent[k];bool ok=false;
 // Prefer no action, then a useful correct scoop, then the alternatives.
 if(mask&((1<<0)|(1<<9)))ok=dyn(next,j,p,w,cap);
 if(!ok&&mask&(1<<8)){int pp=p,ww=w;if(ww)ww--;else if(pp)pp--;ok=dyn(next,j,pp,ww,0);}
 for(int t=1;t<=10&&!ok;t++)if(t!=8&&t!=9&&(mask&(1<<t))){
  if(cap||(t==7&&!p&&!w))ok=dyn(next,j,p,w,cap);
  else if(!w&&p<(int)recipe[j].size()&&t==recipe[j][p])ok=dyn(next,j,p+1,0,t==7);
  else ok=dyn(next,j,p,w+1,t==7);
 }
 value=ok;return ok;
}
bool strongBounds(int k,int i,int j,const string&s){
 int start=k;while(start<nEvent&&events[start].j!=j)start++;
 int p=0;while(p<(int)s.size()&&p<(int)recipe[j].size()&&s[p]==recipe[j][p])p++;
 int w=s.size()-p,cap=!s.empty()&&(s.back()&15)==7;
 if(start==nEvent)return !w&&p==(int)recipe[j].size();
 vector<int> future;for(int e=start;e<nEvent;e=nextEvent[e]){dynMask[e]=futureMask(e,i);future.push_back(e);}
 int r=0,a=0;for(auto it=future.rbegin();it!=future.rend();it++){int e=*it;r+=events[e].log+!!(dynMask[e]&(1<<8));a+=!!(dynMask[e]&(254|(1<<10)));dynRemove[e]=r;dynAdd[e]=a;}
 dynStamp++;return dyn(start,j,p,w,cap);
}
const string DEAD="!";
Counts finishKnown(int k,int cost,int carts){
 auto stacks=stackv;
 for(int block=k/64;block<(nEvent+63)/64;block++){uint64_t bits=pendingBits[block]|mandatoryBits[block];if(block==k/64)bits&=~uint64_t(0)<<(k%64);while(bits){int e=block*64+__builtin_ctzll(bits);bits&=bits-1;int j=events[e].j;if(stacks[j]!=DEAD)stacks[j]=canonical(action(hazard(stacks[j],events[e]),combine(events[e].fixed,pending[e])),j);}}
 int good=0;for(int j=0;j<nSpec;j++)if(stacks[j]==recipe[j])good+=weights[j];
 if(good<need)return {};bool p=good==total;
 return {1,(U)p,(U)(!passOnly&&p&&cost<=par&&carts<=cartPar),(U)(!passOnly&&p&&cost<=refCost&&carts<=refCarts&&(cost<refCost||carts<refCarts))};
}
// Count disjoint physical prefixes at leaves and full memo hits. This
// exposes a confirmed lower bound when a bonus search is stopped early.
Counts tally(Counts r,U prefix){if(bonusMode)confirmed=bounded(confirmed,r.pass,prefix);return r;}
Counts eval(int k,int i,int cost,int carts,U prefix=1){
 if(bonusMode){
  if(interrupted||confirmed>=LIMIT)return {};
  if(timeoutMs>0&&++visits%4096==0&&chrono::duration_cast<chrono::milliseconds>(chrono::steady_clock::now()-began).count()>=timeoutMs){interrupted=true;return {};}
 }
 if(cost==budget)return tally(finishKnown(k,cost,carts),prefix);
 // Resolve the events before the next lot enters the frontier.
 if(k<nEvent&&(i==nLot||lots[i].first>k)){
  int j=events[k].j;string old=stackv[j];if(old!=DEAD){stackv[j]=canonical(action(hazard(old,events[k]),combine(events[k].fixed,pending[k])),j);if(!possible(nextEvent[k],stackv[j],j))stackv[j]=DEAD;}
  int possibleCount=0;for(int j=0;j<nSpec;j++)if(stackv[j]!=DEAD)possibleCount+=weights[j];
  Counts r;if(possibleCount>=need)r=eval(k+1,i,cost,carts,prefix);
  stackv[j]=old;return r;
 }
 if(i==nLot){
  int good=0;for(int j=0;j<nSpec;j++)if(stackv[j]==recipe[j])good+=weights[j];if(good<need)return {};
  bool p=good==total;return tally({1,(U)p,(U)(!passOnly&&p&&cost<=par&&carts<=cartPar),(U)(!passOnly&&p&&cost<=refCost&&carts<=refCarts&&(cost<refCost||carts<refCarts))},prefix);
 }
 // k equals next lot's first event. Only future, live-cone actions matter.
 string key;key+=char(cost);if(!passOnly)key+=char(carts);
 for(const auto&s:stackv){key+=char(s.size());key+=s;}
 for(int block=k/64;block<(nEvent+63)/64;block++){uint64_t bits=pendingBits[block];if(block==k/64)bits&=~uint64_t(0)<<(k%64);while(bits){int e=block*64+__builtin_ctzll(bits);bits&=bits-1;if(stackv[events[e].j]!=DEAD){key+=char(e+1);key+=char(combine(events[e].fixed,pending[e]));}}}
 auto &m=cache[i];auto it=m.find(key);if(it!=m.end())return tally(it->second,prefix);
 int still=0;for(int j=0;j<nSpec;j++)if(stackv[j]!=DEAD&&bounds(k,i,j,stackv[j])&&(i<nLot/2||strongBounds(k,i,j,stackv[j])))still+=weights[j];if(still<need)return {};
 Counts r;for(auto&o:lots[i].opts){if(cost+o.cost>budget||(masteryOnly&&carts+o.cart>cartPar))continue;vector<int> old;old.reserve(o.ev.size());for(int e:o.ev){old.push_back(pending[e]);if(!pending[e])pendingBits[e/64]|=uint64_t(1)<<(e%64);pending[e]=combine(pending[e],norm(e,o.type));}
  r.add(eval(k,i+1,cost+o.cost,min(cap,carts+o.cart),bonusMode?min(LIMIT,prefix*U(o.weight)):1),o.weight);
  for(int j=0;j<(int)o.ev.size();j++){int e=o.ev[j];pending[e]=old[j];if(!pending[e])pendingBits[e/64]&=~(uint64_t(1)<<(e%64));}
  if((passOnly||masteryOnly)&&r.pass>=LIMIT||bonusMode&&(interrupted||confirmed>=LIMIT))break;
 }
 ++states;if(!interrupted&&(!bonusMode||confirmed<LIMIT)&&states<(bonusMode?3000000:25000000))m.emplace(move(key),r);return r;
}
// For orders that require every input class, count by remaining cost using a
// generating function. A cached larger budget answers all smaller budgets.
struct Poly{array<U,12> a{};int maxR=-1;};
vector<unordered_map<string,Poly>> polyCache;
Poly polyEval(int k,int i,int r){
 if(!r){Poly p;p.maxR=0;p.a[0]=finishKnown(k,budget,0).pass;return p;}
 if(k<nEvent&&(i==nLot||lots[i].first>k)){
  int j=events[k].j;string old=stackv[j];stackv[j]=canonical(action(hazard(old,events[k]),combine(events[k].fixed,pending[k])),j);
  Poly p;p.maxR=r;if(possible(nextEvent[k],stackv[j],j))p=polyEval(k+1,i,r);
  stackv[j]=old;return p;
 }
 if(i==nLot){Poly p;p.maxR=r;p.a[0]=1;for(int j=0;j<nSpec;j++)if(stackv[j]!=recipe[j])p.a[0]=0;return p;}
 string key;for(const auto&s:stackv){key+=char(s.size());key+=s;}
 for(int block=k/64;block<(nEvent+63)/64;block++){uint64_t bits=pendingBits[block];if(block==k/64)bits&=~uint64_t(0)<<(k%64);while(bits){int e=block*64+__builtin_ctzll(bits);bits&=bits-1;key+=char(e+1);key+=char(combine(events[e].fixed,pending[e]));}}
 auto &m=polyCache[i];auto it=m.find(key);if(it!=m.end()&&it->second.maxR>=r)return it->second;
 Poly p;p.maxR=r;
 for(int j=0;j<nSpec;j++)if(!bounds(k,i,j,stackv[j])||(i>=nLot/2&&!strongBounds(k,i,j,stackv[j])))return p;
 for(auto&o:lots[i].opts){if(o.cost>r)continue;vector<int> old;for(int e:o.ev){old.push_back(pending[e]);if(!pending[e])pendingBits[e/64]|=uint64_t(1)<<(e%64);pending[e]=combine(pending[e],norm(e,o.type));}
  Poly q=polyEval(k,i+1,r-o.cost);for(int t=0;t<=r-o.cost;t++)p.a[t+o.cost]+=q.a[t]*o.weight;
  for(int j=0;j<(int)o.ev.size();j++){int e=o.ev[j];pending[e]=old[j];if(!pending[e])pendingBits[e/64]&=~(uint64_t(1)<<(e%64));}
 }
 ++states;if(states<16000000)m.insert_or_assign(move(key),p);return p;
}
int main(int argc,char**argv){ios::sync_with_stdio(false);cin.tie(nullptr);perfectOnly=argc>1&&string(argv[1])=="perfect";passOnly=argc>1&&(string(argv[1])=="pass"||string(argv[1])=="bonus-pass"||perfectOnly);
 masteryOnly=argc>1&&string(argv[1])=="bonus-mastery";if(masteryOnly)LIMIT=1001;else if(argc>1&&string(argv[1])=="bonus-pass")LIMIT=100001;bonusMode=masteryOnly||LIMIT==100001;if(bonusMode&&argc>2)timeoutMs=stoll(argv[2]);began=chrono::steady_clock::now();
 cin>>budget>>par>>cartPar>>refCost>>refCarts>>need>>nSpec>>nEvent>>nLot;cap=passOnly?0:max(cartPar,refCarts)+1;if(argc>1&&string(argv[1])=="mastery")budget=min(budget,max(par,refCost));if(masteryOnly)budget=min(budget,par);
 weights.resize(nSpec);stackv.resize(nSpec);recipe.resize(nSpec);for(int i=0;i<nSpec;i++){int n,v;cin>>weights[i]>>n;total+=weights[i];while(n--){cin>>v;stackv[i]+=char(v);}cin>>n;while(n--){cin>>v;recipe[i]+=char(v);}}
 if(perfectOnly||masteryOnly)need=total;
 events.resize(nEvent);for(auto&e:events)cin>>e.j>>e.log>>e.drop>>e.fixed;
 lots.resize(nLot);for(auto&l:lots){int n;cin>>l.first>>n;l.opts.resize(n);for(auto&o:l.opts){int n;cin>>o.cost>>o.cart>>o.type>>o.weight>>n;o.ev.resize(n);for(int&e:o.ev)cin>>e;}}
 pending.resize(nEvent);allowed.resize(nEvent);nextEvent.resize(nEvent);maxRemove.resize(nEvent+1);maxAdd.resize(nEvent+1);cache.resize(nLot);reach.resize(nEvent);
 for(int k=0;k<nEvent;k++){events[k].fixed=norm(k,events[k].fixed);if(events[k].fixed||events[k].log||events[k].drop)mandatoryBits[k/64]|=uint64_t(1)<<(k%64);}
 // Merge physical variants that are outcome-equivalent for every cone in this order.
 for(auto&l:lots){map<vector<int>,int> seen;vector<Opt> grouped;for(auto&o:l.opts){vector<int> sig={o.cost,o.cart};for(int e:o.ev){sig.push_back(e);sig.push_back(norm(e,o.type));}auto it=seen.find(sig);if(it==seen.end()){seen.emplace(sig,grouped.size());grouped.push_back(o);}else grouped[it->second].weight+=o.weight;}l.opts=move(grouped);}
 vector<int> next(nSpec,nEvent),possibleTypes(nEvent),possibleLots(nEvent);
 for(auto&l:lots){set<int> touched;for(auto&o:l.opts)for(int e:o.ev){possibleTypes[e]|=1<<norm(e,o.type);touched.insert(e);}for(int e:touched)possibleLots[e]++;}
 for(int k=nEvent-1;k>=0;k--){int j=events[k].j;nextEvent[k]=next[j];next[j]=k;int f=events[k].fixed;allowed[k]=(1<<f);if(f){if(possibleLots[k])allowed[k]|=1<<9;}else{allowed[k]|=possibleTypes[k];if(possibleLots[k]>=2)allowed[k]|=1<<9;}maxRemove[k]=maxRemove[nextEvent[k]]+events[k].log+!!(allowed[k]&(1<<8));maxAdd[k]=maxAdd[nextEvent[k]]+!!(allowed[k]&(254|(1<<10)));}
 futureTypes.resize(nLot+1,vector<int>(nEvent));futureLots=futureTypes;
 for(int i=nLot-1;i>=0;i--){futureTypes[i]=futureTypes[i+1];futureLots[i]=futureLots[i+1];set<int> touched;for(auto&o:lots[i].opts)for(int e:o.ev){futureTypes[i][e]|=1<<norm(e,o.type);touched.insert(e);}for(int e:touched)futureLots[i][e]++;}
 Counts r;
 if(argc>1&&string(argv[1])=="poly"){if(need<=total-*min_element(weights.begin(),weights.end())||budget>=12){cerr<<"Unsupported poly input";return 2;}polyCache.resize(nLot);auto p=polyEval(0,0,budget);for(int t=0;t<=budget;t++)r.pass+=p.a[t];r.perfect=r.pass;}else r=eval(0,0,0,0);
 cout<<"{\"pass\":"<<(bonusMode?confirmed:r.pass)<<",\"perfect\":"<<r.perfect<<",\"mastery\":"<<r.mastery<<",\"better\":"<<r.better<<",\"states\":"<<states<<",\"complete\":"<<(!interrupted||confirmed>=LIMIT?"true":"false")<<"}"<<endl;
}
