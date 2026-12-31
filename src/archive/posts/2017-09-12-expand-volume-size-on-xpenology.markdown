---
layout: post
description: "What went wrong when I enlarged a virtual disk in ESXi and why I recommend adding a new disk when expanding an Xpenology volume."
title: How to correctly expand volume size on Xpenology
date: '2017-09-12 02:39:24'
permalink: "/expand-volume-size-on-xpenology/"
tags:
- esxi
- xpenology
- dsm
- synology
---

## tl;dr

To expand an existing volume, **add another new disk** in ESXi. You should then see the expand option under `Manage` in `Storage Manager - Volume`. This way, you will not have to deal with partition table conversion, LVM resizing, and other **geek** stuff.

------

I've been using Xpenology on ESXi since upgrading my N54L with a P410 RAID card. Recently, I bought two extra hard drives and wanted to expand my Xpenology storage. The process was not easy and took me a few days to figure out, so I'd like to share my experience. I hope it helps.

Most of the steps come from [Xpenology on VMware – Disk Extend](https://www.gadjev.com/2017/06/11/xpenology-on-vmware-disk-extend/). My DSM version is `DSM 5.2-5644 Update 5`, which should be the latest official stable version. Since I configured RAID 1+0 at the hardware level, I do not need Xpenology to provide data protection, so I created my volume with RAID type `SHR (without data protection)`.

After inserting and initializing the two new disks with HP RAID software and expanding the datastore in ESXi, I opened my Xpenology VM settings and increased the existing disk size. That is where I made my mistake. When Xpenology creates a volume from a disk, **it uses all the space, which cannot later be modified without losing data**. In other words, if you resize the existing disk, `Storage Manager - HDD/SSD` shows the larger size, but the `Manage` button under `Storage Manager - Volume` is greyed out. Also, if the disk was originally smaller than 2.0 TB, it has an MBR partition table, which must be converted to GPT to expand beyond 2.0 TB.

**Backup your data before doing this!**

In my case, I had a 1.8 TB MBR disk and wanted to expand it to a 3.0 TB GPT disk. Here are the steps:

1. GPT Conversion, skip this if you already have an GPT disk. In ESXi, mount the data disk to another ubuntu machine and use `sudo gdisk /dev/sdX` (replace `sdX` with your own device name) to launch gdisk tool. Type `v` to verify first, then type `w` to convert your MBR partition table into GPT without data losses. 
2. Resize partitions. Type `sudo parted` to launch the partition editor, Type `select /dev/sdX`, then `unit s` for changing metric to sectors. After typing `print free`, you should get a brief view about your partition structure, which should be something like this:

  <script src="https://gist.github.com/EvianZhow/01779800d2d8463ff0027f5ad1ea76f9.js"></script>

  The last sector of our free space (which just extended by ESXi) is `6442450910s` in this situation. That's what we want to change into later. **Every disk varies so do not just copy and paste**. Type `resizepart`, correctly select your disk partition and enter the last sector of the free space. Resizing your disk should be done at this moment. Please take care that newer version of `parted` has removed `resizepart` function so rollback to an older version if your `parted` doesn't come with this. 
3. Power off the ubuntu machine, and power on your Xpenology VM, you should be able to see `Manage` button under `Storage Manager - Volume` isn't greyed out anymore, you can try the expand option but it will do nothing, although the system log tells you expand successfully. 
4. Prepare to resize MD devices and LVG. If you've read the references above, you should know we are going to unmount the volume before doing any resizing jobs next. Since I've installed GitLab, Plex and so many applications, it was pretty hard to kill all the process and be successfully unmounted. But I found a better way to do this. Connect to Xpenology VM using ESXi Remote Console, login with `root` account, the password should be [the same](https://www.synology.com/en-global/knowledgebase/DSM/tutorial/General/How_to_login_to_DSM_with_root_permission_via_SSH_Telnet) as `admin`. Type `syno_poweroff_task -d` and it will leaves you with a shell and everything else is closed. Data volumes should already unmounted during shutdown process. 
5. Type `vgdisplay -v` or `vgs` to identify the LVM on your system. In my situation, I've got `vg1000` and the path is `/dev/vg1000/lv`.
6. Stop and re-assemble the software RAID array by typing `mdadm -S /dev/mdX` (replace /dev/mdX with your MD device, should be able to figure out by typing `print devices` under `parted` tool) and type `mdadm -A /dev/mdX -U devicesize /dev/sdXy` (replace /dev/mdX with your MD device and /dev/sdXy with your disk partition)
7. Extend the size of the MD array by typing `mdadm –-grow /dev/mdX -z max`
7. Extend the LVM physical volume and you’ll see the free space in the physical by typing `pvresize /dev/mdX `
8. Type `vgs` to get a brief overview about your LVM volume group. There should be a lot of `VFree` left in your LVM volume if previous steps expanded successfully.
9. Activate the LVM volume group by typing `vgchange -a y vg1000`.
10. Extend the VLM Logical Volume to the last full TB or GB `lvextend -L +1.8TB /dev/vg1000/lv`.
11. Extend it with the remaining MBs as well (use `vgs` to see how much exact MBs are outstanding) by typing `lvextend -L +100MB /dev/vg1000/lv`.
12. Type `vgs` to confirm there is 0 in `VFree`, which means all free spaces have been allocated.
13. Reboot and click the `Manage` button under `Storage Manager - Volume`, select `Expand the volume with unallocated disk space`, and click `Next`. This time the expansion should work as expected.

### References
- https://www.gadjev.com/2017/06/11/xpenology-on-vmware-disk-extend/
- https://forum.synology.com/enu/viewtopic.php?t=83186
