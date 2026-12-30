// Exercise the entire 100-glyph path on a single trigger, including soft pauses.
const full='今天我决定准时下班，把没写完的清单折成纸飞机，从工位飞出去，经过楼下的花店、傍晚的电车，最后停在海边，海风替我翻开那张纸，上面只剩一行字，今晚的任务，是和朋友慢慢吃一顿饭，再看一场没有截止日期的日落。'
const assert=require('node:assert/strict')
assert.equal(full.length,100)
assert.doesNotMatch(full.slice(0,-1),/[。！？!?….\s]/u)
module.exports={full}
