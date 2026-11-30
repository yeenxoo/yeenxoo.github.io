---
pubDatetime: 2026-11-30T20:00:00+08:00
title: 單側遞迴技巧
featured: false
draft: false
tags:
  - 線段樹
  - 單側遞迴
description: 單點修改、區間詢問前綴最大值個數；合併時只往一邊遞迴，修改和詢問都是 O(log² n)。
---

線段樹上，右子樹的答案受左子樹影響、不能直接相加時，可以用**單側遞迴技巧**：合併時只往一個子樹遞迴，求出右子樹被左子樹擋住後的答案。

## 問題

[OJ 104 - 前綴最大值個數](https://oj.enzohuang.me/problems/104)

序列 $a$，$N, Q \le 2 \times 10^5$：

1. 把 $a_i$ 改成 $x$。
2. 問 $[l, r]$ 中有幾個 $j$ 滿足 $a_j > \max(a_l, \dots, a_{j-1})$（$a_l$ 一定算）。

這些 $a_j$ 叫**前綴最大值**。把每個數看成一棟樓、從左邊看過去，就是看得到的樓：

![序列 2 5 3 7 4 6 8 1，看得到的 2、5、7、8 標成藍色](/posts/segment-tree-prefix-max/prefix-max.svg)

答案是 4（$2, 5, 7, 8$）。

## 合併左右子樹

每個節點存自己區間的答案，左右相加：

![左半 2 5 3 7 看得到 2、5、7；右半 4 6 8 1 自己看時看得到 4、6、8](/posts/segment-tree-prefix-max/split-halves.svg)

- 左半 $2, 5, 3, 7$：3 個。
- 右半 $4, 6, 8, 1$：3 個。
- 整段：4 個，不是 6。右半的 $4, 6$ 被左半的 $7$ 擋住。

右半的答案取決於左半最高有多高。可以透過左半的最大值 $7$，只數右半中**比 $7$ 大**、且比右半前面的數都大的數，也就是 $8$，得到

$$
\text{整段} = \text{左半的答案} + \text{右半被 } 7 \text{ 擋住後還看得到的個數} = 3 + 1 = 4
$$

把「被高度 $v$ 擋住後，節點 $o$ 的區間還看得到幾個」寫成函式 $\text{calc}(o, v)$，合併就變成

$$
\text{答案}_o = \text{答案}_{\text{左}} + \text{calc}(\text{右}, \text{mx}_{\text{左}})
$$

其中 $\text{mx}$ 是區間最大值。節點自己的答案也能寫成 $\text{calc}(o, 0)$（$a_i \ge 1$，高度 0 等於沒擋）。

calc 直接掃區間是 $O(\text{長度})$，下面讓它變成 $O(\log n)$。

## 計算 calc

- $\text{mx}_o \le v$：全被擋住，回傳 0。
- 葉子：回傳 1（上一條沒成立，代表它比 $v$ 大）。
- 其他：比較左子樹最大值 $\text{mx}_{\text{左}}$ 和 $v$，分兩種情況。

下兩張圖中，虛線左邊是左子樹、右邊是右子樹，紅線是 $v$。

### 情況一：$\text{mx}_{\text{左}} \le v$

![v = 4，左子樹 2 4 3 1 全被擋住，右子樹看得到 5 和 7](/posts/segment-tree-prefix-max/case-left-blocked.svg)

左子樹全被擋住，右子樹前面最高的仍是 $v$：

$$
\text{calc}(o, v) = \text{calc}(\text{右}, v)
$$

例：$v = 4$，左邊 $2, 4, 3, 1$ 都看不到，右邊看得到 $5, 7$，答案 2。

### 情況二：$\text{mx}_{\text{左}} > v$

![v = 2，左子樹看得到 3 和 6，右子樹被 6 擋住後只剩 7 看得到](/posts/segment-tree-prefix-max/case-right-fixed.svg)

右子樹前面最高的變成 $\text{mx}_{\text{左}}$，**與 $v$ 無關**：

$$
\text{calc}(o, v) = \text{calc}(\text{左}, v) + \underbrace{\text{calc}(\text{右}, \text{mx}_{\text{左}})}_{\text{rv}_o}
$$

後一項只跟節點本身有關，事先存成 $\text{rv}_o$，不用遞迴。

例：$v = 2$，左邊看得到 $3, 6$；右邊被 $6$ 擋住，只剩 $7$，$\text{rv}_o = 1$。答案 $2 + 1 = 3$。

### 整理

每個節點存 $\text{mx}_o$（區間最大值）和 $\text{rv}_o = \text{calc}(\text{右}, \text{mx}_{\text{左}})$。

| 條件                          | $\text{calc}(o, v)$                       |
| ----------------------------- | ----------------------------------------- |
| $\text{mx}_o \le v$           | $0$                                       |
| 葉子                          | $1$                                       |
| $\text{mx}_{\text{左}} \le v$ | $\text{calc}(\text{右}, v)$               |
| $\text{mx}_{\text{左}} > v$   | $\text{calc}(\text{左}, v) + \text{rv}_o$ |

每層只往一個子樹走，$O(\log n)$。

## 維護 rv

pull 時重算：

$$
\text{mx}_o = \max(\text{mx}_{\text{左}}, \text{mx}_{\text{右}}), \qquad
\text{rv}_o = \text{calc}(\text{右}, \text{mx}_{\text{左}})
$$

calc 會用到子樹的 rv，所以子樹要先更新好，跟一般 pull 的順序相同。

## 操作與複雜度

| 操作     | 做法                                                                                               | 複雜度        |
| -------- | -------------------------------------------------------------------------------------------------- | ------------- |
| 建樹     | 每個節點 pull 一次                                                                                 | $O(n \log n)$ |
| 單點修改 | 路徑上 $O(\log n)$ 個節點各 pull 一次                                                              | $O(\log^2 n)$ |
| 區間詢問 | 拆成 $O(\log n)$ 個節點，**由左到右**加上 $\text{calc}(o, v)$，再令 $v \gets \max(v, \text{mx}_o)$ | $O(\log^2 n)$ |

## 程式碼

```cpp
#include <bits/stdc++.h>
using namespace std;

const int MAXN = 200005;
int n, q, a[MAXN];
int mx[MAXN * 4];  // 區間最大值
int rv[MAXN * 4];  // calc(右子樹, 左子樹最大值)

// 前面看過的最大值是 v，節點 o 裡還有幾個前綴最大值
int calc(int o, int l, int r, int v) {
    if (mx[o] <= v) return 0;
    if (l == r) return 1;
    int mid = (l + r) / 2;
    if (mx[o * 2] <= v) return calc(o * 2 + 1, mid + 1, r, v);
    return calc(o * 2, l, mid, v) + rv[o];
}

void pull(int o, int l, int r) {
    int mid = (l + r) / 2;
    mx[o] = max(mx[o * 2], mx[o * 2 + 1]);
    rv[o] = calc(o * 2 + 1, mid + 1, r, mx[o * 2]);
}

void build(int o, int l, int r) {
    if (l == r) {
        mx[o] = a[l];
        return;
    }
    int mid = (l + r) / 2;
    build(o * 2, l, mid);
    build(o * 2 + 1, mid + 1, r);
    pull(o, l, r);
}

void update(int o, int l, int r, int p, int x) {
    if (l == r) {
        mx[o] = x;
        return;
    }
    int mid = (l + r) / 2;
    if (p <= mid) update(o * 2, l, mid, p, x);
    else update(o * 2 + 1, mid + 1, r, p, x);
    pull(o, l, r);
}

// 由左到右走過 [ql, qr] 拆出來的節點，v 是目前看過的最大值
int query(int o, int l, int r, int ql, int qr, int& v) {
    if (qr < l || r < ql) return 0;
    if (ql <= l && r <= qr) {
        int res = calc(o, l, r, v);
        v = max(v, mx[o]);
        return res;
    }
    int mid = (l + r) / 2;
    int res = query(o * 2, l, mid, ql, qr, v);
    return res + query(o * 2 + 1, mid + 1, r, ql, qr, v);
}

int main() {
    scanf("%d %d", &n, &q);
    for (int i = 1; i <= n; i++) scanf("%d", &a[i]);
    build(1, 1, n);
    while (q--) {
        int t, x, y;
        scanf("%d %d %d", &t, &x, &y);
        if (t == 1) {
            update(1, 1, n, x, y);
        } else {
            int v = 0;  // a_i >= 1，所以 a_l 一定會算到
            printf("%d\n", query(1, 1, n, x, y, v));
        }
    }
}
```

## 補充

- **存 cnt 的寫法**：改存 $\text{cnt}_o = \text{calc}(o, 0)$，情況二用 $\text{calc}(\text{左}, v) + \text{cnt}_o - \text{cnt}_{\text{左}}$，因為 $\text{cnt}_o - \text{cnt}_{\text{左}}$ 就是 $\text{rv}_o$。只適用於能相減的資訊（個數、總和）；max、min 之類只能存 rv。
- **適用條件**：右子樹的答案只由左子樹最大值決定（情況二）。例如把「個數」換成「看得到的數的總和」也能做。

## 練習題

- [洛谷 P4198 - 樓房重建](https://www.luogu.com.cn/problem/P4198)

  > [!TIP]- 提示
  >
  > 從原點看第 $i$ 棟樓，看得到的條件是斜率 $h_i / i$ 比前面所有樓都大，所以把 $a_i$ 換成斜率，就是文章的例題（只問整段）。斜率用 `double` 比較即可；高度 0 的樓斜率是 0，不會被算到。

- [OJ 114 - 步道墊高](https://oj.enzohuang.me/problems/114)

  > [!TIP]- 提示
  >
  > 每一格最少要墊到 $\max(a_l, \dots, a_i)$，答案是 $\sum_{i=l}^{r} \max(a_l, \dots, a_i) - \sum_{i=l}^{r} a_i$。calc 改成「每一格目前最大值的總和」：情況一的左子樹不是 0，而是 $v \times$ 左子樹長度；葉子回傳 $\max(v, a_i)$。情況二不變。答案會超過 int。

- [OJ 115 - 石柱蓄水](https://oj.enzohuang.me/problems/115)

  > [!TIP]- 提示
  >
  > 設 $p$ 是 $[l, r]$ 中最大值的位置。$i \le p$ 時 $R_i$ 是全段最大值，積水只看 $L_i$；$i > p$ 時只看 $R_i$。所以答案是 $[l, p]$ 的前綴最大值總和加上 $[p + 1, r]$ 的後綴最大值總和，再減掉高度總和。前綴用上一題的 calc，後綴再做一個方向相反的版本（看右子樹最大值、存左子樹的值、詢問時由右到左）。
