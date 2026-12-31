---
layout: post
description: "Build notes from 2014 on why packaged versions of Shadowsocks for OpenWrt lacked ss-server and what changed in my router build."
title: Compiling ss-server on OpenWRT
date: '2014-06-16 04:00:00'
permalink: "/zai-openwrt-shang-bian-yi-ss-server/"
tags:
- openwrt
- machine-translated
---

The [commonly used](http://openwrt-dist.sourceforge.net) precompiled ShadowSocks packages for OpenWRT do not include ss-server. The author of shadowsocks-libev also advises against running ss-server on embedded devices. However, if you are confident in your router's performance and need to run a ShadowSocks server on it, you can compile the ipk package yourself.

Assuming you already have a complete OpenWRT build environment, follow the README for [shadowsocks-libev](https://github.com/madeye/shadowsocks-libev) and modify the Makefile under `package/shadowsocks-libev/openwrt/`. Around line 60, you will find:

    $(INSTALL_BIN) $(PKG_BUILD_DIR)/src/ss-{local,redir,tunnel} $(1)/usr/bin

Add `server` inside the braces. Since ss-server requires the libpthread library, add `+libpthread` after `DEPENDS`. Run `make` again to produce an ipk containing ss-server. When installing it, install libpthread before shadowsocks-libev. The libpthread package is generated during the build, so you can copy it to the router with `scp` and install it there.
