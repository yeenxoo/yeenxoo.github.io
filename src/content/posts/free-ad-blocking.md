---
pubDatetime: 2026-12-03T20:00:00+08:00
title: 免費擋廣告的方法
featured: false
draft: false
tags:
  - 廣告阻擋
  - 工具
description: 擋廣告的四種原理（DNS、瀏覽器擴充、HTTPS 代理、修改 App），以及電腦、手機和整個家裡網路對應的免費工具。
---

網頁一打開就是滿版廣告、影片看到一半被打斷，這些其實大部分都能免費擋掉。

擋廣告的工具很多，但原理只有幾種。先知道每種原理擋得到什麼、擋不到什麼，挑工具時就不會亂槍打鳥。

## 原理

網頁上的廣告，大多不是網站自己放的，而是瀏覽器另外向**廣告伺服器**要來的。擋廣告就是想辦法讓這個請求送不出去，或是把收到的廣告藏起來。下面四種方法的差別，在於從哪裡動手。

下面的圖中，黑色是正常的內容，紅色是廣告。

### 1. DNS 過濾

連到任何網站前，都要先向 DNS 查網域的 IP。DNS 過濾就是在這一步，對清單上的廣告網域回傳無效的位址，裝置拿不到 IP，請求就送不出去。

![裝置向 DNS 查兩個網域：網站的網域拿到 IP，廣告網域拿到無效位址；裝置連到網站，連不到廣告伺服器](/posts/free-ad-blocking/dns.svg)

左邊一組箭頭是查網站的網域，正常拿到 IP；右邊一組是查廣告網域，拿到無效的位址（紅色）。做 DNS 過濾的可以是外面的 DNS 伺服器（私人 DNS、AdGuard Home），也可以是裝置上的 App（BlockAds）。

- **優點**：整台裝置的所有 App 都有效，幾乎不耗電、不拖慢速度。
- **缺點**：只看網域。廣告和內容來自**同一個網域**時擋不到，例如 YouTube 影片廣告；也沒辦法把廣告留下的空白欄位藏起來。

### 2. 瀏覽器擴充

在瀏覽器裡面看每一個請求的完整網址，並直接修改網頁：

- **網路過濾**：依網址規則擋掉請求，比 DNS 細，可以只擋某個路徑。
- **外觀過濾**：用 CSS 把廣告元素藏起來。
- **Scriptlet**：在網頁裡注入小段腳本，處理反廣告阻擋、跳過廣告之類的情況。

![瀏覽器裡的擴充擋下送往廣告伺服器的請求，網頁上的廣告欄位也被藏起來](/posts/free-ad-blocking/extension.svg)

效果最好，但只對那個瀏覽器有效。

### 3. HTTPS 代理

在裝置上跑一個代理程式，讓所有 App 的流量都經過它。HTTPS 是加密的，代理要看到網址和內容，就得**安裝自己產生的根憑證**來解密，也就是中間人（MITM）。

![瀏覽器和 App 的流量都經過裝置上的本機代理，代理用根憑證解密後，擋下送往廣告伺服器的請求](/posts/free-ad-blocking/proxy.svg)

- **優點**：整台裝置都能做到接近瀏覽器擴充的過濾。
- **缺點**：裝了根憑證，代理就看得到所有加密流量，要信任這個軟體。有憑證綁定（certificate pinning）的 App 沒辦法解密。

### 4. 修改 App

前面三種都擋不了 YouTube App 的影片廣告：廣告和影片從同一個伺服器來，DNS 分不出來；App 也不信任使用者安裝的憑證，代理沒辦法解密。唯一的辦法是直接修改 App 本身，收到廣告也不顯示。

![影片伺服器同時傳來影片和廣告，修改過的 YouTube App 只播影片，不顯示廣告](/posts/free-ad-blocking/app.svg)

## 工具

### 電腦

