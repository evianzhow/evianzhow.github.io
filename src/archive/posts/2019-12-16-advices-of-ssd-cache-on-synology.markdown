---
layout: post
description: "Why the SSD cache on my Synology DS918+ kept failing during monthly data scrubbing and what I learned about sizing a NAS cache."
title: The expected (and the correct) way to use SSD cache on Synology
date: '2019-12-16 02:52:05'
permalink: "/advices-of-ssd-cache-on-synology/"
tags:
- synology
- nas
- ssd-cache
---

I bought a Synology 918+ and two Corsair MP500 120GB NVMe SSDs in 2017. At home, I use the NAS for daily backups and BitTorrent uploads. Very light usage.

Recently, DSM reported that the SSD cache had crashed. It had happened a few times before, each time on the first day of a month. DSM performs data scrubbing on that day by default, and during that process the system reports an SSD cache error. I thought it was a compatibility issue because as soon as I rebooted the system (sometimes by force) and repaired the SSD cache, it worked flawlessly again.

> FYI, the MP500 is not on the compatibility list.

This time was different. I reinserted the two SSDs into the M.2 slots, rebooted, and started repairing the cache. A few minutes after the repair finished, DSM reported multiple I/O errors on the SSD cache. Then every app on the Synology became unresponsive. I pulled out the SSDs and took them to a local dealer to find out whether it was a compatibility issue or a hardware failure. I ran Corsair SSD Toolbox under Windows, and it turned out that each SSD already had 10TB of reads and 190TB of writes. After discussing this with someone on [Reddit](https://www.reddit.com/r/synology/comments/e8m7yr/buggy_ssd_wr_cache_in_918_corsair_mp500_120gb/), I realized that the problem **does not lie in the SSD cache implementation** but in **the way I use those SSDs**. The system does not actually write 190TB to the SSD; [write amplification](https://en.wikipedia.org/wiki/Write_amplification) accounts for it.

**So here's my advice.**

- Try upgrading the RAM before considering an SSD cache to speed up the whole system.
- Consider a compatible SSD from the [official list](https://www.synology.com/en-us/compatibility). Enterprise-level SSDs are recommended; SLC is best, but also the most expensive.
- A read-only cache is preferable, since it does not increase the risk of data loss and offers significantly more bang for the buck.
- To reduce write amplification, do not allocate the entire SSD to the cache volume; leave at least 20% unused.

And here's what you should be aware of:

- The SSD cache does not participate in sequential writes and reads. Most activity consists of sequential workloads.
- Determine the bottleneck in your scenario before considering an SSD cache. Its purpose is to offload some random access activity, so it should be effective if you use VMs heavily.
- Check SMART data periodically. The lifespan ratio is not always accurate.

Some advice is credited to [ssps](https://www.reddit.com/user/ssps/).

