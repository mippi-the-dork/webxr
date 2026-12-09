// Self-contained function: Playwright serializes it into the browser.
export function reportMatches({expected,report=null}){
 const text=report??document.querySelector('#report').textContent;
 const prefix='tile taps: ';
 if(expected.startsWith(prefix))return text.match(/tile taps: ([0-9]+)/)?.[1]===expected.slice(prefix.length);
 return text.includes(expected);
}
