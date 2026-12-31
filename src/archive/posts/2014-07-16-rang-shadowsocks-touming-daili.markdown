---
layout: post
description: "Notes from my OpenWrt setup on how Privoxy interacted with a transparent Shadowsocks proxy and why the service account mattered."
title: Making a ShadowSocks Transparent Proxy Work with Privoxy
date: '2014-07-16 04:00:00'
permalink: "/rang-shadowsocks-touming-daili/"
tags:
- openwrt
- shadowsocks
- privoxy
- machine-translated
---

In a previous article, I described deploying a ShadowSocks client on a router as a transparent proxy, allowing devices connected to it to bypass the firewall. Doing the same on a 3G or 4G network can be painful. If you do not want to use a more stable commercial service, this article offers another approach.

An iPhone that has not been jailbroken generally uses a VPN to bypass the firewall. A jailbroken iPhone can install the full ShadowSocks client from Cydia (the limited App Store version is essentially unusable over cellular data). Another approach avoids a VPN: use an APN proxy. In short, install a configuration profile defining an Access Point Name and an HTTP proxy, allowing traffic to pass through the proxy on 3G or 4G. ShadowSocks is a socket proxy, so software such as Privoxy or Squid can first convert it to an HTTP proxy, through which HTTP traffic can then be routed.

But what about a transparent proxy? Searching Google, I found few people who had tried ss-redir with Privoxy. In our transparent proxy setup, we create a SHADOWSOCKS chain in the nat table and use it to filter domestic IP addresses. We then apply the chain to PREROUTING, so traffic to domestic IPs does not pass through ShadowSocks.

First, install Privoxy. After installation, change its listen address to 0.0.0.0; there is no need to configure an upstream proxy. If you use the proxy now, you will find that even overseas traffic does not go through ShadowSocks. The problem is that Privoxy sends packets directly to OUTPUT in the nat table. The solution is to add an OUTPUT rule that jumps to the SHADOWSOCKS chain for packets sent by Privoxy:
    
    iptables -t nat -A OUTPUT -m owner --uid-owner privoxy -j SHADOWSOCKS

Do not run it just yet. On Ubuntu this command works because Privoxy runs as the privoxy user. On a system such as OpenWRT with only a root user, it will fail because the privoxy user cannot be found.

One rather dirty workaround is to change the user in the rule to root. Alternatively, install the shadow-adduser package and add a privoxy user. Change the ownership of /etc/privoxy and /var/log/privoxy to that user, then add the following to the start arguments in /etc/init.d/privoxy:
    
    --user privoxy

Then start it again. Privoxy should now work with ss-redir. If your router has a public IP address, you can use Apple Configurator to create a profile with APN settings and bypass the firewall over 3G/4G. However, this still does not work for some apps that use SPDY.

**18 May 2015 update:** A more stable solution at present is to use AnyConnect VPN. See http://blog.zhowkev.in/2014/03/20/anyconnect-iphone/ for a tutorial.
