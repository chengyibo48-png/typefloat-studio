import assert from 'node:assert/strict'
import {sentenceParts,sentenceLines} from './sentence.js'

assert.deepEqual(sentenceParts('第一句。第二句！第三句？'),['第一句。','第二句！','第三句？'])
assert.deepEqual(sentenceParts('这是 3.14 米。\n下一句……再下一句'),['这是 3.14 米。','下一句……','再下一句'])
assert.deepEqual(sentenceParts('他说：“先等等！”然后继续。'),['他说：“先等等！”','然后继续。'])
assert.deepEqual(sentenceLines('甲。乙\n丙？丁',s=>s.split(/\r\n?|\n/)),['甲。','乙','丙？','丁'])
assert.deepEqual(sentenceParts('   '),[])
console.log('sentence-fire tests passed')
