// Generate a short-lived, private test CA and IP-bound server certificate.
// Requires OpenSSL on the developer host. Never installs trust automatically.
import {mkdir,writeFile,chmod,rm,realpath} from 'node:fs/promises';
import {resolve,join,dirname,relative,isAbsolute,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {isIP} from 'node:net';
import {execFileSync} from 'node:child_process';
const [directory,ip]=process.argv.slice(2);
const o=String(ip??'').split('.').map(Number);
if(!directory||isIP(ip)!==4||!(o[0]===127||o[0]===10||(o[0]===172&&o[1]>=16&&o[1]<=31)||(o[0]===192&&o[1]===168)))throw Error('Usage: node create-private-tls.mjs NEW_DIRECTORY PRIVATE_IPV4');
const root=await realpath(fileURLToPath(new URL('../..',import.meta.url)));
const out=resolve(directory),parent=await realpath(dirname(out));
const dest=join(parent,out.split(sep).pop());
const rel=relative(root,dest);
if(!isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+sep))throw Error('Certificates must be outside repository');
await mkdir(dest,{mode:0o700});
const run=(...args)=>execFileSync('openssl',args,{cwd:dest,stdio:'pipe'});
try{
 run('req','-x509','-newkey','rsa:3072','-nodes','-sha256','-days','7','-subj','/CN=Private AR Test CA','-addext','basicConstraints=critical,CA:TRUE,pathlen:0','-addext','keyUsage=critical,keyCertSign,cRLSign','-keyout','ca-key.pem','-out','ca.pem');
 run('req','-new','-newkey','rsa:2048','-nodes','-subj','/CN=Private AR Test Server','-keyout','key.pem','-out','server.csr');
 await writeFile(join(dest,'server.ext'),'basicConstraints=critical,CA:FALSE\nkeyUsage=critical,digitalSignature,keyEncipherment\nextendedKeyUsage=serverAuth\nsubjectAltName=IP:'+ip+'\n');
 run('x509','-req','-in','server.csr','-CA','ca.pem','-CAkey','ca-key.pem','-CAcreateserial','-days','7','-sha256','-extfile','server.ext','-out','cert.pem');
 run('verify','-CAfile','ca.pem','-verify_ip',ip,'cert.pem');
 run('x509','-in','ca.pem','-outform','DER','-out','ca.cer');
 // The CA signing key is not needed after issuance.
 await rm(join(dest,'ca-key.pem'));await rm(join(dest,'server.csr'));await rm(join(dest,'server.ext'));await rm(join(dest,'ca.srl'),{force:true});
 await chmod(join(dest,'key.pem'),0o600);
 console.log('TLS files: '+dest+'; import only ca.cer on your dedicated test phone; remove trust after testing. Never transfer key.pem.');
}catch(error){await rm(dest,{recursive:true,force:true});throw error;}