- **[Firefox](https://www.mozilla.org/firefox/) + [uBlock Origin](https://github.com/gorhill/uBlock)**：瀏覽器擴充，最推薦的組合。Chrome 改用 Manifest V3 後，完整版 uBlock Origin 已經不能用，只剩功能較少的 uBlock Origin Lite；Firefox 還能裝完整版。
- **[Brave Origin](https://brave.com/origin/linux/)**：Brave 的精簡版，拿掉 AI、加密貨幣、VPN、Rewards 等功能，內建的廣告阻擋（Shields）保留。Linux 版免費，其他平台要付費（$59.99）。
- **[Zen](https://github.com/irbis-sh/zen-desktop)**：HTTPS 代理，Windows、macOS、Linux 都有，整台電腦的 App 都會過濾。第一次執行要安裝本機產生的根憑證。Linux 上只有 GNOME 和 KDE 能自動設定代理。

### Android

- **[Firefox](https://www.mozilla.org/firefox/browsers/mobile/android/) + uBlock Origin**：Android 版 Firefox 也能裝擴充。
- **[BlockAds](https://github.com/pass-with-high-score/blockads-android)**：用 Android 的本機 VPN 做 DNS 過濾，不用 root，整支手機都有效。另外可以對選定的瀏覽器開 HTTPS 過濾。從 F-Droid、IzzyOnDroid 或 GitHub Releases 安裝。
- **私人 DNS**：不裝任何 App，在設定裡的「私人 DNS」（位置依手機而不同）填 `dns.adguard-dns.com`，就是 AdGuard 的公共 DNS 過濾。
- **[Morphe](https://github.com/morpheapp)**：修改 YouTube、YouTube Music 的 App，移除廣告，不用 root。原本 ReVanced 的開發者出來做的。

### 整個家裡：AdGuard Home

[AdGuard Home](https://github.com/AdguardTeam/AdGuardHome) 是自己架的 DNS 伺服器，也就是把 DNS 過濾搬到家裡的網路上。設定好之後，連上家裡 Wi-Fi 的裝置**全部**自動生效，連沒辦法裝 App 的電視、遊戲機都能擋。

![家裡的裝置都向 AdGuard Home 查 DNS。上面一組箭頭：一般網域轉給上游 DNS 查，再把結果傳回裝置；下面一組：廣告網域由 AdGuard Home 直接回覆，不往外查](/posts/free-ad-blocking/adguard-home.svg)

- **上面一組**：一般網域，AdGuard Home 轉給上游 DNS 查，再把 IP 傳回裝置。
- **下面一組**：廣告網域在封鎖清單上，AdGuard Home 直接回一個無效的位址（紅色），不往外查，裝置就連不到廣告。

需要一台一直開著的機器，例如樹莓派、舊電腦或 NAS。

1. 安裝（Linux / macOS）：

   ```bash
   curl -s -S -L https://raw.githubusercontent.com/AdguardTeam/AdGuardHome/master/scripts/install.sh | sh -s -- -v
   ```

2. 用瀏覽器打開 `http://<這台機器的 IP>:3000`，照著初始設定走完。
3. 在 Filters → DNS blocklists 加入自訂清單（中文介面的名稱可能略有不同），例如 HaGeZi Pro：
   `https://cdn.jsdelivr.net/gh/hagezi/dns-blocklists@latest/adblock/pro.txt`
4. 到路由器的 DHCP 設定，把 DNS 伺服器改成這台機器的 IP。

> [!NOTE]
> 只在家裡的網路有效，出門用行動網路就沒了。裝置如果自己設了私人 DNS，或瀏覽器開了 DNS over HTTPS，也會繞過它。

### 過濾清單

DNS 類的工具都要搭配清單，最常用的是 **[HaGeZi](https://github.com/hagezi/dns-blocklists)**：

- 分成 Light、Normal、Pro、Pro++、Ultimate 幾個等級，越後面擋越多，也越容易誤擋正常網站。
- 作者推薦 **Pro**：誤擋很少，擋得也夠多。遇到網站壞掉再加白名單或降級。
- 同一份清單有 Adblock、dnsmasq、wildcard 等多種格式，選工具支援的那種。

瀏覽器擴充通常用 uBlock Origin 內建的清單就夠了。

## 怎麼選

| 情況             | 建議                    |
| ---------------- | ----------------------- |
| 只在電腦上網     | Firefox + uBlock Origin |
| 電腦上其他 App   | Zen                     |
| Android 整支手機 | BlockAds 或私人 DNS     |
| 家裡所有裝置     | AdGuard Home            |
| Android 上網     | Firefox + uBlock Origin |
| YouTube App      | Morphe                  |

DNS 過濾和瀏覽器擴充可以同時開：DNS 先擋掉大部分網域，擴充再收拾剩下的。
