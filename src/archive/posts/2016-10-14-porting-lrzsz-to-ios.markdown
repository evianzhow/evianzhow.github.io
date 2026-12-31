---
layout: post
description: "My experience porting the lrzsz file transfer tools to iOS, comparing cross-compilation on a Mac with building directly on the device."
title: Porting lrzsz to iOS
date: '2016-10-14 07:15:57'
permalink: "/porting-lrzsz-to-ios/"
tags:
- ios
- jailbreak
- machine-translated
---

tl;dr: To install lrzsz directly, search the BigBoss repository or download the deb file: [Dropbox](https://dl.dropboxusercontent.com/u/68922104/lrzsz_0.12.20-3_iphoneos-arm.deb)

--------

Many iOS developers keep a spare jailbroken iOS device for purposes such as:

- Installing tweaks to extend iOS functionality
- Bypassing censorship on devices running versions before iOS 9
- Reverse engineering apps with tools such as Reveal and Cycript

Transferring files to and from a jailbroken device can be troublesome. You can use scp to transfer data from a Mac to iOS, but in the other direction you have to use the SFTP functionality of an app such as [Cyberduck](https://cyberduck.io).

Linux has a great tool called lrzsz which, with [a simple iTerm 2 configuration](https://github.com/mmastrac/iterm2-zmodem), can transfer data quickly between two devices. For example, to send a file from the remote machine:

> Remote Machine: `sz -e <filename>`

Or to receive a file on the remote machine:

> Remote Machine: `rz -e`

I searched Cydia but could not find a port, so I decided to make one myself.

There are two ways to port an existing library to a device with another architecture:

- Cross-compile on the host machine.
- Install tools such as make and ld on the target machine and compile directly.

I used cross-compilation. The commands are straightforward, so I will not explain them line by line. I highly recommend reading the references below: this article is mainly intended to provide pointers and useful advice when you encounter a similar problem.

```
cd lrzsz-0.12.20/
./configure --includedir=$(xcrun --sdk iphoneos --show-sdk-path)/usr/include
make CC="$(xcrun --sdk iphoneos --find clang) -isysroot $(xcrun --sdk iphoneos --show-sdk-path) -arch armv7 -arch armv7s -arch arm64"
scp src/lrz src/lsz <iphone>:/usr/bin/
```

You may encounter errors during compilation; modify the source code according to the errors. These are usually caused by missing header imports, and changes to the implementation are rarely needed.

For the second approach, compiling directly on the device, here is a simple C example that you can adapt to compile other files:

```
// Minimal C example
#include <stdio.h>
int main()
{
   printf("This works\n");
   return 0;
}
```

1. In Cydia, search for and install make, LLVM+Clang, Tape archive, iOS Toolchain, ldid, wget, and OpenSSH.
2. Obtain the SDK matching your iOS version: https://sdks.website/. iOS normally does not include the standard C library headers; they are included in the SDK.
3. Download and extract the matching SDK to any directory, for example `/var/sdks/`. Unless otherwise noted, paths refer to directories on the iOS device.
4. `cd /var/sdks/ && ln -s iPhoneOS<version_number>.sdk Latest.sdk`
5. `clang -isysroot /var/sdks/Latest.sdk main.c -o main`
6. Run main. If you encounter a signing error, run `ldid main`.

Finally, package the resulting binary in a deb and submit it to a repository.

### References

- Cross-compilation commands: [http://stackoverflow.com/questions/24735362/errors-when-cross-compiling-openssl-on-os-x-for-ios-with-clang-instead-of-gcc](http://stackoverflow.com/questions/24735362/errors-when-cross-compiling-openssl-on-os-x-for-ios-with-clang-instead-of-gcc)
- Compiling on the target device: [http://iphonedevwiki.net/index.php/Compiling_iOS_applications_on-device](http://iphonedevwiki.net/index.php/Compiling_iOS_applications_on-device)
- An outdated guide to compiling on the target device: [https://cxwangyi.wordpress.com/2012/01/28/how-to-install-gcc-4-2-on-iphone/](https://cxwangyi.wordpress.com/2012/01/28/how-to-install-gcc-4-2-on-iphone/)
- Clang command-line arguments: [http://clang.llvm.org/docs/CommandGuide/clang.html](http://clang.llvm.org/docs/CommandGuide/clang.html)
- Creating a deb package. Note that the packaging command is incorrect; it should be `dpkg-deb -b <package_identifier>`: [https://pve.proxmox.com/wiki/Manipulate_your_first_DEB_Package](https://pve.proxmox.com/wiki/Manipulate_your_first_DEB_Package)
