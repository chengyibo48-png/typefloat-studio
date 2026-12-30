const sans='"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif'
const song='"SimSun","Songti SC","Noto Serif CJK SC",'+sans
const kai='"KaiTi","Kaiti SC","STKaiti",'+song
const comic='"YouYuan","Yuanti SC","Arial Rounded MT Bold",'+sans
const bold='"SimHei","Heiti SC",'+sans
export const families=[sans,bold,comic,comic,bold,song,song,song,kai,kai,bold,sans]
export const block=[1,.89,1.02,1,.92,.87,.93,.89,1,.97,1.075,1.09]
export const edge=['142F45','38211B','175B70','073442','222D36','163E80','364451','532628','87313B','164F48','59341D','251833']
export const stroke=[.005,.009,.013,.009,.013,.009,.008,.01,.011,.007,.015,.012]
export const weight=[800,800,700,700,800,800,800,800,800,800,900,900]
// Separate reading cut for dense paragraphs. Prefer stock CJK faces with
// moderate stems, keeping the short embossed display cut for flight.
const deng='"DengXian","PingFang SC",'+sans
const regular=[sans,bold,deng,comic,bold,song,song,'"FangSong","STFangsong",'+song,kai,kai,bold,deng]
export const readFont=(p,size)=>'400 '+size+'px '+regular[p]
export const readStroke=[.011,.009,.015,.012,.013,.008,.008,.013,.012,.009,.016,.016]
export const cssFont=(p,size,emoji=false)=>weight[p]+' '+size+'px '+(emoji?'"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",':'')+families[p]
