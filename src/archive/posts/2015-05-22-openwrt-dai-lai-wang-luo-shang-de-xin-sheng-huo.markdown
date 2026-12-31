---
layout: post
description: "How I rebuilt my dorm network around an OpenWrt router, from campus authentication to keeping network services running."
title: A New Network Life with OpenWRT
date: '2015-05-22 18:04:46'
permalink: "/openwrt-dai-lai-wang-luo-shang-de-xin-sheng-huo/"
tags:
- openwrt
- machine-translated
---

Since moving my base back to the dorm, I have been thinking about improving the living environment. And when it comes to living conditions, the internet—that most basic of Maslow's needs—becomes very important.

First, a brief overview of the dorm network before and after the upgrade:

Connections:

- China Unicom 10 Mb Ethernet, PPPoE authentication, public IP address
- Campus education network, 100 Mb, Ruijie authentication followed by DHCP, private IP address, native IPv6

Before:

- China Unicom connection only

After:

- Both China Unicom and campus network connections
- ChinaDNS + ShadowSocks transparent proxy + uncapped IPv6
- Separate routing rules for campus sites

If your network situation is similar and you want to improve your dorm network, read on.

We originally had only the China Unicom connection. This semester, its number of users rose sharply because the campus network was unreliable, and the resulting congestion degraded service. Domestic ISPs' poor international connectivity during evening peak hours also caused trouble, most directly by slowing ShadowSocks. The old router had no transparent proxy, so using an iPhone often required a VPN, which drained the battery.

