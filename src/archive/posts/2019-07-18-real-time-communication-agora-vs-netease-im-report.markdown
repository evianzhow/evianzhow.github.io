---
layout: post
description: "A comparison of Agora and NetEase Yunxin for real-time audio and video, covering call flows, SDK support and development effort."
title: "Real-Time Audio and Video: Agora vs. NetEase Yunxin — Research Report"
date: '2019-07-18 08:36:04'
permalink: "/real-time-communication-agora-vs-netease-im-report/"
tags:
- report
- agora-io
- frontend
- rtc
- wang-yi-yun-xin
- machine-translated
---

> This article was written on July 17, 2019; please bear its age in mind!

## Introduction

NetEase Yunxin and Agora both provide real-time audio and video SDKs for developers. NetEase offers a complete solution covering IM and audio/video. Agora primarily focuses on audio/video, but is gradually introducing some IM functions, such as real-time text messages, which are still in beta in its real-time messaging SDK.

One of our product's functions is remote consultation and treatment between doctors and users, so we need both IM and real-time audio/video. IM supports text and image consultations, while audio/video supports more immediate remote consultations, such as counseling.

Our technology stack uses React Native on mobile and React on the web. Based on past experience and recommendations from friends, we initially chose NetEase Yunxin as our integrated IM and audio/video provider. We encountered many problems, however, and its technical support was poor, leaving some bugs unresolved. Fortunately, those bugs do not affect critical functions.

As a small startup team with many business requirements and limited staff to develop and optimize audio/video, we need an out-of-the-box, cross-platform solution whose interface we can customize without too much effort. In practice, NetEase Yunxin does not currently meet that need very well, for reasons discussed below.

After careful evaluation, we concluded that NetEase Yunxin's real-time audio/video offers relatively poor value for our needs. We are considering switching that part to Agora while retaining NetEase IM, which prompted this research. **This report reflects an evaluation under our chosen technology stack; please judge for yourself if your stack differs.**

## Current situation

First, a brief introduction to the NetEase Yunxin ecosystem.

Some definitions:

> Demo: A combination of UI and SDK that provides an out-of-the-box application for end users, including instant messaging.

> SDK: A core business-logic library without an end-user interface, implementing functions and providing APIs. Here, a complete SDK comprises an instant messaging SDK (IM SDK), real-time audio/video SDK (RTC SDK), and push SDK.

![Messaging, real-time communication, and push SDK architecture](/archive/assets/messaging-and-rtc-sdk-architecture.webp)

**For the web frontend**, the vendor provides a Web SDK for IM and Web APIs for real-time audio/video (both WebRTC and NRTC). Its demo UI is very simple and difficult to customize for specific business scenarios, so we need to implement our own.

**For mobile**, the vendor provides native and React Native IM SDKs. The React Native SDK, first offered in July 2018, adapts the Web SDK to React Native's JavaScript runtime. Before that, only native SDKs were available and users had to create their own React Native bindings. A commonly used binding on GitHub is [react-native-netease-im](https://github.com/reactnativecomponent/react-native-netease-im).

