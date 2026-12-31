---
layout: post
description: "A 2017 account of studying the BYD Cloud Service app for iOS and what I learned about the design of connected car software."
title: Lessons from Reverse Engineering the BYD Cloud Service App
date: '2017-06-08 04:40:30'
permalink: "/guan-yu-bi-ya-di-yun-fu-wu-app-ni-xiang-guo-cheng-de-jing-yan/"
tags:
- ios
- reverse-engineering
- machine-translated
---

An issue of the IT Gonglun newsletter (“Friday Newsletter: IoT and Communism,” April 10, 2015) said:

> Of course, the next question is why. Contrary to the belief of geeks, “because I can” has never been sufficient reason. I can, so I'll do it. The early pioneers of the Internet did just that. Their practical spirit of rolling up their sleeves has carried on, evolving into a celebration of action and a program of rapid releases and repeated iteration.

I have too many complaints about the quality of companion apps for Chinese car brands. Following the principle of “I can, so I'll do it,” I wanted to design my own app for BYD Cloud Service. I ran into several difficult obstacles while reverse engineering it and have put the effort aside for now. I am recording the general approach here for anyone who comes after me.

1. I started with network requests. After some HTTPS packet-capture experiments, I found that all API requests and responses were encrypted by a hardening SDK from [Bangcle](https://www.bangcle.com/solutions/index.html?category_id=9). Most requests and responses looked like `{ "Data": "ciphertext" }`. Since the SDK is not public and may have been customized for BYD's IoT devices, I did not pursue it further.
2. Since the network route did not work, I tried reverse engineering the binary. I downloaded the jailbroken IPA from PP Assistant; it had already been decrypted, so I did not need a jailbroken device to decrypt it myself.
3. After unpacking the IPA, I dragged the binary into Hopper Disassembler and used class-dump to export the headers. Most network request functions are class methods in the `Communication` class. In particular, note:
`+ (void)requestResultByHttps:(id)arg1:(id)arg2:(id)arg3:(id)arg4:(long long)arg5:(id)arg6`
and `+ (id)packageData:(id)arg1 withIdentifier:(id)arg2 key:(id)arg3 parser:(long long)arg4`. The first is the main network request function; it calls the second to encrypt the data, ultimately calling BangSafeSDK's `checkcode:` method to obtain the final string to send.
4. Since reverse engineering the API alone did not produce useful results, I tried embedding the binary in my own project, following [http://blog.imjun.net/posts/convert-iOS-app-to-dynamic-library/](http://blog.imjun.net/posts/convert-iOS-app-to-dynamic-library/):
    - Use lipo to split the binary into armv7 and arm64 slices.
    - Use Yang Jun's [app2dylib](https://github.com/tobefuturer/app2dylib) tool to convert each slice into a dylib.
    - Merge the two dylibs with lipo.
    - Create an Xcode project, add the dylib, and invoke functions through Objective-C's dynamic dispatch.
5. I ultimately found that some sensitive functions, such as network requests, were still protected and crashed immediately when called. I did not have time to determine the cause, but suspect anti-debugging mechanisms such as ptrace and sysctl.

For anyone who wants to continue this research, I suggest two directions:

- Reverse engineer the implementations of BangSafeSDK's `checkcode:` and `decheckcode:`.
- Defeat the anti-debugging protection, perhaps by trying anti-anti-debugging techniques. See the [iOSRE](http://iosre.com) forum.

Afterword:

Compared with Tesla and other joint-venture brands, Chinese manufacturers' cloud-service and connected-car apps are terrible. In comparison, BYD Cloud Service's app is actually among the better ones. These cars have reached the price of joint-venture brands, yet the design of their onboard smart systems is still a mess. In an Internet era with no shortage of software engineers and interface designers, that feels very backward. If manufacturers cannot do it well, they should return that power to users. Tesla does reasonably well here: although it has not officially announced an open API, its API is relatively consistent, standard, easy to understand, and open. The difference from domestic companies is enormous.