I therefore decided to replace the dorm router with one that could run OpenWRT. I chose OpenWRT for its wide selection of third-party software, comprehensive wiki, and active community. After consulting its [Supported Devices](http://wiki.openwrt.org/toh/start) list, I decided on the [Netgear WNDR3700](http://detail.tmall.com/item.htm?id=36432721444&spm=a1z09.2.9.137.EdWzFj&_u=ncl9urha66f).

**Note: The instructions below may apply only to my device and network. Do not copy and paste them without understanding them!**

First, configure two WAN ports. The process is roughly as follows:

Consult the WNDR3700 [wiki](http://wiki.openwrt.org/toh/netgear/wndr3700) to understand its internal switch. Then SSH into the router, remove one LAN port from the LAN VLAN, and assign that switch port to a new VLAN using the existing WAN VLAN as a reference. The bottom of `/etc/config/network` should look like this:

```
config switch
        option name 'switch0'
        option reset '1'
        option enable_vlan '1'

config switch_vlan
        option device 'switch0'
        option vlan '1'
        option ports '0t 1 2 3'
        option vid '1'

config switch_vlan
        option device 'switch0'
        option vlan '2'
        option ports '0t 5'
        option vid '2'

config switch_vlan
        option device 'switch0'
        option vlan '3'
        option ports '0t 4'
        option vid '3'
```

After configuring the VLAN, create an interface for it. Here we can leave the “ugly” command line and use the LuCI web interface.

Under Network -> Interfaces, add an interface named WAN2 for easy identification. Choose the appropriate protocol and the newly created VLAN, and do not check **Create a bridge over multiple interfaces**.

Then add the interface to the WAN firewall zone. I will leave the details to a web search.

We have now converted a LAN port into a WAN port.

The campus network uses Ruijie authentication, so we need mentohust running on the router. I will not cover the OpenWRT build environment here and assume you have some OpenWRT experience.

Put the following Makefile under `package/mentohust`.

```
#
# Copyright (C) 2006-2011 Xmlad.com
#
# This is free software, licensed under the GNU General Public License v2.
# See /LICENSE for more information.
#

include $(TOPDIR)/rules.mk

PKG_NAME:=mentohust
PKG_VERSION:=0.3.1
PKG_RELEASE:=1

PKG_SOURCE:=$(PKG_NAME)-$(PKG_VERSION).tar.gz
PKG_SOURCE_URL:=http://mentohust.googlecode.com/files/
PKG_MD5SUM:=c7033ba8d8e75294924ed03f4b7b0c45

PKG_INSTALL:=1

include $(INCLUDE_DIR)/package.mk

define Package/mentohust
	SECTION:=net
	CATEGORY:=Network
	DEPENDS:=+libpcap
	TITLE:=An CERNET client daemon
	URL:=http://code.google.com/p/mentohust/
	SUBMENU:=CERNET
endef

define Package/mentohust/description
An CERNET client daemon,
Most usually used in China collages.
endef

define Build/Prepare
	$(call Build/Prepare/Default)
	$(SED) 's/dhclient/udhcpc -i/g' $(PKG_BUILD_DIR)/src/myconfig.c
endef

CONFIGURE_ARGS += \
	--disable-encodepass \
	--disable-notify

# XXX: CFLAGS are already set by Build/Compile/Default
MAKE_FLAGS+= \
	OFLAGS=""

define Package/mentohust/conffiles
/etc/mentohust.conf
endef

define Package/mentohust/install
	$(INSTALL_DIR) $(1)/usr/bin
	$(INSTALL_BIN) $(PKG_INSTALL_DIR)/usr/bin/mentohust $(1)/usr/bin/
	$(INSTALL_DIR) $(1)/etc
	$(INSTALL_CONF) $(PKG_INSTALL_DIR)/etc/mentohust.conf $(1)/etc/
endef

$(eval $(call BuildPackage,mentohust))
```

> Tip from [Cross-compile for OpenWRT](http://worldend.logdown.com/posts/276005-cross-compile-for-openwrt): Indentation must use a tab, not spaces, or you will get the error `Makefile:17: *** missing separator. Stop.`

Run `make menuconfig` again and build to produce a mentohust package for the platform. You may also need to write an init script, but I trust that will not be too difficult.

Once mentohust is installed on the router, try authenticating. It should work if all goes well. If you encounter a problem, leave a comment explaining where it occurred, though I cannot promise to answer everyone.

After authenticating, try pinging an external address through the interface. If it cannot connect, the gateway settings may be responsible, though there may be another cause. If you are sure it is the gateway, check **Use default gateway** for WAN2 on the interface configuration page. SSH back into the router and edit `/etc/config/network`, assigning different metrics to WAN and WAN2. Lower numbers have higher priority; I assigned 10 and 20 respectively.

A [metric](http://en.wikipedia.org/wiki/Metrics_(networking)) is a parameter used in routing decisions. Here, when both interfaces are configured as default gateways, the metric determines which has priority.

We now have a dual-WAN router with failover: when the primary connection drops, it switches automatically to the secondary connection.

A more interesting and valuable approach is to combine the bandwidth through load balancing using the [mwan3](http://wiki.openwrt.org/doc/howto/mwan3) package. The official wiki describes it in more detail than I could here.

Next, configure ShadowSocks and ChinaDNS. Thanks to [aa65535](https://github.com/aa65535) for a router-optimized ShadowSocks package. Add the repository at [http://openwrt-dist.sourceforge.net](http://openwrt-dist.sourceforge.net) and follow its installation instructions; the configuration requires almost no command-line work.

With the transparent proxy done, the next step is IPv6. How can we make use of the education network's high-quality IPv6 connection? There are two general approaches. First, use radvd or configure odhcp6d in OpenWRT Barrier Breaker for IPv6 passthrough, allowing devices behind the router to receive native IPv6 addresses from the ISP. Second, use an overseas VPS with an IPv6 address to carry ShadowSocks traffic over IPv6.

Using the first method on an early Barrier Breaker release, I often found devices behind the router could not obtain IPv6 addresses unless odhcp6d was restarted periodically. I do not know whether that issue has since been fixed.

IPv6 configuration is straightforward: change Barrier Breaker's built-in WAN6 interface as follows.

```
config interface 'wan6'
        option ifname '@wan2'
        option proto 'dhcpv6'
```

Here @wan2 refers to the interface created in the first step. As I recall, the official wiki omitted the @ prefix, but in my earlier tests IPv6 configuration failed without it.

If setting an IPv6 address in ShadowSocks fails, see this [issue](https://github.com/shadowsocks/openwrt-shadowsocks/issues/32). I worked around it by creating a subdomain named ipv6 with only an AAAA record. I do not know whether newer versions have fixed it.

The router upgrade is almost complete! One remaining feature is optimized routing for campus sites. I obtained the IP ranges from this [page](http://ito.hit.edu.cn/news/sub_swzn.asp?id=271) at our university network center and created a script under `etc/hotplug.d/iface/`. Scripts in this directory run when an interface restarts.

```
#!/bin/sh

[ "$ACTION" = ifup ] && [ "$INTERFACE" = "wan2" ] || exit 0

logger -t route "$INTERFACE up, adding custom routes"

gateway=$(ip route show 0/0 | grep "dev eth0.3" | sed -e 's/.* via \([^ ]*\).*/\1/')

# ip range from http://ito.hit.edu.cn/news/sub_swzn.asp?id=271
ip route add 61.167.60.0/24 via $gateway
ip route add 222.171.7.128/25 via $gateway
ip route add 222.171.178.0/24 via $gateway
ip route add 221.212.176.0/24 via $gateway
ip route add 202.118.224.0/19 via $gateway
ip route add 219.217.224.0/19 via $gateway
ip route add 210.46.64.0/20 via $gateway
ip route add 202.118.168.0/22 via $gateway
ip route add 118.203.0.0/18 via $gateway
ip route add 118.203.64.0/20 via $gateway
```

Replace eth0.3 with the name of the VLAN interface added in the first step. This hook adds specific routes to the router's routing table when the specified interface comes up, directing matching networks through that interface.

Finally, we need to check whether mentohust stopped authenticating because the interface disconnected unexpectedly. Schedule this script to run every minute.

```
#!/bin/sh

/etc/init.d/mentohust start

if [ -z $(pidof mentohust) ]; then
  /etc/init.d/mentohust start
fi

if [ -z $(pidof ss-redir) ] || [ -z $(pidof ss-tunnel) ]; then
  /etc/init.d/shadowsocks restart
fi

exit 0
```

The script checks whether mentohust, ss-redir, or ss-tunnel has stopped and restarts the corresponding service if necessary.

The router upgrade is now complete. You have a router with features that beat 99% of others. I hope it brings a new experience to your daily life.
