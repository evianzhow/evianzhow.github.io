---
layout: post
description: "How certificates, entitlements, bundle IDs and provisioning profiles fit together when signing and distributing an iOS app."
title: Certificate, Entitlement, Provisioning Profile and App Re-sign
date: '2016-03-11 05:40:15'
permalink: "/certificate-entitlement-provisioning-profile-and-app-re-sign/"
tags:
- ios
- cerificate
- provisioning-profile
- signing
- machine-translated
---

Many iOS developers go a long time without dealing with app packaging and signing. They need only worry about compilation errors, not what happens during the subsequent release and upload. Xcode can intelligently fix most problems for us, until...

**You need to re-sign an app's IPA file.**

Before continuing, I strongly recommend reading objc.io's [Inside Code Signing](https://www.objc.io/issues/17-security/inside-code-signing/) to understand the terms in the title. Rather than explaining those terms again, let us focus on re-signing an app. *The main steps are based on [this iOSRE forum post](http://bbs.iosre.com/t/targets-app/2664), with some additions and corrections.*

Suppose we have an app that needs to be re-signed. First, prepare:

- A jailbroken device
- A decryption tool such as dumpdecrypted or Clutch
- A legitimately obtained IPA file for the app

Once these are ready, we can begin.

#### Decrypting the App

For apps uploaded to the iTunes Store, Apple does two things behind the scenes: re-signs them and applies [FairPlay](https://en.wikipedia.org/wiki/FairPlay) encryption. FairPlay encrypts the app binary, so class-dump cannot directly extract headers from an IPA obtained through legitimate channels, such as an iTunes Store download or a purchased item transferred back from an iPhone.

After extracting the IPA, use `otool -arch armv7 -l OUTPUT_FOLDER/Payload/APP_NAME.app/APP_NAME | grep crypt` to check whether the binary is encrypted. For an unencrypted binary, grep returns no output.

To re-sign the app, first decrypt FairPlay and dump the unencrypted binary. This requires a jailbroken device with the dumpdecrypted library or Clutch installed. See these links for details:

1. [Decrypting an app with dumpdecrypted](http://bbs.iosre.com/t/dumpdecrypted-app/22)
2. [KJCracks/Clutch: Fast iOS executable dumper - GitHub](https://github.com/KJCracks/Clutch)

Assuming you now have the dumped IPA, the next step according to Inside Code Signing is to write an entitlements file. However, you do not need to write one by hand: the original signature in the undumped binary already contains the entitlements, which can be extracted using either [ldid](http://iphonedevwiki.net/index.php/Ldid) or codesign.

#### Entitlements

Extract the entitlements from the legitimately obtained IPA. The decrypted app no longer has its original signature, so its entitlements cannot be extracted there: they are part of the signature.

With ldid, use `ldid -e OUTPUT_FOLDER/Payload/APP_NAME.app/APP_NAME ` to obtain the entitlements.

With codesign, use `codesign -d --entitlements :- OUTPUT_FOLDER/Payload/APP_NAME.app > app.entitlements`.

**For an IPA with multiple targets, extract all entitlements files.**

#### Bundle ID

In the IPA's Info.plist, .xcent, and entitlements files, replace the bundle ID with your own identifier and all team identifiers with your own team identifier. **For apps with multiple targets, also modify the corresponding appex files.**

#### Provisioning Profile

After obtaining the entitlements, generate the corresponding provisioning profile. If the app does not require special permissions such as an iCloud container or Personal VPN, you can use a wildcard Ad Hoc provisioning profile. Otherwise, create an App ID and a corresponding profile. **For apps with multiple targets, create the corresponding App IDs and provisioning profiles.**

Move each downloaded provisioning profile into its corresponding directory, such as `OUTPUT_FOLDER/Payload/APP_NAME.app/`, and rename it embedded.mobileprovision. Do the same for each appex extension, placing its profile in the extension directory.

#### Re-sign

Sign the new app with your own developer certificate. Follow the file structure when signing: sign extensions first and the outermost .app directory last.

Re-sign as follows:

```
codesign -f -s "CERTIFICATE_NAME_IN_KEYCHAIN" --entitlements EXTENSION_NAME_ENTITLEMENT.plist OUTPUT_FOLDER/Payload/APP_NAME.app/PlugIns/EXTENSION_NAME.appex
codesign -f -s "CERTIFICATE_NAME_IN_KEYCHAIN" --entitlements APP_NAME_ENTITLEMENT.plist OUTPUT_FOLDER/Payload/APP_NAME.app
```

#### Re-package

Package the folder back into an IPA:
```
cd OUTPUT_FOLDER
zip -qr ../RESIGNED_APP_NAME_.ipa .
cd ..
```

**Remember to remove the entitlements files we generated when repackaging.**


### Install

Drag the resulting IPA into Xcode's Devices window to install it. The installation log appears below.

#### FAQ

1. Did installation fail?

  After reading Inside Code Signing, you should be familiar with the signing process. Use the error message to check whether the relevant step was performed correctly.

2. Does an app with special permissions fail to install or work correctly?

  For example, Surge for iOS uses entitlements issued by Apple. Only a developer account granted those entitlements can create a provisioning profile with the special permissions. Without them, the re-signed app may fail to install or may lack permission to load its VPN module.

3. Are there special requirements for the signing certificate?

  No; both personal and enterprise certificates can be used. However, an IPA signed with a personal distribution certificate can only be installed on devices whose UUIDs are included in the provisioning profile.

If you encounter any problems while re-signing, feel free to leave a comment.

#### References

- http://reverseengineering.stackexchange.com/questions/1594/possibilities-for-reverse-engineering-an-ipa-file-to-its-source
- https://medium.com/@ssowonny/resigning-ios-app-ipa-with-multiple-targets-and-provisioning-profiles-d868e5a9f70f
- http://www.jianshu.com/p/ad29445eb91c
- http://bbs.iosre.com/t/topic/275
- http://stackoverflow.com/questions/25329510/ios8-extension-needs-own-provisioning-profile
