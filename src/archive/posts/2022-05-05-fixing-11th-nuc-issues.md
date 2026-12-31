---
layout: post
description: "How I traced an intermittent shutdown issue on an 11th-generation Intel NUC to the Xe graphics driver and managed updates in Windows."
title: Fixing an Issue with 11th-Generation NUCs Occasionally Not Powering Off Completely
date: '2022-05-05 14:40:00'
permalink: "/fixing-11th-nuc-issues/"
tags:
- NUC
- Tiger Lake
---

For years, I’ve been a Mac user. macOS provides a perfect work environment for all programmers. But due to performance issues, I wanted to give Wintel another try. Last year I bought a Tiger Lake NUC and expected the whole system to run smoothly at modern 4K resolutions. My monitor was the mainstream DELL 2720Q, which I connected to the NUC using an HDMI port. It's a powerful, quiet and energy-efficient unit for daily use. But I still encountered some weird issues.

**In summary, the symptoms are (all happen occasionally):**

1. After I clicked 'Power Off' in the Start menu, the screen went black, but the system did not power off completely, so I had to force a shutdown.
2. If the system went idle and entered sleep, it would reboot unexpectedly. I checked the 'Windows Reliability Monitor' but found no detailed information.
3. After booting to the login screen and letting the screen time out, the monitor would not wake up with the keyboard or mouse.

The above issues occur on both Windows 10 and Windows 11. At first, I thought it might be an operating system compatibility issue, something related to Intel Management Engine, or that I’d bought a faulty unit. After searching the web, I finally found something useful. On the [Chiphell](https://www.chiphell.com/thread-2406048-1-1.html) forum, many 11th-generation NUC owners were experiencing the same issues. All clues pointed to the latest driver for the Xe graphics card. I tried downgrading to version 27.20.100.9466, and the system now works fine (after about 30 hours of testing).

Here’s how I solved it (the software method):

1. Roll back the Intel Xe graphics driver to 27.20.100.9466.
Download the version 27 drivers from [here](https://www.intel.com/content/www/us/en/download/19344/30381/intel-graphics-windows-dch-drivers.html).
2. Since Windows Update might install a later graphics driver (30.0.100.9684 or newer), exclude driver updates from Windows Update through the 'Group Policy Editor':
```
*  Use the Windows key + R keyboard shortcut to open the Run command.
*  Type gpedit.msc and click OK to open the Local Group Policy Editor.
*  Browse the following path: Computer Configuration > Administrative Templates > Windows Components > Windows Update
*  On the right side, double-click the Do not include drivers with Windows Update policy.
*  Select the Enabled option on the top-left.
```
If you still want other components to receive the latest driver updates, you can try the [Intel® Driver & Support Assistant](https://www.intel.com/content/www/us/en/support/intel-driver-support-assistant.html) tool. 
3. (Optional) To prevent an accidental driver update, I recommend blocking driver installations for Xe graphics cards:
Steps on: [https://www.ghacks.net/2017/06/03/stop-windows-from-installing-drivers-for-specific-devices/](https://www.ghacks.net/2017/06/03/stop-windows-from-installing-drivers-for-specific-devices/). 
Be sure not to check `Also apply to matching devices that are already installed`, otherwise you have to downgrade again.

**The hardware method is pretty straightforward.** Use DisplayPort instead of HDMI. If you have to connect your monitor using HDMI, try an adapter instead.
 
I hope this article helps you.
