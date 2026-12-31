---
layout: post
description: "How I set up continuous integration for an iOS app using Xcode Server bots, CocoaPods, Dropbox builds and Slack notifications."
title: Xcode Server Integration
date: '2015-05-19 14:57:07'
permalink: "/xcode-server-integration/"
tags:
- xcode
- machine-translated
---

Apple offers the OS X Server DMG as a free download in its Developer Center, encouraging developers to use OS X Server for continuous integration. Compared with [Jenkins CI](https://jenkins-ci.org), Xcode Server has a much better UI, which is hard for a design-conscious person like me to resist.

There is plenty of material on Xcode Server online, but much of it covers older versions. Some pre- and post-integration scripts do not work well with the latest version.

Let's get started. Suppose we have an iOS/Cocoa project called [ditto](https://itunes.apple.com/cn/app/ditto-shi-pin-you-zhi-duan/id979919086?l=en&mt=8) for which we want continuous integration.

The basic steps are based on Cee's [blog post](https://blog.cee.moe/ios-integration/), supplemented from memory:

1. Install OS X Server, enable Xcode Server, and grant permission to create bots.
2. Add an SSH key pair for \_xcsbuildd, the user that runs Xcode Server builds:
  - Login：sudo -u _xcsbuildd /bin/bash
  - Generate SSH Key：ssh-keygen -t rsa -C "$your_email"
  - Show your public key：cat /var/_xcsbuildd/.ssh/id_rsa.pub
  - Put the key to GitHub or GitCafe
  - SSH your server to accept the fingerprint：ssh -T git@git.domain.com
3. Configure the workspace, select the build scheme for the bot, and mark it Shared.
4. Select Create Bot under Product and configure the integration settings.

If your project does not use a third-party library manager or git submodules, your bot is ready. Otherwise, you need a pre-integration script.

Here is the script I use for a project using CocoaPods:

```
export LC_ALL="en_US.UTF-8"
cd ditto # Replace with your project name
# Remove the next line if you do not use git submodules
git submodule update --init --recursive
# Remove the following block if you do not use CocoaPods
if [ ! -e "$HOME/.cocoapods/repos" ]
then
pod setup
fi
pod install 
```

If CocoaPods is not installed, run `sudo gem install cocoapods`. I am not sure whether CocoaPods installed under rbenv can run as _xcsbuildd, so I use the system gem.

Articles about continuous integration usually end here, but an important part remains: the post-integration script.

First, I recommend this excellent [repository](https://github.com/tibo/XcodeServer). Its author studied Xcode Server in depth and inspired my script.

Suppose a bot runs daily and we want to upload its executable to Dropbox for the team. We also want it to notify everyone in a Slack channel of the integration result, in addition to emailing certain members.

```
PRODUCT_NAME="ditto" # Your project name
EXECUTABLE_NAME="ditto" # Your executable name, if different from the project name
# Remember to Add Administrator Group to DROPBOX_DIR and Dropbox Folder first!
DROPBOX_DIR="/Users/username/Dropbox/ditto" # Replace with your Dropbox folder
# Copy Archive to
ARCHIVE="${XCS_ARCHIVE}"
TARGET="/tmp/${PRODUCT_NAME}_${XCS_INTEGRATION_NUMBER}.xcarchive"
/bin/cp -Rp "${ARCHIVE}" "${TARGET}"
/bin/cp -Rp "${TARGET}/Products/Applications/${EXECUTABLE_NAME}.app" "${DROPBOX_DIR}/${PRODUCT_NAME}_${XCS_INTEGRATION_NUMBER}.app"
/bin/ln -Fs "${DROPBOX_DIR}/${PRODUCT_NAME}_${XCS_INTEGRATION_NUMBER}.app" "${DROPBOX_DIR}/${PRODUCT_NAME}_latest.app"
# Clean Up
/bin/rm -rf "${TARGET}"
# Push Notification to Slack
PAYLOAD="{\"channel\": \"#your-channel\", \"username\": \"Xcode-Server\", \"text\": \"${XCS_BOT_NAME} finished with status: ${XCS_INTEGRATION_RESULT}\", \"icon_emoji\": \":ghost:\"}"
/usr/bin/curl -X POST --data-urlencode "payload=${PAYLOAD}" "YOUR_HOOK_URL"
```

After each integration, this extracts the executable from the archive, stores it in Dropbox, and creates a `${PRODUCT_NAME}_latest.app` symlink to the latest build.

Add `set` to pre- and post-integration scripts to see more environment variables and use them to write your own continuous integration scripts. I hope this article gives you some ideas.

If you are interested in the Xcode Server integration process, read [Under the Hood of Xcode Server](http://honzadvorsky.com/blog/2015/5/4/under-the-hood-of-xcode-server).
