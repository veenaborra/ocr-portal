import fs from "fs";


const dictText = fs.readFileSync("./utils/telugu_dict.txt", "utf8");

export const dictionary = new Set(
  dictText
    .split("\n")
    .map(w => w.trim())
    .filter(Boolean)
);

/* Hamming Distance */

function hamming(a,b){

if(a.length!==b.length) return Infinity;

let dist=0;

for(let i=0;i<a.length;i++){
if(a[i]!==b[i]) dist++;
}

return dist;

}

/* LCS */

function lcs(a,b){

const m=a.length;
const n=b.length;

const dp=Array(m+1).fill().map(()=>Array(n+1).fill(0));

for(let i=1;i<=m;i++){
for(let j=1;j<=n;j++){

if(a[i-1]===b[j-1])
dp[i][j]=1+dp[i-1][j-1];

else
dp[i][j]=Math.max(dp[i-1][j],dp[i][j-1]);

}
}

return dp[m][n];

}

/* Levenshtein */
function levenshtein(a,b){

const m=a.length;
const n=b.length;

const dp=Array(m+1).fill().map(()=>Array(n+1).fill(0));

for(let i=0;i<=m;i++) dp[i][0]=i;
for(let j=0;j<=n;j++) dp[0][j]=j;

for(let i=1;i<=m;i++){
for(let j=1;j<=n;j++){

const cost = a[i-1]===b[j-1] ? 0 : 1;

dp[i][j]=Math.min(
dp[i-1][j]+1,
dp[i][j-1]+1,
dp[i-1][j-1]+cost
);

}
}

return dp[m][n];

}


function jaro(a,b){

if(a===b) return 1;

const maxDist=Math.floor(Math.max(a.length,b.length)/2)-1;

let matches=0;

const aMatch=Array(a.length).fill(false);
const bMatch=Array(b.length).fill(false);

for(let i=0;i<a.length;i++){

const start=Math.max(0,i-maxDist);
const end=Math.min(i+maxDist+1,b.length);

for(let j=start;j<end;j++){

if(bMatch[j]) continue;

if(a[i]===b[j]){
aMatch[i]=true;
bMatch[j]=true;
matches++;
break;
}

}

}

if(matches===0) return 0;

let t=0;
let k=0;

for(let i=0;i<a.length;i++){

if(!aMatch[i]) continue;

while(!bMatch[k]) k++;

if(a[i]!==b[k]) t++;

k++;

}

t/=2;

return (matches/a.length + matches/b.length + (matches-t)/matches)/3;

}

/* Backoff segmentation */
function backoff(word){

for(let i=word.length-1;i>0;i--){

const prefix=word.slice(0,i);
const suffix=word.slice(i);

if(dictionary.has(prefix))
return {prefix,suffix};

}

return null;

}


export function analyzeWord(word){

let minH=Infinity;
let maxL=-1;
let minLev=Infinity;
let maxJ=-1;

for(const d of dictionary){

const h=hamming(word,d);
if(h<minH) minH=h;

const l=lcs(word,d);
if(l>maxL) maxL=l;

const lev=levenshtein(word,d);
if(lev<minLev) minLev=lev;

const j=jaro(word,d);
if(j>maxJ) maxJ=j;

}

/* predictions */

const hammingResult = minH === 0 ? "Correct" : "Wrong";
const lcsResult = maxL === word.length ? "Correct" : "Wrong";
const levResult = minLev === 0 ? "Correct" : "Wrong";
const jaroResult = maxJ === 1 ? "Correct" : "Wrong";

/* ground truth */

const benchmark = dictionary.has(word) ? "Correct" : "Wrong";

/* backoff */

let segments=null;

if(benchmark==="Wrong"){

segments=backoffSegment(word);
segments=mergeWrongSegments(segments);

}

return {
word,
hamming:hammingResult,
lcs:lcsResult,
levenshtein:levResult,
jaro:jaroResult,
benchmark,
segments
};

}


//backoff

function backoffSegment(word){

let bestPrefix="";

for(let i=word.length;i>0;i--){

const prefix=word.slice(0,i);

if(dictionary.has(prefix)){
bestPrefix=prefix;
break;
}

}

if(bestPrefix===""){
return [{
text:word,
correct:false
}];
}

const suffix=word.slice(bestPrefix.length);

const segments=[];

segments.push({
text:bestPrefix,
correct:true
});

if(suffix.length>0){

segments.push({
text:suffix,
correct:false
});

}

return segments;

}
function mergeWrongSegments(segments){

let merged=[];

for(const seg of segments){

if(!seg.correct && merged.length && !merged[merged.length-1].correct){

merged[merged.length-1].text+=seg.text;

}else{

merged.push({...seg});

}

}

return merged;

}