For real-time audio/video, only native SDKs are officially provided, and complete functionality is implemented and demonstrated only in the official [native demo](https://netease.im/im-demo). Developers must build the UI themselves or extract it from the demo. For Android, the vendor has separated an avchatkit subproject containing the UI. iOS has no equivalent, so developers must extract both business logic and UI themselves. The real-time audio/video SDK depends on the native IM SDK.

The official [NIM\_ReactNative\_Demo](https://github.com/netease-im/NIM_ReactNative_Demo) and the more complete third-party [react-native-chat-demo](https://github.com/reactnativecomponent/react-native-chat-demo) both provide UI that can be extracted. The third-party demo predates the official one. The official demo initially implemented only basic send/receive functions and could not even send voice messages. Slow updates eventually added support, but releases are months apart, future maintenance is uncertain, and issues in the official repository go unanswered. Its UI is written in JavaScript without native components, making later customization reasonably feasible. The third-party demo uses [react-native-imui](https://github.com/reactnativecomponent/react-native-imui), a WeChat-like interface built on many native components, and is largely ready to use. Although the UI is relatively complete and faithful, it heavily modifies JPush's open-source [AuroraIMUI](https://github.com/jpush/aurora-imui); developer support is weak, later customization is nearly impossible, and maintenance is a major concern.

* * *

In summary, the following combinations are currently possible:

<!--kg-card-begin: markdown-->

| IM SDK | Real-time audio/video SDK | IM UI | Real-time audio/video UI | Pros | Cons |
| --- | --- | --- | --- | --- | --- |
| [react-native-netease-im](https://github.com/reactnativecomponent/react-native-netease-im) | Extract from official [demo](https://netease.im/im-demo) and create bindings | [react-native-imui](https://github.com/reactnativecomponent/react-native-imui) | Extract from official [demo](https://netease.im/im-demo) | A relatively complete and currently the most stable solution | Audio/video version constrained by the SDK bundled in [react-native-netease-im](https://github.com/reactnativecomponent/react-native-netease-im); call-record feedback has Android issues; native components and UI make cross-platform development and debugging inconvenient; large package makes React Native upgrades difficult |
| Web SDK | Extract from official [demo](https://netease.im/im-demo) and create bindings | Extract from [NIM\_ReactNative\_Demo](https://github.com/netease-im/NIM_ReactNative_Demo) | Extract from official [demo](https://netease.im/im-demo) | IM and UI are JavaScript-based, cross-platform, and easy to maintain; UI can be replaced with [react-native-gifted-chat](https://github.com/FaridSafi/react-native-gifted-chat) or [aurora-imui](https://github.com/jpush/aurora-imui) | No official audio/video solution, so native IM SDK is still required; audio/video uses another logged-in endpoint; large package; call records cannot sync to the IM chat interface; interaction between IM and real-time audio/video is difficult |

<!--kg-card-end: markdown-->

The integrated NetEase solution has several problems:

1. The account system makes the native IM SDK unavoidable for real-time audio/video, making package size difficult to control.
2. Official React Native support is weak, and [NIM\_ReactNative\_Demo](https://github.com/netease-im/NIM_ReactNative_Demo) shows no plans for future audio/video support.
3. With [react-native-netease-im](https://github.com/reactnativecomponent/react-native-netease-im), the audio/video library version must match its bundled NIM SDK as closely as possible to avoid unexpected issues.
4. UI extracted from [NIM\_ReactNative\_Demo](https://github.com/netease-im/NIM_ReactNative_Demo) needs further customization. Using react-native-imui directly leaves little scope for changes and depends on third-party updates. Support is weak for both options.
5. Teams without dedicated Android and iOS engineers have little scope to customize the real-time audio/video UI and must extract it from the official native [demo](https://netease.im/im-demo).

We also found smaller issues. For example, the Web and native SDKs interpret signaling differently: numeric enum values sent by the native SDK are interpreted as different signals by the Web SDK. This may be due to version differences, but SDK development should account for consistency and forward compatibility. Consulting an engineer did not resolve the issue, which remains open.

## Overview

As described above, NetEase's real-time audio/video logic is built on top of its IM system. Agora differs: as a specialist audio/video provider, it offers real-time audio/video independently as its main product. It does not provide full IM functionality, only some functions such as real-time text messages, primarily to support signaling.

Agora provides audio/video calling and real-time messaging SDKs. Although only native versions are official, the open-source community maintains React Native versions almost in step with them. There are many community demos and the documentation is clearer than NetEase's. Evaluating as a free user, since we have not yet paid, I found the official support forum responds quickly and engineers provide direct assistance comparable to NetEase Yunxin's paid support. A full community is more efficient than asking in QQ groups and makes answers easier to find and retain.

## Main differences

Our research identified the following issues when switching real-time audio/video from NetEase Yunxin to Agora:

1. **Accounts:** NetEase Yunxin audio/video uses the same account system as its IM service. Agora real-time audio/video has no account system; accounts exist only in its signaling system.
2. **Concepts:** NetEase builds audio/video on IM, so calling a user directly is like dialing their phone number (ID), with NetEase's server responsible for calling the other party. Agora treats a one-to-one call as a special case of a group conference. First create a channel, or “meeting room,” then each participant **actively** joins it with a UID that only needs to be unique within the room. Participants also leave independently: one party hanging up does not affect the other. Like a room, the channel can be entered and left without itself disappearing; an empty room means no call is in progress.
3. **Signaling:** NetEase's audio/video SDK handles some signals, such as ringing, call acceptance, and either party hanging up. Extracting its audio/video UI from the official [demo](https://netease.im/im-demo) also brings the logic for handling received signals, making it ready to use. Agora requires another service—signaling or real-time messaging (beta)—to transmit these events. Developers must define the data format, log users into the signaling server, receive signals, and handle them themselves.
4. **Offline push:** When a user is offline, for example with the app closed, NetEase's IM SDK can be configured for push and supports Xiaomi, Huawei, vivo, and other channels to quickly notify the callee's phone. Agora does not provide this function, so developers must establish a push channel and implement server-side push logic themselves, for example using JPush.

The table below compares NetEase Yunxin and Agora real-time audio/video:

<!--kg-card-begin: markdown-->

| | NetEase Yunxin | Agora |
| --- | --- | --- |
| User accounts | Tied to IM; user information stored in IM | Joining a call requires a UID, or the server can generate one; the signaling system has accounts |
| Supported types | One-to-one and group conferences | Group conferences |
| Joining | Invite / accept | Join actively |
| Signaling | Built in | External, or implemented by the developer |
| Push notifications | Built in | Not provided; developer must implement |
| Switching between audio and video | Requires rejoining; not seamless | No need to rejoin; turn off the camera, and either party can turn theirs on independently |

<!--kg-card-end: markdown-->

![NetEase group call sequence](/archive/assets/netease-group-call-sequence.webp)
The image is from NetEase Yunxin's group-call documentation. Agora's logic is consistent with NetEase's group calls, but NetEase integrates the signaling transport, making it simpler.

## Call flow

The following complete Agora audio/video call sequence is based on the OpenDuo implementation in [AgoraIO/Advanced-Video](https://github.com/AgoraIO/Advanced-Video):

1. User A prepares to call user B; A is the caller and B is the callee.
2. The caller initializes the Agora SDK using the App ID.
3. The caller requests _Token A_ from the application server to log in to the signaling server.
4. The caller logs in to signaling using _Token A_.
5. The caller selects a user in the UI and presses the call button.
6. The caller tells the application server which user to call; the server returns _Token B_ and the _Channel Name_ for joining the channel.
7. The caller uses \<_Token B_, &nbsp;_Channel Name_\> to join (create) the audio/video channel.
8. The caller uses \<_Token A_, _Channel Name_\> to join the signaling channel and listen for events.
9. The caller's UI displays a calling state and sends a remote invitation through the signaling server.
10. Assuming the callee is online and logged in to signaling, they receive a _RemoteInvitation_ containing the audio/video _Channel Name_. The UI displays the call request, which they can accept or reject.
11. The callee accepts and joins the audio/video and signaling channels named _Channel Name_.
12. The callee listens for signaling channel events after joining.
13. The caller receives an acceptance message through signaling and changes the UI from calling to video.
14. The caller and callee have a video call.
15. When either party hangs up, they leave both the audio/video and signaling channels.
16. The other party observes the signaling channel departure and, if the application should hang up automatically, responds by leaving both channels.

Other cases, such as an offline callee or a dropped connection during a call, require more detailed handling; this is just one common scenario. An Agora call with a caller and callee requires a signaling channel alongside the audio/video channel. The channels are independent and may have the same name or different names. Signaling controls operations on the audio/video channel, and received signals must be handled by the developer.

Comparison using NetEase's documentation:

**Calling / answering:**

<!--kg-card-begin: markdown-->

| | NetEase Yunxin | Agora |
| --- | --- | --- |
| Caller initiates request | Call SDK | Signaling API |
| Callee receives request callback | SDK callback | Signaling API |
| Callee responds | Call SDK | Signaling API |
| Caller receives response callback | SDK callback | Signaling API |
| Incoming call already handled on another device for the account | SDK callback | None |
| Call establishment result callback | SDK callback | None |

<!--kg-card-end: markdown-->

**Hanging up:**

<!--kg-card-begin: markdown-->

| | NetEase Yunxin | Agora |
| --- | --- | --- |
| End call | Call SDK | Leave room |
| Receive callback when other party ends call | SDK callback | Must implement |
| Abnormal disconnection | SDK callback | Cannot be implemented |
| Call record notification | SDK callback | Must implement |

<!--kg-card-end: markdown-->
## Possible approach

The main differences when migrating from NetEase Yunxin to Agora are the user account system and the design and handling of signaling.

For accounts, the application's existing user ID can be reused, but future needs must be considered: for example, could one user's multiple devices join a conference simultaneously? Calling and answering require relatively little signaling work, but Agora does not provide the same packaged hang-up interfaces as NetEase, so developers must do extra work. Handling network disconnections safely must also be considered from the start. We have not yet discussed offline push; adding it increases development complexity further. One option is to forego Agora's signaling SDK and build a complete signaling system with offline push. The right choice depends on the situation. Refer to the implementation in the [demo](https://github.com/AgoraIO/Advanced-Video/tree/master/Video-Call-with-Chat/OpenDuo-Web) mentioned above.

## Conclusion

In pricing, NetEase Yunxin requires a minimum spend of 1,000 yuan per month for real-time audio/video, including 1,000 minutes each of audio and video, with usage charges beyond that. Agora provides 10,000 free minutes of real-time audio/video calls per month and charges for additional usage. Their pricing calculations differ, but for companies with low call volumes that want quick integration and have little legacy baggage, Agora is a good option.

From a developer's perspective, NetEase Yunxin real-time audio/video may be a good solution for a company with dedicated frontend and mobile engineers. For a leaner team, however, when a library or component lacks strong official and open-source community support, it is worth considering a more developer-friendly alternative. Agora is considerably stronger in both the number of demos and GitHub community support.

Based on current user feedback, Agora's real-time audio/video technology appears stronger than NetEase Yunxin's, and many domestic startups use its products. Migration may be painful, but subsequent extensibility should be better.

**In any case, such a migration carries risks and requires thorough discussion with the team before deciding.**

## References

Agora real-time audio/video SDK:

- [https://docs.agora.io/cn/Agora%20Platform/downloads](https://docs.agora.io/cn/Agora%20Platform/downloads)
- [https://github.com/syanbo/react-native-agora](https://github.com/syanbo/react-native-agora)

Agora demos:

- [https://github.com/AgoraIO-Community/Agora-RN-Quickstart](https://github.com/AgoraIO-Community/Agora-RN-Quickstart)
- [https://github.com/AgoraIO-Community/OpenAgoraWeb-React](https://github.com/AgoraIO-Community/OpenAgoraWeb-React)

Agora technical resources:

- [https://rtcdeveloper.com/t/topic/15255/3](https://rtcdeveloper.com/t/topic/15255/3)
- [https://github.com/AgoraIO/Advanced-Video/tree/master/Video-Call-with-Chat](https://github.com/AgoraIO/Advanced-Video/tree/master/Video-Call-with-Chat)
- [https://rtcdeveloper.com/t/topic/571](https://rtcdeveloper.com/t/topic/571)
