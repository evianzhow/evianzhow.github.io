---
layout: post
description: "Notes on JPush for React Native, including connection callbacks, alias and tag updates, and differences between iOS and Android."
title: Problems Encountered Using the JPush React Native SDK
date: '2018-03-26 07:05:02'
permalink: "/traps-in-using-jpush-react-native/"
tags:
- react-native
- ji-guang-tui-song
- machine-translated
---

**Before reading, please note the version and the age of this article!**

Version: jpush-ract-native [2.1.11](https://github.com/jpush/jpush-react-native/commit/c3b91ed88b53cde199b6dd86f326899cc4f1be5d)

For a recent project, I used the open-source [jpush-ract-native](https://github.com/jpush/jpush-react-native), JPush's official React Native SDK. I ran into quite a few pitfalls, which I have summarized here:

1. Error codes are undocumented.
2. There is no **synchronous method** to obtain the status of the persistent TCP connection between the client and the JPush server. There is only `JPushModule.addConnectionChangeListener`, which registers a callback. (iOS also has `JPushModule.addnetworkDidLoginListener`, but I do not recommend relying on it because it is not cross-platform.)
3. Alias and Tags operations require a connection to the JPush server, as described in point 2. Even when connected, calls to operate on Alias and Tags must be more than 20 seconds apart. One solution is to use `lodash.throttle` to enforce the interval, roughly as follows:
  <script src="https://gist.github.com/EvianZhow/87f15ae7066994fd924c251860efb18f.js"></script>
4. iOS does not connect to the JPush server by default. The connection starts only after push permission is granted, `- (void)application:(UIApplication *)application didRegisterForRemoteNotificationsWithDeviceToken:(NSData *)deviceToken;` is called in AppDelegate, and `[JPUSHService registerDeviceToken:deviceToken];` is called.
5. When push permission is first granted on iOS, the `JPushModule.addConnectionChangeListener` listener mentioned in point 2 returns false, true, false. Normally it should return only false, true. The extra false callback arrives even though the connection succeeded, leaving the application and SDK with inconsistent network states.
6. For a Custom Message, the `extends` field is a parsed JSON object on iOS, but a serialized JSON string on Android.
