# -*- coding: utf-8 -*-
"""校验 2083 mock：条数、状态分布、评分分布（验收标准 2 依据）"""
import re, sys
from collections import Counter
sys.stdout.reconfigure(encoding='utf-8')

ts = open('src/api/mock.ts', encoding='utf-8').read()
i0 = ts.index('const ROWS')
i1 = ts.index('\n];', i0)
body = ts[i0:i1]
# 按行取每个以 [ 开头、], 结尾的条目（允许嵌套一层评分数组）
rows = re.findall(r"^\s*(\[(?:[^\[\]]|\[[^\[\]]*\])*\])\s*,?\s*$", body, re.M)
print('评价条数:', len(rows))

st, ov = Counter(), Counter()
for r in rows:
    nums = re.findall(r"-?\d+", r)
    # 前3个是课程/课期/讲师索引, 第4个是 overall
    overall = nums[3]
    # 末尾两个数字是 status, replyIdx（日期字符串内的数字在中间）
    status = nums[-2]
    st[status] += 1
    ov[overall] += 1

print('status(0=published,1=hidden,2=pending):', dict(sorted(st.items())))
print('overall评分分布:', dict(sorted(ov.items())))
n = sum(ov.values())
total = sum(int(k) * v for k, v in ov.items())
print('均分: %.2f / %d 条' % (total / n, n))
