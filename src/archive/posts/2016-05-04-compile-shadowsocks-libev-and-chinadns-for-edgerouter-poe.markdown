---
layout: post
description: "Build notes for shadowsocks-libev and ChinaDNS on the Ubiquiti EdgeRouter PoE, covering the MIPS platform and package dependencies."
title: Compile shadowsocks-libev and ChinaDNS for EdgeRouter PoE
date: '2016-05-04 15:09:29'
permalink: "/compile-shadowsocks-libev-and-chinadns-for-edgerouter-poe/"
tags:
- edgerouter
- shadowsocks
---

#### Intro
EdgeRouter PoE is an enterprise-level router based on the [Vyatta](http://vyos.net/wiki/Vyatta) operating system. According to the [wiki](https://wikidevi.com/wiki/Ubiquiti_Networks_EdgeRouter_POE), it contains a dual-core MIPS CPU called Cavium CN5020.

The official shadowsocks-libev package source does not contain a precompiled MIPS version. EdgeOS also has compatibility issues that prevent us from compiling packages on it, so we have to compile them ourselves on a **more complete** system.

Others have tried this before. From their research, we know that we need to use [QEMU](http://www.qemu.org) to emulate the same MIPS architecture and compile shadowsocks-libev and ChinaDNS directly on that system.

### 0x7c00

First, prepare a machine with Linux and QEMU installed. 1 GB of memory and 15 GB of disk space are plenty.

Then download a pre-installed Debian disk image from [https://people.debian.org/~aurel32/qemu/](https://people.debian.org/~aurel32/qemu/). This avoids a separate system installation, which would take a long time under QEMU. Be careful to choose the right version.

After starting the image with the provided command, run the commands below. Comments explain what they do.

You might be asked to interact during installation. The compilation may take up to an hour, so drink a beer and relax.

```
# Clear out "no public key available" error
apt-get install -y --force-yes debian-keyring debian-archive-keyring
# Re-update
apt-get update
# Added backports to sources.list
echo "\ndeb http://ftp.debian.org/debian wheezy-backports main" >> /etc/apt/sources.list
# Install git in order to clone shadowsocks-libev and chinadns
apt-get install -y git
# Install shadowsocks-libev build dependencies
apt-get install -y build-essential autoconf libtool libssl-dev gawk debhelper dh-systemd init-system-helpers pkg-config
git clone https://github.com/shadowsocks/shadowsocks-libev.git
cd shadowsocks-libev
git checkout v2.4.6
dpkg-buildpackage -us -uc -i
cd ..
# Install chinadns build dependencies (optional)
apt-get install -y automake
git clone https://github.com/shadowsocks/ChinaDNS.git
cd ChinaDNS
git checkout v1.3.2
./autogen.sh
./configure && make
tar czf ../chinadns.tar.gz src/
cd ..
```

If you prefer not to compile them yourself, try these debs: [https://www.dropbox.com/sh/adptfr0lufffw1c/AACFgDfEPsHM4HMozYwyPaFqa?dl=0](https://www.dropbox.com/sh/adptfr0lufffw1c/AACFgDfEPsHM4HMozYwyPaFqa?dl=0).

Remember to add `local_address":"0.0.0.0"` to your shadowsocks configuration so the client binds to 0.0.0.0 instead of 127.0.0.1, or iptables rules might no longer connect!

Finally, use [this small tool](https://github.com/shadowsocks/luci-app-shadowsocks/blob/master/files/root/usr/bin/ss-rules) to create custom iptables rules to redirect the appropriate packets.

#### Updates

- More detailed information can be obtained from [https://www.lifetyper.com/2016/12/bypass-gfw-with-shadowsocks-and-dnsmasq-on-edgerouter-x.html](https://www.lifetyper.com/2016/12/bypass-gfw-with-shadowsocks-and-dnsmasq-on-edgerouter-x.html)

#### Ref

- http://www.bdwm.net/bbs/bbstcon.php?board=Networking&threadid=15744113
- https://www.onlyos.com
- http://www.cnblogs.com/zerosoul/p/5153651.html
