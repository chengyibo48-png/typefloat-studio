// Split a loaded message into trigger-sized sentences while keeping the
// punctuation attached to the text it terminates.  A sentence is deliberately
// a small unit here because one pull of the grip should emit exactly one
// sentence from the chamber.
const endings='。！？!?….'
export const closers='”’"\'」』）》】〕〉］）)]}'

function flush(parts,buffer){
  const value=buffer.trim()
  if(value)parts.push(value)
  return ''
}

/**
 * Split text at sentence punctuation and explicit line breaks.
 *
 * Repeated punctuation (？！/……) and closing quotes stay with the same
 * sentence.  A dot between two digits is treated as part of a number so a
 * value such as 3.14 does not become two trigger pulls.
 */
export function sentenceParts(text=''){
  const source=String(text).replace(/\r\n?/g,'\n')
  const glyphs=Array.from(source)
  const parts=[]
  let buffer='',ended=false
  const isDigit=c=>!!c&&/[0-9０-９]/.test(c)
  for(const [index,c] of glyphs.entries()){
    const next=glyphs[index+1]
    const previous=glyphs[index-1]
    const numericDot=c==='.'&&isDigit(previous)&&isDigit(next)
    // Once a sentence has ended, the first ordinary character starts the
    // next one.  Closing quotes and repeated punctuation remain attached.
    if(ended&&!closers.includes(c)&&!endings.includes(c)&&c!=='\n'){
      buffer=flush(parts,buffer);ended=false
    }
    if(c==='\n'){
      buffer=flush(parts,buffer);ended=false
      continue
    }
    buffer+=c
    if(!numericDot&&endings.includes(c))ended=true
  }
  flush(parts,buffer)
  return parts
}

/** Normalize editor lines, then split each line into trigger-sized pulls. */
export function sentenceLines(text='',lineReader=s=>s.split(/\r\n?|\n|\u2028|\u2029/)){
  return lineReader(text).flatMap(line=>sentenceParts(line)).filter(Boolean)
}
