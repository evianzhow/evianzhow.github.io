---
layout: post
description: "How I connected a React Native app on a physical iPhone to its development server over USB using usbmux and PeerTalk."
title: Debugging a React Native iOS App on a Device over USB with usbmux
date: '2018-03-14 14:52:01'
permalink: "/ios-connect-react-native-development-server-over-usb-like-android-adb-reverse/"
tags:
- ios
- react-native
- usbmux
- peertalk
- machine-translated
---

### Introduction

When developing and debugging a React Native app, we need to transfer the development bundle to a simulator or device to run it or see changes. On Android, `adb reverse tcp:8081 tcp:8081` reverse-forwards port 8081 on the phone to the port where the bundler listens on the computer. iOS has no equivalent command, so the transfer normally has to happen over Wi-Fi.

When Wi-Fi is poor, transfer becomes very slow. Also, the bundler does not include image assets in the app in a development bundle, so `require('./some_image.png')` loads them over the network, and images sometimes fail to load. I therefore submitted this [proposal](https://react-native.canny.io/feature-requests/p/ios-connect-development-server-over-usb-like-android-adb-reverse) to React Native's ProductPains.

The first approach that came to mind was wired transfer using [usbmux](https://www.theiphonewiki.com/wiki/usbmux). Anyone familiar with iOS jailbreaking may recognize it and its daemon. [PeerTalk](https://rsms.me/PeerTalk/) is probably the best-known third-party library for this method; [Duet Display](https://www.duetdisplay.com) is a typical application built on it.

While researching this today, I discovered Facebook had already done the same thing and published the core code, but removed it from newer source versions for some reason. It is still visible in this [commit](https://github.com/facebook/react-native/tree/c4699d8b739c2b22017f8d88a3143bac48e3a2fa/Tools/FBPortForwarding).

### RTFSC

To understand the code, first look at this diagram from FBPortForwarding's `README.md`:

<script src="https://gist.github.com/EvianZhow/3f0e3a1b41237f386addf60f61dd5294.js"></script>

Before explaining it in detail, some background is useful.

Although `usbmux` uses UNIX sockets underneath, its special data structure means we can think of it here as transferring a stream of bits. It also supports [multiplexing](https://en.wikipedia.org/wiki/Multiplexing), which we will discuss in relation to PeerTalk below.

PeerTalk abstracts and wraps `usbmux`. Any transfer built on it requires a `PTChannel` instance. It follows the iOS delegate pattern for asynchronous reception. The smallest unit transferred by `PTChannel` is a frame. Borrowing the UNIX pipe idea that one end's input is the other end's output, a `PTChannel` can be thought of as a pipe, as can a socket connection.

A frame carries a `payload` and metadata. The API exposes `type` and `tag` fields: `type` is part of the custom communication protocol, while `tag` is used for demultiplexing. Like sockets, `PTChannel` has server and client roles. The server cannot initiate a connection; it listens on a specified port. The client connects using an IP address and port, or can connect over USB using:

`- (void)connectToPort:(int)port overUSBHub:(PTUSBHub*)usbHub deviceID:(NSNumber*)deviceID callback:(void(^)(NSError *error))callback`

Besides PeerTalk, FBPortForwarding depends on [CocoaAsyncSocket](https://github.com/robbiehanson/CocoaAsyncSocket), a library for asynchronous socket requests that also uses delegates. Its `GCDAsyncSocket` objects are ordinary UNIX sockets that can communicate directly with the bundler or listen on a port.

Now let's examine the full path from an app requesting a bundle to the bundler returning data.

Connecting to the bundler over Wi-Fi involves roughly two steps:

1. Send the bundler a bundle request, represented by `jsCodeLocation` with URL parameters.
2. The bundler, listening as an HTTP server, receives the request, bundles the files, and returns the response.

This looks simple, but the request actually involves determining the bundler address, bypassing ATS rules, choosing the RCTBridge to call, and so on. The response implementation wraps NSURLSession with additional functionality, such as checking for multipart support and choosing the best transfer method. See the implementation in `React/Core/Base` for details.

Proxying the connection to the bundler over `usbmux` involves roughly these steps:

1. Set the development bundle's location to a port on the iOS device, using a `jsCodeLocation` whose hostname is `localhost`.
2. Create a socket on iOS to listen for the app's bundle requests.
3. Forward data received by the socket to the bundler through `PTChannel`.
4. The bundler parses the request and returns response data to `PTChannel`.
5. `PTChannel` forwards the response to the requesting socket.

```
App <-> socket <-> PTChannel <-> Bundler
```

Remember the client/server structure of `PTChannel`? The actual flow is:

```
App <-> socket <-> PTChannel Server <-> PTChannel Client <-> Bundler
```

The `PTChannel` server runs on iOS and the client runs on the Mac.

Simulating socket connection and disconnection over `PTChannel` is a challenge. FBPortForwarding solves it by defining three `type` values for opening, transferring, and closing a socket:

- `OpenPipe`
- `WriteToPipe`
- `ClosePipe`

For example, use **8025** for `PTChannel` communication, forward bundle requests from local iOS port **8082** to **8025**, and on the Mac forward from local **8025** to the bundler on **8081**. Set `jsCodeLocation` to `http://localhost:8082/...`.

1. The app opens a socket connection to `localhost:8082`, reaching the listening socket created by `GCDAsyncSocket`. This becomes an `OpenPipe` operation on `PTChannel`, and an incrementing `tag` is allocated in a dictionary on the app side. If no `PTChannel` is available, it keeps retrying ([FBPortForwardingServer.m#L169](https://github.com/EvianZhow/react-native-with-peertalk/blob/88915ffb2e6d885d7a831842279c540b27841b40/ios/FBPortForwarding/FBPortForwardingServer.m#L169)); otherwise it connects and sends immediately.
2. The Mac receives the `OpenPipe` frame, creates a `GCDAsyncSocket` connection to Metro Bundler for that tag, and records it in a dictionary for subsequent management.
3. The app writes the HTTP request to the `localhost:8082` socket. A `GCDAsyncSocket` delegate method is called ([FBPortForwardingServer.m#L173](https://github.com/EvianZhow/react-native-with-peertalk/blob/88915ffb2e6d885d7a831842279c540b27841b40/ios/FBPortForwarding/FBPortForwardingServer.m#L173)), turning it into a `PTChannel` `WriteToPipe` operation.
4. The Mac receives `WriteToPipe`, retrieves the previously created socket from its dictionary, and writes the request to it. The bundler receives the app's request.
5. The bundler returns data to the requesting socket, triggering a `GCDAsyncSocket` method ([FBPortForwardingClient.m#L162](https://github.com/EvianZhow/react-native-with-peertalk/blob/88915ffb2e6d885d7a831842279c540b27841b40/ios/FBPortForwarding/FBPortForwardingClient.m#L162)) and turning it into a `PTChannel` `WriteToPipe` operation.
6. The app side receives the `WriteToPipe` frame, finds the socket for its tag in the dictionary, and writes the data to it.

That is the basic flow. If you read the source, you will see that most of the remaining code handles `PTChannel` termination and unexpected interruptions; this is the core.

### Fin.

Once you understand the flow, the next question is how to use it in your project. I have provided a simple approach at [https://github.com/EvianZhow/react-native-with-PeerTalk](https://github.com/EvianZhow/react-native-with-PeerTalk).

### References

- [https://www.theiphonewiki.com/wiki/usbmux](https://www.theiphonewiki.com/wiki/usbmux)
