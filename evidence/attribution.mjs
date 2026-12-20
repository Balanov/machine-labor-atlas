// Only commit ID, path and the two line coordinates from incremental blame are used.
export function originLines(log,path){
 const lines=new Map();let run=null;
 for(const part of log.split(/\r?\n/)){
  const match=/^([0-9a-f]{40}) (\d+) (\d+) (\d+)$/.exec(part);
  if(match){run=match;continue}
  if(run&&part.startsWith('filename ')){
   if(part.slice(9)===path)for(let k=0;k<+run[4];k++)lines.set(run[1]+':'+(+run[2]+k),+run[3]+k);
   run=null;
  }
 }
 return lines;
}
function excludedLines(path,lines){
 const seen=new Set();let quotes=null,unit=false;const py=path.endsWith('.py');
 for(let n=0;n<lines.length;n++){
   const v=lines[n].trim();
   if(py){
    if(quotes){seen.add(n+1);if(v.includes(quotes))quotes=null;continue}
    const match=v.match(/"""|'''/);
    if(match){seen.add(n+1);if(!v.slice(match.index+3).includes(match[0]))quotes=match[0]}
   }else{
    if(/^#\[cfg\(test\)\]|^mod tests\b/.test(v))unit=true;
    if(unit||/^\/\//.test(v))seen.add(n+1);
   }
 }
 return seen;
}
export function byBlame(path,hunks,index,tag,sha){
 if(!tag)return null;
 const lines=tag.split(/\r?\n/),exclude=excludedLines(path,lines),eligible=[];
 for(const {text,line} of hunks){const tagLine=index.get(sha+':'+line);
   if(!tagLine||lines[tagLine-1]?.trim()!==text||exclude.has(tagLine))continue;
   if(text.length<8||text.length>174||!/[A-Za-z]{3,}/.test(text)||/^(?:#|\/\/|\/\*|\* |- |import |from |use |pub use |assert|mod tests|fn test_|def test_|\.to_matchable\(|optional[=:]|optional = |return (?:True|None|False)$)/.test(text)||/(?:https?:|@\w+\.|bearer |secret|password|api.key|access.token)/i.test(text))continue;
   if(!/[=:(.<>[\]]/.test(text)&&!/^"[A-Z_]{5,}",/.test(text))continue;
   if(path.endsWith('.rs')&&(!/(?:[{};=(]|::|\b(?:if|let|fn|match|pub)\b)/.test(text)||/^[a-z]+ [a-z]+ [a-z]+ /i.test(text)&&!/^(?:let|if|fn|pub|match|return|for) /.test(text)))continue;
   const rank=(/^(?:class |def |fn |pub fn |pub struct |impl |let |if |match )/.test(text)?13:0)+Math.min(text.length,88)*.18+(/[A-Z][a-zA-Z]+(?:Segment|Grammar)|[A-Z_]{4,}/.test(text)?7:0)+(/\b(?:new|Ref|keyword|SyntaxKind)\b/.test(text)?5:0);
   eligible.push({path,line,tagLine,text,rank});
 }
 return eligible.sort((x,y)=>y.rank-x.rank||x.line-y.line)[0]||null;
}
