---
layout: post
description: "How I upgraded an HP N54L MicroServer to run ESXi and Synology DSM, including hardware choices, compatibility and costs."
title: Tinkering with an N54L
date: '2016-06-10 16:49:45'
permalink: "/yi-tai-n54l-de-zhe-teng-zhi-lu/"
tags:
- esxi
- n54l
- machine-translated
---

I bought an HP N54L a long time ago, mainly because of its excellent value: none of the four-bay storage products on the market could match this HP microserver.

Given my tendency to tinker, I was unlikely to leave the N54L unmodified. After researching online and buying the necessary parts, I finally got an ESXi + Synology DSM setup working. This post summarizes the journey.

### Hardware Upgrade

- My N54L came with 4 GB of RAM, but shared video memory reserved a small portion, leaving it short of the 4 GB minimum required by versions after ESXi 5.0. I added a [KVR16E11S8/4](http://item.jd.com/783267.html) module for CNY 256.
- ESXi does not support the onboard software RAID, so a hardware RAID card is needed. I chose an HP P410 Smart Array with 512 MB cache and a battery module. It is an original HP controller, so compatibility should be assured. Many used cards salvaged from machines are available on Taobao; although they look like imported electronic scrap, I felt that a working card was sufficient compared with importing a new one from the US. It cost about CNY 160.
- For a second network adapter, I picked a [low-profile card](https://www.amazon.cn/gp/product/B00H8H1HJG/ref=oh_aui_detailpage_o01_s00?ie=UTF8&psc=1) with a Realtek chip, for CNY 76.
- For the ESXi boot drive, I wanted a small USB stick with enough capacity. I chose a [SanDisk CZ43 USB 3.0 16 GB](http://item.jd.com/1194107.html), for CNY 35.

**Upgrade cost: less than CNY 550**

With the hardware ready, I moved on to the software. The basic idea was to use ESXi for virtualization. I had previously been pleasantly surprised to discover that VMware Fusion Pro 7 supports accessing ESXi hosts, making the solution even more appealing: I no longer needed a Windows machine to run vSphere Client.

### Software Upgrade

ESXi 5.5 dropped support for consumer Realtek network drivers, so I used the [ESXi-Customizer-PS](http://www.v-front.de/p/esxi-customizer-ps.html) script to add net-r8168 and net-r8169 support. Note that the procedure differs for ESXi 6.0; see the script's tutorial for details.

Booting and installing the customized ESXi image went smoothly, and the RAID was recognized. After setup, you may encounter this issue:
```
Configuration Issue: XXX esx.problem.syslog.nonpersistent.formatOnHost not found XXX
```
VMware's [KB article](https://kb.vmware.com/selfservice/microsites/search.do?language=en_US&cmd=displayKC&externalId=2050689) explains it well.

Install DSM using this [tutorial](http://xpenology.me/installing-dsm-5-1-vmware-esxi5-5u1/). You can use the latest PAT, ISO, and VMDK files provided on the site. Be sure to select the DSM installation file manually instead of downloading it over the network, because DSM 6.0 is incompatible with the Xpenology bootloader.

### Summary

Overall, virtualization made the server more versatile and gave each virtual machine a clearer role. This article is mainly intended to offer an approach to upgrading; at least, all the hardware I used is compatible with the N54L.

The upgrade also cost much less than an official Synology four-bay model. The only drawback is that it is not always possible to upgrade to the latest DSM release.
